import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type Config = {
    port: number,
    passwordPepper: string,
    mysql: {
        host: string,
        port: number,
        user: string,
        password: string,
        database: string,
    },
}

let current: Config | undefined

function loadEnvFile() {
    const file = path.join(__dirname, "..", "..", ".env")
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

function required(name: string): string {
    const value = process.env[name]
    if (!value) throw new Error(`Variable manquante : ${name}`)
    return value
}

export function getConfig(): Config {
    if (current) return current
    loadEnvFile()
    const port = Number(process.env.PORT ?? 3000)
    if (!Number.isInteger(port) || port <= 0) throw new Error("PORT invalide")
    const mysqlPort = Number(process.env.MYSQL_PORT ?? 3306)
    if (!Number.isInteger(mysqlPort) || mysqlPort <= 0) throw new Error("MYSQL_PORT invalide")
    current = {
        port,
        passwordPepper: required("PASSWORD_PEPPER"),
        mysql: {
            host: process.env.MYSQL_HOST ?? "127.0.0.1",
            port: mysqlPort,
            user: required("MYSQL_USER"),
            password: required("MYSQL_PASSWORD"),
            database: required("MYSQL_DATABASE"),
        },
    }
    return current
}
