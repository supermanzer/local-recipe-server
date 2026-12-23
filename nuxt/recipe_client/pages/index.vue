<template>
    <div>
        <h1 class="text-headline-large mb-6">Recipes</h1>
        <recipes-search-bar
            class="mb-4"
            :selected-ids="ingredientSelection.ids"
            @ingedient-selected="filterRecipes"
        />
        <recipes-list-view
            v-if="recipes"
            :recipes="recipes"
            :selected-ingredient-names="ingredientSelection.names"
            :loading="filtering"
        />

        <!-- The screen's primary action: MD3 FAB, extended with a label where there is room -->
        <v-fab
            app
            location="bottom end"
            size="large"
            :extended="smAndUp"
            :prepend-icon="smAndUp ? 'mdi-plus' : undefined"
            :icon="smAndUp ? undefined : 'mdi-plus'"
            :text="smAndUp ? 'New recipe' : undefined"
            aria-label="New recipe"
            to="/recipes/new"
        />

        <!-- Lives here, not on the detail page, which is gone by the time it shows -->
        <v-snackbar v-model="showDeleted">{{ deletedMessage }}</v-snackbar>
    </div>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify';
import type { Recipe } from '~/types/recipe.types';
import type { IngredientSelection } from '~/composables/useIngredientSelection';

definePageMeta({
    name: "RecipesHome",
    middleware: 'auth'
});


const {getRecipes, searchRecipes} = recipeUtils();
const { smAndUp } = useDisplay();

const recipes = ref<Recipe[]>([]);
// Shared with the recipe detail page ("Copy missing ingredients"); survives client-side navigation
const ingredientSelection = useIngredientSelection()
const filtering = ref(false)

// Set by the detail page's delete button; read once, so it doesn't reappear on a later visit
const deletedName = useState<string | null>('recipes.deletedName', () => null)
const deletedMessage = deletedName.value ? `Deleted “${deletedName.value}”` : ''
const showDeleted = ref(Boolean(deletedMessage))
deletedName.value = null

const {data, error} = await useAsyncData('recipes',() => getRecipes());

if (data.value) {
    recipes.value = data.value;
} else {
    console.log("GOT ERROR: ", error)
}

const filterRecipes = async (data: IngredientSelection) => {
    console.log("Filtering recipes!");
    const ids = data.ids
    ingredientSelection.value = { ids: [...data.ids], names: [...data.names] }
    filtering.value = true;
    try {
        const filtered = await searchRecipes(ids);
        recipes.value = filtered;
        console.log("Recipes filtered to: ", filtered);
    } finally {
        filtering.value = false;
    }
}

// Back from a recipe with a selection still set: show the list filtered by it again
if (ingredientSelection.value.ids.length) {
    filterRecipes(ingredientSelection.value)
}
</script>