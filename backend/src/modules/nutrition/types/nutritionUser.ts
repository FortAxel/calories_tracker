/**
 * A user's nutrition profile: current objective, own foods, and days.
 * @author Axel Fortunato
 */

import { Food } from "./food";
import { NutritionDay } from "./nutritionDay";
import type { Objective } from "shared/modules/nutrition/types/objective.js";

export interface NutritionUser {
    nutritionDays: NutritionDay[],
    foods: Food[],
    objective: Objective
}
