<template>
   <!-- md3-selectable: ingredients used by the selected step get the MD3 selected fill.
        Transparent so the surrounding surface-container card shows through. -->
   <v-list class="md3-selectable" density="comfortable" bg-color="transparent">
    <RecipesIngredientListItem
      v-for="ingredient in ingredients"
      :key="ingredient.id"
      :ingredient="ingredient"
      :highlighted-ids="highlightedIds"
    />
   </v-list>
</template>

<script setup lang="js">
 const { ingredients, highlightedIds } = defineProps({
    ingredients: { type: Array, required: false, default: () => [] },
    highlightedIds: { type: Array, required: false, default: () => [] }
 })
</script>
