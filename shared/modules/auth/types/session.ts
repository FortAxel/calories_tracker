/**
 * Token plus the account returned by login and register.
 * @author Axel Fortunato
 */

import type { Account } from "./account.js"

export interface Session {
    token: string,
    user: Account,
}
