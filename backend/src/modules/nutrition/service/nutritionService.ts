/**
 * Reads and updates nutrition days, foods, meals, and objectives for the nutrition controllers.
 * @author Axel Fortunato
 */

import { UserRepository } from "../../../repositories/userRepository.js";
import { FoodEntity } from "../entities/foodEntity";
import { DayRepository } from "../repositories/dayRepository";
import { FoodRepository } from "../repositories/foodRepository";
import { loadMeals, MealRepository, type LoadedMeal } from "../repositories/mealRepository";
import { FoodDto, FoodIdDto, FoodPatchDto, type Food as StoredFood, type FoodInput, type FoodUpdate } from "../types/food.js";
import { MealDto, MealIdDto, MealItemDto, MealPatchDto, type Meal as StoredMeal, type MealItem as StoredItem } from "../types/meal.js";
import type { NutritionUser } from "../types/nutritionUser";
import { DayDto, ObjectiveDto, type DayInput, type DaySummaryInput } from "../types/nutritionDay.js";
import type { Food } from "shared/modules/nutrition/types/food.js";
import type { Meal } from "shared/modules/nutrition/types/meal.js";
import type { Macronutrients } from "shared/modules/nutrition/types/macronutrients.js";
import type { Objective } from "shared/modules/nutrition/types/objective.js";
import { round1, takeMacros } from "../../../validators/checks.js";
import { dayKey, todayKey } from "../utils/day";
import { addMacros, eatenJson, emptyMacros, fillOf, kcalOf, rate, scale } from "../utils/macros";

const users = new UserRepository()
const foods = new FoodRepository()
const meals = new MealRepository()
const days = new DayRepository()

const foodJson = (food: StoredFood): Food => ({
    id: food.id,
    name: food.name,
    imageUrl: food.imageUrl.href,
    macroPer100g: food.macroPer100g,
})

const mealMacros = (meal: StoredMeal): Macronutrients => {
    const eaten = emptyMacros()
    for (const item of meal.items) addMacros(eaten, scale(item.food.macroPer100g, item.grams))

    return eaten
}

const mealJson = (meal: StoredMeal): Meal => ({
    id: meal.id,
    items: meal.items.map((item) => ({
        food: foodJson(item.food),
        grams: item.grams,
        eaten: eatenJson(scale(item.food.macroPer100g, item.grams)),
    })),
    eaten: eatenJson(mealMacros(meal)),
})

const profileOf = async (userId: string): Promise<NutritionUser | null> => {
    const user = await users.getById(userId)
    return user?.nutrition[0] ?? null
}

const findFood = async (userId: string, foodId: string): Promise<FoodEntity | null> =>
    (await foods.getByUser(userId)).find((item) => item.id === foodId) ?? null

const foodInput = (dto: FoodDto): FoodInput => ({
    name: dto.name,
    imageUrl: new URL(dto.imageUrl),
    macroPer100g: takeMacros(dto.macroPer100g),
})

const foodPatch = (dto: FoodPatchDto): FoodUpdate => {
    const patch: FoodUpdate = {}
    if (dto.name !== undefined) patch.name = dto.name
    if (dto.imageUrl !== undefined) patch.imageUrl = new URL(dto.imageUrl)
    if (dto.macroPer100g !== undefined) patch.macroPer100g = takeMacros(dto.macroPer100g)
    if (!patch.name && !patch.imageUrl && !patch.macroPer100g) throw new Error("invalid_food")

    return patch
}

const mealItems = async (userId: string, dto: { items: MealItemDto[] }): Promise<StoredItem[]> => {
    const list = await foods.getByUser(userId)

    return dto.items.map((item) => {
        const food = list.find((stored) => stored.id === item.foodId)
        if (!food) throw new Error("unknown_food")

        return { food, grams: round1(item.grams) }
    })
}

const findMeal = async (userId: string, mealId: string): Promise<LoadedMeal | null> =>
    (await loadMeals(userId)).find((item) => item.entity.id === mealId) ?? null

/** @param userId Current user id. @param eatenOn YYYY-MM-DD. @returns {Promise<void>} Inserts the day row once, so a later objective change does not rewrite it. A future day stays on the current objective. */
const remember = async (userId: string, eatenOn: string): Promise<void> => {
    if (eatenOn > todayKey() || await days.find(userId, eatenOn)) return
    await days.insert(userId, eatenOn, await users.objective(userId))
}

/** @param userId Current user id. @returns {Promise<void>} Copies today's objective onto past meal dates that have no stored day. */
const keepPast = async (userId: string): Promise<void> => {
    const objective = await users.objective(userId)
    const today = todayKey()
    const dates = new Set((await loadMeals(userId)).map((meal) => meal.eatenOn).filter((day) => day < today))

    for (const eatenOn of dates) await days.insert(userId, eatenOn, objective)
}

/** Day payload: meals, eaten totals, objective, fill, and rating. */
const dayView = async (userId: string, date: string): Promise<DayInput> => {
    const profile = await profileOf(userId)
    if (!profile) throw new Error("auth_required")

    const day = profile.nutritionDays.find((item) => dayKey(item.date) === date)
    const stored = (await days.load(userId)).find((item) => item.eatenOn === date)
    const objective = day?.objective ?? stored?.objective ?? profile.objective
    const eaten = emptyMacros()

    for (const meal of day?.meals ?? []) addMacros(eaten, mealMacros(meal))

    const judged = rate(eaten, objective)

    return {
        date,
        today: date === todayKey(),
        meals: (day?.meals ?? []).map(mealJson),
        eaten: eatenJson(eaten),
        objective: {
            macros: objective.macros,
            kcal: Math.round(objective.kcal),
            veryGoodRate: objective.veryGoodRate,
            goodRate: objective.goodRate,
        },
        fill: fillOf(eaten, objective),
        rating: judged.rating,
        gap: judged.gap,
    }
}

/** One history row for a day. */
const summaryOf = (date: string, meals: StoredMeal[], objective: Objective): DaySummaryInput => {
    const eaten = emptyMacros()

    for (const meal of meals) addMacros(eaten, mealMacros(meal))

    const judged = rate(eaten, objective)

    return {
        date,
        today: date === todayKey(),
        mealCount: meals.length,
        eatenKcal: Math.round(kcalOf(eaten)),
        targetKcal: Math.round(objective.kcal),
        rating: judged.rating,
        gap: judged.gap,
    }
}

/**
 * Returns today's day.
 * @param userId Current user id.
 * @returns {Promise<DayInput>}
 * @see getTodayController
 */
export const getToday = (userId: string): Promise<DayInput> => dayView(userId, todayKey())

/**
 * Returns one day's view.
 * @param userId Current user id.
 * @param date YYYY-MM-DD.
 * @returns {Promise<DayInput>}
 * @see getDayController
 */
export const getDay = (userId: string, dto: DayDto): Promise<DayInput> => dayView(userId, dto.date)

/**
 * Returns day summaries, newest first.
 * @param userId Current user id.
 * @returns {Promise<DaySummaryInput[]>}
 * @see getHistoryController
 */
export const getHistory = async (userId: string): Promise<DaySummaryInput[]> => {
    const profile = await profileOf(userId)
    if (!profile) throw new Error("auth_required")

    return profile.nutritionDays
        .map((day) => summaryOf(dayKey(day.date), day.meals, day.objective))
        .sort((a, b) => b.date.localeCompare(a.date))
}

/**
 * Lists the user's foods.
 * @param userId Current user id.
 * @returns {Promise<FoodEntity[]>}
 * @see getFoodsController
 */
export const listFoods = (userId: string): Promise<FoodEntity[]> => foods.getByUser(userId)

/**
 * Stores a new food.
 * @param userId Current user id.
 * @param dto Validated food fields. The image becomes a URL here.
 * @returns {Promise<FoodEntity>}
 * @see postFoodController
 */
export const createFood = (userId: string, dto: FoodDto): Promise<FoodEntity> => foods.add(userId, foodInput(dto))

/**
 * Applies a food patch.
 * @param dto Validated patch, including the route id. Rejects unknown_food when it is missing, invalid_food when no field is set.
 * @returns {Promise<FoodEntity>}
 * @see patchFoodController
 */
export const updateFood = async (userId: string, dto: FoodPatchDto): Promise<FoodEntity> => {
    const food = await findFood(userId, dto.id)
    if (!food) throw new Error("unknown_food")

    await food.update(foodPatch(dto))

    return food
}

/**
 * Deletes one of the user's foods.
 * @param userId Current user id.
 * @param dto Route id. Rejects unknown_food when it is missing.
 * @returns {Promise<FoodEntity[]>}
 * @see deleteFoodController
 */
export const removeFood = async (userId: string, dto: FoodIdDto): Promise<FoodEntity[]> => {
    const food = await findFood(userId, dto.id)
    if (!food) throw new Error("unknown_food")

    await foods.remove(userId, food.id)

    return foods.getByUser(userId)
}

/** @param userId Current user id. @param dto Validated date and lines. @returns {Promise<DayInput>} @see postMealController */
export const addMeal = async (userId: string, dto: MealDto): Promise<DayInput> => {
    await meals.add({ userId, eatenOn: dto.date, items: await mealItems(userId, dto) })
    await remember(userId, dto.date)

    return dayView(userId, dto.date)
}

/**
 * Applies a meal patch and returns that day.
 * @param userId Current user id.
 * @param dto Validated replacement lines, including the route id. Rejects unknown_meal when it is missing.
 * @returns {Promise<DayInput>}
 * @see patchMealController
 */
export const updateMeal = async (userId: string, dto: MealPatchDto): Promise<DayInput> => {
    const meal = await findMeal(userId, dto.id)
    if (!meal) throw new Error("unknown_meal")

    await meal.entity.update({ items: await mealItems(userId, dto) })

    return dayView(userId, meal.eatenOn)
}

/**
 * Removes a meal and returns that day.
 * @param userId Current user id.
 * @param dto Route id. Rejects unknown_meal when it is missing.
 * @returns {Promise<DayInput>}
 * @see deleteMealController
 */
export const removeMeal = async (userId: string, dto: MealIdDto): Promise<DayInput> => {
    const meal = await findMeal(userId, dto.id)
    if (!meal) throw new Error("unknown_meal")

    await meals.remove(userId, meal.entity.id)

    return dayView(userId, meal.eatenOn)
}

/**
 * Saves the objective and returns today.
 * @param dto Validated targets. Values are rounded here. Rejects auth_required when the user is missing.
 * @returns {Promise<DayInput>}
 * @see putObjectiveController
 */
export const setObjective = async (userId: string, dto: ObjectiveDto): Promise<DayInput> => {
    const user = await users.getById(userId)
    if (!user) throw new Error("auth_required")

    await keepPast(user.id)
    await user.update({
        objective: {
            kcal: round1(dto.kcal),
            macros: takeMacros(dto.macros),
            veryGoodRate: round1(dto.veryGoodRate),
            goodRate: round1(dto.goodRate),
        },
    })

    return dayView(user.id, todayKey())
}
