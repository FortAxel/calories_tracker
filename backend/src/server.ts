/**
 * HTTP server: CORS, JSON, auth and nutrition routes, and the 500 handler.
 * @author Axel Fortunato
 */

import "reflect-metadata";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { getConfig } from "./services/config.js";
import { authRouter } from "./routes/authRoutes.js";
import { nutritionRouter } from "./modules/nutrition/routes/nutritionRoutes.js";
import { requireUser } from "./middlewares/userMiddleware.js";

const app = express()

app.disable("x-powered-by")

app.use((req, res, next): void => {
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173")
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization")
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")

    if (req.method === "OPTIONS") {
        res.sendStatus(204)
        return
    }

    next()
})

app.use(express.json({ limit: "100kb" }));

app.use("/api/auth", authRouter);
app.use("/api/nutrition", requireUser, nutritionRouter);

app.use((error: unknown, _req: Request, res: Response, next: NextFunction): void => {
    if (res.headersSent) {
        next(error)
        return
    }

    console.error(error)
    res.status(500).json({ error: "server_error" })
})

const main = async (): Promise<void> => {
    const config = getConfig()

    app.listen(config.port, (): void => {
        console.log(`api http://localhost:${config.port}`)
    })
}

main().catch((error: unknown): void => {
    console.error(error)
    process.exit(1)
})
