import mysql from "mysql2/promise";
import { getConfig } from "./config.js";

let pool: mysql.Pool | undefined

export function db() {
    if (!pool) {
        const { mysql: cfg } = getConfig()
        pool = mysql.createPool({
            host: cfg.host,
            port: cfg.port,
            user: cfg.user,
            password: cfg.password,
            database: cfg.database,
            connectionLimit: 10,
            allowPublicKeyRetrieval: true,
        })
    }
    return pool
}

export async function initDb() {
    const connection = db()
    await connection.query(`create table if not exists users (
        id char(36) not null primary key,
        mail varchar(255) not null unique,
        password_hash char(64) not null,
        password_salt char(32) not null
    )`)
    await connection.query(`create table if not exists sessions (
        token char(64) not null primary key,
        user_id char(36) not null,
        foreign key (user_id) references users (id)
    )`)
}
