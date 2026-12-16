import { randomBytes, randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { db } from "./db.js";
import { currentUserId } from "./middleware.js";
import { checkPassword, hashPassword } from "./password.js";

interface UserRow extends RowDataPacket {
    id: string,
    mail: string,
    password_hash: string,
    password_salt: string,
}

const DUMMY_SALT = "0123456789abcdef0123456789abcdef"
const DUMMY_HASH = "0".repeat(64)

function readBody(req: Request): { mail: string, password: string } | { error: string } {
    const body = req.body as { mail?: unknown, password?: unknown }
    const mail = typeof body?.mail === "string" ? body.mail.trim().toLowerCase() : ""
    const password = typeof body?.password === "string" ? body.password : ""
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) || mail.length > 255) {
        return { error: "Mail invalide" }
    }
    if (password.length < 8 || password.length > 72) {
        return { error: "Le mot de passe fait entre 8 et 72 caractères" }
    }
    return { mail, password }
}

function isDuplicate(error: unknown) {
    return typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY"
}

async function openSession(userId: string) {
    const token = randomBytes(32).toString("hex")
    await db().execute<ResultSetHeader>(
        "insert into sessions (token, user_id) values (?, ?)",
        [token, userId],
    )
    return token
}

export async function register(req: Request, res: Response) {
    const parsed = readBody(req)
    if ("error" in parsed) {
        res.status(400).json(parsed)
        return
    }
    const id = randomUUID()
    const { salt, hash } = hashPassword(parsed.password)
    try {
        await db().execute<ResultSetHeader>(
            "insert into users (id, mail, password_hash, password_salt) values (?, ?, ?, ?)",
            [id, parsed.mail, hash, salt],
        )
    } catch (error) {
        if (isDuplicate(error)) {
            res.status(409).json({ error: "Ce mail est déjà pris" })
            return
        }
        throw error
    }
    const token = await openSession(id)
    res.status(201).json({ token, user: { id, mail: parsed.mail } })
}

export async function login(req: Request, res: Response) {
    const parsed = readBody(req)
    if ("error" in parsed) {
        res.status(400).json(parsed)
        return
    }
    const [rows] = await db().execute<UserRow[]>(
        "select id, mail, password_hash, password_salt from users where mail = ?",
        [parsed.mail],
    )
    const user = rows[0]
    const ok = checkPassword(parsed.password, user?.password_salt ?? DUMMY_SALT, user?.password_hash ?? DUMMY_HASH)
    if (!user || !ok) {
        res.status(401).json({ error: "Mail ou mot de passe incorrect" })
        return
    }
    const token = await openSession(user.id)
    res.json({ token, user: { id: user.id, mail: user.mail } })
}

export async function logout(_req: Request, res: Response) {
    await db().execute<ResultSetHeader>("delete from sessions where token = ?", [String(res.locals.token ?? "")])
    res.status(204).end()
}

export async function me(_req: Request, res: Response) {
    const [rows] = await db().execute<UserRow[]>(
        "select id, mail from users where id = ?",
        [currentUserId(res)],
    )
    const user = rows[0]
    if (!user) {
        res.status(401).json({ error: "Connexion requise" })
        return
    }
    res.json({ id: user.id, mail: user.mail })
}
