<template>
    <!--
        MD3 standard (non-modal) side sheet on the right, with a tab handle on its left edge.
        The tab is a child of the sheet, so it slides with it: collapsed, only the tab shows.
        No scrim: the steps beside it stay usable (tapping a step highlights its ingredients here).
        Styles: .md3-side-sheet in assets/css/design-system.css.
    -->
    <aside
        class="md3-side-sheet"
        :class="{ 'md3-side-sheet--open': open }"
        :aria-label="title"
        @keydown.esc="close"
    >
        <!-- A native button (focusable, Enter/Space for free) styled as a tab, not a v-btn -->
        <button
            ref="tab"
            v-ripple
            type="button"
            class="md3-side-sheet__tab bg-secondary-container"
            :aria-expanded="open ? 'true' : 'false'"
            :aria-controls="panelId"
            @click="open = !open"
        >
            <v-icon :icon="icon" size="small" />
            <span class="md3-side-sheet__tab-label text-label-large">{{ title }}</span>
        </button>

        <!-- inert while collapsed: off-screen content must not take focus or be read out -->
        <div
            :id="panelId"
            ref="panel"
            class="md3-side-sheet__panel bg-surface-container-low"
            :inert="!open"
        >
            <div class="d-flex align-center justify-space-between ga-2 ps-4 pe-2 pt-4 pb-2">
                <h2 class="text-title-large">{{ title }}</h2>
                <slot name="actions" />
            </div>
            <div class="md3-side-sheet__body">
                <slot />
            </div>
        </div>
    </aside>
</template>

<script setup lang="js">
const open = defineModel({ type: Boolean, default: false })

defineProps({
    title: { type: String, required: true },
    icon: { type: String, required: false, default: 'mdi-format-list-bulleted' }
})

const panelId = `side-sheet-${useId()}`
const tab = useTemplateRef('tab')
const panel = useTemplateRef('panel')

// Escape collapses the sheet. If focus was inside it, hand focus back to the tab:
// the panel turns inert and focus would otherwise drop to <body>.
const close = () => {
    if (!open.value) return
    const focusWasInside = panel.value?.contains(document.activeElement)
    open.value = false
    if (focusWasInside) tab.value?.focus()
}
</script>
