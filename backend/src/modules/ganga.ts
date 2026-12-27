import { Router } from "express";
import { z } from "zod";
import { prisma } from "../common/db/db.js";
import { requireAuth } from "../common/middleware/require-auth.js";
import ApiError from "../common/utils/api-error.js";
import ApiResponse from "../common/utils/api-response.js";

export const gangaRouter: Router = Router();
const select = { revision: true, projects: true, collected: true };
const initial = { revision: 0, projects: [], collected: [] };

// Private game saves have no effect on quiz results or awards outside the game.
const checkpoint = z.strictObject({
    revision: z.int().min(0).max(2147483646),
    projects: z.array(z.enum(["water", "habitat", "open"])).max(8),
    collected: z.array(z.int().min(0).max(251)).max(252),
}).refine(({ collected, projects }) =>
    new Set(collected).size === collected.length && (
        projects.length === 8
            ? collected.every(id => id >= 240 || projects[Math.floor(id / 30)] === "open")
            : !projects.includes("open") && collected.every(id => id < 30)
    )
);

async function read(userId: string) {
    return await prisma.gangaCampaign.findUnique({ where: { userId }, select }) ?? initial;
}

gangaRouter.get("/", requireAuth, async (_req, res) => {
    return ApiResponse.ok(res, "Campaign loaded", await read(res.locals.user.id));
});

gangaRouter.post("/", requireAuth, async (req, res) => {
    const parsed = checkpoint.safeParse(req.body);
    if (!parsed.success) throw ApiError.badRequest("Invalid campaign save");
    const { revision, projects, collected } = parsed.data;
    const userId = res.locals.user.id;
    const data = { revision: revision + 1, projects, collected };

    // Compare and swap, including two devices starting their first mission together.
    const result = revision === 0
        ? await prisma.gangaCampaign.createMany({ data: [{ userId, ...data }], skipDuplicates: true })
        : await prisma.gangaCampaign.updateMany({ where: { userId, revision }, data });
    if (result.count) return ApiResponse.ok(res, "Campaign saved", data);

    // A lost response can cause an identical save to be retried.
    const current = await read(userId);
    const conflict = current.revision !== data.revision ||
        current.projects.join() !== projects.join() || current.collected.join() !== collected.join();
    return ApiResponse.ok(res, "Latest campaign", { ...current, conflict });
});
