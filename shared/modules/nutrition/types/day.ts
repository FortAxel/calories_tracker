/**
 * A day and a history row as the API sends them.
 * @author Axel Fortunato
 */

import type { Counted } from "./macronutrients.js"
import type { Meal } from "./meal.js"
import type { Objective, Rating } from "./objective.js"

export interface Day {
    date: string,
    today: boolean,
    meals: Meal[],
    eaten: Counted,
    objective: Objective,
    fill: Counted,
    rating: Rating,
    gap: number,
}

export interface DaySummary {
    date: string,
    today: boolean,
    mealCount: number,
    eatenKcal: number,
    targetKcal: number,
    rating: Rating,
    gap: number,
}
