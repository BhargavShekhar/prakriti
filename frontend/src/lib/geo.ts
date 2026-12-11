export interface PreciseLocation {
    lat: number;
    lng: number;
    accuracy: number; // metres; thousands means an IP or Wi-Fi guess, not GPS
    altitude: number | null;
}

const GOOD_ENOUGH_M = 30;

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

        watchId = navigator.geolocation.watchPosition(
            (pos) => {
                const fix: PreciseLocation = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                    accuracy: pos.coords.accuracy,
                    altitude: pos.coords.altitude,
                };

                if (!best || fix.accuracy < best.accuracy) best = fix;
                if (fix.accuracy <= GOOD_ENOUGH_M) finish();
            },
            () => finish(), // denied or unavailable
            { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 }
        );
    });
}