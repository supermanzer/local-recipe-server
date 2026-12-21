<template>
    <!-- Highlight = MD3 selected state (colour) + check icon and bold text (not colour alone) -->
    <v-list-item :active="isHighlighted" rounded="lg">
        <v-list-item-title class="text-wrap text-body-large" :class="{ 'font-weight-bold': isHighlighted }">
            {{ itemTitle }}
        </v-list-item-title>
        <template v-if="isHighlighted" #append>
            <v-icon icon="mdi-check-circle" />
        </template>
    </v-list-item>
</template>

<script setup lang="js">
const { ingredient, highlightedIds } = defineProps({
    ingredient: { type: Object, required: false, default: () => {} },
    highlightedIds: { type: Array, required: false, default: () => [] }
})

// Same text as "Copy ingredients" puts on the clipboard (no trailing zeros: "2.00" -> "2")
const itemTitle = computed(() => formatIngredientLine(ingredient))

const isHighlighted = computed(() => highlightedIds.includes(ingredient.id))
</script>
