import { randomUUID } from "node:crypto";
import { fromNodeHeaders } from "better-auth/node";
import type { Request, Response } from "express";
import { z } from "zod";
import { auth } from "../common/db/auth.js";
import ApiError from "../common/utils/api-error.js";

const student = z.object({
    name: z.string().trim().min(1).max(60),
    username: z.string().trim().regex(/^[a-zA-Z0-9_]{3,24}$/),
    school: z.string().trim().min(1).max(100),
    grade: z.string().trim().min(1).max(20),
    password: z.string().min(8).max(128),
}).strict();

export async function registerStudent(req: Request, res: Response) {
    const parsed = student.safeParse(req.body);
    if (!parsed.success) {
        throw ApiError.badRequest("Fill in your profile. Use 3–24 letters, numbers or underscores for your username and 8–128 characters for your password.");
    }

    // Send through Better Auth's HTTP handler to retain origin checks, throttling
    // and session cookies. Its required email is never a student's address.
    const headers = fromNodeHeaders(req.headers);
    headers.delete("content-length");
    headers.set("content-type", "application/json");
    const response = await auth.handler(new Request(new URL("/api/auth/sign-up/email", auth.options.baseURL), {
        method: "POST",
        headers,
        body: JSON.stringify({ ...parsed.data, email: `${randomUUID()}@students.invalid` }),
    }));
    if (!response.ok) {
        const error = z.object({ message: z.string() }).safeParse(await response.json().catch(() => null));
        return res.status(response.status).json({ message: error.data?.message ?? "Could not create account" });
    }
    res.setHeader("set-cookie", response.headers.getSetCookie());
    const token = response.headers.get("set-auth-token");
    if (token) res.setHeader("set-auth-token", token);
    return res.status(201).json({ success: true });
}
