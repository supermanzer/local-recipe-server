<template>
    <v-card color="surface-container-low">
        <v-card-title class="text-title-large">Steps</v-card-title>
        <v-card-text class="d-flex flex-column ga-4">
            <RecipesStepItem
                v-for="(step, index) in modelValue"
                :key="index"
                :step="step"
                :ingredients="ingredients"
                @update:step="updateStep(index, $event)"
                @delete="removeStep(index)"
            />
            <p v-if="!modelValue.length" class="text-body-medium text-md-on-surface-variant">
                No steps yet.
            </p>
        </v-card-text>
        <v-card-actions class="px-4 pb-4">
            <v-btn variant="tonal" prepend-icon="mdi-plus" text="Add step" @click="addStep" />
        </v-card-actions>
    </v-card>
</template>

<script setup lang="ts">
import type { RecipeStepInput, RecipeIngredientInput } from '~/types/recipe.types'

const props = defineProps<{
    modelValue: RecipeStepInput[]
    ingredients: RecipeIngredientInput[]
}>()

const emit = defineEmits<{
    'update:modelValue': [steps: RecipeStepInput[]]
}>()

/**
 * Update a specific step in the array
 * Called when StepItem emits an update
 */
const updateStep = (index: number, updatedStep: RecipeStepInput) => {
    const updated = [...props.modelValue]
    updated[index] = updatedStep
    emit('update:modelValue', updated)
}

/**
 * Add a new step with the next available order number
 */
const addStep = () => {
    const newOrder = Math.max(...props.modelValue.map(s => s.order), 0) + 1
    emit('update:modelValue', [
        ...props.modelValue,
        { order: newOrder, step: '', component: null, ingredients: [] }
    ])
}

/**
 * Remove a step at the specified index
 */
const removeStep = (index: number) => {
    emit('update:modelValue', props.modelValue.filter((_, i) => i !== index))
}
</script>