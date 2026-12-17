/**
 * Checks input codes and that plainToInstance drops fields that are not exposed.
 * @author Axel Fortunato
 */

import assert from "node:assert/strict";
import { plainToInstance } from "class-transformer";
import { RegisterDto } from "../types/user.js";
import { FoodDto, FoodPatchDto } from "../modules/nutrition/types/food.js";
import { MealDto } from "../modules/nutrition/types/meal.js";
import { DayPresenter, ObjectiveDto } from "../modules/nutrition/types/nutritionDay.js";
import { read } from "./read.js";

const fails = async (run: () => Promise<unknown>, code: string): Promise<void> => {
    try {
        await run()
        assert.fail(code)
    } catch (error) {
        assert.equal(error instanceof Error ? error.message : "", code)
    }
}

const main = async (): Promise<void> => {
    const created = await read(RegisterDto, {
        mail: " Ada@Example.COM ",
        password: "secretos",
        confirm: "secretos",
        firstName: " Ada ",
        lastName: "Lovelace",
        birthDate: "2000-02-29",
        extra: true,
    })
    assert.equal(created.mail, "ada@example.com")
    assert.equal(created.firstName, "Ada")
    assert.equal("extra" in created, false)

    await fails(() => read(RegisterDto, { ...created, mail: "nope", confirm: created.password }), "invalid_email")
    await fails(() => read(RegisterDto, { ...created, password: "short", confirm: "short" }), "password_length")
    await fails(() => read(RegisterDto, { ...created, confirm: "secretosx" }), "password_mismatch")
    await fails(() => read(RegisterDto, { ...created, birthDate: "2001-02-29" }), "invalid_birth_date")

    const meal = await read(MealDto, { date: "2026-12-17", items: [{ foodId: "food", grams: 1.26 }] })
    assert.equal(meal.date, "2026-12-17")
    assert.equal(meal.items[0].grams, 1.26)
    await fails(() => read(MealDto, { items: meal.items }), "invalid_date")
    await fails(() => read(MealDto, { date: meal.date, items: [] }), "invalid_meal")
    await fails(() => read(MealDto, { date: meal.date, items: [{ foodId: "", grams: 10 }] }), "invalid_meal")
    await fails(() => read(MealDto, { date: meal.date, items: [{ foodId: "food", grams: 0 }] }), "invalid_grams")
    await fails(() => read(MealDto, { date: meal.date, items: [{ foodId: "food", grams: 5000.04 }] }), "invalid_grams")

    const objective = await read(ObjectiveDto, {
        kcal: 1800.04,
        macros: { carbs: 0, proteins: 0, fats: 0 },
        veryGoodRate: 5,
        goodRate: 10,
    })
    assert.equal(objective.kcal, 1800.04)
    await fails(() => read(ObjectiveDto, { ...objective, kcal: 0 }), "invalid_objective")

    const id = "11111111-1111-4111-8111-111111111111"
    const patch = await read(FoodPatchDto, {}, { id })
    assert.equal(patch.id, id)
    assert.equal(patch.name, undefined)
    await fails(() => read(FoodPatchDto, { name: "" }, { id }), "invalid_food")
    await fails(() => read(FoodPatchDto, {}, { id: "nope" }), "invalid_food")
    const food = await read(FoodDto, {
        name: " Riz ",
        imageUrl: "http://localhost/riz.png",
        macroPer100g: { carbs: 1.26, proteins: 0, fats: 0 },
    })
    assert.equal(food.name, "Riz")
    await fails(() => read(FoodDto, { ...food, imageUrl: "not a url" }), "invalid_food")

    const day = plainToInstance(DayPresenter, {
        date: "2026-12-17",
        today: true,
        meals: [],
        eaten: { carbs: 1, proteins: 2, fats: 3, kcal: 4, secret: 9 },
        objective: { kcal: 1800, macros: { carbs: 0, proteins: 0, fats: 0 }, veryGoodRate: 5, goodRate: 10 },
        fill: { carbs: 0, proteins: 0, fats: 0, kcal: 0 },
        rating: "mid",
        gap: 100,
        hidden: true,
    }, { excludeExtraneousValues: true })
    const json = JSON.parse(JSON.stringify(day)) as { hidden?: boolean, eaten: { carbs: number, secret?: number } }
    assert.equal(json.hidden, undefined)
    assert.equal(json.eaten.carbs, 1)
    assert.equal(json.eaten.secret, undefined)
}

main()
