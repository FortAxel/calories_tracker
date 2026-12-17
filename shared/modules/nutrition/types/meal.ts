/**
 * A meal as the API sends it, with the eaten totals already computed.
 * @author Axel Fortunato
 */

import type { Counted } from "./macronutrients.js"
import type { Food } from "./food.js"

export interface MealItem {
    food: Food,
    grams: number,
    eaten: Counted,
}

export interface Meal {
    id: string,
    items: MealItem[],
    eaten: Counted,
}

export interface ItemInput {
    foodId: string,
    grams: number,
}
