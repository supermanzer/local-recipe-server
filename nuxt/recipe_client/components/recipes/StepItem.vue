<template>
    <!-- One step = one outlined block on the section surface -->
    <div class="md3-outlined rounded-lg bg-surface pa-4">
        <div class="d-flex align-center mb-3">
            <span class="text-title-medium">Step {{ step.order }}</span>
            <v-spacer />
            <v-tooltip text="Remove step">
                <template #activator="{ props: delProps }">
                    <v-btn
                        v-bind="delProps"
                        icon="mdi-delete-outline"
                        color="error"
                        density="comfortable"
                        :aria-label="`Remove step ${step.order}`"
                        @click="$emit('delete')"
                    />
                </template>
            </v-tooltip>
        </div>
        <v-row dense>
            <v-col cols="4" sm="3" md="2">
                <v-text-field
                    :model-value="step.order"
                    label="Step #"
                    type="number"
                    min="1"
                    density="comfortable"
                    @update:model-value="updateOrder"
                />
            </v-col>
            <v-col cols="8" sm="9" md="10">
                <v-text-field
                    :model-value="step.component"
                    label="Section (optional)"
                    placeholder="e.g. sauce"
                    hint="Shown on the recipe as “For the …”"
                    density="comfortable"
                    clearable
                    @update:model-value="updateComponent"
                />
            </v-col>
            <v-col cols="12" md="7">
                <v-textarea
                    :model-value="step.step"
                    label="Step instructions"
                    rows="3"
                    density="comfortable"
                    @update:model-value="updateStepText"
                />
            </v-col>
            <v-col cols="12" md="5">
                <v-autocomplete
                    v-model="selectedIngredients"
                    :items="ingredientOptions"
                    label="Ingredients for this step"
                    multiple
                    chips
                    closable-chips
                    density="comfortable"
                    @update:model-value="updateIngredients"
                />
            </v-col>
        </v-row>
    </div>
</template>

<script setup lang="ts">
import type { RecipeStepInput, RecipeIngredientInput } from '~/types/recipe.types'

interface Props {
    step: RecipeStepInput
    ingredients: RecipeIngredientInput[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
    'update:step': [step: RecipeStepInput]
    'delete': []
}>()

// Local state for selected ingredients (array of indices)
const selectedIngredients = ref<number[]>(
    props.step.ingredients.map(ing => ing.ingredient_index)
)

// Watch for external changes (e.g., when loading a recipe)
// This syncs selectedIngredients when the step prop changes
watch(
    () => props.step.ingredients,
    (newIngredients) => {
        selectedIngredients.value = newIngredients.map(ing => ing.ingredient_index)
    },
    { deep: true }
)

// Computed options for autocomplete
const ingredientOptions = computed(() =>
    props.ingredients.map((ing, idx) => ({
        title: `${ing.name} (${ing.amount} ${ing.unit})`,
        value: idx
    }))
)

// Emit updated step when order changes
const updateOrder = (newOrder: string) => {
    const newOrderInt = Number(newOrder)
    emit('update:step', {
        ...props.step,
        order: newOrderInt
    })
}

// Emit updated step when step text changes
const updateStepText = (newText: string) => {
    emit('update:step', {
        ...props.step,
        step: newText
    })
}

// Emit updated step when the section heading changes
const updateComponent = (newComponent: string | null) => {
    emit('update:step', {
        ...props.step,
        component: newComponent || null
    })
}

// Emit updated step when ingredients selection changes
const updateIngredients = (selectedIndices: number[]) => {
    emit('update:step', {
        ...props.step,
        ingredients: selectedIndices.map(idx => ({
            ingredient_index: idx
        }))
    })
}
</script>
