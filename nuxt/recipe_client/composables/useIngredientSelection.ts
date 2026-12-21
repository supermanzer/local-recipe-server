/**
 * The ingredients picked in the home page's search bar ("ingredients I already have"),
 * shared across client-side navigation so the recipe detail page can offer
 * "Copy missing ingredients". Set by `pages/index.vue` when the search bar emits
 * `ingedient-selected`. In memory only: a full page reload clears it.
 *
 * @module useIngredientSelection
 */

export interface IngredientSelection {
    /** Ingredient ids, used to filter the recipe list */
    ids: number[];
    /** Ingredient names, used to work out the remaining (missing) ingredients */
    names: string[];
}

export const useIngredientSelection = () =>
    useState<IngredientSelection>('ingredientSelection', () => ({ ids: [], names: [] }))
