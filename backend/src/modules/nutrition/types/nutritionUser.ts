import { NutritionDay } from "./nutritionDay.js";
import { Objective } from "./objective.js";

export interface NutritionUser {
    nutritionDays: NutritionDay[],
    objective: Objective
}
