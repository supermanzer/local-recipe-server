<template>
    <!-- Default rows (not a custom #item slot) so hover, the stacked mobile layout and row click all work -->
    <v-data-table
        :headers="headers"
        :items="recipes"
        :loading="loading"
        mobile-breakpoint="sm"
        class="bg-transparent"
        @click:row="onRowClick"
    >
        <template #[`header.ingredients`]="{ column }">
            {{ selectedIngredientNames.length === 0 ? column.title : "Remaining ingredients" }}
        </template>

        <template #[`item.name`]="{ item }">
            <span class="text-title-small">{{ item.name }}</span>
        </template>

        <template #[`item.ingredients`]="{ item }">
            <span class="text-body-medium text-md-on-surface-variant">{{ remainingIngredients(item) }}</span>
        </template>

        <template #[`item.actions`]="{ item }">
            <v-tooltip text="Open recipe">
                <template #activator="{ props }">
                    <v-btn
                        v-bind="props"
                        icon="mdi-chevron-right"
                        :aria-label="`Open ${item.name}`"
                        @click.stop="goToRecipe(item.id)"
                    />
                </template>
            </v-tooltip>
        </template>

        <template #no-data>
            <v-empty-state
                icon="mdi-pot-steam-outline"
                title="No recipes found"
                :text="selectedIngredientNames.length
                    ? 'No recipe uses all of the selected ingredients. Try removing one.'
                    : 'Create your first recipe with the New recipe button.'"
            />
        </template>
    </v-data-table>
</template>

<script setup lang="js">
const { goToRecipe } = recipeUtils()

const { selectedIngredientNames } = defineProps({
    recipes: {type: Array, required: false, default: () => []},
    selectedIngredientNames: {type: Array, required: false, default: () => []},
    loading: {type: Boolean, required: false, default: false}
})

const headers = [
    {title: 'Recipe', key: 'name', value: 'name'},
    {
        title: 'Ingredients',
        key: 'ingredients',
        value: item => item.ingredients?.map(ing => ing.name).join(', ')
    },
    {title: '', key: 'actions', align: 'end', sortable: false}
]

// Ingredients not already chosen in the search bar (same rule as "Copy missing ingredients")
const remainingIngredients = (item) =>
    missingIngredients(item.ingredients ?? [], selectedIngredientNames)
        .map(o => o.name)
        .join(', ')

const onRowClick = (_event, { item }) => goToRecipe(item.id)
</script>
