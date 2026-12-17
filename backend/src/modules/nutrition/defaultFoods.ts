/**
 * Foods copied onto each account. The owner can edit or delete them like any other food.
 * Macros are grams per 100 g. Pasta and rice are cooked.
 * @author Axel Fortunato
 */

import type { Macronutrients } from "shared/modules/nutrition/types/macronutrients.js";
import { FoodRepository } from "./repositories/foodRepository.js";

/** Same placeholder as the food form, so the avatar shows the initial. */
const PLACEHOLDER = "https://example.com/tempo-food"

const DEFAULTS: { name: string, macroPer100g: Macronutrients }[] = [
    { name: "Pâtes", macroPer100g: { carbs: 25, proteins: 5, fats: 1.1 } },
    { name: "Riz", macroPer100g: { carbs: 28, proteins: 2.7, fats: 0.3 } },
    { name: "Pain", macroPer100g: { carbs: 49, proteins: 9, fats: 3.2 } },
    { name: "Lait demi-écrémé", macroPer100g: { carbs: 4.8, proteins: 3.4, fats: 1.6 } },
    { name: "Yaourt nature", macroPer100g: { carbs: 4.7, proteins: 3.8, fats: 1 } },
    { name: "Poulet", macroPer100g: { carbs: 0, proteins: 31, fats: 3.6 } },
    { name: "Œuf", macroPer100g: { carbs: 0.7, proteins: 13, fats: 10.6 } },
    { name: "Saumon", macroPer100g: { carbs: 0, proteins: 20, fats: 13 } },
    { name: "Pomme", macroPer100g: { carbs: 14, proteins: 0.3, fats: 0.2 } },
    { name: "Banane", macroPer100g: { carbs: 23, proteins: 1.1, fats: 0.3 } },
]

const foods = new FoodRepository()

/** @param userId Account that receives the foods. @param taken Names already stored for that account. @returns {Promise<void>} */
export const seedDefaultFoods = async (userId: string, taken: ReadonlySet<string> = new Set()): Promise<void> => {
    const imageUrl = new URL(PLACEHOLDER)

    for (const food of DEFAULTS) {
        if (taken.has(food.name)) continue

        await foods.add(userId, { name: food.name, imageUrl, macroPer100g: food.macroPer100g })
    }
}
