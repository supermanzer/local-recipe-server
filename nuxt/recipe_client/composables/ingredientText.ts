/**
 * Plain-text form of a recipe ingredient, shared by the ingredient list and "Copy ingredients",
 * so what is copied reads exactly like what is shown.
 *
 * @module ingredientText
 */

import type { RecipeIngredient } from "~/types/recipe.types";

/**
 * The API sends amounts as decimal strings with two places ("2.00", "0.50").
 * Drop the trailing zeros: "2.00" -> "2", "0.50" -> "0.5", "1.25" -> "1.25".
 */
export const formatAmount = (amount: number | string | null | undefined): string => {
    const value = Number(amount)
    if (amount === null || amount === undefined || amount === '' || !Number.isFinite(value)) {
        return String(amount ?? '').trim()
    }
    return String(value)
}

/** "amount unit name", skipping empty parts (no double spaces when there is no unit). */
export const formatIngredientLine = (ingredient: RecipeIngredient): string =>
    [formatAmount(ingredient.amount), ingredient.unit, ingredient.name]
        .map((part) => String(part ?? '').trim())
        .filter(Boolean)
        .join(' ')

/**
 * Ingredients the user doesn't already have: those whose name is not among the search-bar
 * selection. Matches ListView.vue's "Remaining ingredients" (exact name match).
 */
export const missingIngredients = <T extends { name: string }>(ingredients: T[], selectedNames: string[]): T[] =>
    ingredients.filter((ingredient) => !selectedNames.includes(ingredient.name))
