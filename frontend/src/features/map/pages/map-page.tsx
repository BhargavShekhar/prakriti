import { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Button } from "../../../components/ui/button";

import { usePacks } from "../../packs/hooks/use-packs";
import type { Category } from "../../observe/types";
import { useMapData } from "../hooks/use-map-data";

const CATEGORY_CHIPS: { value: Category | undefined; label: string }[] = [
    { value: undefined, label: "All" },
    { value: "PLANT", label: "Plants" },
    { value: "FUNGI", label: "Fungi" },
    { value: "BIRD", label: "Birds" },
    { value: "ANIMAL", label: "Animals" },
];

const CATEGORY_LABEL: Record<Category, string> = {
    PLANT: "Plants",
    FUNGI: "Fungi",
    BIRD: "Birds",
    ANIMAL: "Animals",
    OTHER: "Other",
};

const INDIA_CENTER: [number, number] = [22.5, 80];

const radius = (count: number) => Math.min(8 + Math.sqrt(count) * 4, 28);

function FitBounds({ points }: { points: [number, number][] }) {
    const map = useMap();

    useEffect(() => {
        if (points.length === 0) return;
        map.fitBounds(points, { padding: [40, 40], maxZoom: 13 });
    }, [map, points]);

    return null;
}

export function MapPage() {
    const packs = usePacks();
    const [pack, setPack] = useState<string | undefined>(undefined);
    const [category, setCategory] = useState<Category | undefined>(undefined);
    const [showQuizzes, setShowQuizzes] = useState(true);

    const { data, isError, error } = useMapData(pack, category);

    const points = useMemo<[number, number][]>(() => {
        if (!data) return [];
        const cells = showQuizzes ? [...data.observations, ...data.quizzes] : data.observations;
        return cells.map((c) => [c.lat, c.lng]);
    }, [data, showQuizzes]);

    const isEmpty = !!data && points.length === 0;

    return (
        <div className="mx-auto flex max-w-3xl flex-col gap-4 p-4">
            <h1 className="text-xl font-semibold">Our map</h1>

            <div className="flex flex-wrap gap-2">
                <Button size="sm" variant={pack === undefined ? "default" : "outline"} onClick={() => setPack(undefined)}>
                    All packs
                </Button>
                {packs.data?.map((p) => (
                    <Button
                        key={p.id}
                        size="sm"
                        variant={pack === p.slug ? "default" : "outline"}
                        onClick={() => setPack(p.slug)}
                    >
                        {p.name}
                    </Button>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {CATEGORY_CHIPS.map((c) => (
                    <Button
                        key={c.label}
                        size="sm"
                        variant={category === c.value ? "default" : "outline"}
                        onClick={() => setCategory(c.value)}
                    >
                        {c.label}
                    </Button>
                ))}
                <Button
                    size="sm"
                    variant={showQuizzes ? "secondary" : "outline"}
                    onClick={() => setShowQuizzes((v) => !v)}
                >
                    Quiz activity
                </Button>
            </div>

            {isError && (
                <Alert variant="destructive">
                    <AlertDescription>{error.message}</AlertDescription>
                </Alert>
            )}

            {/* isolate keeps Leaflet's internal z-indexes below the app header and bottom nav */}
            <div className="relative isolate z-0 h-[60svh] overflow-hidden rounded-xl border">
                <MapContainer center={INDIA_CENTER} zoom={5} className="h-full w-full">
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <FitBounds points={points} />

                    {data?.observations.map((c) => (
                        <CircleMarker
                            key={`o-${c.lat}-${c.lng}`}
                            center={[c.lat, c.lng]}
                            radius={radius(c.count)}
                            pathOptions={{ className: "fill-primary stroke-primary", fillOpacity: 0.55, weight: 2 }}
                        >
                            <Popup>
                                <div className="text-sm text-neutral-900">
                                    <p className="font-medium">
                                        {c.count} observation{c.count === 1 ? "" : "s"} here
                                    </p>
                                    <ul className="mt-1">
                                        {Object.entries(c.byCategory).map(([cat, n]) => (
                                            <li key={cat}>
                                                {CATEGORY_LABEL[cat as Category]}: {n}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </Popup>
                        </CircleMarker>
                    ))}

                    {showQuizzes &&
                        data?.quizzes.map((c) => (
                            <CircleMarker
                                key={`q-${c.lat}-${c.lng}`}
                                center={[c.lat, c.lng]}
                                radius={radius(c.count)}
                                pathOptions={{
                                    className: "fill-muted-foreground stroke-muted-foreground",
                                    fillOpacity: 0.25,
                                    weight: 2,
                                    dashArray: "4",
                                }}
                            >
                                <Popup>
                                    <p className="text-sm text-neutral-900">{c.count} quiz attempts started here</p>
                                </Popup>
                            </CircleMarker>
                        ))}
                </MapContainer>
            </div>

            {isEmpty && (
                <p className="text-sm text-muted-foreground">
                    No pins yet. Add an observation with a location to see it here.
                </p>
            )}

            <p className="text-xs text-muted-foreground">
                Pins show areas about 1 km wide, not exact spots. Rare species are hidden. Solid circles are
                observations, dashed circles are quiz activity.
            </p>
        </div>
    );
}