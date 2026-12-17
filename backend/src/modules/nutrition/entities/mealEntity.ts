/**
 * In-memory meal. update replaces its items through the repository.
 * @author Axel Fortunato
 */

import type { Meal, MealUpdate } from "../types/meal.js";

export class MealEntity implements Meal {
    constructor(
        private state: Meal,
        private readonly write: (state: Meal) => Promise<void>,
    ) {}

    get id(): string { return this.state.id }
    get items(): Meal["items"] { return this.state.items }

    /**
     * Persists a new item list.
     * @see updateMeal
     */
    update = async (patch: MealUpdate): Promise<void> => {
        const next = { ...this.state, ...patch }

        await this.write(next)
        this.state = next
    }
}
