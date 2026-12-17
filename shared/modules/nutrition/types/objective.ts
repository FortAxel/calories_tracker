/**
 * A day's targets and the rating those targets produce.
 * @author Axel Fortunato
 */

import type { Macronutrients } from "./macronutrients.js"

export type Rating = "mid" | "good" | "veryGood"

/** The note of a day: the band, and the kcal gap in percent. */
export interface RatingResult {
    rating: Rating,
    gap: number,
}

export interface Objective {
    kcal: number,
    macros: Macronutrients,
    veryGoodRate: number,
    goodRate: number,
}
