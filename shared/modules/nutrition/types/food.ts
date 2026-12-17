/**
 * A food as the API sends it. The stored food keeps its image as a URL.
 * @author Axel Fortunato
 */

import type { Macronutrients } from "./macronutrients.js"

export interface Food {
    id: string,
    name: string,
    imageUrl: string,
    macroPer100g: Macronutrients,
}
