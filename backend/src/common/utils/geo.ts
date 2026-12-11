import ApiError from "./api-error.js";

// 2 decimals is roughly 1 km. Raise to 3 (about 110 m)
export const COORD_DECIMALS = 2;

const factor = 10 ** COORD_DECIMALS;

export const roundCoord = (n: number) => Math.round(n * factor) / factor;

const missing = (v: unknown) => v === undefined || v === null || v === "";

// Returns null when no location was sent; throws when it is half-sent or invalid
export function parseLatLng(latRaw: unknown, lngRaw: unknown): { lat: number; lng: number } | null {
    if (missing(latRaw) && missing(lngRaw)) return null;

    if (missing(latRaw) || missing(lngRaw)) {
        throw ApiError.badRequest("Location needs both latitude and longitude");
    }

    const lat = Number(latRaw);
    const lng = Number(lngRaw);

    if (
        !Number.isFinite(lat) || !Number.isFinite(lng) ||
        lat < -90 || lat > 90 || lng < -180 || lng > 180
    ) {
        throw ApiError.badRequest("Invalid location");
    }

    return { lat, lng };
}

// Browser-reported accuracy in metres; null when not sent
export function parseAccuracy(raw: unknown): number | null {
    if (missing(raw)) return null;

    const n = Number(raw);

    if (!Number.isFinite(n) || n < 0 || n > 1_000_000) {
        throw ApiError.badRequest("Invalid location accuracy");
    }

    return Math.round(n);
}