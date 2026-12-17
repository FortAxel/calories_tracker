/**
 * Browser token for the API session.
 * @author Axel Fortunato
 */

const TOKEN_KEY = "tempo.token";

/** @returns {string | null} Reads the stored API token. */
export const readToken = (): string | null => localStorage.getItem(TOKEN_KEY);

/** Stores the API token. Used by App when a session opens. @param token Session token. @returns {void} */
export const saveToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

/** Drops the stored API token. @returns {void} */
export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};
