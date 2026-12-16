import express from "express";
import type { NextFunction, Request, Response } from "express";
import { login, logout, me, register } from "./auth.js";
import { getConfig } from "./config.js";
import { initDb } from "./db.js";
import { requireUser } from "./middleware.js";

const app = express()

app.disable("x-powered-by")
app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173")
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
    if (req.method === "OPTIONS") {
        res.sendStatus(204)
        return
    }
    next()
})
app.use(express.json({ limit: "100kb" }))

app.post("/api/auth/register", (req, res, next) => {
    register(req, res).catch(next)
})
app.post("/api/auth/login", (req, res, next) => {
    login(req, res).catch(next)
})
app.delete("/api/auth/session", requireUser, (req, res, next) => {
    logout(req, res).catch(next)
})
app.get("/api/me", requireUser, (req, res, next) => {
    me(req, res).catch(next)
})

app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
        next(error)
        return
    }
    console.error(error)
    res.status(500).json({ error: "Erreur serveur" })
})

async function main() {
    const config = getConfig()
    await initDb()
    app.listen(config.port, () => {
        console.log(`api http://localhost:${config.port}`)
    })
}

main().catch((error: unknown) => {
    console.error(error)
    process.exit(1)
})
