<template>
    <v-skeleton-loader
        v-if="status === 'pending'"
        type="image, heading, list-item-three-line@3"
        class="bg-transparent"
    />
    <v-card v-else-if="recipe">
        <v-img
         :src="img"
         alt=""
         height="300"
         gradient="to top, rgba(0,0,0,0.8), rgba(0,0,0,0.2)"
         cover
         class="align-end rounded-lg"
        >
            <!-- Text on an image sits on the scrim: the one place text-white is allowed -->
            <div class="d-flex align-center justify-space-between ga-4 pa-4 text-white">
                <h1 class="text-headline-small">{{ recipe.name }}</h1>
                <RecipesEditButton />
            </div>
        </v-img>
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

const img = computed(() => {
    return (Object.hasOwn(recipe, 'img')) ? recipe.img : 'https://images.pexels.com/photos/952478/pexels-photo-952478.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2'
})
</script>