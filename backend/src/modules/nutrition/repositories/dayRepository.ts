/**
 * Reads and inserts nutrition days, and opens a day that can save its objective.
 * @author Axel Fortunato
 */

import { randomUUID } from "node:crypto";
import { db, isDuplicate } from "../../../services/db.js";
import { DayEntity } from "../entities/dayEntity.js";
import type { NutritionDay } from "../types/nutritionDay.js";
import type { Objective } from "shared/modules/nutrition/types/objective.js";
import { dayKey } from "../utils/day.js";
import { objectiveOf } from "../utils/objective.js";

const writeDay = async (state: NutritionDay): Promise<void> => {
    await db().orm.NutritionDay.where({ id: state.id }).update({
        objectiveKcal: state.objective.kcal,
        objectiveCarbs: state.objective.macros.carbs,
        objectiveProteins: state.objective.macros.proteins,
        objectiveFats: state.objective.macros.fats,
        veryGoodRate: state.objective.veryGoodRate,
        goodRate: state.objective.goodRate,
    })
}

/**
 * Day entity whose update writes the objective row.
 * @param state Day to wrap.
 * @returns {DayEntity}
 */
export const openDay = (state: NutritionDay): DayEntity => new DayEntity(state, writeDay)

/** A stored day row: who owns it, when it was, and the objective copied that day. */
export interface StoredDay {
    userId: string,
    id: string,
    eatenOn: string,
    objective: Objective,
}

export class DayRepository {
    /**
     * Loads stored days.
     * Shared by the nutrition service and UserRepository.
     * @param userId Limit to one user when set.
     * @returns {Promise<StoredDay[]>}
     */
    load = async (userId?: string): Promise<StoredDay[]> => {
        const rows = userId
            ? await db().orm.NutritionDay.where({ userId }).all()
            : await db().orm.NutritionDay.all()

        return rows.map((row) => ({
            userId: row.userId,
            id: row.id,
            eatenOn: dayKey(row.eatenOn),
            objective: objectiveOf(row),
        }))
    }

    /**
     * True when that day row already exists.
     * Used by the nutrition service before insert.
     */
    find = async (userId: string, eatenOn: string): Promise<boolean> => {
        const row = await db().orm.NutritionDay.where({ userId, eatenOn }).select("id").first()

        return row !== null
    }

    /**
     * Inserts a day, and ignores a duplicate date.
     * Used by the nutrition service when a day must be kept.
     */
    insert = async (userId: string, eatenOn: string, objective: Objective): Promise<void> => {
        try {
            await db().orm.NutritionDay.create({
                id: randomUUID(),
                userId,
                eatenOn,
                objectiveKcal: objective.kcal,
                objectiveCarbs: objective.macros.carbs,
                objectiveProteins: objective.macros.proteins,
                objectiveFats: objective.macros.fats,
                veryGoodRate: objective.veryGoodRate,
                goodRate: objective.goodRate,
            })
        } catch (error) {
            if (!isDuplicate(error)) throw error
        }
    }
}
