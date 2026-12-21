<template>
    <v-skeleton-loader
        v-if="status === 'pending'"
        type="heading, list-item-three-line@3"
        class="bg-transparent"
    />
    <v-card v-else-if="recipe">
        <!-- Plain header row: no hero image (#13), the recipe has no image field -->
        <div class="d-flex align-center justify-space-between ga-4">
            <h1 class="text-headline-large">{{ recipe.name }}</h1>
            <RecipesEditButton />
        </div>
        <v-card-text class="px-0 pt-6">
            <v-row>
                <v-col cols="12" md="4">
                    <v-card color="surface-container-low">
                        <v-card-title class="text-title-large">Ingredients</v-card-title>
                        <RecipesIngredientList
                            :ingredients="recipe.ingredients"
                            :highlighted-ids="highlightedIngredientIds"
                        />
                    </v-card>
                </v-col>
                <v-col cols="12" md="8">
                    <RecipesStepList
                        :steps="recipe.recipe_steps"
                        @step-selected="onStepSelected"
                    />
                </v-col>
            </v-row>
        </v-card-text>
    </v-card>
    <v-empty-state
        v-else
        icon="mdi-pot-steam-outline"
        title="Recipe not found"
        text="It may have been removed, or it could not be loaded."
    />
</template>

<script setup lang="js">
const {getRecipe} = recipeUtils();
const route  = useRoute();
const {data:recipe, status} = useAsyncData('recipe', () => getRecipe(route.params.id))

definePageMeta({
    name: "RecipeDetail",
    middleware: 'auth'
});

const highlightedIngredientIds = ref([])

const onStepSelected = (step) => {
    // Extract ingredient IDs from the step's step_ingredients
    if (step.step_ingredients && step.step_ingredients.length > 0) {
        highlightedIngredientIds.value = step.step_ingredients.map(si => si.ingredient.id)
    } else {
        highlightedIngredientIds.value = []
    }
}

</script>