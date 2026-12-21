<template>
    <v-menu location="bottom end">
        <template #activator="{ props: menuProps }">
            <!-- Compact (inside the side sheet): icon button with a name and a tooltip -->
            <v-tooltip v-if="compact" text="Copy ingredients" location="bottom">
                <template #activator="{ props: tooltipProps }">
                    <v-btn
                        v-bind="mergeProps(menuProps, tooltipProps)"
                        icon="mdi-content-copy"
                        aria-label="Copy ingredients"
                    />
                </template>
            </v-tooltip>
            <v-btn
                v-else
                v-bind="menuProps"
                variant="tonal"
                prepend-icon="mdi-content-copy"
                append-icon="mdi-menu-down"
                text="Copy"
                aria-label="Copy ingredients"
            />
        </template>

        <v-list>
            <v-list-item
                prepend-icon="mdi-format-list-bulleted"
                title="Copy all ingredients"
                @click="copyLines(ingredients)"
            />
            <!-- Only when the user picked ingredients they have on the home page -->
            <v-list-item
                v-if="hasSelection"
                prepend-icon="mdi-cart-outline"
                :title="`Copy missing ingredients (${missing.length})`"
                :disabled="missing.length === 0"
                @click="copyLines(missing)"
            />
        </v-list>
    </v-menu>

    <!-- Success: MD3 snackbar (inverse surface, from the VSnackbar defaults) -->
    <v-snackbar v-model="snackbar">{{ snackbarText }}</v-snackbar>

    <!-- Failure: the copy is an action with no form, so a dialog (design system).
         It still gets the user their list: the text is shown ready to select and copy. -->
    <v-dialog v-model="failure.open" max-width="480">
        <v-card>
            <v-card-title class="text-headline-small">Couldn't copy</v-card-title>
            <v-card-text>
                <p class="text-body-medium mb-4">{{ failure.reason }} Select the list below and copy it yourself.</p>
                <v-textarea
                    :model-value="failure.text"
                    label="Ingredients"
                    readonly
                    rows="3"
                />
            </v-card-text>
            <v-card-actions class="justify-end">
                <v-btn text="Close" @click="failure.open = false" />
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script setup lang="js">
import { mergeProps } from 'vue'

const { ingredients, selectedNames } = defineProps({
    ingredients: { type: Array, required: false, default: () => [] },
    /** Names picked in the home page search bar: ingredients the user already has */
    selectedNames: { type: Array, required: false, default: () => [] },
    /** Icon-only activator, for tight spaces such as the side sheet header */
    compact: { type: Boolean, required: false, default: false }
})

const hasSelection = computed(() => selectedNames.length > 0)
const missing = computed(() => missingIngredients(ingredients, selectedNames))

const { copy, copied, isSupported } = useClipboard()

const snackbar = ref(false)
const snackbarText = ref('')
const failure = reactive({ open: false, reason: '', text: '' })

const plural = (n) => `${n} ingredient${n === 1 ? '' : 's'}`

const copyLines = async (list) => {
    const text = list.map(formatIngredientLine).join('\n')
    const fail = (reason) => Object.assign(failure, { open: true, reason, text })

    // The Clipboard API exists only in secure contexts (HTTPS, localhost)
    if (!isSupported.value) {
        return fail("This browser doesn't allow copying here: the clipboard needs a secure (HTTPS) connection.")
    }
    try {
        // VueUse 14 falls back to execCommand('copy') itself and doesn't reject; `copied`
        // only stays false if nothing was attempted.
        await copy(text)
        if (!copied.value) throw new Error('not copied')
    } catch {
        return fail('The browser blocked access to the clipboard.')
    }
    snackbarText.value = `Copied ${plural(list.length)}`
    snackbar.value = true
}
</script>
