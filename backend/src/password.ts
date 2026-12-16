import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getConfig } from "./config.js";

const KEY_LEN = 32

export function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
    const hash = scryptSync(`${password}${getConfig().passwordPepper}`, salt, KEY_LEN).toString("hex")
    return { salt, hash }
}

export function checkPassword(password: string, salt: string, hash: string) {
    const next = scryptSync(`${password}${getConfig().passwordPepper}`, salt, KEY_LEN)
    const prev = Buffer.from(hash, "hex")
    return prev.length === next.length && timingSafeEqual(prev, next)
}
