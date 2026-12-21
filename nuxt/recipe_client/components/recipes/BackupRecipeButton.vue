<template>
    <div>
        <!-- Activator: list item inside the navigation drawer, icon button in the app bar -->
        <v-list-item
            v-if="listItem"
            prepend-icon="mdi-content-save-outline"
            title="Back up recipes"
            @click="createBackup"
        />
        <v-tooltip v-else location="bottom" text="Back up recipes">
            <template #activator="{props}">
                <v-btn
                    v-bind="props"
                    icon="mdi-content-save-outline"
                    aria-label="Back up recipes"
                    @click="createBackup"
                />
            </template>
        </v-tooltip>

        <!-- Success is brief feedback: snackbar, with the download as its action -->
        <v-snackbar v-model="showSuccess">
            {{ successText }}
            <template #actions>
                <v-btn color="inverse-primary" text="Download" @click="downloadLatestBackup" />
            </template>
        </v-snackbar>

        <!-- An error needs acknowledging: dialog -->
        <v-dialog v-model="showError" max-width="420">
            <v-card
                prepend-icon="mdi-alert-circle-outline"
                title="Backup failed"
                :text="errorText"
            >
                <template #actions>
                    <v-btn
                        v-if="canDownload"
                        variant="tonal"
                        text="Download last backup"
                        @click="downloadLatestBackup"
                    />
                    <v-btn text="Close" @click="showError = false" />
                </template>
            </v-card>
        </v-dialog>
    </div>
</template>

<script setup lang="ts">
    const {triggerBackup, downloadLatestBackup} = recipeUtils();
    const {listItem} = defineProps({
        listItem: {type: Boolean, required: false, default: false}
    })

    const showSuccess = ref(false);
    const showError = ref(false);
    const successText = ref('');
    const errorText = ref('');
    const canDownload = ref(false);

    const createBackup = async() => {
        const result = await triggerBackup()
        if (result.error) {
            errorText.value = result.error
            showError.value = true
        } else {
            successText.value = result.message || 'Backup created'
            canDownload.value = true;
            showSuccess.value = true
        }
    }
</script>
