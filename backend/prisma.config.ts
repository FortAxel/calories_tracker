import { config as loadEnv } from "dotenv"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig as ormConfig } from "@prisma/orm-mysql/config"
import { definePrismaConfig } from "prisma/config"

loadEnv({ path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.env") })

const user = process.env.MYSQL_USER
const password = process.env.MYSQL_PASSWORD
const database = process.env.MYSQL_DATABASE
const host = process.env.MYSQL_HOST ?? "127.0.0.1"
const port = process.env.MYSQL_PORT ?? "3306"
const connection = user && password && database
    ? `mysql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}?allowPublicKeyRetrieval=true`
    : undefined

export default definePrismaConfig({
    orm: ormConfig({
        contract: "./src/prisma/contract.prisma",
        ...(connection === undefined ? {} : { db: { connection } }),
    }),
})
