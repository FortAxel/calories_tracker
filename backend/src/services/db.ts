/**
 * Shared MySQL client and the unique-constraint check.
 * @author Axel Fortunato
 */

import { readFileSync } from "node:fs"
import path from "node:path"
import mysql from "@prisma/orm-mysql/runtime"
import { contractFromJson } from "@prisma/orm-mysql/static"
import type { Contract } from "../prisma/contract"
import { getConfig } from "./config"

const contract = contractFromJson<Contract>(JSON.parse(readFileSync(path.join(__dirname, "../prisma/contract.json"), "utf8")))

type Client = ReturnType<typeof mysql<Contract>>

let client: Client | undefined

/** Returns the shared client, opening it on first use. */
export const db = (): Client => {
    if (!client) client = mysql({ contract, url: getConfig().databaseUrl })

    return client
}

/** Closes the shared client. */
export const closeDb = async (): Promise<void> => {
    if (!client) return

    await client.close()
    client = undefined
}

/**
 * True when the error is a unique-constraint failure.
 * Shared by UserRepository and DayRepository.
 */
export const isDuplicate = (error: unknown): boolean => {
    if (typeof error !== "object" || error === null) return false
    if ("sqlState" in error && error.sqlState === "23505") return true
    if ("errno" in error && error.errno === 1062) return true

    return "cause" in error && isDuplicate(error.cause)
}
