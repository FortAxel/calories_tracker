/**
 * Carbs, proteins, and fats, in grams. Same shape on the API and in the domain.
 * @author Axel Fortunato
 */

export interface Macronutrients {
    carbs: number,
    proteins: number,
    fats: number,
}

export type Macros = Macronutrients

/** Macros plus the kcal computed from them, as sent to the client. */
export interface Counted extends Macronutrients {
    kcal: number,
}
