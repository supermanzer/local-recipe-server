<template>
    <div>
        <h1 class="text-headline-large mb-6">Recipes</h1>
        <recipes-search-bar class="mb-4" @ingedient-selected="filterRecipes" />
        <recipes-list-view
            v-if="recipes"
            :recipes="recipes"
            :selected-ingredient-names="selectedIngredientNames"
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
    </div>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify';
import type { Recipe } from '~/types/recipe.types';

interface FilterData {
    ids: number[];
    names: string[];
}

definePageMeta({
    name: "RecipesHome",
    middleware: 'auth'
});


const {getRecipes, searchRecipes} = recipeUtils();
const { smAndUp } = useDisplay();

const recipes = ref<Recipe[]>([]);
const selectedIngredientNames = ref<string[]>([])
const filtering = ref(false)

const {data, error} = await useAsyncData('recipes',() => getRecipes());

if (data.value) {
    recipes.value = data.value;
} else {
    console.log("GOT ERROR: ", error)
}

const filterRecipes = async (data: FilterData) => {
    console.log("Filtering recipes!");
    const ids = data.ids
    selectedIngredientNames.value = data.names
    filtering.value = true;
    try {
        const filtered = await searchRecipes(ids);
        recipes.value = filtered;
        console.log("Recipes filtered to: ", filtered);
    } finally {
        filtering.value = false;
    }
    
}
</script>