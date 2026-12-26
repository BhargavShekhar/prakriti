import { inferAdditionalFields, usernameClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

export const authClient = createAuthClient({
    plugins: [usernameClient(), inferAdditionalFields({ user: { isAdmin: { type: "boolean", input: false } } })],
    // Production: same origin, because Vercel proxies /api to Render. Dev: local backend.
    baseURL: import.meta.env.PROD ? window.location.origin : import.meta.env.VITE_API_URL,
});