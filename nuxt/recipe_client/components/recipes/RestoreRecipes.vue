<template>
    <v-menu
     v-model="menu"
     :close-on-content-click="false"
     location="bottom end"
    >
        <template #activator="{props: menuProps}">
            <!-- Activator: list item inside the navigation drawer, icon button in the app bar -->
            <v-list-item
                v-if="listItem"
                v-bind="menuProps"
                prepend-icon="mdi-backup-restore"
                title="Restore from backup"
            />
            <v-tooltip v-else location="bottom" text="Restore recipes from backup">
                <template #activator="{props: tooltipProps}">
                    <v-btn
                        v-bind="mergeProps(menuProps, tooltipProps)"
                        icon="mdi-backup-restore"
                        aria-label="Restore recipes from backup"
                    />
                </template>
            </v-tooltip>
        </template>
        <v-card
         title="Restore recipes"
         subtitle="Upload a JSON backup file"
         min-width="300"
         max-width="420"
        >
            <v-card-text>
                <v-alert
                  v-if="alert"
                  title="Restore response"
                  :type="alertType"
                  :text="alertText"
                  class="mb-4"
                  closable
                  @click:close="dismiss"
                  />
                <v-form class="d-flex flex-column ga-4">
                    <v-file-input
                    v-model="file"
                     label="Backup file"
                     hint="Select file to restore recipes from"
                     persistent-hint
                     accept="application/json"
                     prepend-icon=""
                     prepend-inner-icon="mdi-paperclip"
                    />
                    <v-switch
                      v-model="overwrite"
                      label="Overwrite existing recipes"
                    />
                </v-form>
            </v-card-text>
            <v-card-actions>
                <v-spacer/>
                <v-btn
                  text="Cancel"
                  @click="clearAndClose"
                />
                <v-btn
                    variant="flat"
                    text="Restore"
                    :disabled="file == null"
                    @click="uploadAndRestore"
                />
            </v-card-actions>
        </v-card>
    </v-menu>

</template>

<script setup lang="ts">
import { mergeProps } from 'vue';

const {triggerRestore} = recipeUtils();
const {listItem} = defineProps({
        listItem: {type: Boolean, required: false, default: false}
})

const menu = ref(false);
const file = ref(null);
const overwrite = ref(false);
const restorError = ref('');
const restoreMessage = ref('');

const alert = computed(() => {
    return restorError.value.length > 0 || restoreMessage.value.length > 0;
});

const alertType = computed(() => {

    return restorError.value.length > 0 ? 'error' : 'success';
});

const alertText = computed(() => {
    return restorError.value.length > 0 ? restorError.value : restoreMessage.value;
});


const clearAndClose = () => {
    file.value = null;
    menu.value = false;
};

const uploadAndRestore = async() => {
    if (file.value !== null) {
        console.log("Received file: ", file.value);
        const {error, message, status} = await triggerRestore(file.value, overwrite.value);
        if (error) {
            restorError.value = error;
        } else if (message) {
            restoreMessage.value = message
        } else {
            console.log("Result from restore action: ", status);
        };
    }
};

const dismiss = () => {
    restorError.value = '';
    restoreMessage.value = '';
    file.value = null;
    menu.value = false;
}
</script>
