export default defineNuxtPlugin(async () => {
    const { initAuth } = useAuth()
    // Awaited so route middleware sees the validated (or cleared) session
    await initAuth()
})
