/**
 * Meal base type, the DTO the controller reads, the input the service stores, and the presenter it sends back.
 * @author Axel Fortunato
 */

import "reflect-metadata";
import { Expose, Type } from "class-transformer";
import { ArrayMaxSize, ArrayMinSize, IsArray, IsString, IsUUID, MinLength, ValidateNested } from "class-validator";
import { Amount, IsCalendarDate } from "../../../validators/checks.js";
import { Food, FoodPresenter, MacrosPresenter } from "./food.js";

export interface MealItem {
    food: Food,
    grams: number,
}

export interface Meal {
    id: string,
    items: MealItem[],
}

/** The full item list the service passes to the repository. */
export type MealInput = Pick<Meal, "items">

/** A replacement item list. */
export type MealUpdate = Partial<MealInput>

/** One line of a meal, as the controller reads it. */
export class MealItemDto {
    @Expose()
    @IsString({ message: "invalid_meal" })
    @MinLength(1, { message: "invalid_meal" })
    foodId!: string

    @Expose()
    @Amount(5000, "invalid_grams", true)
    grams!: number
}

/** Shared meal lines. The date stays on the create body, not on a patch. */
class MealLinesDto {
    @Expose()
    @IsArray({ message: "invalid_meal" })
    @ArrayMinSize(1, { message: "invalid_meal" })
    @ArrayMaxSize(30, { message: "invalid_meal" })
    @ValidateNested({ each: true })
    @Type(() => MealItemDto)
    items!: MealItemDto[]
}

/** POST /meals. The date is in the body. */
export class MealDto extends MealLinesDto {
    @Expose()
    @IsCalendarDate({ message: "invalid_date" })
    date!: string
}

/** Route id of a meal. */
export class MealIdDto {
    @Expose()
    @IsUUID("4", { message: "invalid_meal" })
    id!: string
}

/** PATCH /meals/:id. */
export class MealPatchDto extends MealLinesDto {
    @Expose()
    @IsUUID("4", { message: "invalid_meal" })
    id!: string
}

/** Eaten grams plus the kcal computed from them. */
export class CountedPresenter extends MacrosPresenter {
    @Expose()
    kcal!: number
}

/** One eaten line as the controller sends it. */
export class MealItemPresenter {
    @Expose()
    @Type(() => FoodPresenter)
    food!: FoodPresenter

    @Expose()
    grams!: number

    @Expose()
    @Type(() => CountedPresenter)
    eaten!: CountedPresenter
}

/** A meal as the controller sends it, with the eaten totals. */
export class MealPresenter {
    @Expose()
    id!: string

    @Expose()
    @Type(() => MealItemPresenter)
    items!: MealItemPresenter[]

    @Expose()
    @Type(() => CountedPresenter)
    eaten!: CountedPresenter
}
