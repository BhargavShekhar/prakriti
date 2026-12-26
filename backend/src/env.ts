import "dotenv/config";

import z from "zod";

const envSchema = z.object({
    NODE_ENV:z.enum(["development", "production"]),
    PORT: z.coerce.number(),
    DATABASE_URL: z.url(),
    GOOGLE_CLIENT_ID: z.string(),
    GOOGLE_CLIENT_SECRET: z.string(),
    BETTER_AUTH_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    FRONTEND_URL: z.url(),
    EXPO_WEB_URL: z.url({ protocol: /^https?$/ }).optional(),
    AWS_REGION: z.string().min(1),
    S3_BUCKET: z.string().min(1),
    AWS_ACCESS_KEY_ID: z.string().min(1),
    AWS_SECRET_ACCESS_KEY: z.string().min(1),
})

function validateEnv() {
    const { success, data, error } = envSchema.safeParse(process.env);

    if (!success) {
        console.error(error);
        throw new Error("Invalid Env Variables");
    }

    return data;
}

export const env = validateEnv();

// Use identical browser origins for credentialed CORS and Better Auth's origin checks.
const expoWeb = env.EXPO_WEB_URL ?? (env.NODE_ENV === "development" ? "http://localhost:8081" : undefined);
export const browserOrigins = [new URL(env.FRONTEND_URL).origin];
if (expoWeb) browserOrigins.push(new URL(expoWeb).origin);
