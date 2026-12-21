<template>
    <!-- MD3 top app bar: surface colour, flat at rest, elevates when content scrolls under it -->
    <v-app-bar scroll-behavior="elevate">
        <template #prepend>
            <v-app-bar-nav-icon v-if="mobile" aria-label="Open navigation" @click="drawer = !drawer" />
            <v-tooltip v-else text="Recipes" location="bottom">
                <template #activator="{ props }">
                    <v-btn v-bind="props" icon="mdi-home-outline" aria-label="Recipes home" @click="navigateTo('/')" />
                </template>
            </v-tooltip>
        </template>

        <v-app-bar-title class="text-title-large">Local Recipes</v-app-bar-title>

        <!-- Desktop: up to three trailing action icons, as MD3 allows -->
        <template v-if="!mobile" #append>
            <recipes-backup-recipe-button />
            <recipes-restore-recipes />
            <v-tooltip text="Sign out" location="bottom">
                <template #activator="{ props }">
                    <v-btn v-bind="props" icon="mdi-logout" aria-label="Sign out" @click="logoutRedirect" />
                </template>
            </v-tooltip>
        </template>
    </v-app-bar>

    <!-- Mobile: modal navigation drawer; destinations and actions are list items, not buttons -->
    <v-navigation-drawer v-if="mobile" v-model="drawer" temporary>
        <v-list nav class="md3-selectable">
            <v-list-subheader class="text-title-small">Local Recipes</v-list-subheader>
            <v-list-item to="/" exact prepend-icon="mdi-home-outline" title="Recipes" />
            <v-divider class="my-2" />
            <v-list-subheader>Actions</v-list-subheader>
            <recipes-backup-recipe-button list-item />
            <recipes-restore-recipes list-item />
            <v-list-item prepend-icon="mdi-logout" title="Sign out" @click="logoutRedirect" />
        </v-list>
    </v-navigation-drawer>
</template>

<script setup lang="ts">
import { useDisplay } from 'vuetify';
const {logout} = useAuth();

const logoutRedirect = () => {
    logout();
    navigateTo('/login')
}

const {mobile} = useDisplay();

const drawer = ref(false);

</script>
