/**
 * Totals nutrition macros and rates a day.
 * @author Axel Fortunato
 */

import type { Counted, Macronutrients } from "shared/modules/nutrition/types/macronutrients.js";
import type { Objective, Rating, RatingResult } from "shared/modules/nutrition/types/objective.js";

const round1 = (value: number): number => Math.round(value * 10) / 10

/** @param macros Grams of carbs, proteins, and fats. @returns {number} */
export const kcalOf = (macros: Macronutrients): number => macros.proteins * 4 + macros.carbs * 4 + macros.fats * 9

/** @returns {Macronutrients} */
export const emptyMacros = (): Macronutrients => ({ carbs: 0, proteins: 0, fats: 0 })

/** @param total Running total, mutated. @param extra Grams to add. @returns {void} */
export const addMacros = (total: Macronutrients, extra: Macronutrients): void => {
    total.carbs += extra.carbs
    total.proteins += extra.proteins
    total.fats += extra.fats
}

/** @param macros Per 100 g. @param grams Eaten weight. @returns {Macronutrients} */
export const scale = (macros: Macronutrients, grams: number): Macronutrients => ({
    carbs: macros.carbs * grams / 100,
    proteins: macros.proteins * grams / 100,
    fats: macros.fats * grams / 100,
})

/** @param macros Eaten grams. @returns {Counted} */
export const eatenJson = (macros: Macronutrients): Counted => ({
    carbs: round1(macros.carbs),
    proteins: round1(macros.proteins),
    fats: round1(macros.fats),
    kcal: Math.round(kcalOf(macros)),
})

/** @param eaten Eaten grams. @param objective The day's targets. @returns {Counted} */
export const fillOf = (eaten: Macronutrients, objective: Objective): Counted => ({
    carbs: objective.macros.carbs <= 0 ? 0 : eaten.carbs / objective.macros.carbs,
    proteins: objective.macros.proteins <= 0 ? 0 : eaten.proteins / objective.macros.proteins,
    fats: objective.macros.fats <= 0 ? 0 : eaten.fats / objective.macros.fats,
    kcal: objective.kcal <= 0 ? 0 : kcalOf(eaten) / objective.kcal,
})

const gapOf = (eaten: number, target: number): number | null =>
    target <= 0 ? null : (Math.abs(eaten - target) / target) * 100

/**
 * veryGood or good only when every set target is inside its threshold. The returned gap is the kcal one.
 * @param eaten Eaten grams.
 * @param objective The day's targets.
 * @returns {RatingResult}
 */
export const rate = (eaten: Macronutrients, objective: Objective): RatingResult => {
    const gaps = [
        gapOf(kcalOf(eaten), objective.kcal),
        gapOf(eaten.carbs, objective.macros.carbs),
        gapOf(eaten.proteins, objective.macros.proteins),
        gapOf(eaten.fats, objective.macros.fats),
    ].filter((gap): gap is number => gap !== null)
    const worst = gaps.length === 0 ? 100 : Math.max(...gaps)
    const rating: Rating = worst <= objective.veryGoodRate ? "veryGood" : worst <= objective.goodRate ? "good" : "mid"
    const kcalGap = objective.kcal <= 0 ? 100 : (Math.abs(kcalOf(eaten) - objective.kcal) / objective.kcal) * 100

    return { rating, gap: round1(kcalGap) }
}
