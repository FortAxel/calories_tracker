/**
 * Nutrition day keys and calendar-date checks.
 * @author Axel Fortunato
 */

/**
 * Calendar day as YYYY-MM-DD.
 * @param value A Date or a string that starts with that day.
 * @returns {string}
 */
export const dayKey = (value: Date | string): string => {
    if (typeof value === "string") return value.slice(0, 10)

    const month = String(value.getMonth() + 1).padStart(2, "0")
    const day = String(value.getDate()).padStart(2, "0")

    return `${value.getFullYear()}-${month}-${day}`
}

/**
 * Today's calendar day.
 * @returns {string}
 */
export const todayKey = (): string => dayKey(new Date())

/**
 * True when the string is a real YYYY-MM-DD date.
 * @param value Candidate date.
 * @returns {boolean}
 */
export const isDate = (value: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false

    const [year, month, day] = value.split("-").map(Number)
    const date = new Date(year, month - 1, day)

    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}
