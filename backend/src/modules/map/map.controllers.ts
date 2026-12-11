import type { Request, Response } from "express";
import { getMapData } from "./map.services.js";
import { CATEGORIES } from "../observations/observation.services.js";
import type { CategoryValue } from "../observations/observation.services.js";
import ApiResponse from "../../common/utils/api-response.js";
import ApiError from "../../common/utils/api-error.js";

export async function fetchMapData(req: Request, res: Response) {
    const { pack, category } = req.query;

    if (pack !== undefined && typeof pack !== "string") {
        throw ApiError.badRequest("Invalid pack");
    }

    if (
        category !== undefined &&
        (typeof category !== "string" || !(CATEGORIES as readonly string[]).includes(category))
    ) {
        throw ApiError.badRequest("Invalid category");
    }

    const result = await getMapData({
        packSlug: pack ?? null,
        category: (category as CategoryValue | undefined) ?? null,
    });

    return ApiResponse.ok(res, "Map data fetched successfully", result);
}