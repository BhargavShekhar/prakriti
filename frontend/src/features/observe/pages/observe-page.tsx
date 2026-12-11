
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { RiMapPinLine } from "@remixicon/react";

import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Button, buttonVariants } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { getPreciseLocation } from "../../../lib/geo";
import type { PreciseLocation } from "../../../lib/geo";
import { usePacks } from "../../packs/hooks/use-packs";
import { useCreateObservation } from "../hooks/use-create-observation";

import type { Category, PhotoType } from "../types";

const PHOTO_TYPES: { value: PhotoType; label: string }[] = [
    { value: "WHOLE", label: "Whole" },
    { value: "CLOSE_UP", label: "Close-up" },
    { value: "HABITAT", label: "Habitat" },
];

const CATEGORIES: { value: Category; label: string }[] = [
    { value: "PLANT", label: "Plant" },
    { value: "FUNGI", label: "Fungi" },
    { value: "BIRD", label: "Bird" },
    { value: "ANIMAL", label: "Animal" },
    { value: "OTHER", label: "Other" },
];

const SPOTS: Record<string, string[]> = {
    varanasi: ["ghat steps", "river edge", "garden"],
    mountain: ["forest", "stream", "meadow"],
};

const labelClass = "text-sm font-medium";
const textareaClass =
    "min-h-20 w-full rounded-lg border bg-transparent p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function ObservePage() {
    const packs = usePacks();
    const create = useCreateObservation();

    const [pack, setPack] = useState<string | null>(null);
    const [photoType, setPhotoType] = useState<PhotoType>("WHOLE");
    const [category, setCategory] = useState<Category>("PLANT");
    const [photo, setPhoto] = useState<File | null>(null);
    const [nameGuess, setNameGuess] = useState("");
    const [spot, setSpot] = useState("");
    const [elevation, setElevation] = useState("");
    const [waterLevel, setWaterLevel] = useState("");
    const [wonder, setWonder] = useState("");
    const [loc, setLoc] = useState<PreciseLocation | null>(null);
    const [locating, setLocating] = useState(false);
    const [locError, setLocError] = useState<string | null>(null);

    const slug = pack ?? packs.data?.[0]?.slug;

    const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
    useEffect(() => () => {
        if (preview) URL.revokeObjectURL(preview);
    }, [preview]);

    function resetForm() {
        create.reset();
        setPhotoType("WHOLE");
        setCategory("PLANT");
        setPhoto(null);
        setNameGuess("");
        setSpot("");
        setElevation("");
        setWaterLevel("");
        setWonder("");
        setLoc(null);
        setLocError(null);
    }

    async function handleLocate() {
        setLocating(true);
        setLocError(null);

        const found = await getPreciseLocation(15000);
        setLocating(false);

        if (!found) {
            setLocError("Could not get your location. You can still save without it.");
            return;
        }

        setLoc(found);

        if (found.accuracy > 100) {
            setLocError(
                `This location is rough (about ${Math.round(found.accuracy)} m). A phone with GPS switched on, outdoors, works best.`
            );
        }

        // Altitude is often missing, so the elevation box stays editable
        if (found.altitude !== null && slug === "mountain" && !elevation) {
            setElevation(String(Math.max(0, Math.round(found.altitude))));
        }
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!photo || !slug) return;

        create.mutate({
            packSlug: slug,
            photoType,
            category,
            photo,
            nameGuess,
            spot,
            elevationM: elevation ? Number(elevation) : null,
            waterLevel,
            wonder,
            lat: loc?.lat ?? null,
            lng: loc?.lng ?? null,
            accuracy: loc ? Math.round(loc.accuracy) : null,
        });
    }

    if (create.isSuccess) {
        return (
            <div className="mx-auto flex max-w-lg flex-col gap-4 p-4">
                <Card>
                    <CardHeader className="items-center text-center">
                        <CardTitle>Observation saved</CardTitle>
                        <p className="text-sm text-muted-foreground">Nice noticing!</p>
                    </CardHeader>
                    <CardContent className="flex justify-center gap-2">
                        <Button onClick={resetForm}>Add another</Button>
                        <Link to="/" className={buttonVariants({ variant: "outline" })}>
                            Back to dashboard
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="mx-auto flex max-w-lg flex-col gap-5 p-4">
            <div className="flex items-center justify-between">
                <h1 className="text-xl font-semibold">New observation</h1>
                <Link to="/" className={buttonVariants({ variant: "outline", size: "sm" })}>
                    Cancel
                </Link>
            </div>

            <div className="flex flex-col gap-2">
                <span className={labelClass}>Pack</span>
                <div className="flex flex-wrap gap-2">
                    {packs.data?.map((p) => (
                        <Button
                            key={p.id}
                            type="button"
                            size="sm"
                            variant={p.slug === slug ? "default" : "outline"}
                            onClick={() => {
                                setPack(p.slug);
                                setSpot("");
                            }}
                        >
                            {p.name}
                        </Button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <span className={labelClass}>What is it?</span>
                <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                        <Button
                            key={c.value}
                            type="button"
                            size="sm"
                            variant={category === c.value ? "default" : "outline"}
                            onClick={() => setCategory(c.value)}
                        >
                            {c.label}
                        </Button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <span className={labelClass}>Photo type</span>
                <div className="grid grid-cols-3 gap-2">
                    {PHOTO_TYPES.map((t) => (
                        <Button
                            key={t.value}
                            type="button"
                            variant={photoType === t.value ? "default" : "outline"}
                            onClick={() => setPhotoType(t.value)}
                        >
                            {t.label}
                        </Button>
                    ))}
                </div>
            </div>

            <div className="flex flex-col gap-2">
                <label htmlFor="photo" className={labelClass}>
                    Photo
                </label>
                <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
                />
                {preview && (
                    <img src={preview} alt="Selected observation" className="max-h-64 rounded-lg border object-contain" />
                )}
            </div>

            <div className="flex flex-col gap-2">
                <label htmlFor="name" className={labelClass}>
                    What do I think it is?
                </label>
                <Input
                    id="name"
                    value={nameGuess}
                    maxLength={100}
                    onChange={(e) => setNameGuess(e.target.value)}
                />
            </div>

            {slug && SPOTS[slug] && (
                <div className="flex flex-col gap-2">
                    <span className={labelClass}>Where?</span>
                    <div className="flex flex-wrap gap-2">
                        {SPOTS[slug].map((s) => (
                            <Button
                                key={s}
                                type="button"
                                size="sm"
                                className="capitalize"
                                variant={spot === s ? "default" : "outline"}
                                onClick={() => setSpot(spot === s ? "" : s)}
                            >
                                {s}
                            </Button>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-2">
                <span className={labelClass}>Location (optional)</span>
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        size="sm"
                        variant={loc ? "default" : "outline"}
                        disabled={locating}
                        onClick={handleLocate}
                    >
                        <RiMapPinLine />
                        {locating
                            ? "Finding you…"
                            : loc
                              ? `Location added (±${Math.round(loc.accuracy)} m)`
                              : "Add my location"}
                    </Button>
                    {loc && (
                        <Button type="button" size="sm" variant="ghost" onClick={() => setLoc(null)}>
                            Remove
                        </Button>
                    )}
                </div>
                <p className="text-xs text-muted-foreground">
                    Your exact location is saved for the research project. Other students only see a rough area on
                    the map.
                </p>
                {locError && <p className="text-xs text-destructive">{locError}</p>}
            </div>

            {slug === "mountain" && (
                <div className="flex flex-col gap-2">
                    <label htmlFor="elevation" className={labelClass}>
                        Elevation (metres)
                    </label>
                    <Input
                        id="elevation"
                        type="number"
                        min={0}
                        max={9000}
                        value={elevation}
                        onChange={(e) => setElevation(e.target.value)}
                    />
                </div>
            )}

            {slug === "varanasi" && (
                <div className="flex flex-col gap-2">
                    <label htmlFor="water" className={labelClass}>
                        Water level (Ganga only)
                    </label>
                    <Input
                        id="water"
                        value={waterLevel}
                        maxLength={60}
                        onChange={(e) => setWaterLevel(e.target.value)}
                    />
                </div>
            )}

            <div className="flex flex-col gap-2">
                <label htmlFor="wonder" className={labelClass}>
                    I wonder…
                </label>
                <textarea
                    id="wonder"
                    className={textareaClass}
                    value={wonder}
                    maxLength={500}
                    onChange={(e) => setWonder(e.target.value)}
                />
            </div>

            {create.isError && (
                <Alert variant="destructive">
                    <AlertDescription>{create.error.message}</AlertDescription>
                </Alert>
            )}

            <Button type="submit" disabled={!photo || !slug || create.isPending}>
                {create.isPending ? "Saving…" : "Save observation"}
            </Button>
        </form>
    );
}
