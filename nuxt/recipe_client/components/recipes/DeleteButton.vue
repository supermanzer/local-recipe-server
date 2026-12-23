<template>
    <v-tooltip text="Delete recipe">
        <template #activator="{ props }">
            <!-- Destructive icon action (design system) -->
            <v-btn
                v-bind="props"
                icon="mdi-delete-outline"
                color="error"
                aria-label="Delete recipe"
                @click="open"
            />
        </template>
    </v-tooltip>

    <!-- Persistent while the request is in flight, so it can't be dismissed half way -->
    <v-dialog v-model="dialog" max-width="480" :persistent="deleting">
        <v-card>
            <v-card-title class="text-headline-small text-wrap">Delete recipe?</v-card-title>
            <v-card-text>
                <p class="text-body-medium">
                    “{{ recipeName }}” and its steps will be permanently deleted. This can't be undone.
                </p>
                <v-alert v-if="errorMessage" type="error" class="mt-4">{{ errorMessage }}</v-alert>
            </v-card-text>
            <v-card-actions class="justify-end">
                <v-btn text="Cancel" :disabled="deleting" @click="dialog = false" />
                <v-btn
                    text="Delete"
                    variant="flat"
                    color="error"
                    :loading="deleting"
                    @click="confirmDelete"
                />
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
const { recipeId, recipeName } = defineProps<{
    recipeId: number
    recipeName: string
}>()

const { deleteRecipe } = recipeUtils()
const { getErrorMessage } = useAuth()
// Read by the recipe list, which shows the snackbar
const deletedName = useState<string | null>('recipes.deletedName', () => null)

const dialog = ref(false)
const deleting = ref(false)
const errorMessage = ref('')

const open = () => {
    errorMessage.value = ''
    dialog.value = true
}

const confirmDelete = async () => {
    // A second click can arrive before the loading state disables the button
    if (deleting.value) return
    deleting.value = true
    errorMessage.value = ''
    try {
        await deleteRecipe(recipeId)
    } catch (error) {
        errorMessage.value = getErrorMessage(error)
        deleting.value = false
        return
    }
    // A leftover edit draft would otherwise outlive the recipe
    useRecipeDraft(recipeId).clearDraft()
    deletedName.value = recipeName
    // replace: Back should not return to a recipe that no longer exists
    await navigateTo('/', { replace: true })
}
</script>
