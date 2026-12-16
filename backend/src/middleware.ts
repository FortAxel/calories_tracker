import type { NextFunction, Request, Response } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { db } from "./db.js";

interface SessionRow extends RowDataPacket {
    user_id: string,
}

export async function requireUser(req: Request, res: Response, next: NextFunction) {
    const header = req.header("authorization") ?? ""
    const token = header.startsWith("Bearer ") ? header.slice(7) : ""
    if (!token) {
        res.status(401).json({ error: "Connexion requise" })
        return
    }
    const [rows] = await db().execute<SessionRow[]>(
        "select user_id from sessions where token = ?",
        [token],
    )
    const session = rows[0]
    if (!session) {
        res.status(401).json({ error: "Connexion requise" })
        return
    }
    res.locals.userId = session.user_id
    res.locals.token = token
    next()
}

export function currentUserId(res: Response): string {
    return String(res.locals.userId)
}
