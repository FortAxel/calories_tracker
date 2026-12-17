/**
 * Auth API calls and the same checks the API runs before the service.
 * The 13-year rule matches the auth service.
 * @author Axel Fortunato
 */

import type { Account } from "shared/modules/auth/types/account";
import type { AccountExport } from "shared/modules/auth/types/export";
import type { Session } from "shared/modules/auth/types/session";
import { api } from "./api.ts";

const mailOk = (mail: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) && mail.length <= 255;
const passwordOk = (password: string): boolean => password.length >= 8 && password.length <= 72;
const nameOk = (value: string): boolean => value.length >= 1 && value.length <= 80;

const isDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
};

const ageYears = (birthDate: string, today: Date = new Date()): number => {
  const [year, month, day] = birthDate.split("-").map(Number);
  let age = today.getFullYear() - year;
  const monthIndex = month - 1;

  if (today.getMonth() < monthIndex || (today.getMonth() === monthIndex && today.getDate() < day)) age -= 1;

  return age;
};

/** Same email and password checks as postLogin. */
export const credentialError = (mail: string, password: string): string | null => {
  if (!mailOk(mail)) return "invalid_email";
  if (!passwordOk(password)) return "password_length";

  return null;
};

export type RegisterInput = {
  mail: string;
  password: string;
  confirm: string;
  firstName: string;
  lastName: string;
  birthDate: string;
};

/** Shape checks plus the 13-year rule, before postRegister. */
export const registerError = (input: RegisterInput): string | null => {
  const code = credentialError(input.mail, input.password);
  if (code) return code;
  if (input.password !== input.confirm) return "password_mismatch";
  if (!nameOk(input.firstName) || !nameOk(input.lastName)) return "invalid_name";
  if (!isDate(input.birthDate)) return "invalid_birth_date";
  if (ageYears(input.birthDate) < 13) return "too_young";

  return null;
};

/** Shape checks for patchMe. Age is checked again here. */
export const profileError = (input: Omit<RegisterInput, "password" | "confirm">): string | null => {
  if (!mailOk(input.mail)) return "invalid_email";
  if (!nameOk(input.firstName) || !nameOk(input.lastName)) return "invalid_name";
  if (!isDate(input.birthDate)) return "invalid_birth_date";
  if (ageYears(input.birthDate) < 13) return "too_young";

  return null;
};

/** Shape checks for patchPassword. */
export const passwordChangeError = (currentPassword: string, password: string, confirm: string): string | null => {
  if (!passwordOk(currentPassword) || !passwordOk(password)) return "password_length";
  if (password !== confirm) return "password_mismatch";

  return null;
};

/** POST /api/auth/register. @see postRegister @param input Register fields. @returns {Promise<Session>} */
export const register = (input: RegisterInput): Promise<Session> =>
  api<Session>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });

/** POST /api/auth/login. @see postLogin @param mail Account mail. @param password Plain password. @returns {Promise<Session>} */
export const login = (mail: string, password: string): Promise<Session> =>
  api<Session>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ mail, password }),
  });

/** DELETE /api/auth/session. @see deleteSession @returns {Promise<void>} */
export const logout = (): Promise<void> => api<void>("/api/auth/session", { method: "DELETE" });

/** GET /api/auth/me. @see getMe @returns {Promise<Account>} */
export const me = (): Promise<Account> => api<Account>("/api/auth/me");

/** PATCH /api/auth/me. @see patchMe @returns {Promise<Account>} */
export const updateProfile = (input: Omit<RegisterInput, "password" | "confirm">): Promise<Account> =>
  api<Account>("/api/auth/me", {
    method: "PATCH",
    body: JSON.stringify(input),
  });

/** PATCH /api/auth/password. @see patchPassword @returns {Promise<void>} */
export const updatePassword = (currentPassword: string, password: string, confirm: string): Promise<void> =>
  api<void>("/api/auth/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, password, confirm }),
  });

/** GET /api/auth/export. @see getExport @returns {Promise<AccountExport>} */
export const exportData = (): Promise<AccountExport> => api<AccountExport>("/api/auth/export");

/** DELETE /api/auth/account. @see deleteAccountController @param password Current password. @returns {Promise<void>} */
export const removeAccount = (password: string): Promise<void> =>
  api<void>("/api/auth/account", {
    method: "DELETE",
    body: JSON.stringify({ password }),
  });
