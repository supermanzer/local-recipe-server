<template>
    <v-tooltip text="Edit recipe">
        <template #activator="{props}">
            <!-- Standard icon button (design system: icon-only action) -->
            <v-btn
              v-bind="props"
              icon="mdi-pencil-outline"
              aria-label="Edit recipe"
              :to="editUrl"
            />
        </template>
    </v-tooltip>
</template>

<script setup lang="js">
const route  = useRoute();


const editUrl = computed(() => {
    return `/recipes/${route.params.id}-edit`
})
</script>
