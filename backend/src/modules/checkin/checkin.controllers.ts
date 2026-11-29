import type { Request, Response } from "express";
import { getCheckIn, submitCheckIn } from "./checkin.services.js";
import ApiResponse from "../../common/utils/api-response.js";
import ApiError from "../../common/utils/api-error.js";

function parseAnswers(value: unknown): { questionId: string; optionId: string }[] {
    if (!Array.isArray(value) || value.length === 0 || value.length > 100) {
        throw ApiError.badRequest("Invalid answers");
    }

    return value.map((item) => {
        if (typeof item !== "object" || item === null) {
            throw ApiError.badRequest("Invalid answers");
        }
        const { questionId, optionId } = item as Record<string, unknown>;

        if (typeof questionId !== "string" || typeof optionId !== "string") {
            throw ApiError.badRequest("Invalid answers");
        }
        return { questionId, optionId };
    });
}

export async function fetchCheckIn(_req: Request, res: Response) {
    const result = await getCheckIn(res.locals.user.id);

    return ApiResponse.ok(res, "Check-in fetched successfully", result);
}

export async function submitCheckInController(req: Request, res: Response) {
    const result = await submitCheckIn({
        userId: res.locals.user.id,
        answers: parseAnswers(req.body?.answers),
        closeness: Number(req.body?.closeness),
    });

    return ApiResponse.created(res, "Check-in submitted", result);
}