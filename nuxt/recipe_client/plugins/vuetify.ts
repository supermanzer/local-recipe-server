// Material Design 3 design system for Local Recipes.
// Rules, tokens and "which component for what": docs/ui-design-system.md
import '@mdi/font/css/materialdesignicons.css'

import 'vuetify/styles'
// After vuetify/styles on purpose: same-specificity rules here (button case, dividers) must win
import '~/assets/css/design-system.css'
import { createVuetify } from 'vuetify'
import { buildThemes } from '~/theme/palette'

/**
 * The colour every accent role is generated from. Change this line to re-colour the accents.
 * The sand surfaces have their own hue: buildThemes' optional second argument.
 */
const SEED_COLOR = '#2E5E3A' // forest green

/** 'light' (sand), 'dark', or 'system' (follows the device setting). */
const DEFAULT_THEME = 'light'

const { light, dark } = buildThemes(SEED_COLOR)

export default defineNuxtPlugin((app) => {
    const vuetify = createVuetify({
        theme: {
            defaultTheme: DEFAULT_THEME,
            themes: { light, dark },
        },
        // One answer per component. Call sites only set what differs from these.
        defaults: {
            // Buttons: MD3 text button by default (pill shape, primary label).
            // Promote with variant="flat" (filled), "tonal" or "outlined"; see the button hierarchy in the docs.
            VBtn: { color: 'primary', variant: 'text', rounded: 'pill' },
            VFab: { color: 'primary', rounded: 'lg' },

            // Top app bar: on surface, icon buttons in neutral colour (not primary)
            VAppBar: { color: 'surface', VBtn: { color: undefined } },
            // The drawer's list is see-through so the drawer's surface shows; nowhere else is it global
            VNavigationDrawer: { color: 'surface-container-low', VList: { bgColor: 'transparent' } },

            // Cards: tonal surfaces instead of shadows. Elevation is for floating things only.
            VCard: { variant: 'flat', rounded: 'lg' },
            VDialog: { VCard: { rounded: 'xl', color: 'surface-container-high' } },
            // Menus (incl. the dropdowns of VSelect/VCombobox/VAutocomplete, which render a VList
            // with no bgColor of their own) are always opaque surface-container. Edge and shadow:
            // .v-menu rule in design-system.css.
            VMenu: { VCard: { color: 'surface-container' }, VList: { bgColor: 'surface-container' } },

            // Text inputs: MD3 outlined fields everywhere; messages only take space when present
            VTextField: { variant: 'outlined', color: 'primary', hideDetails: 'auto' },
            VTextarea: { variant: 'outlined', color: 'primary', hideDetails: 'auto', autoGrow: true },
            VCombobox: { variant: 'outlined', color: 'primary', hideDetails: 'auto' },
            VAutocomplete: { variant: 'outlined', color: 'primary', hideDetails: 'auto' },
            VSelect: { variant: 'outlined', color: 'primary', hideDetails: 'auto' },
            VFileInput: { variant: 'outlined', color: 'primary', hideDetails: 'auto' },
            VSwitch: { color: 'primary', inset: true, hideDetails: 'auto' },

            VChip: { rounded: 'lg' },
            VAlert: { variant: 'tonal', rounded: 'lg' },
            VSnackbar: { color: 'surface-variant', timeout: 6000 },
            VDataTable: { hover: true },
        },
    })
    app.vueApp.use(vuetify)
})
