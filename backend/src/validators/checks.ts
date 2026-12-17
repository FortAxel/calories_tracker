/**
 * class-validator checks shared by the auth and nutrition inputs.
 * @author Axel Fortunato
 */

import { registerDecorator, type ValidationArguments, type ValidationOptions } from "class-validator";
import type { Macronutrients } from "shared/modules/nutrition/types/macronutrients.js";
import { isDate } from "../modules/nutrition/utils/day.js";

/** @param value A number from JSON. @returns {number} */
export const round1 = (value: number): number => Math.round(value * 10) / 10

/** @param macros Validated grams. @returns {Macronutrients} */
export const takeMacros = (macros: Macronutrients): Macronutrients => ({
    carbs: round1(macros.carbs),
    proteins: round1(macros.proteins),
    fats: round1(macros.fats),
})

const onProperty = (
    object: object,
    propertyName: string | symbol,
    spec: Omit<Parameters<typeof registerDecorator>[0], "target" | "propertyName">,
): void => {
    if (typeof propertyName !== "string") return

    registerDecorator({ ...spec, target: object.constructor, propertyName })
}

/**
 * A finite number from 0 to max. When positive, the rounded value must stay above 0.
 * @param max Inclusive upper bound, checked before rounding.
 * @param message Error code stored on the constraint.
 * @param positive Reject a value that rounds to 0.
 * @returns {PropertyDecorator}
 */
export const Amount = (max: number, message: string, positive = false): PropertyDecorator =>
    (object, propertyName) => {
        onProperty(object, propertyName, {
            name: "amount",
            options: { message },
            validator: {
                validate: (value: unknown): boolean => {
                    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > max) return false

                    const rounded = round1(value)

                    return rounded <= max && (positive ? rounded > 0 : rounded >= 0)
                },
            },
        })
    }

/**
 * A real YYYY-MM-DD date.
 * @param options class-validator options. The message is the API error code.
 * @returns {PropertyDecorator}
 */
export const IsCalendarDate = (options?: ValidationOptions): PropertyDecorator =>
    (object, propertyName) => {
        onProperty(object, propertyName, {
            name: "isCalendarDate",
            options,
            validator: {
                validate: (value: unknown): boolean => typeof value === "string" && isDate(value),
            },
        })
    }

/**
 * Matches another string field on the same object. Used for a repeated password.
 * @param field The other property name.
 * @param options class-validator options. The message is the API error code.
 * @returns {PropertyDecorator}
 */
export const SamePassword = (field: string, options?: ValidationOptions): PropertyDecorator =>
    (object, propertyName) => {
        onProperty(object, propertyName, {
            name: "samePassword",
            options,
            validator: {
                validate: (value: unknown, args?: ValidationArguments): boolean => {
                    const other = args?.object
                    if (!other || typeof other !== "object" || !(field in other)) return false

                    return value === (other as Record<string, unknown>)[field]
                },
            },
        })
    }

/**
 * An absolute URL, the same acceptance as `new URL`.
 * @param options class-validator options. The message is the API error code.
 * @returns {PropertyDecorator}
 */
export const IsAbsoluteUrl = (options?: ValidationOptions): PropertyDecorator =>
    (object, propertyName) => {
        onProperty(object, propertyName, {
            name: "isAbsoluteUrl",
            options,
            validator: {
                validate: (value: unknown): boolean => {
                    if (typeof value !== "string" || value.length === 0) return false
                    try {
                        new URL(value)
                        return true
                    } catch {
                        return false
                    }
                },
            },
        })
    }
