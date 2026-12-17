/**
 * In-memory nutrition day. update writes the objective through the repository.
 * @author Axel Fortunato
 */

import type { NutritionDay, NutritionDayUpdate } from "../types/nutritionDay.js";

export class DayEntity implements NutritionDay {
    constructor(
        private state: NutritionDay,
        private readonly write: (state: NutritionDay) => Promise<void>,
    ) {}

    get id(): string { return this.state.id }
    get date(): Date { return this.state.date }
    get meals(): NutritionDay["meals"] { return this.state.meals }
    get objective(): NutritionDay["objective"] { return this.state.objective }

    /** Persists a new objective on this day. */
    update = async (patch: NutritionDayUpdate): Promise<void> => {
        const next = { ...this.state, meals: this.state.meals, objective: patch.objective }

        await this.write(next)
        this.state = next
    }
}
