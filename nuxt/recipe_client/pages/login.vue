<template>
    <div class="d-flex justify-center pt-sm-12">
        <v-card color="surface-container-low" width="100%" max-width="400" class="pa-2">
            <v-card-item>
                <h1 class="text-headline-small">Sign in</h1>
                <p class="text-body-medium text-md-on-surface-variant">to Local Recipes</p>
            </v-card-item>
            <v-card-text>
                <v-form class="d-flex flex-column ga-4" @submit.prevent="handeLogin">
                    <v-text-field
                      v-model="username"
                      label="Username"
                      type="text"
                      autocomplete="username"
                    />
                    <v-text-field
                      v-model="password"
                      label="Password"
                      type="password"
                      autocomplete="current-password"
                    />
                    <v-alert v-if="error" type="error">
                        {{ error }}
                    </v-alert>
                    <v-btn variant="flat" size="large" block type="submit" :loading="loading">
                        Sign in
                    </v-btn>
                </v-form>
            </v-card-text>
            <v-card-text class="pt-0 text-body-small text-md-on-surface-variant">
                Accounts are managed by the system administrator.
            </v-card-text>
        </v-card>
    </div>
</template>

<script setup lang="ts">
    const username = ref('')
    const password = ref('')
    const error = ref('')
    const loading = ref(false)
    const route = useRoute()
    const { login, getErrorMessage } = useAuth()

    // Only follow same-site paths ("/x"), never "//host" or other schemes, and never back to /login
    const redirectTarget = (): string => {
        const target = route.query.redirect
        if (typeof target === 'string' && target.startsWith('/') && !target.startsWith('//') && !target.startsWith('/login')) {
            return target
        }
        return '/'
    }

    const handeLogin = async () => {
        loading.value = true
        error.value = ''

        const result = await login({username: username.value, password: password.value})

        if (result.success) {
            await navigateTo(redirectTarget())
        } else {
            error.value = getErrorMessage(result.error)
            loading.value = false
        }
    }
</script>