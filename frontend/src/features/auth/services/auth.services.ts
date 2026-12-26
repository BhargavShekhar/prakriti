import { request } from "../../../lib/api"
import { authClient } from "../../../lib/auth-client"

export const authService = {
    async signIn({ email, password }: {
        email: string,
        password: string
    }) {
        const { data, error } = email.includes("@")
            ? await authClient.signIn.email({ email: email.trim(), password })
            : await authClient.signIn.username({ username: email.trim(), password });

        if (error) {
            throw new Error(error.message);
        }

        return data;
    },

    async signUp({ email, password, name, username, grade, school }: {
        username?: string,
        school?: string,
        grade?: string,
        email: string,
        password: string,
        name: string
    }) {
        if (username) {
            await request({ url: "/api/students/register", method: "POST", data: { username, password, name, grade, school } });
            authClient.$store.notify("$sessionSignal");
            return;
        }
        const { data, error } = await authClient.signUp.email({
            email,
            name,
            password,
        });

        if (error) {
            throw new Error(error.message);
        }

        return data;
    },

    async signInWithGoogle() {
        const { data, error } = await authClient.signIn.social({
            provider: "google",
            callbackURL: `${import.meta.env.VITE_FRONTEND_URL}/`
        });

        if (error) {
            throw new Error(error.message);
        }

        return data;
    },

    async signOut() {
        const { data, error } = await authClient.signOut();

        if (error) {
            throw new Error(error.message);
        }

        return data;
    }
}