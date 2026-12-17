/**
 * Maps a stored objective row to the domain objective.
 * @author Axel Fortunato
 */

import type { Objective } from "shared/modules/nutrition/types/objective.js";

/** Objective columns stored on a user and on a nutrition day. */
export interface ObjectiveRow {
    objectiveKcal: number,
    objectiveCarbs: number,
    objectiveProteins: number,
    objectiveFats: number,
    veryGoodRate: number,
    goodRate: number,
}

/** @param row Stored objective columns. @returns {Objective} Shared by UserRepository and DayRepository. */
export const objectiveOf = (row: ObjectiveRow): Objective => ({
    kcal: row.objectiveKcal,
    macros: {
        carbs: row.objectiveCarbs,
        proteins: row.objectiveProteins,
        fats: row.objectiveFats,
    },
    veryGoodRate: row.veryGoodRate,
    goodRate: row.goodRate,
})
