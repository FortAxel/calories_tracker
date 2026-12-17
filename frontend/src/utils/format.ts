/**
 * French number and day labels shared by the day and history pages.
 * @author Axel Fortunato
 */

import { t } from "../i18n.ts";

/** @param value Kilocalories. @returns {string} */
export const kcalText = (value: number): string => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(value);
/** @param value Grams. @returns {string} */
export const gramText = (value: number): string => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(value);

/** @param date YYYY-MM-DD. @param today True for the current day. @returns {string} */
export const dayTitle = (date: string, today: boolean): string => {
  if (today) return t("day.today");
  if (date === shiftDay(dateKey(new Date()), 1)) return t("day.tomorrow");

  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

const pad = (value: number): string => String(value).padStart(2, "0");

/** @param date A calendar date. @returns {string} YYYY-MM-DD. */
export const dateKey = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** @param date YYYY-MM-DD. @param by Days to add. @returns {string} */
export const shiftDay = (date: string, by: number): string => {
  const [year, month, day] = date.split("-").map(Number);
  return dateKey(new Date(year, month - 1, day + by));
};

/** kcal of macros: 4 per gram of carbs and proteins, 9 per gram of fat. */
/** @param macros Grams. @returns {number} */
export const kcalOf = (macros: { carbs: number; proteins: number; fats: number }): number => macros.carbs * 4 + macros.proteins * 4 + macros.fats * 9;

/** The three macros in display order; `key` is also their icon and color name. */
export const MACROS = [
  { key: "carbs", label: "day.carbs" },
  { key: "proteins", label: "day.proteins" },
  { key: "fats", label: "day.fats" },
] as const;
