/**
 * Process configuration loaded from the environment.
 * @author Axel Fortunato
 */

export interface MysqlConfig {
    host: string,
    port: number,
    user: string,
    password: string,
    database: string,
}

export interface Config {
    port: number,
    passwordPepper: string,
    databaseUrl: string,
    mysql: MysqlConfig,
}
