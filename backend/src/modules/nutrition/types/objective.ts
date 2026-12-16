import { Macronutrients } from "./macronutrients.js";

export type Rating = "mid" | "good" | "veryGood"

export interface Objective {
    macros: Macronutrients,
    veryGoodRate: number,
    goodRate: number
}
