import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
    // Unset in production: calls stay on the same origin and Vercel proxies /api to Render
    baseURL: import.meta.env.VITE_API_URL || window.location.origin,
})