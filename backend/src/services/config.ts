/**
 * Loads .env once and exposes the process configuration.
 * @author Axel Fortunato
 */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Config } from "../types/config";

let current: Config | undefined

const loadEnvFile = (): void => {
    const file = path.join(__dirname, "..", "..", "..", ".env")
    if (!existsSync(file)) return

    for (const line of readFileSync(file, "utf8").split("\n")) {
        const trimmed = line.trim()
        if (!trimmed || trimmed.startsWith("#")) continue

        const eq = trimmed.indexOf("=")
        if (eq === -1) continue

        const key = trimmed.slice(0, eq).trim()
        let value = trimmed.slice(eq + 1).trim()

        if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.slice(1, -1)
        }

        if (process.env[key] === undefined) process.env[key] = value
    }
}

const required = (name: string): string => {
    const value = process.env[name]
    if (!value) throw new Error(`Missing variable: ${name}`)

    return value
}

/**
 * Returns the cached config.
 * Shared by the server, the database, and password hashing.
 */
export const getConfig = (): Config => {
    if (current) return current

    loadEnvFile()

    const port = Number(process.env.PORT ?? 3000)
    if (!Number.isInteger(port) || port <= 0) throw new Error("Invalid PORT")

    const mysqlPort = Number(process.env.MYSQL_PORT ?? 3306)
    if (!Number.isInteger(mysqlPort) || mysqlPort <= 0) throw new Error("Invalid MYSQL_PORT")

    const mysql = {
        host: process.env.MYSQL_HOST ?? "127.0.0.1",
        port: mysqlPort,
        user: required("MYSQL_USER"),
        password: required("MYSQL_PASSWORD"),
        database: required("MYSQL_DATABASE"),
    }

    current = {
        port,
        passwordPepper: required("PASSWORD_PEPPER"),
        databaseUrl: `mysql://${encodeURIComponent(mysql.user)}:${encodeURIComponent(mysql.password)}@${mysql.host}:${mysql.port}/${mysql.database}?allowPublicKeyRetrieval=true`,
        mysql,
    }

    return current
}
