/**
 * Checks auth requests and calls the auth service.
 * Age is not decided here.
 * @author Axel Fortunato
 */

import type { Request, Response } from "express";
import { currentUserId } from "../middlewares/userMiddleware.js";
import {
    changePassword,
    deleteAccount,
    exportAccount,
    findAccount,
    loginAccount,
    logoutAccount,
    registerAccount,
    updateAccount,
} from "../services/authService.js";
import {
    AccountExportPresenter,
    AccountPresenter,
    LoginDto,
    PasswordConfirmDto,
    PasswordDto,
    ProfileDto,
    RegisterDto,
    SessionPresenter,
} from "../types/user.js";
import { read } from "../validators/read.js";
import { makeSend } from "../utils/http.js";

const statuses: Record<string, number> = {
    invalid_email: 400,
    password_length: 400,
    password_mismatch: 400,
    invalid_name: 400,
    invalid_birth_date: 400,
    too_young: 400,
    email_taken: 409,
    invalid_credentials: 401,
    wrong_password: 401,
    auth_required: 401,
}

const send = makeSend(statuses)

/**
 * POST /register. RegisterDto checks mail, password, the repeated password, names, and the date shape.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see registerAccount
 */
export const postRegister = async (req: Request, res: Response): Promise<void> => {
    await send(res, 201, SessionPresenter, async () => {
        const dto = await read(RegisterDto, req.body)

        return registerAccount(dto)
    })
}

/**
 * POST /login. LoginDto checks the email and password length, then opens a session.
 * Rejects invalid_credentials when the account does not match.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see loginAccount
 */
export const postLogin = async (req: Request, res: Response): Promise<void> => {
    await send(res, 200, SessionPresenter, async () => {
        const dto = await read(LoginDto, req.body)

        return loginAccount(dto)
    })
}

/**
 * DELETE /session. Called after requireUser. Clears the session token.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see logoutAccount
 */
export const deleteSession = async (_req: Request, res: Response): Promise<void> => {
    await send(res, 204, null, () => logoutAccount(String(res.locals.token ?? "")))
}

/**
 * GET /me. Called after requireUser. Loads the current account.
 * Rejects auth_required when the account is missing.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see findAccount
 */
export const getMe = async (_req: Request, res: Response): Promise<void> => {
    await send(res, 200, AccountPresenter, async () => {
        return findAccount(currentUserId(res))
    })
}

/**
 * PATCH /me. Called after requireUser. ProfileDto checks mail, names, and the date shape.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see updateAccount
 */
export const patchMe = async (req: Request, res: Response): Promise<void> => {
    await send(res, 200, AccountPresenter, async () => {
        const dto = await read(ProfileDto, req.body)

        return updateAccount(currentUserId(res), dto)
    })
}

/**
 * PATCH /password. Called after requireUser. PasswordDto checks both new passwords and that they match.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see changePassword
 */
export const patchPassword = async (req: Request, res: Response): Promise<void> => {
    await send(res, 204, null, async () => {
        const dto = await read(PasswordDto, req.body)

        await changePassword(currentUserId(res), dto)
    })
}

/**
 * DELETE /account. Called after requireUser. PasswordConfirmDto requires a password of 8 to 72 characters.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see deleteAccount
 */
export const deleteAccountController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 204, null, async () => {
        const dto = await read(PasswordConfirmDto, req.body)

        await deleteAccount(currentUserId(res), dto)
    })
}

/**
 * GET /export. Called after requireUser. Returns the account and nutrition data.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see exportAccount
 */
export const getExport = async (_req: Request, res: Response): Promise<void> => {
    await send(res, 200, AccountExportPresenter, () => exportAccount(currentUserId(res)))
}
