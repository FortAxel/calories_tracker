/**
 * Food base type, the DTO the controller reads, the input the service stores, and the presenter it sends back.
 * @author Axel Fortunato
 */

import "reflect-metadata";
import { Expose, Transform, Type, type TransformFnParams } from "class-transformer";
import { IsString, IsUUID, MaxLength, MinLength, ValidateIf, ValidateNested } from "class-validator";
import type { Macronutrients } from "shared/modules/nutrition/types/macronutrients.js";
import { Amount, IsAbsoluteUrl } from "../../../validators/checks.js";

const trim = ({ value }: TransformFnParams): string => typeof value === "string" ? value.trim() : ""

const trimOptional = ({ value }: TransformFnParams): string | undefined =>
    value === undefined ? undefined : typeof value === "string" ? value.trim() : ""

export interface Food {
    id: string,
    name: string,
    imageUrl: URL,
    macroPer100g: Macronutrients,
}

/** Fields the service passes to the repository when a food is created. */
export type FoodInput = Pick<Food, "name" | "imageUrl" | "macroPer100g">

/** Fields the service passes when a food is patched. */
export type FoodUpdate = Partial<FoodInput>

class FoodMacrosDto implements Macronutrients {
    @Expose()
    @Amount(1000, "invalid_food")
    carbs!: number

    @Expose()
    @Amount(1000, "invalid_food")
    proteins!: number

    @Expose()
    @Amount(1000, "invalid_food")
    fats!: number
}

/** POST /foods. The controller reads this. */
export class FoodDto {
    @Expose()
    @Transform(trim)
    @IsString({ message: "invalid_food" })
    @MinLength(1, { message: "invalid_food" })
    @MaxLength(255, { message: "invalid_food" })
    name!: string

    @Expose()
    @IsAbsoluteUrl({ message: "invalid_food" })
    imageUrl!: string

    @Expose()
    @ValidateNested()
    @Type(() => FoodMacrosDto)
    macroPer100g!: FoodMacrosDto
}

/** Route id of a food. */
export class FoodIdDto {
    @Expose()
    @IsUUID("4", { message: "invalid_food" })
    id!: string
}

/** PATCH /foods/:id. Absent fields stay unchanged. */
export class FoodPatchDto extends FoodIdDto {
    @Expose()
    @ValidateIf((_, value) => value !== undefined)
    @Transform(trimOptional)
    @IsString({ message: "invalid_food" })
    @MinLength(1, { message: "invalid_food" })
    @MaxLength(255, { message: "invalid_food" })
    name?: string

    @Expose()
    @ValidateIf((_, value) => value !== undefined)
    @IsAbsoluteUrl({ message: "invalid_food" })
    imageUrl?: string

    @Expose()
    @ValidateIf((_, value) => value !== undefined)
    @ValidateNested()
    @Type(() => FoodMacrosDto)
    macroPer100g?: FoodMacrosDto
}

/** Macros as the API sends them. */
export class MacrosPresenter {
    @Expose()
    carbs!: number

    @Expose()
    proteins!: number

    @Expose()
    fats!: number
}

/** A food as the controller sends it. The image is a string, not a URL. */
export class FoodPresenter {
    @Expose()
    id!: string

    @Expose()
    name!: string

    @Expose()
    imageUrl!: string

    @Expose()
    @Type(() => MacrosPresenter)
    macroPer100g!: MacrosPresenter
}
