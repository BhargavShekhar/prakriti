export interface PreciseLocation {
    lat: number;
    lng: number;
    accuracy: number; // metres; thousands means an IP or Wi-Fi guess, not GPS
    altitude: number | null;
}

const GOOD_ENOUGH_M = 30;

// Never copy a sensor reading into the student's notes. Removing the fix or
// replacing the photo must also remove the suggestion from the payload.
export function observationElevation(pack: string, manual: string | null, loc: PreciseLocation | null) {
    if (pack !== "mountain") return "";
    if (manual !== null) return manual;
    if (loc?.altitude == null || !Number.isFinite(loc.altitude) || loc.altitude > 9000) return "";
    return String(Math.max(0, Math.round(loc.altitude)));
}

// Waits for a GPS-quality fix, otherwise returns the best one seen before the timeout
export function getPreciseLocation(timeoutMs = 15000): Promise<PreciseLocation | null> {
    return new Promise((resolve) => {
        if (!("geolocation" in navigator)) {
            resolve(null);
            return;
        }

        let best: PreciseLocation | null = null;
        let watchId: number | undefined;

        const finish = () => {
            clearTimeout(timer);
            if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
            resolve(best);
        };

        const timer = setTimeout(finish, timeoutMs);

        try {
            watchId = navigator.geolocation.watchPosition(
                ({ coords }) => {
                    const { latitude: lat, longitude: lng, accuracy, altitude } = coords;
                    if (![lat, lng, accuracy].every(Number.isFinite) ||
                        Math.abs(lat) > 90 || Math.abs(lng) > 180 || accuracy < 0) return;

                    if (!best || accuracy < best.accuracy) {
                        best = { lat, lng, accuracy, altitude: Number.isFinite(altitude) ? altitude : null };
                    }
                    if (accuracy <= GOOD_ENOUGH_M) finish();
                },
                (error) => {
                    if (error.code === 1) best = null; // Permission revoked after an earlier fix.
                    finish();
                },
                { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 }
            );
        } catch {
            // Some browsers block the geolocation API before a watch starts.
            finish();
        }
    });
}
