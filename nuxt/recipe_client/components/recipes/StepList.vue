<template>
    <div>
        <h2 v-if="!steps[0]?.component" class="text-title-large mb-2">Steps</h2>
        <v-list lines="three" class="md3-selectable">
            <template v-for="(step, idx) in steps" :key="step.id">
                <v-list-subheader v-if="isNewComponentGroup(idx)" class="text-title-small" :title="`For the ${step.component}`" />
                <v-list-item
                    :active="activeStepId === step.id"
                    rounded="lg"
                    @click="selectStep(step)"
                >
                    <template #prepend>
                        <!-- Avatar, not an icon: MDI only has numeric-circle glyphs for 0-9 -->
                        <v-avatar color="secondary-container" size="32" class="text-label-large">
                            {{ step.order }}
                        </v-avatar>
                    </template>
                    <v-list-item-title class="text-title-medium">Step {{ step.order }}</v-list-item-title>
                    <p class="text-body-medium text-pre-wrap">{{ step.step }}</p>
                </v-list-item>
                <v-divider v-if="idx < steps.length - 1" inset />
            </template>
        </v-list>
    </div>
</template>

<script setup lang="js">
const { steps } = defineProps({
    steps: { type: Array, required: false, default: () => [] }
})

const emit = defineEmits(['step-selected'])

const activeStepId = ref(null)

// A subheader is shown whenever a step starts a new (non-empty) component group,
// i.e. its component differs from the immediately preceding step's.
const isNewComponentGroup = (idx) => {
    if (!steps[idx]?.component) return false
    return idx === 0 || steps[idx - 1].component !== steps[idx].component
}

const selectStep = (step) => {
    activeStepId.value = step.id
    emit('step-selected', step)
}
</script>
