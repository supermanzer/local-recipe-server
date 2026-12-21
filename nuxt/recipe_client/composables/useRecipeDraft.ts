/**
 * Persists an in-progress recipe form to localStorage so an unsaved edit survives a dead session.
 * Drafts are keyed per recipe: `recipeDraft:new` for create, `recipeDraft:<id>` for edits.
 * Save before sending the request; clear only once the server confirms the save.
 *
 * @module useRecipeDraft
 */

import type { RecipeCreatePayload } from "~/types/recipe.types";

const DRAFT_PREFIX = 'recipeDraft:'

export const useRecipeDraft = (recipeId: number | null) => {
    const key = `${DRAFT_PREFIX}${recipeId ?? 'new'}`

    const saveDraft = (data: RecipeCreatePayload) => {
        if (!import.meta.client) return
        try {
            localStorage.setItem(key, JSON.stringify(data))
        } catch {
            // Storage full or unavailable: saving still proceeds, we just can't protect the draft
        }
    }

    const loadDraft = (): RecipeCreatePayload | null => {
        if (!import.meta.client) return null
        const stored = localStorage.getItem(key)
        if (!stored) return null
        try {
            return JSON.parse(stored) as RecipeCreatePayload
        } catch {
            localStorage.removeItem(key)
            return null
        }
    }

    const clearDraft = () => {
        if (import.meta.client) {
            localStorage.removeItem(key)
        }
    }

    return { saveDraft, loadDraft, clearDraft }
}
