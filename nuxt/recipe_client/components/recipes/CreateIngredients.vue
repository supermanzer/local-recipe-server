<template>
    <v-card color="surface-container-low">
        <v-card-title class="text-title-large">Ingredients</v-card-title>

        <v-card-text class="d-flex flex-column ga-4">
            <!-- Stacks on phones, one line from sm up -->
            <v-row
              v-for="(ingredient, index) in props.modelValue"
              :key="index"
              dense
              align="center"
            >
                <v-col cols="12" sm="6">
                    <v-combobox
                    :model-value="ingredient.name"
                    label="Ingredient name"
                    :items="options"
                    item-title="name"
                    item-value="name"
                    density="comfortable"
                    @update:model-value="(value) => updateIngredientName(index, value)"
                    />
                </v-col>
                <v-col cols="5" sm="2">
                    <v-text-field
                      v-model="ingredient.amount"
                      label="Amount"
                      density="comfortable"
                    />
                </v-col>
                <v-col cols="5" sm="3">
                    <v-text-field
                      v-model="ingredient.unit"
                      label="Unit"
                      density="comfortable"
                    />
                </v-col>
                <v-col cols="2" sm="1" class="text-end">
                    <v-tooltip text="Remove ingredient">
                        <template #activator="{props: delProps}">
                            <v-btn
                              v-bind="delProps"
                              icon="mdi-delete-outline"
                              color="error"
                              :aria-label="`Remove ingredient ${index + 1}`"
                              @click="removeIngredient(index)"
                            />
                        </template>
                    </v-tooltip>
                </v-col>
            </v-row>
            <p v-if="!props.modelValue.length" class="text-body-medium text-md-on-surface-variant">
                No ingredients yet.
            </p>
        </v-card-text>

        <v-card-actions class="px-4 pb-4">
            <v-btn variant="tonal" prepend-icon="mdi-plus" text="Add ingredient" @click="addIngredient" />
        </v-card-actions>
    </v-card>
</template>

<script setup lang="ts">
interface Ingredient {
    name: string;
    amount: number | string;
    unit: string;
}

const props = defineProps<{modelValue: Ingredient[], options: Ingredient[]}>();
const emit = defineEmits(['update:modelValue']);

const updateIngredientName = (index: number, value: any) => {
    // Extract name if value is an object, otherwise use value as-is
    const name = typeof value === 'object' && value !== null && value.name ? value.name : value;
    const updated = [...props.modelValue];
    updated[index].name = name;
    emit('update:modelValue', updated);
};

const addIngredient = () => {
    emit('update:modelValue', [...props.modelValue, {name: '', amount: 0, unit: ''}])
}

const removeIngredient = (index: number) => {
    emit('update:modelValue', props.modelValue.filter((_, i) => i !== index));
};

</script>