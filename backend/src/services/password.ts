/**
 * Hashes and checks passwords with the configured pepper.
 * @author Axel Fortunato
 */

import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getConfig } from "./config.js";

const KEY_LEN = 32

/** Salt and hash stored for one password. */
export interface PasswordHash {
    salt: string,
    hash: string,
}

/**
 * Hashes a password.
 * Shared by UserRepository when a user is created or updated.
 * @param password Plain password.
 * @param salt Stored salt, or a new one when omitted.
 * @returns {PasswordHash}
 */
export const hashPassword = (password: string, salt: string = randomBytes(16).toString("hex")): PasswordHash => {
    const hash = scryptSync(`${password}${getConfig().passwordPepper}`, salt, KEY_LEN).toString("hex")

    return { salt, hash }
}

/**
 * Checks a password against a stored salt and hash.
 * @see getByCredentials
 */
export const checkPassword = (password: string, salt: string, hash: string): boolean => {
    const next = scryptSync(`${password}${getConfig().passwordPepper}`, salt, KEY_LEN)
    const prev = Buffer.from(hash, "hex")

    return prev.length === next.length && timingSafeEqual(prev, next)
}
