/**
 * A nutrition day, the DTOs that open or rate one, and the presenters the controller sends.
 * @author Axel Fortunato
 */

import "reflect-metadata";
import { Expose, Type } from "class-transformer";
import { ValidateNested } from "class-validator";
import type { Day, DaySummary } from "shared/modules/nutrition/types/day.js";
import type { Objective, Rating } from "shared/modules/nutrition/types/objective.js";
import { Amount, IsCalendarDate } from "../../../validators/checks.js";
import { Meal } from "./meal.js";
import { CountedPresenter, MealPresenter } from "./meal.js";
import { MacrosPresenter } from "./food.js";

export interface NutritionDay {
    id: string,
    date: Date,
    meals: Meal[],
    objective: Objective,
}

export type NutritionDayUpdate = Pick<NutritionDay, "objective">

/** The computed day the service returns. The controller presents it. */
export type DayInput = Day

/** One history row the service returns. The controller presents it. */
export type DaySummaryInput = DaySummary

/** GET /days/:date. */
export class DayDto {
    @Expose()
    @IsCalendarDate({ message: "invalid_date" })
    date!: string
}

class ObjectiveMacrosDto {
    @Expose()
    @Amount(2000, "invalid_objective")
    carbs!: number

    @Expose()
    @Amount(2000, "invalid_objective")
    proteins!: number

    @Expose()
    @Amount(2000, "invalid_objective")
    fats!: number
}

/** PUT /objective. */
export class ObjectiveDto {
    @Expose()
    @Amount(10000, "invalid_objective", true)
    kcal!: number

    @Expose()
    @ValidateNested()
    @Type(() => ObjectiveMacrosDto)
    macros!: ObjectiveMacrosDto

    @Expose()
    @Amount(100, "invalid_objective")
    veryGoodRate!: number

    @Expose()
    @Amount(100, "invalid_objective")
    goodRate!: number
}

/** Targets as the controller sends them. */
export class ObjectivePresenter {
    @Expose()
    kcal!: number

    @Expose()
    @Type(() => MacrosPresenter)
    macros!: MacrosPresenter

    @Expose()
    veryGoodRate!: number

    @Expose()
    goodRate!: number
}

/** GET /today, GET /days/:date, and the meal and objective writes. */
export class DayPresenter {
    @Expose()
    date!: string

    @Expose()
    today!: boolean

    @Expose()
    @Type(() => MealPresenter)
    meals!: MealPresenter[]

    @Expose()
    @Type(() => CountedPresenter)
    eaten!: CountedPresenter

    @Expose()
    @Type(() => ObjectivePresenter)
    objective!: ObjectivePresenter

    @Expose()
    @Type(() => CountedPresenter)
    fill!: CountedPresenter

    @Expose()
    rating!: Rating

    @Expose()
    gap!: number
}

/** GET /days. */
export class DaySummaryPresenter {
    @Expose()
    date!: string

    @Expose()
    today!: boolean

    @Expose()
    mealCount!: number

    @Expose()
    eatenKcal!: number

    @Expose()
    targetKcal!: number

    @Expose()
    rating!: Rating

    @Expose()
    gap!: number
}
