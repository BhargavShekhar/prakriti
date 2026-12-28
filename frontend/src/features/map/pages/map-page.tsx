import "./map.css";
import { RiMap2Line } from "@remixicon/react";
import { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Button } from "../../../components/ui/button";

import { usePacks } from "../../packs/hooks/use-packs";
import type { Category } from "../../observe/types";
import { useMapData } from "../hooks/use-map-data";
import type { ObservationCell, QuizCell } from "../types";

const CATEGORY_CHIPS: { value: Category | undefined; label: string }[] = [
  { value: undefined, label: "All" },
  { value: "PLANT", label: "Plants" },
  { value: "FUNGI", label: "Fungi" },
  { value: "BIRD", label: "Birds" },
  { value: "ANIMAL", label: "Animals" },
  { value: "OTHER", label: "Other" },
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

function ObservationCounts({ cell }: { cell: ObservationCell }) {
  return (
    <>
      <p>
        {cell.count} observation{cell.count === 1 ? "" : "s"}
      </p>
      <ul className="flex flex-wrap gap-x-4 text-sm">
        {Object.entries(cell.byCategory).map(([cat, n]) => (
          <li key={cat}>
            {CATEGORY_LABEL[cat as Category]}: {n}
          </li>
        ))}
      </ul>
    </>
  );
}

type Area = {
  number: number;
  point: [number, number];
  observations?: ObservationCell;
  quizzes?: QuizCell;
};

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    map.fitBounds(points, {
      padding: [40, 40],
      maxZoom: 13,
      animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, [map, points]);

  return null;
}

export function MapPage() {
  const packs = usePacks();
  const [pack, setPack] = useState<string | undefined>(undefined);
  const [category, setCategory] = useState<Category | undefined>(undefined);
  const [tileError, setTileError] = useState(false);
  const [showQuizzes, setShowQuizzes] = useState(true);

  const { data, isError, error, isPending, isPlaceholderData, refetch } = useMapData(pack, category);

  // Both views use only the same aggregated cells. Never label an area with GPS coordinates.
  const areas = useMemo(() => {
    const grouped = new Map<string, Area>();
    function area({ lat, lng }: QuizCell) {
      const key = lat + "," + lng;
      let entry = grouped.get(key);
      if (!entry) {
        entry = { number: grouped.size + 1, point: [lat, lng] };
        grouped.set(key, entry);
      }
      return entry;
    }
    for (const cell of data?.observations ?? []) area(cell).observations = cell;
    if (showQuizzes) {
      for (const cell of data?.quizzes ?? []) area(cell).quizzes = cell;
    }
    return Array.from(grouped.values());
  }, [data, showQuizzes]);
  const points = useMemo(() => areas.map((area) => area.point), [areas]);
  const loading = isPending || isPlaceholderData;

  return (
    <div className="atlas">
      <section className="atlas-controls" aria-label="Map filters and areas">
        <h1>Discovery map</h1>

        <div className="map-filters">
          <label className="grid min-w-0 gap-2 font-bold">
            Nature pack
            <select
              className="min-h-11 min-w-0 w-full rounded-lg border border-input bg-white px-3"
              value={pack ?? ""}
              onChange={(e) => setPack(e.target.value || undefined)}
            >
              <option value="">All packs</option>
              {packs.data?.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="map-category min-w-0 gap-2 font-bold">
            Discoveries
            <select
              className="min-h-11 min-w-0 w-full rounded-lg border border-input bg-white px-3"
              value={category ?? ""}
              onChange={(event) => setCategory((event.target.value || undefined) as Category | undefined)}
            >
              {CATEGORY_CHIPS.map((c) => (
                <option key={c.label} value={c.value ?? ""}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset>
          <legend className="mb-2 font-bold">Discoveries</legend>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORY_CHIPS.map((c) => (
              <Button
                key={c.label}
                className="px-1"
                size="sm"
                aria-pressed={category === c.value}
                variant={category === c.value ? "default" : "outline"}
                onClick={() => setCategory(c.value)}
              >
                {c.label}
              </Button>
            ))}
          </div>
        </fieldset>
        <div className="map-key">
          <span>
            <i aria-hidden />
            Observations
          </span>
          <Button
            size="sm"
            aria-pressed={showQuizzes}
            variant={showQuizzes ? "secondary" : "outline"}
            onClick={() => setShowQuizzes((v) => !v)}
          >
            <i aria-hidden />
            {showQuizzes ? "Hide" : "Show"} quiz activity
          </Button>
        </div>

        {isError && (
          <Alert variant="destructive">
            <AlertDescription>
              {error.message}
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div role="status" className="sr-only" aria-atomic="true">
          {loading ? "Updating map…" : data && areas.length + " areas match the filters."}
        </div>
        {packs.isError && (
          <Button variant="outline" onClick={() => packs.refetch()}>
            Try loading packs again
          </Button>
        )}
        <details className="border-y py-1" aria-busy={loading}>
          <summary className="w-fit rounded-lg py-2 font-bold text-primary">
            {loading ? "Updating areas…" : "List map areas (" + areas.length + ")"}
          </summary>
          {!loading && data && (
            <ol className="divide-y">
              {areas.map(({ number, observations, quizzes }) => (
                <li key={number} className="py-3">
                  <h2 className="font-bold">Area {number}</h2>
                  {observations && <ObservationCounts cell={observations} />}
                  {quizzes && (
                    <p>
                      {quizzes.count} quiz attempt{quizzes.count === 1 ? "" : "s"}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </details>
        {!loading && data && !areas.length && (
          <p className="text-muted-foreground">No pins here yet. Try another pack or category.</p>
        )}

        <p className="text-sm text-muted-foreground">
          Pins show areas about 1 km wide, not exact spots. Researchers can hide sensitive sightings.
        </p>
      </section>
      <section className="map-surface" aria-label="Shared discovery areas">
        {tileError && (
          <p className="mb-3 flex items-center gap-2 text-sm" role="status">
            <RiMap2Line className="shrink-0" aria-hidden /> Some map tiles didn’t load. Open the area list to
            explore counts.
          </p>
        )}
        {/* isolate keeps Leaflet's internal z-indexes below the app header and bottom nav */}
        <div className="map-window relative isolate z-0 overflow-hidden rounded-xl border">
          <MapContainer center={INDIA_CENTER} zoom={5} className="h-full w-full">
            <TileLayer
              eventHandlers={{ tileerror: () => setTileError(true), loading: () => setTileError(false) }}
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitBounds points={points} />

            {areas.map(
              ({ number, observations: c }) =>
                c && (
                  <CircleMarker
                    key={`o-${c.lat}-${c.lng}`}
                    center={[c.lat, c.lng]}
                    radius={radius(c.count)}
                    pathOptions={{ color: "var(--primary)", fillOpacity: 0.55, weight: 2 }}
                  >
                    <Popup>
                      <div className="text-sm text-neutral-900">
                        <strong>Area {number}</strong>
                        <ObservationCounts cell={c} />
                      </div>
                    </Popup>
                  </CircleMarker>
                ),
            )}

            {areas.map(
              ({ number, quizzes: c }) =>
                c && (
                  <CircleMarker
                    key={`q-${c.lat}-${c.lng}`}
                    center={[c.lat, c.lng]}
                    radius={radius(c.count)}
                    pathOptions={{
                      color: "var(--quiz-pin)",
                      fillOpacity: 0.25,
                      weight: 2,
                      dashArray: "4",
                    }}
                  >
                    <Popup>
                      <p className="text-sm text-neutral-900">
                        Area {number} · {c.count} quiz attempt{c.count === 1 ? "" : "s"}
                      </p>
                    </Popup>
                  </CircleMarker>
                ),
            )}
          </MapContainer>
        </div>
      </section>
    </div>
  );
}
