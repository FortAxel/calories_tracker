/**
 * Turns a JSON body into a class instance, then runs class-validator.
 * The first constraint message is the API error code.
 * @author Axel Fortunato
 */

import "reflect-metadata";
import { plainToInstance, type ClassConstructor } from "class-transformer";
import { validate, type ValidationError } from "class-validator";

const codeOf = (errors: ValidationError[]): string => {
    for (const error of errors) {
        const message = error.constraints && Object.values(error.constraints)[0]
        if (message) return message
        if (error.children && error.children.length > 0) {
            const nested = codeOf(error.children)
            if (nested !== "invalid") return nested
        }
    }

    return "invalid"
}

/**
 * @param cls Input class with class-validator decorators.
 * @param plain Request JSON.
 * @param params Route params. They replace a field of the same name in the body.
 * @returns {Promise<T>}
 */
export const read = async <T extends object>(
    cls: ClassConstructor<T>,
    plain: unknown,
    params: Record<string, unknown> = {},
): Promise<T> => {
    const source = plain !== null && typeof plain === "object" && !Array.isArray(plain) ? plain : {}
    const dto = plainToInstance(cls, { ...source, ...params }, { excludeExtraneousValues: true })
    const errors = await validate(dto)
    if (errors.length > 0) throw new Error(codeOf(errors))

    return dto
}
