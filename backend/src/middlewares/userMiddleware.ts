/**
 * Reads the bearer token and stores the current user on the response.
 * @author Axel Fortunato
 */

import type { NextFunction, Request, Response } from "express";
import { SessionRepository } from "../repositories/sessionRepository.js";

const sessions = new SessionRepository()

/**
 * Rejects the request when the bearer token has no session.
 * Used by the signed-in auth routes and the nutrition router.
 * @see deleteSession
 * @see getMe
 */
export const requireUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const header = req.header("authorization") ?? ""
    const token = header.startsWith("Bearer ") ? header.slice(7) : ""

    if (!token) {
        res.status(401).json({ error: "auth_required" })
        return
    }

    const userId = await sessions.userId(token)

    if (!userId) {
        res.status(401).json({ error: "auth_required" })
        return
    }

    res.locals.userId = userId
    res.locals.token = token
    next()
}

/**
 * User id stored by requireUser.
 */
export const currentUserId = (res: Response): string => {
    return String(res.locals.userId)
}
