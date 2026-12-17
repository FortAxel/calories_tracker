/**
 * Nutrition API calls for the home: today, history, meals, foods, and objectives.
 * @author Axel Fortunato
 */

import type { Macros } from "shared/modules/nutrition/types/macronutrients";
import type { Day, DaySummary } from "shared/modules/nutrition/types/day";
import type { Food } from "shared/modules/nutrition/types/food";
import type { ItemInput } from "shared/modules/nutrition/types/meal";
import { api } from "./api.ts";

/** GET /api/nutrition/today. @see getTodayController @returns {Promise<Day>} */
export const getToday = (): Promise<Day> => api<Day>("/api/nutrition/today");

/** GET /api/nutrition/days. @see getHistoryController @returns {Promise<DaySummary[]>} */
export const getHistory = (): Promise<DaySummary[]> => api<DaySummary[]>("/api/nutrition/days");

/** GET /api/nutrition/days/:date. @see getDayController @param date YYYY-MM-DD. @returns {Promise<Day>} */
export const getDay = (date: string): Promise<Day> => api<Day>(`/api/nutrition/days/${date}`);

/** GET /api/nutrition/foods. @see getFoodsController @returns {Promise<Food[]>} */
export const getFoods = (): Promise<Food[]> => api<Food[]>("/api/nutrition/foods");

/** POST /api/nutrition/foods. @see postFoodController @returns {Promise<Food>} */
export const createFood = (input: { name: string; imageUrl: string; macroPer100g: Macros }): Promise<Food> =>
  api<Food>("/api/nutrition/foods", { method: "POST", body: JSON.stringify(input) });

/** PATCH /api/nutrition/foods/:id. @see patchFoodController @returns {Promise<Food>} */
export const updateFood = (id: string, input: { name: string; imageUrl: string; macroPer100g: Macros }): Promise<Food> =>
  api<Food>(`/api/nutrition/foods/${id}`, { method: "PATCH", body: JSON.stringify(input) });

/** DELETE /api/nutrition/foods/:id. Returns the remaining foods. @see deleteFoodController @param id Food id. @returns {Promise<Food[]>} */
export const deleteFood = (id: string): Promise<Food[]> => api<Food[]>(`/api/nutrition/foods/${id}`, { method: "DELETE" });

/** POST /api/nutrition/meals. @param date YYYY-MM-DD. @see postMealController @returns {Promise<Day>} */
export const addMeal = (date: string, items: ItemInput[]): Promise<Day> =>
  api<Day>("/api/nutrition/meals", {
    method: "POST",
    body: JSON.stringify({ date, items }),
  });

/** PATCH /api/nutrition/meals/:id. @see patchMealController @returns {Promise<Day>} */
export const updateMeal = (id: string, items: ItemInput[]): Promise<Day> =>
  api<Day>(`/api/nutrition/meals/${id}`, { method: "PATCH", body: JSON.stringify({ items }) });

/** DELETE /api/nutrition/meals/:id. @see deleteMealController @param id Meal id. @returns {Promise<Day>} */
export const removeMeal = (id: string): Promise<Day> => api<Day>(`/api/nutrition/meals/${id}`, { method: "DELETE" });

/** PUT /api/nutrition/objective. @see putObjectiveController @returns {Promise<Day>} */
export const saveObjective = (kcal: number, macros: Macros, veryGoodRate: number, goodRate: number): Promise<Day> =>
  api<Day>("/api/nutrition/objective", {
    method: "PUT",
    body: JSON.stringify({ kcal, macros, veryGoodRate, goodRate }),
  });

/** @param raw Typed text. @param max Upper bound. @returns {number | null} Empty means no objective (0). A number must sit between 0 and max. */
export const optionalAmount = (raw: string, max: number): number | null => {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") return 0;

  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0 || value > max) return null;

  return Math.round(value * 10) / 10;
};

/** @param raw Typed text. @returns {number | null} A filled number. Empty is missing, and 0 is a real value. */
export const requiredAmount = (raw: string): number | null => {
  const trimmed = raw.trim().replace(",", ".");
  if (trimmed === "") return null;

  const value = Number(trimmed);
  if (!Number.isFinite(value) || value < 0) return null;

  return value;
};

/** @param amount Label grams. @param portion Portion grams. @returns {number | null} Stored per 100 g. Above 1000 g is rejected. */
export const per100g = (amount: number, portion: number): number | null => {
  if (!(portion > 0)) return null;

  const scaled = Math.round((amount * 100 / portion) * 10) / 10;
  if (!Number.isFinite(scaled) || scaled > 1000) return null;

  return scaled;
};
