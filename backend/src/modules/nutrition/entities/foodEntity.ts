/**
 * In-memory food. update writes name, image, or macros through the repository.
 * @author Axel Fortunato
 */

import type { Macronutrients } from "shared/modules/nutrition/types/macronutrients.js";
import type { Food, FoodUpdate } from "../types/food.js";

export class FoodEntity implements Food {
    constructor(
        private state: Food,
        private readonly write: (state: Food) => Promise<void>,
    ) {}

    get id(): string { return this.state.id }
    get name(): string { return this.state.name }
    get imageUrl(): URL { return this.state.imageUrl }
    get macroPer100g(): Macronutrients { return this.state.macroPer100g }

    /**
     * Persists a name, image, or macro patch.
     * @see updateFood
     */
    update = async (patch: FoodUpdate): Promise<void> => {
        const next = { ...this.state, ...patch }

        await this.write(next)
        this.state = next
    }
}
