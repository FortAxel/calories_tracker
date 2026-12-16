import { Recipe } from "./recipe.js";

export interface Meal {
    id: string,
    grams: number,
    recipe: Recipe
}
