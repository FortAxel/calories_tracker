/**
 * Loads, inserts, and deletes meals with their items.
 * @author Axel Fortunato
 */

import { randomUUID } from "node:crypto";
import { db } from "../../../services/db.js";
import { dayKey } from "../utils/day.js";
import { MealEntity } from "../entities/mealEntity.js";
import type { Meal, MealInput, MealItem } from "../types/meal.js";

type FoodRow = { id: string, name: string, imageUrl: string, carbs: number, proteins: number, fats: number }

const toMeal = (row: { id: string, items: { grams: number, food: FoodRow }[] }): Meal => ({
    id: row.id,
    items: row.items.map((item) => ({
        grams: item.grams,
        food: {
            id: item.food.id,
            name: item.food.name,
            imageUrl: new URL(item.food.imageUrl),
            macroPer100g: { carbs: item.food.carbs, proteins: item.food.proteins, fats: item.food.fats },
        },
    })),
})

const insertItems = async (mealId: string, items: MealItem[]): Promise<void> => {
    await db().orm.MealItem.createAll(items.map((item) => ({
        id: randomUUID(),
        mealId,
        foodId: item.food.id,
        grams: item.grams,
    })))
}

// shortcut: no MySQL transaction in this Prisma release, so a crash between delete and insert empties the meal.
const writeMeal = (userId: string): (state: Meal) => Promise<void> => async (state: Meal): Promise<void> => {
    const found = await db().orm.Meal.where({ id: state.id, userId }).select("id").first()
    if (!found) throw new Error("unknown_meal")

    await db().orm.MealItem.where({ mealId: state.id }).deleteAndCount()
    await insertItems(state.id, state.items)
}

export type LoadedMeal = { userId: string, eatenOn: string, entity: MealEntity }

/**
 * Loads meals with their items and foods.
 * @param userId Limit to one user when set.
 * @returns {Promise<LoadedMeal[]>}
 */
export const loadMeals = async (userId?: string): Promise<LoadedMeal[]> => {
    const meals = userId ? db().orm.Meal.where({ userId }) : db().orm.Meal
    const rows = await meals.include("items", (items) => items.include("food")).all()

    return rows.map((row) => ({
        userId: row.userId,
        eatenOn: dayKey(row.eatenOn),
        entity: new MealEntity(toMeal(row), writeMeal(row.userId)),
    }))
}

export class MealRepository {
    /** @returns {Promise<MealEntity[]>} */
    getAll = async (): Promise<MealEntity[]> => (await loadMeals()).map((loaded) => loaded.entity)

    /**
     * Loads one user's meals.
     * @param userId Owner id.
     * @returns {Promise<MealEntity[]>}
     */
    getByUser = async (userId: string): Promise<MealEntity[]> => (await loadMeals(userId)).map((loaded) => loaded.entity)

    /**
     * Inserts a meal and its items on a date. The foods must already belong to the user.
     * @see addMeal
     */
    add = async (input: MealInput & { userId: string, eatenOn: string }): Promise<MealEntity> => {
        const id = randomUUID()
        await db().orm.Meal.create({ id, userId: input.userId, eatenOn: input.eatenOn })
        await insertItems(id, input.items)

        return new MealEntity({ id, items: input.items }, writeMeal(input.userId))
    }

    /**
     * Deletes a meal. Its items go with it (cascade).
     * @see removeMeal
     */
    remove = async (userId: string, mealId: string): Promise<boolean> => {
        const removed = await db().orm.Meal.where({ id: mealId, userId }).delete()

        return removed !== null
    }
}
