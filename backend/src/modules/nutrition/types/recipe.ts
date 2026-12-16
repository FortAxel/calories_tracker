import { Macronutrients } from "./macronutrients.js";

export interface Recipe {
    id: string,
    name: string,
    imageUrl: URL,
    macroPer100g: Macronutrients
}
