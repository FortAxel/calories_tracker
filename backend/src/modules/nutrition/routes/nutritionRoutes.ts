/**
 * Nutrition HTTP routes, mounted at /api/nutrition behind requireUser.
 * @author Axel Fortunato
 */

import { Router } from "express";
import {
    deleteFoodController,
    deleteMealController,
    getDayController,
    getFoodsController,
    getHistoryController,
    getTodayController,
    patchFoodController,
    patchMealController,
    postFoodController,
    postMealController,
    putObjectiveController,
} from "../controllers/nutritionController.js";

export const nutritionRouter = Router()

/**
 * GET /today.
 * @see getTodayController
 */
nutritionRouter.get("/today", (req, res, next): void => {
    getTodayController(req, res).catch(next)
})

/**
 * GET /days.
 * @see getHistoryController
 */
nutritionRouter.get("/days", (req, res, next): void => {
    getHistoryController(req, res).catch(next)
})

/**
 * GET /days/:date.
 * @see getDayController
 */
nutritionRouter.get("/days/:date", (req, res, next): void => {
    getDayController(req, res).catch(next)
})

/**
 * GET /foods.
 * @see getFoodsController
 */
nutritionRouter.get("/foods", (req, res, next): void => {
    getFoodsController(req, res).catch(next)
})

/**
 * POST /foods.
 * { name, imageUrl, macroPer100g: { carbs, proteins, fats } }
 * @see postFoodController
 */
nutritionRouter.post("/foods", (req, res, next): void => {
    postFoodController(req, res).catch(next)
})

/**
 * PATCH /foods/:id.
 * { name?, imageUrl?, macroPer100g?: { carbs, proteins, fats } }
 * @see patchFoodController
 */
nutritionRouter.patch("/foods/:id", (req, res, next): void => {
    patchFoodController(req, res).catch(next)
})

/**
 * DELETE /foods/:id. Returns the remaining foods.
 * @see deleteFoodController
 */
nutritionRouter.delete("/foods/:id", (req, res, next): void => {
    deleteFoodController(req, res).catch(next)
})

/**
 * POST /meals.
 * { date, items: [{ foodId, grams }] }
 * @see postMealController
 */
nutritionRouter.post("/meals", (req, res, next): void => {
    postMealController(req, res).catch(next)
})

/**
 * PATCH /meals/:id.
 * { items: [{ foodId, grams }] }, replaces every item
 * @see patchMealController
 */
nutritionRouter.patch("/meals/:id", (req, res, next): void => {
    patchMealController(req, res).catch(next)
})

/**
 * DELETE /meals/:id.
 * @see deleteMealController
 */
nutritionRouter.delete("/meals/:id", (req, res, next): void => {
    deleteMealController(req, res).catch(next)
})

/**
 * PUT /objective.
 * { kcal, macros: { carbs, proteins, fats }, veryGoodRate, goodRate }
 * @see putObjectiveController
 */
nutritionRouter.put("/objective", (req, res, next): void => {
    putObjectiveController(req, res).catch(next)
})
