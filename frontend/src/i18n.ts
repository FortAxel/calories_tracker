/**
 * French copy and the text shown for an API error code.
 * @author Axel Fortunato
 */

import fr from "./locales/fr.json";
import { ApiError } from "./services/api.ts";

const catalogs = { fr } as const;

export type Locale = keyof typeof catalogs;

// Add a locale file next to fr.json, then register it in catalogs.
export const locale: Locale = "fr";

const read = (key: string): string | undefined => {
  let node: unknown = catalogs[locale];

  for (const part of key.split(".")) {
    if (!node || typeof node !== "object" || !(part in node)) return undefined;
    node = (node as Record<string, unknown>)[part];
  }

  return typeof node === "string" ? node : undefined;
};

/** Looks up a dotted key in the active catalog. Returns the key when it is missing. */
export const t = (key: string): string => read(key) ?? key;

/** Text for an ApiError code, a network failure, or an unknown error. */
export const errorText = (error: unknown): string => {
  const code = error instanceof ApiError ? error.code : error instanceof TypeError ? "network" : "unknown";

  return read(`error.${code}`) ?? read("error.unknown") ?? code;
};
