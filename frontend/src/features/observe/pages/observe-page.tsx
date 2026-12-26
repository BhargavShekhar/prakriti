import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Camera, ImagePlus, MapPin, Check } from "lucide-react";
import { Celebration } from "../../../components/brand";
import { Button, buttonVariants } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { getPreciseLocation } from "../../../lib/geo";
import { usePacks } from "../../packs/hooks/use-packs";
import { useDiscovery } from "../hooks/use-discovery";

const categories = { PLANT: "Plant", BIRD: "Bird", ANIMAL: "Animal", FUNGI: "Fungi", OTHER: "Other" };
const views = { WHOLE: "Whole", CLOSE_UP: "Close-up", HABITAT: "Habitat" };
const spots: Record<string, string[]> = {
  varanasi: ["Ghat steps", "River edge", "Garden"],
  mountain: ["Forest", "Stream", "Meadow"],
};
const steps = ["Photo", "Identify", "Share"];

function Choices<T extends string>({
  label,
  choices,
  value,
  change,
}: {
  label: string;
  choices: Record<T, string>;
  value: string;
  change: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-extrabold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(choices) as T[]).map((key) => (
          <Button
            type="button"
            key={key}
            size="sm"
            variant={key === value ? "default" : "outline"}
            aria-pressed={key === value}
            onClick={() => change(key)}
          >
            {key === value && <Check />}
            {choices[key]}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

export function ObservePage() {
  const packs = usePacks();
  const { draft, update, create, reset } = useDiscovery();
  const { photo, pack, category, photoType, nameGuess, spot, elevation, waterLevel, wonder, loc } = draft;
  const available = packs.data?.some((p) => p.slug === pack);
  const step = draft.step === 2 && !available ? 1 : draft.step;
  const [locating, locatingNow] = useState(false);
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const [saved, setSaved] = useState(false);
  const preview = useCallback(
    (node: HTMLImageElement | null) => {
      if (!node || !photo) return;
      const url = URL.createObjectURL(photo);
      node.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [photo],
  );
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step, saved]);

  const locationRun = useRef(0);
  useEffect(
    () => () => {
      locationRun.current++;
    },
    [],
  );
  async function locate() {
    const run = ++locationRun.current;
    locatingNow(true);
    setMessage("");
    const found = await getPreciseLocation();
    if (run !== locationRun.current) return;
    locatingNow(false);
    if (!found || found.accuracy > 100) {
      setMessage("We couldn’t get a close reading. Try outside or send without a location.");
      return;
    }
    update({
      loc: found,
      elevation:
        pack === "mountain" && !elevation && found.altitude !== null
          ? String(Math.max(0, Math.round(found.altitude)))
          : elevation,
    });
  }

  function choose(file?: File) {
    if (!file) return;
    if (file.type && !file.type.startsWith("image/")) {
      setMessage("Choose a photo from your device.");
      return;
    }
    setMessage("");
    update({ photo: file, loc: null });
  }

  const canProceed = step === 0 ? !!photo : !!category && available;
  if (saved)
    return (
      <section className="mx-auto grid max-w-lg justify-items-center gap-5 rounded-3xl p-8 text-center">
        <Celebration />
        <h1 ref={heading} tabIndex={-1}>
          Discovery saved!
        </h1>
        <p>You’ve added a new page to your nature journal.</p>
        <Link className={buttonVariants()} to="/journal">
          See my journal
        </Link>
        <Button variant="outline" onClick={() => setSaved(false)}>
          Add another
        </Button>
      </section>
    );
  if (packs.isPending) return <p role="status">Finding your nature packs…</p>;
  if (packs.isError) return <Button onClick={() => packs.refetch()}>Try loading packs again</Button>;
  if (!packs.data.length)
    return (
      <div className="mx-auto grid max-w-lg gap-5 text-center">
        <h1>No nature packs yet</h1>
        <p>Ask your teacher to publish a pack before adding a discovery.</p>
        <Button onClick={() => packs.refetch()}>Refresh</Button>
      </div>
    );

  return (
    <form
      className="mx-auto grid max-w-2xl gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (!canProceed || locating || create.isPending) return;
        if (step < 2) {
          update({ step: step + 1 });
          return;
        }
        if (!photo || !category) return;
        create.mutate(
          {
            photo,
            packSlug: pack,
            category,
            photoType,
            nameGuess,
            spot,
            wonder,
            elevationM: elevation ? Number(elevation) : null,
            waterLevel,
            lat: loc?.lat ?? null,
            lng: loc?.lng ?? null,
            accuracy: loc ? Math.round(loc.accuracy) : null,
          },
          {
            onSuccess: () => {
              reset();
              setSaved(true);
            },
          },
        );
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <h1 ref={heading} tabIndex={-1} className="outline-none">
          New discovery
        </h1>
        {photo && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={create.isPending || locating}
            onClick={() => {
              if (window.confirm("Discard your photo and notes?")) {
                reset();
                setMessage("");
              }
            }}
          >
            Discard
          </Button>
        )}
      </div>
      <ol className="grid grid-cols-3 gap-2">
        {steps.map((label, i) => (
          <li
            key={label}
            aria-current={i === step ? "step" : undefined}
            className={i <= step ? "font-extrabold text-primary" : "text-muted-foreground"}
          >
            {i + 1}. {label}
            <div className="mt-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-2 origin-left rounded-full bg-primary transition-transform duration-300"
                style={{ transform: i <= step ? "scaleX(1)" : "scaleX(0)" }}
              />
            </div>
          </li>
        ))}
      </ol>
      <fieldset
        disabled={create.isPending}
        key={step}
        className="reveal grid min-w-0 gap-5 rounded-3xl bg-card p-5 sm:p-7"
      >
        {step === 0 ? (
          <>
            <h2>What did you spot?</h2>
            <p className="text-muted-foreground">
              Photograph nature only. Keep faces, homes and name tags out of the picture.
            </p>
            <label className="relative grid min-h-52 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-primary/40 bg-secondary/60 p-4 text-center font-extrabold focus-within:ring-3">
              {photo ? (
                <img className="max-h-64 rounded-xl" ref={preview} alt="Your discovery" />
              ) : (
                <span>
                  <ImagePlus className="mx-auto mb-3 text-primary" size={54} />
                  Choose a photo
                </span>
              )}
              {photo && <span className="mt-2">Change photo</span>}
              <input
                className="absolute inset-0 w-full cursor-pointer opacity-0"
                type="file"
                accept="image/*"
                onChange={(e) => choose(e.target.files?.[0])}
              />
            </label>
            <label className="relative flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border font-bold focus-within:ring-3 md:hidden">
              <Camera />
              Take a photo
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="absolute inset-0 w-full opacity-0"
                onChange={(e) => choose(e.target.files?.[0])}
              />
            </label>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <img
                className="size-20 rounded-2xl bg-muted object-contain"
                ref={preview}
                alt="Your discovery"
              />
              <div>
                <h2>
                  {step === 1 ? "Tell us about your find" : nameGuess || (category && categories[category])}
                </h2>
                {step === 2 && (
                  <p>
                    {packs.data.find((p) => p.slug === pack)?.name} · {category && categories[category]} ·{" "}
                    {views[photoType]}
                  </p>
                )}
              </div>
            </div>
            {step === 1 ? (
              <>
                <Choices
                  label="Which nature pack is this for?"
                  choices={Object.fromEntries(packs.data.map((p) => [p.slug, p.name]))}
                  value={pack}
                  change={(slug) => {
                    if (slug !== pack) update({ pack: slug, spot: "", waterLevel: "", elevation: "" });
                  }}
                />
                <Choices
                  label="What kind of find?"
                  value={category}
                  choices={categories}
                  change={(category) => update({ category })}
                />
                <Choices
                  label="Photo view"
                  choices={views}
                  value={photoType}
                  change={(photoType) => update({ photoType })}
                />
                <label className="grid gap-2">
                  Your best guess (optional)
                  <Input
                    placeholder="Maybe a kingfisher?"
                    value={nameGuess}
                    maxLength={100}
                    onChange={(e) => update({ nameGuess: e.target.value })}
                  />
                </label>
              </>
            ) : (
              <>
                <label className="grid gap-2">
                  What did you notice or wonder? (optional)
                  <textarea
                    className="min-h-24 rounded-xl border border-input bg-white p-3"
                    placeholder="It was waiting on a branch…"
                    value={wonder}
                    maxLength={500}
                    onChange={(e) => update({ wonder: e.target.value })}
                  />
                </label>
                {spots[pack] && (
                  <details open={!!(spot || elevation || waterLevel)}>
                    <summary className="py-2 font-bold text-primary">Field notes (optional)</summary>
                    <div className="grid gap-3 py-3">
                      <Choices
                        label="Where?"
                        choices={Object.fromEntries(spots[pack].map((s) => [s.toLowerCase(), s]))}
                        value={spot}
                        change={(s) => update({ spot: spot === s ? "" : s })}
                      />
                      {pack === "mountain" && (
                        <label>
                          Elevation (m)
                          <Input
                            type="number"
                            min="0"
                            max="9000"
                            value={elevation}
                            onChange={(e) => update({ elevation: e.target.value })}
                          />
                        </label>
                      )}
                      {pack === "varanasi" && (
                        <label>
                          Water level (Ganga only)
                          <Input
                            maxLength={60}
                            value={waterLevel}
                            onChange={(e) => update({ waterLevel: e.target.value })}
                          />
                        </label>
                      )}
                    </div>
                  </details>
                )}
                <div className="grid gap-3 rounded-2xl bg-secondary p-4">
                  <strong>Location (optional)</strong>
                  <p>
                    Only add this at the spot with permission. Researchers get your precise location. Others
                    may see the wider area on the map.
                  </p>
                  {loc ? (
                    <Button type="button" variant="outline" onClick={() => update({ loc: null })}>
                      Remove location (±{Math.round(loc.accuracy)} m)
                    </Button>
                  ) : (
                    <Button type="button" variant="outline" disabled={locating} onClick={locate}>
                      <MapPin />
                      {locating ? "Finding you…" : "Add my location"}
                    </Button>
                  )}
                </div>
                <p>Your photo and notes go to your journal and the research team.</p>
              </>
            )}
          </>
        )}
        {step === 1 && !canProceed && (
          <p className="text-sm text-muted-foreground">
            Choose a nature pack and a kind of find to continue.
          </p>
        )}
        {message && <p role="status">{message}</p>}
        {create.error && (
          <p role="alert" className="text-destructive">
            {create.error.message}
          </p>
        )}
        <div className="flex gap-3">
          {step > 0 && (
            <Button
              variant="outline"
              type="button"
              disabled={locating}
              onClick={() => {
                update({ step: step - 1 });
                setMessage("");
              }}
            >
              Back
            </Button>
          )}
          <Button className="flex-1" type="submit" disabled={!canProceed || locating || create.isPending}>
            {step < 2 ? "Next" : create.isPending ? "Sending…" : "Send discovery"}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
