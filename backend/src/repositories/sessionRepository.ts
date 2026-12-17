/**
 * Creates, deletes, and looks up session rows.
 * @author Axel Fortunato
 */

import { db } from "../services/db.js";

export class SessionRepository {
    /**
     * Stores a session token.
     * Shared by registerAccount and loginAccount.
     */
    add = async (token: string, userId: string): Promise<void> => {
        await db().orm.Session.create({ token, userId })
    }

    /**
     * Deletes a session token.
     * @see logoutAccount
     */
    remove = async (token: string): Promise<void> => {
        await db().orm.Session.where({ token }).delete()
    }

    /**
     * Resolves the user id for a token.
     * @see requireUser
     */
    userId = async (token: string): Promise<string | null> => {
        const session = await db().orm.Session.where({ token }).select("userId").first()

        return session?.userId ?? null
    }
}
