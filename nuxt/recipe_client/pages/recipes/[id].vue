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
            <div class="d-flex ga-1">
                <RecipesEditButton />
                <RecipesDeleteButton :recipe-id="recipe.id" :recipe-name="recipe.name" />
            </div>
        </div>
        <v-card-text class="px-0 pt-6">
            <v-row>
                <v-col cols="12" md="4">
                    <v-card ref="inlineIngredients" color="surface-container-low">
                        <v-card-item>
                            <v-card-title class="text-title-large">Ingredients</v-card-title>
                            <template #append>
                                <RecipesCopyIngredientsMenu
                                    :ingredients="recipe.ingredients"
                                    :selected-names="ingredientSelection.names"
                                />
                            </template>
                        </v-card-item>
                        <RecipesIngredientList
                            :ingredients="recipe.ingredients"
                            :highlighted-ids="highlightedIngredientIds"
                        />
                    </v-card>
                </v-col>
                <!-- Below md, keep step text clear of the side sheet's 40px tab -->
                <v-col cols="12" md="8" :class="{ 'pe-10': !mdAndUp }">
                    <RecipesStepList
                        :steps="recipe.recipe_steps"
                        @step-selected="onStepSelected"
                    />
                </v-col>
            </v-row>
        </v-card-text>

        <!-- Phones and small tablets: once the ingredients card scrolls away, a side sheet
             with a tab handle brings the same list back over the steps (#12) -->
        <v-fade-transition>
            <RecipesIngredientsSideSheet
                v-if="showIngredientsSheet"
                v-model="ingredientsDrawerOpen"
                title="Ingredients"
            >
                <template #actions>
                    <RecipesCopyIngredientsMenu
                        :ingredients="recipe.ingredients"
                        :selected-names="ingredientSelection.names"
                        compact
                    />
                </template>
                <RecipesIngredientList
                    :ingredients="recipe.ingredients"
                    :highlighted-ids="highlightedIngredientIds"
                />
            </RecipesIngredientsSideSheet>
        </v-fade-transition>
    </v-card>
    <v-empty-state
        v-else
        icon="mdi-pot-steam-outline"
        title="Recipe not found"
        text="It may have been removed, or it could not be loaded."
    />
</template>

<script setup lang="js">
import { useDisplay, useLayout } from 'vuetify'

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

// Ingredients picked on the home page ("what I have"), for "Copy missing ingredients" (#8)
const ingredientSelection = useIngredientSelection()

// ----- Mobile ingredients side sheet (#12) -----
const { mdAndUp } = useDisplay()
const { mainRect } = useLayout()

// Is the inline ingredients card on screen? The top root margin excludes the strip under the
// app bar, so a card hidden behind the bar counts as scrolled away. Starts true: no tab flash.
const inlineIngredients = useTemplateRef('inlineIngredients')
const inlineIngredientsVisible = ref(true)
useIntersectionObserver(
    inlineIngredients,
    ([entry]) => { inlineIngredientsVisible.value = entry?.isIntersecting ?? true },
    { rootMargin: `-${mainRect.value.top}px 0px 0px 0px` }
)

/** Whether the side sheet is expanded into the viewport (false: only its tab shows). */
const ingredientsDrawerOpen = ref(false)
const showIngredientsSheet = computed(() => !mdAndUp.value && !inlineIngredientsVisible.value)

// When the sheet goes away (card back in view, or the window widened to md), collapse it,
// so it doesn't reappear already open over the steps.
watch(showIngredientsSheet, (shown) => {
    if (!shown) ingredientsDrawerOpen.value = false
})
</script>
