# UI review: Material Design 3 through Vuetify

Scope: everything under `nuxt/recipe_client/` that renders UI, reviewed on `main` at 6bac56d (after PR #22).
Installed versions checked against source, not docs: **Vuetify 3.11.2**, Nuxt 3.17.7, `@mdi/font` 7.4.47. `sass` is not installed.

## 1. What exists now

### Theme and configuration
- `plugins/vuetify.ts` calls `createVuetify({})` with no theme, no `defaults`, no blueprint. The app therefore runs on Vuetify's built-in palette: primary `#1867C0` (blue) and secondary `#48A9A6` (teal). That is an MD2 palette. No dark theme is configured or reachable.
- `assets/css/style.css` is empty and is not referenced by `nuxt.config.ts`. There is no global stylesheet.
- Typography: Vuetify 3.11 ships the MD2 type classes (`text-h1` … `text-overline`). Their CSS names `"Roboto", sans-serif`, but Roboto is never loaded, so every machine without Roboto installed falls back to its default sans-serif.

### Hard-coded colours (no colour roles)
Each of these bypasses the theme, so it cannot follow a palette change or a dark theme:

| Where | Hard-coded value | Meaning it is trying to express |
|---|---|---|
| `SearchBar.vue` new-recipe button | `green-darken-3` | primary action |
| `EditButton.vue` | `amber-darken-2` | secondary action on the hero |
| `ListViewItem.vue` link icon | `green-darken-4` | navigate |
| `CreateIngredients.vue` remove / add | `red-darken-1` / `green` | destructive / add |
| `CreateSteps.vue` add | `green` | add |
| `StepItem.vue` remove | `error` (themed, but disagrees with the `red-darken-1` above) | destructive |
| `RestoreRecipes.vue` | `deep-purple` switch, `indigo-darken-3` Restore, `grey` Cancel | primary / neutral |
| `Form.vue` | `grey-lighten-3` card, `secondary` Cancel | surface / neutral |
| `IngredientListItem.vue` scoped CSS | `rgba(76,175,80,.1)`, `rgb(56,142,60)` | selected/highlighted state |
| `[id].vue` hero | `text-white`, rgba gradient | on-image text (acceptable, image scrim) |

Result: "add" is green, "edit" is amber, "navigate" is dark green, "restore" is indigo, "on" is purple, and "save" is blue. Colour carries no consistent meaning.

### Mixed component choices and variants
- **Text fields:** default `filled` (login username, recipe name, ingredient and step fields), `underlined` (search), and a Vuetify 2 `outlined` boolean prop on the password field. In Vuetify 3 that prop does nothing, so the field silently renders `filled`. Density alternates between default and `compact` with no rule.
- **Buttons:** Save and Cancel in `Form.vue` are both filled (`elevated`) buttons with equal weight. App-bar actions mix `text="logout"`/`text="backup"` (lower case) with `text="Restore"`. Add/remove are outlined coloured icon buttons. The list view's "go to recipe" control is a `v-icon` with `@click`, not a button.
- **Cards:** elevated with a shadow (default), `elevation="4"` (login), `flat` + grey fill (form) holding nested elevated cards (ingredients, steps). The shadow levels show no hierarchy.
- **Feedback:** backup result shows in a modal `v-dialog`, even on success. Restore result shows in a `v-alert` inside a menu. Form errors use `v-alert tonal`, but login errors use `v-alert` flat.

### Navigation and app bar
- `NavBar.vue`: an MD2 primary-coloured app bar with `elevation="2"` and `px-6`. On desktop a home icon button sits left of the title, and three text buttons are wrapped in a `v-row` inside the `#append` slot.
- On mobile (`useDisplay().mobile`) the home icon is replaced by a hamburger opening a `v-navigation-drawer`. Inside it, each destination is a `v-btn` nested in a `v-list-item`. That gives two focusable layers per row, and the drawer has no active-route state. A `v-list-item title` with an empty `title` attribute is used as a heading.

### Layout and responsiveness
- `index.vue` page title is `text-h1`: 96 px, 6 rem. On a 360 px phone it wraps and pushes the content below the fold.
- `StepItem.vue` uses fixed `cols="1" / "5" / "5" / "1"` with no breakpoint props. On a phone, "Step #" is about 25 px wide and the instructions textarea is about 150 px.
- `CreateIngredients.vue` puts three `v-col`s with no breakpoint props side by side on every screen. On a phone each field is about 100 px wide.
- `ListViewItem.vue` sets `text-no-wrap` on the row, so a long ingredient list forces horizontal scrolling. The custom `#item` slot also disables `v-data-table`'s built-in mobile (stacked) layout.
- `Form.vue` lays out Save/Cancel with `justify="space-around"`, which floats them in the middle of the page instead of at the trailing edge.

### Empty, loading and error states
- `ListView.vue`'s `v-else` branch ("RECIPES GO HERE" in `text-h1`) can never render: `recipes` is always an array. An empty result shows the data table's default "No data available".
- No loading state on the list (no `loading` prop) or on the detail page, which renders nothing until the fetch resolves.

### Correctness bugs that are visual
- `StepList.vue` prepends `` `numeric-${step.order}-circle` ``. Without the `mdi-` prefix no glyph matches, so every step icon is blank. Even with the prefix, MDI only has `mdi-numeric-0..9-circle`, so step 10 and up would still be blank.
- `IngredientListItem.vue` uses `v-text` on `v-list-item-title`, which is a lint error (`vue/no-v-text-v-html-on-component`).
- `ListView.vue` `v-slot:header.ingredients` triggers a `vue/valid-v-slot` lint error (the `#[`header.ingredients`]` form is the valid one).

### Accessibility
- Icon-only buttons (new recipe, edit, add/remove ingredient and step) have no accessible name. A tooltip gives `aria-describedby`, not a label, so screen readers announce "button".
- The list's "go to recipe" `v-icon` is not focusable and has no keyboard activation.
- Highlighted ingredients are signalled by green text and a green tint. The check icon helps, but the meaning depends on a hard-coded green.
- The login card has no page heading level, and the form has no `autocomplete` hints for username and password.

## 2. MD3 concepts that would improve cohesion, ranked by impact

1. **Colour roles from one seed colour (high).** Define a light and a dark scheme with the MD3 roles: primary/secondary/tertiary and their containers, error, the surface-container ladder, outline/outline-variant, and inverse surface. Generate them from a single seed. Then delete every hard-coded colour in the table above and use roles: destructive = `error`, add/primary action = `primary`, highlighted = `secondary-container`. This one change fixes the inconsistent meanings, enables dark mode, and makes palette changes a one-line edit.
2. **Central component defaults (high).** Use Vuetify's `defaults` to give one answer per component: outlined text fields, sentence-case pill buttons, flat cards with rounded corners, tonal alerts, inset switches. Most of the variant drift disappears without touching each file, and the remaining per-file changes become small.
3. **Button hierarchy (high).** One filled button per view for the main action (Save, Sign in, Restore). Text buttons for dismissive actions (Cancel, Close). Tonal or outlined buttons for secondary actions. Standard icon buttons with labels for toolbar actions. A FAB (extended on wide screens) for the screen's primary creation action ("New recipe").
4. **Navigation pattern per breakpoint (high).** Use an MD3 top app bar on `surface`, flat at rest and elevating on scroll (`scroll-behavior="elevate"`). The title links home. Desktop gets at most three trailing action icons (backup, restore, sign out) with labels and tooltips. Mobile gets a modal navigation drawer built from `v-list nav` items, not buttons in list items.
5. **Responsive form layout (high, usability).** Ingredient and step rows stack on `xs` and go inline from `sm`/`md`. Section cards use one surface level. Actions are right-aligned at the end of the form.
6. **Type scale (medium).** Use MD3 roles (display, headline, title, body, label), with headline-large for page titles instead of the 96 px `text-h1`. Vuetify 3.11 has no MD3 type classes and `sass` is not installed, so use a small plain-CSS token file rather than SASS variables. That avoids adding a dependency.
7. **Tonal surfaces instead of shadows (medium).** Cards are `flat` on a `surface-container-*` level, and elevation is reserved for floating things (menus, dialogs, FAB, scrolled app bar).
8. **Feedback with snackbars (medium).** Transient success such as "backup created" goes in a snackbar, with its "Download" action in the snackbar. Errors that need attention stay in dialogs or inline tonal alerts.
9. **Empty and loading states (medium).** Use `v-empty-state` in the data table's `no-data` slot, the table's `loading` prop, and `v-skeleton-loader` on the recipe detail page.
10. **Selection and state layers (low–medium).** Highlighted ingredients and the active step use Vuetify's `active` state with a theme colour (`secondary-container` for the selected background) instead of custom CSS.
11. **Shape scale (low).** Map MD3 shape tokens to Vuetify's rounding classes: buttons full (pill), cards and chips medium-small (`lg`, 8 px), dialogs and FAB extra-large (`xl`, 24 px).
12. **Accessible names (low effort, real impact).** `aria-label` on every icon-only button. Make the row navigable by click and keyboard.

## 3. Does any of this change the plan?

No. Every item fits inside Vuetify 3.11.2 with no new dependency:

- `VFab`, `VEmptyState`, `VSkeletonLoader` and `VSnackbar` are installed.
- `VDataTable` has `hover`, `loading` and `mobile`.
- `VAppBar` has `scrollBehavior` (`elevate`).
- `VSwitch` has `inset`.
- Theme `defaultTheme` accepts `'system'`.

Proceeding to phase 2: `docs/ui-design-system.md`, `plugins/vuetify.ts`.

## 4. Later change: sand and forest palette, and accessibility

The terracotta seed and its dark-brown dark theme were replaced after the owner's review (too dark, unpleasant brown). The app now always opens in the light theme: sandy beige surfaces, forest-green accents, black text. The dark theme is still defined, in green-grey. Details and rules: `docs/ui-design-system.md`.

### Accessibility

Reviewed against WCAG 2.2 AA, by computing every role pair in both themes and by measuring the rendered pages. Fixed:

- **Contrast lost to opacity.** Vuetify drew field outlines at 38% and labels at 60% of the text colour, so roles that passed on paper failed on screen.
- **Selected state.** A pale container fill was barely visible next to its neighbours. It is now a solid green fill with a bold title.
- **Text size.** Steps, dialog text and hints are 16 px (were 14), and nothing is below 12 px.
- **Font.** Roboto was named but never loaded; the system sans-serif is now set explicitly.
- **Targets.** The Copy button, pagination, step-delete button and side-sheet tab were under 44 px.
- **Focus.** Controls showed only a faint tint or ring; they now have a 3 px ring.

Known gaps: at 320 px wide the "Step #" field label in the edit form is shortened to "Step…" (the heading above it gives the number), the selected step is not announced to screen readers, and the pages set no document title or language.
