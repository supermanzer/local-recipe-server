<template>
    <v-card flat color="grey-lighten-3">
        <v-form class="my-6 px-4">
            <p class="text-h3 my-5">{{ name }}</p>
            <v-alert v-if="restoredDraft" type="info" variant="tonal" class="mb-4">
                Restored your unsaved changes.
            </v-alert>
            <v-alert v-if="saveError" type="error" variant="tonal" class="mb-4">
                {{ saveError }}
            </v-alert>
            <v-text-field
              v-model="formData.name"
              label="Recipe name"
              required
            />
            <!-- Ingredients -->
            <CreateIngredients
              v-model="formData.ingredients"
              :options="ingredientOptions"
              @update:model-value="formData.ingredients = $event"
            />
            <v-divider class="my-4"></v-divider>
            <!-- Steps -->
             <CreateSteps
             v-model="formData.steps"
             :ingredients="formData.ingredients"
             @update:model-value="formData.steps = $event"
             />
            <!-- Action Buttons -->
            <v-row class="action-buttons my-4" justify="space-around">
                <v-btn
                  color="secondary"
                  text="Cancel"
                  @click="cancelEdit"
                />
                <v-btn
                  color="primary"
                  text="Save"
                  :loading="isSubmitting"
                  @click="submitRecipe"
                />
            </v-row>
        </v-form>
    </v-card>
</template>

<script setup lang="ts">
import type { RecipeCreatePayload, Ingredient } from '~/types/recipe.types';
import CreateIngredients from './CreateIngredients.vue';
import CreateSteps from './CreateSteps.vue';

const {createRecipe, updateRecipe, getRecipe, getIngredients, convertRecipeToFormData} = recipeUtils();
const { getErrorMessage } = useAuth();

const route = useRoute()
const router = useRouter()
const recipeId = route.params.id ? parseInt(route.params.id as string) : null;
const isEditMode = recipeId !== null;
const name = computed(() => isEditMode ? 'Edit Recipe' : 'New Recipe');
const ingredientOptions = ref<Ingredient[]>([]);
const { saveDraft, loadDraft, clearDraft } = useRecipeDraft(recipeId);

const isSubmitting = ref(false);
const saveError = ref('');
const restoredDraft = ref(false);

definePageMeta({
    name: name.value,
    middleware: ['auth']
});

const formData = ref<RecipeCreatePayload>({
    name: '',
    ingredients: [],
    steps: []
});


const submitRecipe = async() => {
    isSubmitting.value = true;
    saveError.value = '';
    // Keep the edit in localStorage until the server confirms it, so it survives a dead session
    saveDraft(formData.value);
    try {
        const recipe = (isEditMode && recipeId)
            ? await updateRecipe(recipeId, formData.value)
            : await createRecipe(formData.value);
        clearDraft();
        await navigateTo(`/recipes/${recipe?.id}`);
    } catch (error) {
        // Stay on the form: the draft is kept, and if the session ended useAuth has already
        // sent the user to /login?redirect=<this page>, which brings them back here.
        saveError.value = getErrorMessage(error);
    } finally {
        isSubmitting.value = false;
    }
}

const cancelEdit = () => {
    clearDraft();
    router.back();
}

onMounted( async() => {
    try {
        const draft = loadDraft();
        if (draft) {
            formData.value = draft;
            restoredDraft.value = true;
        } else if (isEditMode && recipeId) {
            const recipe = await getRecipe(recipeId.toString());
            const formRecipe = convertRecipeToFormData(recipe)

            formData.value.name = formRecipe.name;
            formData.value.ingredients = formRecipe.ingredients;
            formData.value.steps = formRecipe.steps;
        }
        ingredientOptions.value = await getIngredients();
    } catch (error) {
        saveError.value = getErrorMessage(error);
    }
})

</script>