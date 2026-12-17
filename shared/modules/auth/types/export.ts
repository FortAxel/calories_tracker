/**
 * The JSON file downloaded from GET /api/auth/export.
 * @author Axel Fortunato
 */

import type { Account } from "./account.js"
import type { Food } from "../../nutrition/types/food.js"
import type { Objective } from "../../nutrition/types/objective.js"

/** One food line in an exported meal. The eaten totals are not included. */
export interface ExportMealItem {
    food: Food,
    grams: number,
}

/** A meal in the export file. */
export interface ExportMeal {
    id: string,
    items: ExportMealItem[],
}

/** One day in the export file, with the objective it had. */
export interface ExportDay {
    date: string,
    objective: Objective,
    meals: ExportMeal[],
}

export interface AccountExport {
    account: Account,
    foods: Food[],
    days: ExportDay[],
}
