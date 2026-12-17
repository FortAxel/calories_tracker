/**
 * Shared JSON responder for controllers. A 204 sends no body.
 * @author Axel Fortunato
 */

import { plainToInstance, type ClassConstructor } from "class-transformer";
import type { Response } from "express";

/**
 * Writes a response. A 204 sends no body. Any other status presents `run` through its view class.
 */
export type Send = {
    (res: Response, status: number, view: null, run: () => Promise<void>): Promise<void>,
    <View extends object>(
        res: Response,
        status: number,
        view: ClassConstructor<View>,
        run: () => Promise<View | View[]>,
    ): Promise<void>,
}

/**
 * Maps a thrown error code to an HTTP status. The JSON body goes through plainToInstance.
 * @param statuses Error code to HTTP status.
 * @returns {Send}
 */
export const makeSend = (statuses: Record<string, number>): Send =>
    async (
        res: Response,
        status: number,
        view: ClassConstructor<object> | null,
        run: () => Promise<object | object[] | void>,
    ): Promise<void> => {
        try {
            const body = await run()
            if (view === null || body === undefined) {
                res.status(204).end()
                return
            }

            res.status(status).json(plainToInstance(view, body, { excludeExtraneousValues: true }))
        } catch (error) {
            const code = error instanceof Error ? statuses[error.message] : undefined
            if (code) {
                res.status(code).json({ error: error instanceof Error ? error.message : "server_error" })
                return
            }
            throw error
        }
    }
