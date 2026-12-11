import { prisma } from "../../common/db/db.js";
import { COORD_DECIMALS, roundCoord } from "../../common/utils/geo.js";
import type { CategoryValue } from "../observations/observation.services.js";

const MAX_OBSERVATIONS = 500;
const MAX_ATTEMPTS = 5000;
// A quiz area is shown only when at least this many attempts share it
const MIN_QUIZ_CELL = 3;

interface MapFilters {
    packSlug: string | null;
    category: CategoryValue | null;
}

interface ObservationCell {
    lat: number;
    lng: number;
    count: number;
    byCategory: Partial<Record<CategoryValue, number>>;
}

interface QuizCell {
    lat: number;
    lng: number;
    count: number;
}

const cellKey = (lat: number, lng: number) =>
    `${lat.toFixed(COORD_DECIMALS)},${lng.toFixed(COORD_DECIMALS)}`;

export async function getMapData({ packSlug, category }: MapFilters) {
    const packFilter = packSlug ? { pack: { slug: packSlug } } : {};

    const [observations, attempts] = await Promise.all([
        prisma.observation.findMany({
            where: {
                lat: { not: null },
                lng: { not: null },
                isRare: false, // rare species never leave the server
                ...packFilter,
                ...(category && { category }),
            },
            orderBy: { createdAt: "desc" },
            take: MAX_OBSERVATIONS,
            select: { lat: true, lng: true, category: true },
        }),
        prisma.quizAttempt.findMany({
            where: { lat: { not: null }, lng: { not: null }, ...packFilter },
            take: MAX_ATTEMPTS,
            select: { lat: true, lng: true },
        }),
    ]);

    // Stored coordinates are exact; they are rounded here so peers only see ~1 km areas
    const cells = new Map<string, ObservationCell>();

    for (const o of observations) {
        if (o.lat === null || o.lng === null) continue;

        const lat = roundCoord(o.lat);
        const lng = roundCoord(o.lng);
        const key = cellKey(lat, lng);
        let cell = cells.get(key);

        if (!cell) {
            cell = { lat, lng, count: 0, byCategory: {} };
            cells.set(key, cell);
        }

        cell.count += 1;
        cell.byCategory[o.category] = (cell.byCategory[o.category] ?? 0) + 1;
    }

    const quizCells = new Map<string, QuizCell>();

    for (const a of attempts) {
        if (a.lat === null || a.lng === null) continue;

        const lat = roundCoord(a.lat);
        const lng = roundCoord(a.lng);
        const key = cellKey(lat, lng);
        const cell = quizCells.get(key);

        if (cell) {
            cell.count += 1;
        } else {
            quizCells.set(key, { lat, lng, count: 1 });
        }
    }

    const quizzes = [...quizCells.values()].filter((c) => c.count >= MIN_QUIZ_CELL);

    return { observations: [...cells.values()], quizzes };
}