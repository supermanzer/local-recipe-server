/**
 * Provides a plain `$api` fetch instance (`nuxtApp.$api`) for the token endpoints.
 *
 * It deliberately has no 401/403 redirect hooks: a failed login or a failed refresh is
 * handled by the caller. Session-ending redirects live in `useAuth.makeAuthRequest()`.
 */

export default defineNuxtPlugin((nuxtApp) => {
    const $api = $fetch.create({})
    nuxtApp.provide('api', $api)
})
