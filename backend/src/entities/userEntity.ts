/**
 * In-memory user. update writes through the repository and refreshes today.
 * @author Axel Fortunato
 */

import { DayEntity } from "../modules/nutrition/entities/dayEntity.js";
import { dayKey, todayKey } from "../modules/nutrition/utils/day.js";
import type { User, UserUpdate } from "../types/user.js";

export class UserEntity implements User {
    constructor(
        private state: User,
        private readonly write: (patch: UserUpdate) => Promise<void>,
    ) {}

    get id(): string { return this.state.id }
    get mail(): string { return this.state.mail }
    get firstName(): string { return this.state.firstName }
    get lastName(): string { return this.state.lastName }
    get birthDate(): string { return this.state.birthDate }
    get password(): string { return "" }
    get nutrition(): User["nutrition"] { return this.state.nutrition }

    /**
     * Persists the patch. A new objective is also applied to today.
     * @see setObjective
     */
    update = async (patch: UserUpdate): Promise<void> => {
        await this.write(patch)
        const objective = patch.objective

        if (objective) {
            const today = todayKey()

            for (const profile of this.state.nutrition) {
                for (const day of profile.nutritionDays) {
                    if (day instanceof DayEntity && dayKey(day.date) === today) {
                        await day.update({ objective })
                    }
                }
            }
        }

        const mail = patch.mail ?? this.state.mail
        const nutrition = objective
            ? this.state.nutrition.map((profile, index) => index > 0 ? profile : {
                objective,
                foods: profile.foods,
                nutritionDays: profile.nutritionDays,
            })
            : this.state.nutrition

        this.state = {
            id: this.state.id,
            mail,
            firstName: patch.firstName ?? this.state.firstName,
            lastName: patch.lastName ?? this.state.lastName,
            birthDate: patch.birthDate ?? this.state.birthDate,
            password: "",
            nutrition,
        }
    }
}
