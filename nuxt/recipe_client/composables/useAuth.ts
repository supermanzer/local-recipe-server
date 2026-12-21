/**
 * Provides mechanisms for authenticating front-end users
 *
 * @module useAuth - handles logic for retrieving, storing, and refreshing auth tokens from the server and making authenticated requests
 *
 * Failure handling lives here and only here (the `$api` plugin has no redirect hooks):
 *  - a 401 triggers one (single-flight) token refresh and one replay of the original request
 *  - a final 401, a failed refresh, or any 403 ends the session and navigates to
 *    `/login?redirect=<current path>`
 */

import type { Ref } from "vue";

interface LoginCredentials {
    username: string
    password: string
}

interface TokenResponse {
    access: string
    refresh: string
}

interface StoredTokens {
    access: string | null
    refresh: string | null
}

/**
 * Outcome of a refresh attempt:
 *  - ok: new access token stored
 *  - rejected: the refresh token is missing, expired, or refused by the server (4xx); the session is dead
 *  - unavailable: network error or 5xx; the session is untouched and may work on a later attempt
 */
type RefreshResult =
    | { status: 'ok' }
    | { status: 'rejected' }
    | { status: 'unavailable', error: unknown }

const TOKEN_KEY = 'tokens'
const REFRESH_BEFORE_EXPIRY_MS = 60_000 // Refresh 1 minute before expiry

// Shared across every useAuth() call (the app is an SPA, so module scope is per-browser-tab).
let refreshTimeout: ReturnType<typeof setTimeout> | null = null
let refreshInFlight: Promise<RefreshResult> | null = null

/**
 * Returns the `exp` claim of a JWT in milliseconds, or null if it can't be decoded.
 */
const getJwtExpiry = (token: string | null | undefined): number | null => {
    if (!token) return null
    try {
        const parts = token.split('.')
        if (parts.length !== 3) return null
        // JWTs are base64url encoded; atob needs standard base64
        const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
        const decoded = JSON.parse(atob(payload))
        return typeof decoded.exp === 'number' ? decoded.exp * 1000 : null
    } catch {
        return null
    }
}

const isExpired = (token: string | null | undefined): boolean => {
    const expiry = getJwtExpiry(token)
    return expiry === null || expiry <= Date.now()
}

const cancelScheduledRefresh = () => {
    if (refreshTimeout) {
        clearTimeout(refreshTimeout)
        refreshTimeout = null
    }
}

/**
 * Extracts user-friendly error message from various error types
 */
const getErrorMessage = (error: any): string => {
    // Handle $fetch error responses
    if (error?.data?.detail) return error.data.detail
    if (error?.data?.error) return error.data.error
    if (error?.data?.message) return error.data.message

    // Handle multiple field errors (common in form validation)
    if (error?.data && typeof error.data === 'object') {
        const messages = Object.values(error.data)
            .filter(msg => typeof msg === 'string' || Array.isArray(msg))
            .map(msg => Array.isArray(msg) ? msg[0] : msg)
            .join(', ')
        if (messages) return messages
    }

    // Handle HTTP status codes
    if (error?.status === 401) return 'Unauthorized. Please check your credentials.'
    if (error?.status === 403) return 'You do not have permission to access this resource.'
    if (error?.status === 404) return 'Resource not found.'
    if (error?.status === 400) return 'Invalid request. Please check your input.'
    if (error?.status === 500) return 'Server error. Please try again later.'
    if (error?.status >= 500) return 'Server error. Please try again later.'
    if (error?.status >= 400) return `Error: ${error.status}. Please try again.`

    // Handle network errors
    if (error?.message?.includes('fetch')) return 'Network error. Please check your connection.'

    // Default fallback
    return error?.message || 'An unexpected error occurred. Please try again.'
}

export const useAuth = () => {
    const config = useRuntimeConfig()
    const $api = useNuxtApp().$api as typeof $fetch;
    // Captured now: composables like useRouter() lose their Nuxt context after an `await`
    const router = useRouter()
    let baseURL = config.public.baseURL
    if (!baseURL) {
        baseURL = "/api"
    }

    const accessToken: Ref<string | null> = useState('auth.accessToken', () => null)
    const refreshToken: Ref<string | null> = useState('auth.refreshToken', () => null)
    const isAuthenticated: Ref<boolean> = useState('auth.isAuthenticated', () => false)
    const error: Ref<string | null> = useState('auth.error', () => null)

    /**
     * The single place tokens are written: in-memory state and localStorage together.
     */
    const persistTokens = (tokens: StoredTokens) => {
        accessToken.value = tokens.access
        refreshToken.value = tokens.refresh
        isAuthenticated.value = Boolean(tokens.access && tokens.refresh)
        if (import.meta.client) {
            localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens))
        }
    }

    /**
     * Drops the session (state, storage, scheduled refresh) without navigating.
     */
    const clearSession = () => {
        cancelScheduledRefresh()
        accessToken.value = null
        refreshToken.value = null
        isAuthenticated.value = false

        if (import.meta.client) {
            localStorage.removeItem(TOKEN_KEY)
        }
    }

    const logout = () => {
        clearSession()
    }

    /**
     * Clears the session and sends the user to the login page, remembering where they were.
     */
    const endSession = async () => {
        clearSession()
        const current = router.currentRoute.value
        if (current.path === '/login') return
        await navigateTo({ path: '/login', query: { redirect: current.fullPath } })
    }

    const statusOf = (err: unknown): number | undefined => {
        const e = err as { status?: number, response?: { status?: number } } | null
        return e?.status ?? e?.response?.status
    }

    const getTokenExpirationTime = (): number | null => getJwtExpiry(accessToken.value)

    const scheduleTokenRefresh = () => {
        cancelScheduledRefresh()

        const expirationTime = getTokenExpirationTime()
        if (!expirationTime) return

        // Refresh a minute before expiry (immediately if we're already inside that window)
        const delay = Math.max(expirationTime - Date.now() - REFRESH_BEFORE_EXPIRY_MS, 0)
        refreshTimeout = setTimeout(() => {
            refreshTimeout = null
            refreshAccessToken()
        }, delay)
    }

    const requestNewAccessToken = async (): Promise<RefreshResult> => {
        if (!refreshToken.value || isExpired(refreshToken.value)) {
            clearSession()
            return { status: 'rejected' }
        }

        try {
            // This endpoint _only_ returns the access token
            const { access } = await $api<Pick<TokenResponse, 'access'>>('/token/refresh/', {
                baseURL,
                method: 'POST',
                body: { refresh: refreshToken.value },
            })
            persistTokens({ access, refresh: refreshToken.value })
            scheduleTokenRefresh()
            return { status: 'ok' }
        } catch (err) {
            const status = statusOf(err)
            // Only a 4xx means the server refused the refresh token. Network errors and 5xx
            // say nothing about the session, so keep it.
            if (status !== undefined && status >= 400 && status < 500) {
                clearSession()
                return { status: 'rejected' }
            }
            return { status: 'unavailable', error: err }
        }
    }

    /**
     * Exchanges the refresh token for a new access token.
     * Single-flight: concurrent callers share one in-flight request.
     */
    const refreshAccessToken = (): Promise<RefreshResult> => {
        if (!refreshInFlight) {
            refreshInFlight = requestNewAccessToken().finally(() => {
                refreshInFlight = null
            })
        }
        return refreshInFlight
    }

    /**
     * Validates the stored session on app start: drops it if the refresh token is expired,
     * refreshes if only the access token is, and schedules the next proactive refresh.
     */
    const initAuth = async () => {
        if (!import.meta.client) return

        const stored = localStorage.getItem(TOKEN_KEY)
        if (!stored) return

        let tokens: StoredTokens
        try {
            tokens = JSON.parse(stored)
        } catch {
            clearSession()
            return
        }

        if (!tokens?.refresh || isExpired(tokens.refresh)) {
            clearSession()
            return
        }

        accessToken.value = tokens.access ?? null
        refreshToken.value = tokens.refresh
        isAuthenticated.value = true

        if (isExpired(tokens.access)) {
            await refreshAccessToken()
        } else {
            scheduleTokenRefresh()
        }
    }

    const login = async (credentials: LoginCredentials) => {
        try {
            const data = await $api<TokenResponse>('/token/', {
                baseURL,
                method: "POST",
                body: credentials
            })

            persistTokens({ access: data.access, refresh: data.refresh })
            scheduleTokenRefresh()
            return { success: true }
        } catch (error) {
            return { success: false, error }
        }
    }

    const authHeader = () => {
        return { Authorization: `Bearer ${accessToken.value}` }
    }

    const makeAuthRequest = async <T>(url: string, method: "GET" | "POST" | "PUT" | "DELETE", body: object = {}): Promise<T> => {
        const requestFunc = () => {
            const options: Record<string, unknown> = {
                baseURL,
                method,
                headers: authHeader(),
            }
            if ((method === "POST" || method === "PUT") && body) {
                options.body = body
            }
            return $fetch<T>(url, options)
        }

        const tokenUsed = accessToken.value

        try {
            return await requestFunc()
        } catch (err) {
            const status = statusOf(err)

            if (status === 403) {
                await endSession()
                throw err
            }

            // Re-throw everything that isn't an auth failure (400, 404, 500, network errors, etc.)
            if (status !== 401) throw err

            // If another request already refreshed the token since this one was sent, just replay;
            // otherwise refresh (shared with any concurrent 401s).
            const alreadyRefreshed = accessToken.value !== null && accessToken.value !== tokenUsed
            if (!alreadyRefreshed) {
                const refreshed = await refreshAccessToken()
                if (refreshed.status === 'rejected') {
                    await endSession()
                    throw err
                }
                if (refreshed.status === 'unavailable') {
                    // Not a verdict on the session: no redirect. Surface the refresh failure
                    // (network/5xx) rather than the stale 401, so the message isn't "check your credentials".
                    throw refreshed.error
                }
            }

            // Replay the original request exactly once
            try {
                return await requestFunc()
            } catch (retryErr) {
                const retryStatus = statusOf(retryErr)
                if (retryStatus === 401 || retryStatus === 403) {
                    await endSession()
                }
                throw retryErr
            }
        }
    }

    return {
        accessToken,
        refreshToken,
        isAuthenticated,
        error,
        initAuth,
        login,
        logout,
        refreshAccessToken,
        makeAuthRequest,
        getTokenExpirationTime,
        scheduleTokenRefresh,
        getErrorMessage
    }
}
