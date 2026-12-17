/**
 * Lists and inserts foods.
 * @author Axel Fortunato
 */

import { randomUUID } from "node:crypto";
import { db } from "../../../services/db.js";
import { FoodEntity } from "../entities/foodEntity.js";
import type { Food, FoodInput } from "../types/food.js";

type FoodRow = { id: string, userId: string, name: string, imageUrl: string, carbs: number, proteins: number, fats: number }

const toFood = (row: FoodRow): Food => ({
    id: row.id,
    name: row.name,
    imageUrl: new URL(row.imageUrl),
    macroPer100g: { carbs: row.carbs, proteins: row.proteins, fats: row.fats },
})

const writeFood = (userId: string): (state: Food) => Promise<void> => async (state: Food): Promise<void> => {
    await db().orm.Food.where({ id: state.id, userId }).update({
        name: state.name,
        imageUrl: state.imageUrl.href,
        carbs: state.macroPer100g.carbs,
        proteins: state.macroPer100g.proteins,
        fats: state.macroPer100g.fats,
    })
}

const selectFoods = async (userId?: string): Promise<FoodRow[]> =>
    userId ? await db().orm.Food.where({ userId }).all() : await db().orm.Food.all()

export type LoadedFood = { userId: string, entity: FoodEntity }

/**
 * Loads foods with their owner.
 * @param userId Limit to one user when set.
 * @returns {Promise<LoadedFood[]>}
 */
export const loadFoods = async (userId?: string): Promise<LoadedFood[]> =>
    (await selectFoods(userId)).map((row) => ({ userId: row.userId, entity: new FoodEntity(toFood(row), writeFood(row.userId)) }))

export class FoodRepository {
    /** @returns {Promise<FoodEntity[]>} */
    getAll = async (): Promise<FoodEntity[]> => (await loadFoods()).map((loaded) => loaded.entity)

    /**
     * Loads one user's foods.
     * Shared by listFoods and the food update and delete.
     */
    getByUser = async (userId: string): Promise<FoodEntity[]> => (await loadFoods(userId)).map((loaded) => loaded.entity)

    /**
     * Inserts a food.
     * @see createFood
     */
    add = async (userId: string, input: FoodInput): Promise<FoodEntity> => {
        const id = randomUUID()

        await db().orm.Food.create({
            id,
            userId,
            name: input.name,
            imageUrl: input.imageUrl.href,
            carbs: input.macroPer100g.carbs,
            proteins: input.macroPer100g.proteins,
            fats: input.macroPer100g.fats,
        })

        return new FoodEntity({ id, ...input }, writeFood(userId))
    }

    /**
     * Deletes a food. Rejects food_in_use while a meal item still points at it.
     * @see removeFood
     */
    remove = async (userId: string, foodId: string): Promise<void> => {
        const used = await db().orm.MealItem.where({ foodId }).select("id").first()
        if (used) throw new Error("food_in_use")

        await db().orm.Food.where({ id: foodId, userId }).delete()
    }
}
