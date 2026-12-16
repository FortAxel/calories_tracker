import { Meal } from "./meal.js";
import { Objective } from "./objective.js";

export interface NutritionDay {
    id: string,
    date: Date,
    meals: Meal[],
    objective: Objective
}
