# Local Recipes design system (Material Design 3 on Vuetify 3.11)

The UI is Material Design 3 expressed through Vuetify components. Everything below is set centrally. A page or component should only *choose* between the options listed here, never define its own colours, sizes or variants.

| Concern | Where it lives |
|---|---|
| Seed colour, default theme, component defaults | `nuxt/recipe_client/plugins/vuetify.ts` |
| Colour-role generation (light + dark) | `nuxt/recipe_client/theme/palette.ts` |
| Type scale, button case, selected state, dividers | `nuxt/recipe_client/assets/css/design-system.css` (imported by the plugin, after `vuetify/styles`) |
| Why the system looks like this | `docs/ui-review.md` |

## Taste calls (the owner's to change)

- **Sand and forest.** Sandy beige surfaces, forest-green accents, black text. This came from the owner's review: the dark brown look was too dark and unpleasant, so nothing chocolate-brown may appear in either theme.
- **Seed colour: `#2E5E3A` (forest green).** It drives the accents: primary, and a more muted secondary of the same hue. To re-colour them, change `SEED_COLOR` in `plugins/vuetify.ts`.
- **Surfaces have their own hue.** Baseline MD3 tints the neutrals with the seed, which would turn the sand green-grey. `buildThemes(seed, neutralHue)` takes a separate CIE LCh hue for the light surfaces (default 88, chroma 16). Dark surfaces, and the inverse surface of both themes, use a green-grey (hue 150, chroma 5).
- **Tertiary is a light ochre with black text.** Ochre dark enough to be text on sand is brown, so tertiary is a fill only, never a text colour.
- **Default theme: `'light'`** (sand), whatever the device setting. Set `DEFAULT_THEME` to `'dark'` or `'system'` to change that. Both schemes are always generated.
- **Dark surfaces are lifted above the MD3 baseline.** Surface is tone 14 (MD3 uses 6), and the container ladder steps up to 27.

After changing a seed, hue or tone, re-check contrast (see "Accessibility rules").

## Colour roles

Colours are generated as MD3 tonal palettes: accents from the seed, surfaces from the neutral hue. Tone is CIE L*, the same lightness axis MD3's HCT space uses. Use roles by name (`color="primary"`, `bg-surface-container-low`, `text-error`), never palette names like `green-darken-3`, hex values or `rgba()`.

| Role | Light tone / dark tone | Use for |
|---|---|---|
| `primary` / `on-primary` | 35 / 80 | Filled buttons, FAB, active controls, links, focused fields |
| `primary-container` / `on-primary-container` | 82 / 32 | Prominent but not urgent fills (not used yet) |
| `secondary` / `on-secondary` | 35 / 80 | Selected state: active nav item, selected step, highlighted ingredient, chosen menu item |
| `secondary-container` / `on-secondary-container` | 82 / 32 | Step-number avatars, the side sheet's tab |
| `tertiary`, `tertiary-container` | 68 / 80, 80 / 68 | Ochre fill with black text, for accents that should not read as "primary action" (reserved; not used yet) |
| `error`, `error-container` | 34 / 80, 82 / 32 | Destructive actions and error messages |
| `surface` / `on-surface` | 92 / 14, text 6 / 95 | Page background and default text (`background` is the same value) |
| `surface-container-lowest`, `-low`, (plain), `-high`, `-highest` | 96, 89, 88, 87, 85 / 10, 18, 20, 23, 27 | Card and section fills, low to high emphasis; `surface-container` is also the menu surface |
| `surface-dim` / `surface-bright` | 83 / 10, 96 / 32 | Reserved |
| `md-on-surface-variant` | 26 / 82 | Secondary text, idle icons |
| `outline` / `outline-variant` | 45 / 64, 74 / 36 | Field outlines / dividers, outlined cards. `outline-variant` is decorative: nothing interactive may rely on it |
| `surface-variant` / `on-surface-variant` (**Vuetify names**) | MD3 inverse surface | Tooltips, snackbars (Vuetify paints these with `surface-variant`) |
| `success`, `warning`, `info` | 35 (`warning` 36) / 80 | Alert and status icons only |

**Naming trap:** Vuetify uses `surface-variant` for its *inverse* surface. MD3's surface-variant pair is therefore exposed as `md-surface-variant` / `md-on-surface-variant`. For "secondary text", use `text-md-on-surface-variant`.

## Typography

The font is the device's own sans-serif (`system-ui` stack, set in `design-system.css`). No web font is loaded, because the app is self-hosted and private.

Vuetify 3.11 ships only the MD2 classes (`text-h1` …). `design-system.css` adds the MD3 roles, using the class names Vuetify 4 adopts:

| Role | Class | Use for |
|---|---|---|
| Headline large, 32/40 | `text-headline-large` | Page title, one per page (including the recipe name on the detail page) |
| Headline small, 24/32 | `text-headline-small` | Dialog titles |
| Title large, 22/28 | `text-title-large` | Card / section titles ("Ingredients", "Steps") |
| Title medium, 16/24 medium | `text-title-medium` | List item titles, subheaders |
| Body large, 16/24 | `text-body-large` | Running text: step instructions, ingredients, dialog text (the default in cards) |
| Body medium, 14/21 | `text-body-medium` | Dense secondary UI only: table cells, captions |
| Label large, 14 medium | (automatic on buttons) | Button labels: sentence case, never upper case |

Nothing is smaller than 12 px, and every font size is in `rem`, so the browser's text-size setting works.

Do not use `text-h1`…`text-h6` in new code. Display roles are available but unused: this app has no hero marketing text.

## Spacing and layout

- 4 px grid through Vuetify spacing utilities (`pa-4` = 16 px). Inside a card: `pa-4`. Between sections of a page: `mb-6` (24 px). Between fields in a group: `ga-4` or `v-row` gutters.
- Page content sits in `v-container` (from the default layout), capped at `max-width: 1200px` so forms and tables don't stretch across wide screens.
- Responsive breakpoints are Vuetify's: `xs` < 600, `sm` < 960, `md` < 1280. Repeated form rows stack on `xs` and go inline from `sm`/`md` (`cols="12" sm="…"`). Never use a bare `cols="1"`.
- Form actions sit at the end of the form, right-aligned (`d-flex justify-end ga-2`), dismissive action first.

## Shape

| MD3 shape | Vuetify | Applied to |
|---|---|---|
| Full | `rounded="pill"` | All buttons (default) |
| Small (8 px) | `rounded="lg"` | Cards, chips, alerts, FAB (defaults) |
| Extra large (24 px) | `rounded="xl"` | Dialog cards (default via `VDialog > VCard`) |

## Menus

Every `v-menu` overlay is an opaque `surface-container` sheet with a 1 px `outline-variant` edge, 4 px corners (MD3 extra-small) and MD3 elevation level 2 (Vuetify `elevation-3`). Menu item text is label-large (14 px), the same size as the table text it opens over. That includes select, combobox and autocomplete dropdowns, the data table's rows-per-page select, and the restore menu. One rule in `design-system.css` (`.v-overlay.v-menu > .v-overlay__content`) does this, backed by the `VMenu` defaults. Never give a menu, or a list inside one, a transparent or per-component background.

**Don't set a global `VList` `bgColor`.** The selection-control dropdowns inherit it. Make a list transparent only where it sits on a coloured container, either at the call site (`bg-color="transparent"`, as in `IngredientList.vue`) or as a nested default of that container (as in `VNavigationDrawer`).

## Elevation

MD3 expresses hierarchy with tonal surfaces, not shadows. Cards are `variant="flat"` (default) on a `surface-container-*` colour. Shadows belong to things that float: menus, dialogs, the FAB, and the app bar once content scrolls under it (`scroll-behavior="elevate"`). Do not set `elevation` on cards.

## Component defaults (set in `plugins/vuetify.ts`)

| Component | Default | Why |
|---|---|---|
| `VBtn` | `variant="text"`, `color="primary"`, `rounded="pill"` | The safest button is the lowest-emphasis one; promote it explicitly |
| `VFab` | `color="primary"`, `rounded="lg"` | A pale container fill hardly shows on sand |
| `VAppBar` | `color="surface"`; nested `VBtn` colour cleared | MD3 top app bar: icons are neutral, not primary |
| `VNavigationDrawer` | `color="surface-container-low"`; nested `VList` `bg-color="transparent"` | MD3 modal drawer surface shows through its list |
| `VCard` | `variant="flat"`, `rounded="lg"` | Tonal surfaces, no shadow |
| `VDialog > VCard` | `rounded="xl"`, `color="surface-container-high"` | MD3 dialog |
| `VMenu > VCard`, `VMenu > VList` | `color` / `bg-color="surface-container"` | MD3 menu surface. Also covers the dropdowns of `VSelect`/`VCombobox`/`VAutocomplete`, which render a `VList` without a `bgColor` of their own |
| Text inputs (`VTextField`, `VTextarea`, `VCombobox`, `VAutocomplete`, `VSelect`, `VFileInput`) | `variant="outlined"`, `color="primary"`, `hide-details="auto"` | One field style; messages only take space when shown |
| `VTextarea` | `auto-grow` | Step text expands instead of scrolling |
| `VSwitch` | `inset`, `color="primary"` | MD3 switch shape |
| `VChip` | `rounded="lg"` | MD3 8 px chips |
| `VAlert` | `variant="tonal"`, `rounded="lg"` | Inline messages tinted, not shouting |
| `VSnackbar` | `color="surface-variant"` (inverse surface), 6 s | MD3 snackbar |
| `VDataTable` | `hover` | Rows are clickable |

## Which component for what

### Buttons: one emphasis level per job

| Job | Component |
|---|---|
| The screen's main creation action ("New recipe") | `v-fab` (extended with a label from `sm` up; icon-only on phones), `app`, bottom end |
| The one main action of a form or dialog (Save, Sign in, Restore) | `v-btn variant="flat"` (MD3 filled), at most one per view |
| Secondary action next to it (Download backup) | `v-btn variant="tonal"` |
| Dismiss (Cancel, Close) | `v-btn` (default text button) |
| Add a row inside a form section (Add ingredient, Add step) | `v-btn variant="tonal" prepend-icon="mdi-plus"` with a text label |
| Icon-only action (edit, remove row, app-bar actions) | `v-btn icon="…" variant="text"` **with `aria-label`** and a `v-tooltip` |
| Destructive icon action | add `color="error"` |
| A small set of related variants of one action (Copy all / Copy missing) | Menu button: `v-menu` whose activator is a `v-btn variant="tonal"` with a leading icon and `append-icon="mdi-menu-down"`; items are `v-list-item` with `prepend-icon`. In tight spaces (a side sheet header) the activator is an icon button with `aria-label` and a tooltip (`RecipesCopyIngredientsMenu compact`) |

### Confirming a destructive action

Deleting a recipe (`RecipesDeleteButton`, detail page only) is permanent, so it is confirmed in a `v-dialog` (`max-width="480"`):

- **Trigger:** an icon button with `color="error"`, `aria-label` and a tooltip, beside the other header actions.
- **Title** asks ("Delete recipe?"); **body** names the thing and says it can't be undone.
- **Actions**, right-aligned, dismissive first: a text "Cancel" and a `variant="flat" color="error"` "Delete".
- While the request runs the confirm button shows `loading` and the dialog is `persistent`. A failure stays in the dialog as a `v-alert type="error"`.
- Success is a snackbar on the page the user lands on (the recipe list), since the deleted thing's page is gone.

### Navigation

- **Top app bar** (`NavBar.vue`): title links home; `scroll-behavior="elevate"`.
- **Desktop (`useDisplay().mobile` false, ≥ 1280 px):** the three trailing actions (backup, restore, sign out) are labelled icon buttons. MD3 allows up to three.
- **Mobile and tablet (< 1280 px):** a navigation icon opens a `v-navigation-drawer temporary` whose content is a `v-list nav class="md3-selectable"`. Destinations are `v-list-item :to`, and actions are `v-list-item` with `prepend-icon`. Never put a `v-btn` inside a `v-list-item`.

### Side sheet with a tab (companion content on narrow screens)

Used on the recipe detail page below `md` (960 px) for the ingredients, once the inline ingredients card has scrolled out of view (#12). Component: `RecipesIngredientsSideSheet` (`components/recipes/IngredientsSideSheet.vue`); styles: `.md3-side-sheet` in `design-system.css`.

- **What it is:** an MD3 *standard* side sheet on the right, below the app bar, with a tab handle on its left edge. The tab is part of the sheet and slides with it; collapsed, only the tab is on screen. One boolean (`v-model`, on the detail page `ingredientsDrawerOpen`) expands or collapses it.
- **No scrim, on purpose.** The sheet is a reference beside the steps, not a task. With a scrim, tapping a step would only close the sheet; without one, tapping a step number still selects it and highlights its ingredients in the open sheet. Width is `min(280px, 100vw - 128px)`, so at least 128 px of steps (including the step numbers) stay uncovered.
- **The tab is not a `v-btn`.** It is a native `<button>` styled as a tab: `secondary-container` fill, 16 px radius on the outer corners only, an icon (`mdi-format-list-bulleted`) and the vertical label. It still has the MD3 state layer, ripple and a focus ring.
- **Accessibility:** the tab's visible label is its name; it carries `aria-expanded` and `aria-controls` (the panel id). Enter/Space toggle (native button). Escape anywhere in the sheet collapses it and returns focus to the tab. The collapsed panel is `inert`, so off-screen content can't take focus.
- **Visibility:** the page shows the sheet only when it is useful (here: `!mdAndUp` and the inline card not intersecting, via VueUse `useIntersectionObserver` with the app bar height as a negative top `rootMargin`). When it goes away, it is collapsed, so it never reappears already open. The tab is 44 px wide. Content beside it reserves its width (`pe-12` on the steps column below `md`).
- Reuse the same content component inside it (here `RecipesIngredientList`), so state such as step highlighting shows in both places. Its `actions` slot holds header actions (here the compact copy menu).

### Copying ingredients (#8)

`RecipesCopyIngredientsMenu` sits at the end of the ingredients card header (`v-card-item` `#append`) and, compact, in the side sheet header. "Copy all ingredients" is always there; "Copy missing ingredients (N)" appears only when the user picked ingredients in the home page search bar (shared via `useIngredientSelection()`), and is disabled at N = 0. "Missing" means not picked, matched by exact name, the same rule `ListView.vue` uses for "Remaining ingredients" (`missingIngredients()`). The copied text is one `amount unit name` line per ingredient, from the same `formatIngredientLine()` the list displays, so amounts lose trailing zeros ("2.00" shows and copies as "2").

### Surfaces and content

- **Section of a form** (ingredients, steps): `v-card color="surface-container-low"` with a `v-card-title class="text-title-large"`.
- **Recipe detail:** a plain header row (the recipe name as the page `h1`, the edit icon button at the end), then content on `surface`. No hero image: recipes have no image field, and the stock photo cost a third of a phone screen (#13).
- **Lists the user selects from** (steps, ingredients, nav): `v-list class="md3-selectable"`. The active item gets the solid `secondary` fill and a bold title (a pale container fill can't reach 3:1 against sand). Don't write custom highlight CSS.
- **Step numbers:** `v-avatar color="secondary-container" size="32"` with the number as text. MDI only has numeric glyphs for 0–9.

### Feedback

| Situation | Component |
|---|---|
| Brief success ("Backup created", "Copied 8 ingredients") | `v-snackbar` (default inverse surface, 6 s), optional action button inside. Say what happened and how much |
| Copy to clipboard failed or isn't available (not HTTPS) | A dialog that says why and shows the text in a read-only `v-textarea`, so the user can still copy it by hand (`RecipesCopyIngredientsMenu`) |
| Error that blocks the task | `v-alert type="error"` inline (forms) or a dialog (actions with no form) |
| Informational banner in a form ("Restored your unsaved changes") | `v-alert type="info"` |
| Loading a list | `v-data-table :loading` |
| Loading a page | `v-skeleton-loader` with a matching shape |
| Nothing to show | `v-empty-state` (in the table's `no-data` slot) |

### Inputs

- One variant: outlined (default; do not override per field).
- Give credential fields `autocomplete` (`username`, `current-password`).
- Use `density="comfortable"` only for repeated rows (ingredient and step rows). Everything else uses the default density.

## Accessibility rules

The target is WCAG 2.2 AA.

- **Contrast:** text at least 4.5:1 (body text on any surface at least 7:1); field outlines, focus rings, icons and selected fills at least 3:1. Check every role pair in both themes after changing a colour.
- **Opacity lowers contrast.** Vuetify's emphasis opacities are raised in `theme/palette.ts` (`variables`), and field outlines are drawn at full strength in `design-system.css`. Don't add `opacity` to text.
- **Targets:** buttons and list rows are at least 44 by 44 px (`design-system.css` sets the minimum for every `v-btn`). The close button in a chip is 24 px, the WCAG minimum.
- **Focus:** every control shows a 3 px ring in its own text colour; text fields show a 2 px primary outline. Never remove outlines.
- **Reflow:** pages work at 320 px wide and at 200% zoom without horizontal scrolling. Never disable zoom.

- Every icon-only button has `aria-label`. A tooltip is a description, not a name.
- Anything clickable is a button, link or list item, never a bare `v-icon` with `@click`.
- Colour is never the only signal: every selected item has a bold title, and a selected ingredient also shows a check icon.
