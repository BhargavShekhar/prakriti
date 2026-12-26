import { Router, type Request } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "../../common/db/db.js";
import { requireAuth } from "../../common/middleware/require-auth.js";
import ApiError from "../../common/utils/api-error.js";
import ApiResponse from "../../common/utils/api-response.js";
import { observationSelect, withImageUrl } from "../observations/observation.services.js";

export const adminRouter: Router = Router();

adminRouter.use(requireAuth, (_req, res, next) => {
    res.setHeader("Cache-Control", "private, no-store");
    if (res.locals.user.isAdmin !== true) throw ApiError.forbidden("Researcher access required");
    next();
});

const pageSize = 25;
function pagination(req: Request) {
    const page = z.coerce.number().int().min(1).max(100000).safeParse(req.query.page ?? 1);
    if (!page.success) throw ApiError.badRequest("Invalid page");
    return { take: pageSize, skip: (page.data - 1) * pageSize };
}

const profile = { name: true, username: true, grade: true, school: true };

adminRouter.get("/students", async (req, res) => {
    const students = await prisma.user.findMany({
        where: { isAdmin: false },
        select: {
            ...profile, id: true, createdAt: true,
            _count: { select: { observations: true, checkIns: true } },
            quizAttempts: { select: { pack: { select: { name: true } }, score: true, finishedAt: true, lat: true, lng: true, accuracyM: true } },
        },
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        ...pagination(req),
    });
    return ApiResponse.ok(res, "Students", students);
});

adminRouter.get("/observations", async (req, res) => {
    const observations = await prisma.observation.findMany({
        select: {
            ...observationSelect, user: { select: profile },
            lat: true, lng: true, accuracyM: true, reviewedAt: true, isRare: true,
        },
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        ...pagination(req),
    });
    return ApiResponse.ok(res, "Observations", await Promise.all(observations.map(withImageUrl)));
});

adminRouter.patch("/observations/:id", async (req, res) => {
    const parsed = z.object({ isRare: z.boolean() }).strict().safeParse(req.body);
    if (!parsed.success) throw ApiError.badRequest("Choose a review status");
    const result = await prisma.observation.updateMany({
        where: { id: req.params.id },
        data: { reviewedAt: new Date(), isRare: parsed.data.isRare },
    });
    if (!result.count) throw ApiError.notfound("Observation not found");
    return ApiResponse.ok(res, "Review saved");
});

adminRouter.get("/packs", async (_req, res) => {
    const packs = await prisma.pack.findMany({
        select: { id: true, name: true, isPublished: true, createdAt: true },
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    });
    return ApiResponse.ok(res, "Quiz packs", packs);
});

adminRouter.patch("/packs/:id", async (req, res) => {
    const parsed = z.object({ isPublished: z.boolean() }).strict().safeParse(req.body);
    if (!parsed.success) throw ApiError.badRequest("Choose a publication status");
    // Deleting a pack would cascade to student attempts and their answers.
    const result = await prisma.pack.updateMany({
        where: { id: req.params.id },
        data: { isPublished: parsed.data.isPublished },
    });
    if (!result.count) throw ApiError.notfound("Pack not found");
    return ApiResponse.ok(res, parsed.data.isPublished ? "Pack published" : "Pack unpublished");
});

const shortText = z.string().trim().min(1).max(200);
const question = z.object({
    text: z.string().trim().min(1).max(500),
    points: z.number().int().min(1).max(100),
    explanation: z.string().trim().max(500).optional(),
    options: z.array(shortText).min(2).max(6),
    correct: z.number().int().min(0),
}).refine(q => q.correct < q.options.length &&
    new Set(q.options.map(o => o.toLowerCase())).size === q.options.length,
    "Give each option different text and choose one correct answer");

const quiz = z.object({
    name: shortText,
    description: z.string().trim().max(500).optional(),
    questions: z.array(question).min(1).max(25),
});

adminRouter.post("/quizzes", async (req, res) => {
    const parsed = quiz.safeParse(req.body);
    if (!parsed.success) throw ApiError.badRequest(parsed.error.issues[0]?.message);
    const { name, description, questions } = parsed.data;
    // A pack is the unit of play in the existing app. Publish atomically so
    // no student can start an incomplete quiz or lose an existing attempt.
    const pack = await prisma.pack.create({
        data: {
            name, description: description || null, slug: randomUUID(), isPublished: true,
            questions: { create: questions.map((q, sortOrder) => ({
                sortOrder,
                question: { create: {
                    text: q.text, explanation: q.explanation || null, points: q.points, isPublished: true,
                    options: { create: q.options.map((text, index) => ({
                        text, sortOrder: index, isCorrect: index === q.correct,
                    })) },
                } },
            })) },
        },
        select: { name: true, slug: true },
    });
    return ApiResponse.created(res, "Quiz published", pack);
});
