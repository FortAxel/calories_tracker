/**
 * Loads and writes users, including foods, meals, stored days, and the password.
 * @author Axel Fortunato
 */

import { randomUUID } from "node:crypto";
import { DayRepository, openDay, type StoredDay } from "../modules/nutrition/repositories/dayRepository.js";
import { dayKey, todayKey } from "../modules/nutrition/utils/day.js";
import { objectiveOf, type ObjectiveRow } from "../modules/nutrition/utils/objective.js";
import { seedDefaultFoods } from "../modules/nutrition/defaultFoods.js";
import { loadFoods } from "../modules/nutrition/repositories/foodRepository.js";
import { loadMeals, type LoadedMeal } from "../modules/nutrition/repositories/mealRepository.js";
import type { FoodEntity } from "../modules/nutrition/entities/foodEntity.js";
import type { NutritionDay } from "../modules/nutrition/types/nutritionDay.js";
import type { Objective } from "shared/modules/nutrition/types/objective.js";
import { db, isDuplicate } from "../services/db.js";
import { checkPassword, hashPassword } from "../services/password.js";
import { UserEntity } from "../entities/userEntity.js";
import type { User, UserInput, UserUpdate } from "../types/user.js";

const daysOf = (meals: LoadedMeal[], objective: Objective, stored: StoredDay[]): NutritionDay[] => {
    const byDate = new Map(stored.map((day) => [day.eatenOn, day]))
    const grouped = new Map<string, NutritionDay>()

    for (const loaded of meals) {
        const key = loaded.eatenOn
        const saved = byDate.get(key)
        const day = grouped.get(key) ?? (saved
            ? openDay({
                id: saved.id,
                date: new Date(`${key}T00:00:00`),
                meals: [],
                objective: saved.objective,
            })
            : {
                // shortcut: no row yet, id is the date and the objective is the current one
                id: key,
                date: new Date(`${key}T00:00:00`),
                meals: [],
                objective,
            })

        day.meals.push(loaded.entity)
        grouped.set(key, day)
    }

    return [...grouped.values()]
}

const entityOf = (row: {
    id: string,
    mail: string,
    firstName: string,
    lastName: string,
    birthDate: string | Date,
} & ObjectiveRow, foods: FoodEntity[], meals: LoadedMeal[], stored: StoredDay[]): UserEntity => {
    const objective = objectiveOf(row)
    const state: User = {
        id: row.id,
        mail: row.mail,
        firstName: row.firstName,
        lastName: row.lastName,
        birthDate: dayKey(row.birthDate),
        password: "",
        nutrition: [{ objective, foods, nutritionDays: daysOf(meals, objective, stored) }],
    }

    return new UserEntity(state, writeUser(row.id))
}

const writeUser = (id: string): (patch: UserUpdate) => Promise<void> => async (patch: UserUpdate): Promise<void> => {
    const data: {
        mail?: string,
        passwordHash?: string,
        passwordSalt?: string,
        firstName?: string,
        lastName?: string,
        birthDate?: string,
        objectiveKcal?: number,
        objectiveCarbs?: number,
        objectiveProteins?: number,
        objectiveFats?: number,
        veryGoodRate?: number,
        goodRate?: number,
    } = {}

    if (patch.mail !== undefined) data.mail = patch.mail
    if (patch.firstName !== undefined) data.firstName = patch.firstName
    if (patch.lastName !== undefined) data.lastName = patch.lastName
    if (patch.birthDate !== undefined) data.birthDate = patch.birthDate

    if (patch.password !== undefined) {
        const { salt, hash } = hashPassword(patch.password)
        data.passwordHash = hash
        data.passwordSalt = salt
    }

    if (patch.objective) {
        const today = (await days.load(id)).find((day) => day.eatenOn === todayKey())

        if (today) {
            await openDay({
                id: today.id,
                date: new Date(`${today.eatenOn}T00:00:00`),
                meals: [],
                objective: patch.objective,
            }).update({ objective: patch.objective })
        }

        data.objectiveKcal = patch.objective.kcal
        data.objectiveCarbs = patch.objective.macros.carbs
        data.objectiveProteins = patch.objective.macros.proteins
        data.objectiveFats = patch.objective.macros.fats
        data.veryGoodRate = patch.objective.veryGoodRate
        data.goodRate = patch.objective.goodRate
    }

    if (Object.keys(data).length === 0) return

    try {
        await db().orm.User.where({ id }).update(data)
    } catch (error) {
        if (isDuplicate(error)) throw new Error("email_taken")
        throw error
    }
}

const DUMMY_SALT = "0123456789abcdef0123456789abcdef"
const DUMMY_HASH = "0".repeat(64)

const selectUsers = async (id?: string): Promise<Awaited<ReturnType<ReturnType<typeof db>["orm"]["User"]["all"]>>> => {
    if (!id) return db().orm.User.all()

    const row = await db().orm.User.where({ id }).first()

    return row ? [row] : []
}

const days = new DayRepository()

export class UserRepository {
    /** Loads every user with foods, meals, and stored days. */
    getAll = async (): Promise<UserEntity[]> => {
        const [rows, foods, meals, stored] = await Promise.all([selectUsers(), loadFoods(), loadMeals(), days.load()])

        return rows.map((row) => entityOf(
            row,
            foods.filter((food) => food.userId === row.id).map((food) => food.entity),
            meals.filter((meal) => meal.userId === row.id),
            stored.filter((day) => day.userId === row.id),
        ))
    }

    /**
     * Loads one user, or null.
     * Shared by the auth and nutrition services.
     */
    getById = async (id: string): Promise<UserEntity | null> => {
        const row = (await selectUsers(id))[0]
        if (!row) return null

        const [foods, meals, stored] = await Promise.all([loadFoods(id), loadMeals(id), days.load(id)])

        return entityOf(row, foods.map((food) => food.entity), meals, stored)
    }

    /**
     * Reads the user's current objective.
     * Used by the nutrition service when a day is stored.
     */
    objective = async (userId: string): Promise<Objective> => {
        const row = await db().orm.User.where({ id: userId }).select(
            "objectiveKcal",
            "objectiveCarbs",
            "objectiveProteins",
            "objectiveFats",
            "veryGoodRate",
            "goodRate",
        ).first()

        if (!row) throw new Error("missing_user")

        return objectiveOf(row)
    }

    /**
     * Creates a user.
     * @see registerAccount
     */
    add = async ({ mail, password, firstName, lastName, birthDate }: UserInput): Promise<UserEntity> => {
        const id = randomUUID()
        const { salt, hash } = hashPassword(password)

        try {
            await db().orm.User.create({
                id,
                mail,
                passwordHash: hash,
                passwordSalt: salt,
                firstName,
                lastName,
                birthDate,
            })
        } catch (error) {
            if (isDuplicate(error)) throw new Error("email_taken")
            throw error
        }

        await seedDefaultFoods(id)

        const user = await this.getById(id)
        if (!user) throw new Error("missing_user")

        return user
    }

    /**
     * Loads the user when the mail and password match.
     * @see loginAccount
     */
    getByCredentials = async (mail: string, password: string): Promise<UserEntity | null> => {
        const row = await db().orm.User.where({ mail }).select("id", "passwordHash", "passwordSalt").first()
        const ok = checkPassword(password, row?.passwordSalt ?? DUMMY_SALT, row?.passwordHash ?? DUMMY_HASH)

        if (!row || !ok) return null

        return this.getById(row.id)
    }

    /**
     * True when the password matches the stored hash.
     * Shared by changePassword and deleteAccount.
     */
    passwordMatches = async (id: string, password: string): Promise<boolean> => {
        const row = await db().orm.User.where({ id }).select("passwordHash", "passwordSalt").first()
        if (!row) return false

        return checkPassword(password, row.passwordSalt, row.passwordHash)
    }

    /**
     * Deletes the user and the rows that belong to them.
     * @see deleteAccount
     */
    remove = async (id: string): Promise<void> => {
        await db().orm.Meal.where({ userId: id }).deleteAndCount()
        await db().orm.NutritionDay.where({ userId: id }).deleteAndCount()
        await db().orm.Food.where({ userId: id }).deleteAndCount()
        await db().orm.Session.where({ userId: id }).deleteAndCount()
        await db().orm.User.where({ id }).delete()
    }
}
