import { bearer, username } from "better-auth/plugins";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "./db.js";
import { browserOrigins, env } from "../../env.js";

export const auth = betterAuth({
    baseURL: env.BETTER_AUTH_URL,

    secret: env.BETTER_AUTH_SECRET,

    database: prismaAdapter(prisma, {
        provider: "postgresql",
    }),

    plugins: [
        username({
            displayUsername: false,
            maxUsernameLength: 24,
            usernameValidator: value => /^[a-zA-Z0-9_]+$/.test(value),
        }),
        bearer({ requireSignature: true }),
    ],

    user: {
        additionalFields: {
            isAdmin: { type: "boolean", input: false, defaultValue: false },
            school: { type: "string", required: false },
            grade: { type: "string", required: false },
        },
    },

    emailAndPassword: {
        enabled: true,
    },

    socialProviders: {
        google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
            prompt: "select_account",
        }
    },

    trustedOrigins: browserOrigins,
});
