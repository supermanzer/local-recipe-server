<template>
    <v-tooltip text="Edit recipe">
        <template #activator="{props}">
            <!-- Filled tonal icon button: stays legible on the hero image -->
            <v-btn
              v-bind="props"
              icon="mdi-pencil-outline"
              variant="flat"
              color="primary-container"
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
