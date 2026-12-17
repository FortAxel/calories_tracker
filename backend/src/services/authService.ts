/**
 * Registers, updates, exports, and deletes accounts for the auth controllers.
 * The minimum age is checked here.
 * @author Axel Fortunato
 */

import { randomBytes } from "node:crypto";
import { SessionRepository } from "../repositories/sessionRepository.js";
import { UserRepository } from "../repositories/userRepository.js";
import { dayKey } from "../modules/nutrition/utils/day.js";
import type { Account } from "shared/modules/auth/types/account.js";
import type { AccountExport, ExportDay, ExportMeal } from "shared/modules/auth/types/export.js";
import type { Session } from "shared/modules/auth/types/session.js";
import type { Food as JsonFood } from "shared/modules/nutrition/types/food.js";
import { LoginDto, PasswordConfirmDto, PasswordDto, ProfileDto, RegisterDto, type UserInput } from "../types/user.js";
import type { UserEntity } from "../entities/userEntity.js";
import type { Food } from "../modules/nutrition/types/food.js";
import type { Meal } from "../modules/nutrition/types/meal.js";
import type { NutritionDay } from "../modules/nutrition/types/nutritionDay.js";

const MIN_AGE = 13

const users = new UserRepository()
const sessions = new SessionRepository()

const accountOf = (user: UserEntity): Account => ({
    id: user.id,
    mail: user.mail,
    firstName: user.firstName,
    lastName: user.lastName,
    birthDate: user.birthDate,
})

const ageYears = (birthDate: string, today: Date = new Date()): number => {
    const [year, month, day] = birthDate.split("-").map(Number)
    let age = today.getFullYear() - year
    const monthIndex = month - 1

    if (today.getMonth() < monthIndex || (today.getMonth() === monthIndex && today.getDate() < day)) age -= 1

    return age
}

const assertOldEnough = (birthDate: string): void => {
    if (ageYears(birthDate) < MIN_AGE) throw new Error("too_young")
}

const foodOut = (food: Food): JsonFood => ({
    id: food.id,
    name: food.name,
    imageUrl: food.imageUrl.href,
    macroPer100g: food.macroPer100g,
})

const mealOut = (meal: Meal): ExportMeal => ({
    id: meal.id,
    items: meal.items.map((item) => ({ food: foodOut(item.food), grams: item.grams })),
})

const dayOut = (day: NutritionDay): ExportDay => ({
    date: dayKey(day.date),
    objective: day.objective,
    meals: day.meals.map(mealOut),
})

/**
 * Creates the user and a session. Rejects too_young when the person is under 13.
 * @param dto Validated registration. The confirmation password is dropped here.
 * @returns {Promise<Session>}
 * @see postRegister
 */
export const registerAccount = async (dto: RegisterDto): Promise<Session> => {
    assertOldEnough(dto.birthDate)
    const input: UserInput = {
        mail: dto.mail,
        password: dto.password,
        firstName: dto.firstName,
        lastName: dto.lastName,
        birthDate: dto.birthDate,
    }

    const user = await users.add(input)
    const token = randomBytes(32).toString("hex")
    await sessions.add(token, user.id)

    return { token, user: accountOf(user) }
}

/**
 * Opens a session when the credentials match.
 * @param dto Validated mail and password.
 * @returns {Promise<Session>}
 * @see postLogin
 */
export const loginAccount = async (dto: LoginDto): Promise<Session> => {
    const user = await users.getByCredentials(dto.mail, dto.password)
    if (!user) throw new Error("invalid_credentials")

    const token = randomBytes(32).toString("hex")
    await sessions.add(token, user.id)

    return { token, user: accountOf(user) }
}

/**
 * Drops the session for the given token.
 * @param token Session token.
 * @returns {Promise<void>}
 * @see deleteSession
 */
export const logoutAccount = async (token: string): Promise<void> => {
    await sessions.remove(token)
}

/**
 * Loads the account for the current user.
 * @param userId Current user id.
 * @returns {Promise<Account>}
 * @see getMe
 */
export const findAccount = async (userId: string): Promise<Account> => {
    const user = await users.getById(userId)
    if (!user) throw new Error("auth_required")

    return accountOf(user)
}

/**
 * Saves name, birth date, and mail. Rejects too_young when the person is under 13.
 * @param userId Current user id.
 * @param dto Validated profile. Same fields as the stored profile.
 * @returns {Promise<Account>}
 * @see patchMe
 */
export const updateAccount = async (userId: string, dto: ProfileDto): Promise<Account> => {
    assertOldEnough(dto.birthDate)

    const user = await users.getById(userId)
    if (!user) throw new Error("auth_required")

    await user.update(dto)

    return accountOf(user)
}

/**
 * Replaces the password when the current one matches.
 * @param userId Current user id.
 * @param dto Validated passwords. The repeated password stays out of the update.
 * @returns {Promise<void>}
 * @see patchPassword
 */
export const changePassword = async (userId: string, dto: PasswordDto): Promise<void> => {
    if (!(await users.passwordMatches(userId, dto.currentPassword))) throw new Error("wrong_password")

    const user = await users.getById(userId)
    if (!user) throw new Error("auth_required")

    await user.update({ password: dto.password })
}

/**
 * Deletes the account when the password matches.
 * @param userId Current user id.
 * @param dto Validated password.
 * @returns {Promise<void>}
 * @see deleteAccountController
 */
export const deleteAccount = async (userId: string, dto: PasswordConfirmDto): Promise<void> => {
    if (!(await users.passwordMatches(userId, dto.password))) throw new Error("wrong_password")

    await users.remove(userId)
}

/**
 * Account, foods, and days for the signed-in user.
 * @param userId Current user id.
 * @returns {Promise<AccountExport>}
 * @see getExport
 */
export const exportAccount = async (userId: string): Promise<AccountExport> => {
    const user = await users.getById(userId)
    if (!user) throw new Error("auth_required")

    const profile = user.nutrition[0]

    return {
        account: accountOf(user),
        foods: (profile?.foods ?? []).map(foodOut),
        days: (profile?.nutritionDays ?? []).map(dayOut),
    }
}
