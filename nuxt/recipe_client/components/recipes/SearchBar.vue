<template>
    <v-combobox
        v-if="ingredients"
        v-model="state.ingrediengs"
        :items="ingredients"
        item-title="name"
        item-value="id"
        multiple
        label="Search by ingredients"
        prepend-inner-icon="mdi-magnify"
        chips
        closable-chips
        clearable
        @update:model-value="selectIngredient"
    />
</template>

<script setup lang="js">
const {getIngredients} = recipeUtils();
const emits = defineEmits(['ingedientSelected'])

const { selectedIds } = defineProps({
    /** Ingredient ids to show as already selected (restores the selection on return to the page) */
    selectedIds: { type: Array, required: false, default: () => [] }
})

const state = reactive({
    ingrediengs: []
})
const {data: ingredients, error} = await useAsyncData('ingredients',() => getIngredients());

state.ingrediengs = (ingredients.value ?? []).filter((o) => selectedIds.includes(o.id))

if (error) {
    console.error(error)
}

const selectIngredient = () => {
    const ingredient_ids = state.ingrediengs.map((o) => o.id);
    const inredient_names = state.ingrediengs.map((o) => o.name);
    const data = {
        ids: ingredient_ids,
        names: inredient_names
    }
    emits('ingedientSelected', data)
}

</script>
