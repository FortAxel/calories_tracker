import { NutritionUser } from "../modules/nutrition/types/nutritionUser.js";

export interface User {
    id: string,
    mail: string,
    password: string,
    nutrition: NutritionUser[]
}
