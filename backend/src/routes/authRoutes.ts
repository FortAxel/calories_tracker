/**
 * Auth HTTP routes, mounted at /api/auth.
 * @author Axel Fortunato
 */

import { Router } from "express";
import {
    deleteAccountController,
    deleteSession,
    getExport,
    getMe,
    patchMe,
    patchPassword,
    postLogin,
    postRegister,
} from "../controllers/authController.js";
import { requireUser } from "../middlewares/userMiddleware.js";

export const authRouter = Router()

/**
 * POST /register.
 * { mail, password, confirm, firstName, lastName, birthDate }
 * @see postRegister
 */
authRouter.post("/register", (req, res, next): void => {
    postRegister(req, res).catch(next)
})

/**
 * POST /login.
 * { mail, password }
 * @see postLogin
 */
authRouter.post("/login", (req, res, next): void => {
    postLogin(req, res).catch(next)
})

/**
 * DELETE /session. requireUser runs first.
 * @see deleteSession
 */
authRouter.delete("/session", requireUser, (req, res, next): void => {
    deleteSession(req, res).catch(next)
})

/**
 * GET /me. requireUser runs first.
 * @see getMe
 */
authRouter.get("/me", requireUser, (req, res, next): void => {
    getMe(req, res).catch(next)
})

/**
 * PATCH /me. requireUser runs first.
 * { mail, firstName, lastName, birthDate }
 * @see patchMe
 */
authRouter.patch("/me", requireUser, (req, res, next): void => {
    patchMe(req, res).catch(next)
})

/**
 * PATCH /password. requireUser runs first.
 * { currentPassword, password, confirm }
 * @see patchPassword
 */
authRouter.patch("/password", requireUser, (req, res, next): void => {
    patchPassword(req, res).catch(next)
})

/**
 * GET /export. requireUser runs first.
 * @see getExport
 */
authRouter.get("/export", requireUser, (req, res, next): void => {
    getExport(req, res).catch(next)
})

/**
 * DELETE /account. requireUser runs first.
 * { password }
 * @see deleteAccountController
 */
authRouter.delete("/account", requireUser, (req, res, next): void => {
    deleteAccountController(req, res).catch(next)
})
