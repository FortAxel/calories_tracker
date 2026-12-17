/**
 * User base type, the DTOs the controller reads, the inputs the service stores, and the presenters it sends back.
 * @author Axel Fortunato
 */

import "reflect-metadata";
import { Expose, Transform, Type, type TransformFnParams } from "class-transformer";
import { IsString, Matches, MaxLength, MinLength } from "class-validator";
import type { NutritionUser } from "../modules/nutrition/types/nutritionUser.js";
import { FoodPresenter } from "../modules/nutrition/types/food.js";
import { ObjectivePresenter } from "../modules/nutrition/types/nutritionDay.js";
import { IsCalendarDate, SamePassword } from "../validators/checks.js";

const trim = ({ value }: TransformFnParams): string => typeof value === "string" ? value.trim() : ""

const mailOf = ({ value }: TransformFnParams): string => typeof value === "string" ? value.trim().toLowerCase() : ""

const MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export interface User {
    id: string,
    mail: string,
    firstName: string,
    lastName: string,
    birthDate: string,
    password: string,
    nutrition: NutritionUser[],
}

/** Account fields without the confirmation password. The service builds this from RegisterDto. */
export type UserInput = Pick<User, "mail" | "password" | "firstName" | "lastName" | "birthDate">

/** A profile patch, and optionally the current objective. */
export type UserUpdate = Partial<UserInput & Pick<NutritionUser, "objective">>

/** POST /register. */
export class RegisterDto {
    @Expose()
    @Transform(mailOf)
    @IsString({ message: "invalid_email" })
    @MaxLength(255, { message: "invalid_email" })
    @Matches(MAIL, { message: "invalid_email" })
    mail!: string

    @Expose()
    @IsString({ message: "password_length" })
    @MinLength(8, { message: "password_length" })
    @MaxLength(72, { message: "password_length" })
    password!: string

    @Expose()
    @IsString({ message: "password_mismatch" })
    @SamePassword("password", { message: "password_mismatch" })
    confirm!: string

    @Expose()
    @Transform(trim)
    @IsString({ message: "invalid_name" })
    @MinLength(1, { message: "invalid_name" })
    @MaxLength(80, { message: "invalid_name" })
    firstName!: string

    @Expose()
    @Transform(trim)
    @IsString({ message: "invalid_name" })
    @MinLength(1, { message: "invalid_name" })
    @MaxLength(80, { message: "invalid_name" })
    lastName!: string

    @Expose()
    @Transform(trim)
    @IsCalendarDate({ message: "invalid_birth_date" })
    birthDate!: string
}

/** POST /login. */
export class LoginDto {
    @Expose()
    @Transform(mailOf)
    @IsString({ message: "invalid_email" })
    @MaxLength(255, { message: "invalid_email" })
    @Matches(MAIL, { message: "invalid_email" })
    mail!: string

    @Expose()
    @IsString({ message: "password_length" })
    @MinLength(8, { message: "password_length" })
    @MaxLength(72, { message: "password_length" })
    password!: string
}

/** PATCH /me. */
export class ProfileDto {
    @Expose()
    @Transform(mailOf)
    @IsString({ message: "invalid_email" })
    @MaxLength(255, { message: "invalid_email" })
    @Matches(MAIL, { message: "invalid_email" })
    mail!: string

    @Expose()
    @Transform(trim)
    @IsString({ message: "invalid_name" })
    @MinLength(1, { message: "invalid_name" })
    @MaxLength(80, { message: "invalid_name" })
    firstName!: string

    @Expose()
    @Transform(trim)
    @IsString({ message: "invalid_name" })
    @MinLength(1, { message: "invalid_name" })
    @MaxLength(80, { message: "invalid_name" })
    lastName!: string

    @Expose()
    @Transform(trim)
    @IsCalendarDate({ message: "invalid_birth_date" })
    birthDate!: string
}

/** PATCH /password. */
export class PasswordDto {
    @Expose()
    @IsString({ message: "password_length" })
    @MinLength(8, { message: "password_length" })
    @MaxLength(72, { message: "password_length" })
    currentPassword!: string

    @Expose()
    @IsString({ message: "password_length" })
    @MinLength(8, { message: "password_length" })
    @MaxLength(72, { message: "password_length" })
    password!: string

    @Expose()
    @IsString({ message: "password_mismatch" })
    @SamePassword("password", { message: "password_mismatch" })
    confirm!: string
}

/** DELETE /account. */
export class PasswordConfirmDto {
    @Expose()
    @IsString({ message: "password_length" })
    @MinLength(8, { message: "password_length" })
    @MaxLength(72, { message: "password_length" })
    password!: string
}

/** GET /me and PATCH /me. */
export class AccountPresenter {
    @Expose()
    id!: string

    @Expose()
    mail!: string

    @Expose()
    firstName!: string

    @Expose()
    lastName!: string

    @Expose()
    birthDate!: string
}

/** POST /register and POST /login. */
export class SessionPresenter {
    @Expose()
    token!: string

    @Expose()
    @Type(() => AccountPresenter)
    user!: AccountPresenter
}

class ExportItemPresenter {
    @Expose()
    @Type(() => FoodPresenter)
    food!: FoodPresenter

    @Expose()
    grams!: number
}

class ExportMealPresenter {
    @Expose()
    id!: string

    @Expose()
    @Type(() => ExportItemPresenter)
    items!: ExportItemPresenter[]
}

class ExportDayPresenter {
    @Expose()
    date!: string

    @Expose()
    @Type(() => ObjectivePresenter)
    objective!: ObjectivePresenter

    @Expose()
    @Type(() => ExportMealPresenter)
    meals!: ExportMealPresenter[]
}

/** GET /export. */
export class AccountExportPresenter {
    @Expose()
    @Type(() => AccountPresenter)
    account!: AccountPresenter

    @Expose()
    @Type(() => FoodPresenter)
    foods!: FoodPresenter[]

    @Expose()
    @Type(() => ExportDayPresenter)
    days!: ExportDayPresenter[]
}
