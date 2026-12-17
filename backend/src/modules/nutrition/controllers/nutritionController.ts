/**
 * Checks nutrition requests and calls the nutrition service.
 * @author Axel Fortunato
 */

import type { Request, Response } from "express";
import { currentUserId } from "../../../middlewares/userMiddleware.js";
import { makeSend } from "../../../utils/http.js";
import { read } from "../../../validators/read.js";
import { FoodEntity } from "../entities/foodEntity.js";
import { FoodDto, FoodIdDto, FoodPatchDto, FoodPresenter } from "../types/food.js";
import { MealDto, MealIdDto, MealPatchDto } from "../types/meal.js";
import { DayDto, DayPresenter, DaySummaryPresenter, ObjectiveDto } from "../types/nutritionDay.js";
import {
    addMeal,
    createFood,
    getDay,
    getHistory,
    getToday,
    listFoods,
    removeFood,
    removeMeal,
    setObjective,
    updateFood,
    updateMeal,
} from "../service/nutritionService.js";

const presentFood = (food: FoodEntity): FoodPresenter => ({
    id: food.id,
    name: food.name,
    imageUrl: food.imageUrl.href,
    macroPer100g: food.macroPer100g,
})

const statuses: Record<string, number> = {
    invalid_date: 400,
    invalid_food: 400,
    invalid_grams: 400,
    invalid_meal: 400,
    invalid_objective: 400,
    unknown_food: 404,
    unknown_meal: 404,
    food_in_use: 409,
    auth_required: 401,
}

const send = makeSend(statuses)

/**
 * GET /today. Reads the current user and returns today's day.
 * Rejects auth_required when no profile exists.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see getToday
 */
export const getTodayController = async (_req: Request, res: Response): Promise<void> => {
    await send(res, 200, DayPresenter, () => getToday(currentUserId(res)))
}

/**
 * GET /days. Reads the current user and returns the day history.
 * Rejects auth_required when no profile exists.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see getHistory
 */
export const getHistoryController = async (_req: Request, res: Response): Promise<void> => {
    await send(res, 200, DaySummaryPresenter, () => getHistory(currentUserId(res)))
}

/**
 * GET /days/:date. Rejects an invalid date, then loads that day.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see getDay
 */
export const getDayController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 200, DayPresenter, async () => {
        const dto = await read(DayDto, {}, { date: req.params.date })

        return getDay(currentUserId(res), dto)
    })
}

/**
 * GET /foods. Lists foods for the current user.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see listFoods
 */
export const getFoodsController = async (_req: Request, res: Response): Promise<void> => {
    await send(res, 200, FoodPresenter, async () => (await listFoods(currentUserId(res))).map(presentFood))
}

/**
 * POST /foods. FoodDto checks name, image URL, and macros per 100 g.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see createFood
 */
export const postFoodController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 201, FoodPresenter, async () => {
        const dto = await read(FoodDto, req.body)

        return presentFood(await createFood(currentUserId(res), dto))
    })
}

/**
 * PATCH /foods/:id. FoodPatchDto checks any supplied name, image URL, or macros.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see updateFood
 */
export const patchFoodController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 200, FoodPresenter, async () => {
        const dto = await read(FoodPatchDto, req.body, { id: req.params.id })

        return presentFood(await updateFood(currentUserId(res), dto))
    })
}

/**
 * DELETE /foods/:id. Rejects unknown_food when missing, food_in_use when a meal still uses it.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see removeFood
 */
export const deleteFoodController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 200, FoodPresenter, async () => {
        const dto = await read(FoodIdDto, {}, { id: req.params.id })

        return (await removeFood(currentUserId(res), dto)).map(presentFood)
    })
}

/**
 * POST /meals. MealDto checks the date and the items.
 * unknown_food if a food is missing. auth_required when the user has no profile.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see addMeal
 */
export const postMealController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 201, DayPresenter, async () => {
        const dto = await read(MealDto, req.body)

        return addMeal(currentUserId(res), dto)
    })
}

/**
 * PATCH /meals/:id. MealPatchDto checks the id and the items, then replaces the meal's items.
 * unknown_meal or unknown_food when a lookup misses. auth_required when the user has no profile.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see updateMeal
 */
export const patchMealController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 200, DayPresenter, async () => {
        const dto = await read(MealPatchDto, req.body, { id: req.params.id })

        return updateMeal(currentUserId(res), dto)
    })
}

/**
 * DELETE /meals/:id. Loads the meal, then removes it.
 * unknown_meal when it is missing. auth_required when the user has no profile.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see removeMeal
 */
export const deleteMealController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 200, DayPresenter, async () => {
        const dto = await read(MealIdDto, {}, { id: req.params.id })

        return removeMeal(currentUserId(res), dto)
    })
}

/**
 * PUT /objective. ObjectiveDto requires kcal. Macros and the two rating thresholds are checked too.
 * @param req HTTP request.
 * @param res HTTP response.
 * @returns {Promise<void>}
 * @see setObjective
 */
export const putObjectiveController = async (req: Request, res: Response): Promise<void> => {
    await send(res, 200, DayPresenter, async () => {
        const dto = await read(ObjectiveDto, req.body)

        return setObjective(currentUserId(res), dto)
    })
}
