import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { RiCameraLine, RiImageAddLine, RiMapPin2Line, RiCheckLine } from "@remixicon/react";
import { FieldArt } from "../../../components/field-art";
import "./observe.css";
import { Celebration } from "../../../components/brand";
import { Button, buttonVariants } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { getPreciseLocation, observationElevation } from "../../../lib/geo";
import { usePacks } from "../../packs/hooks/use-packs";
import { useDiscovery } from "../hooks/use-discovery";
import { categories, journalLink } from "../journal";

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
      <div className="flex flex-wrap gap-2 max-sm:[&_button]:grow">
        {(Object.keys(choices) as T[]).map((key) => (
          <Button
            type="button"
            key={key}
            size="sm"
            variant={key === value ? "default" : "outline"}
            aria-pressed={key === value}
            onClick={() => change(key)}
          >
            {key === value && <RiCheckLine />}
            {choices[key]}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

export function ObservePage() {
  const packs = usePacks();
  const { draft, update, create, reset, replacePhoto, rememberCategory } = useDiscovery();
  const { photo, pack, category, photoType, nameGuess, spot, manualElevation, waterLevel, wonder, loc } =
    draft;
  const elevation = observationElevation(pack, manualElevation, loc);
  const automaticElevation = manualElevation === null && elevation !== "";
  const available = packs.data?.some((p) => p.slug === pack);
  const step = draft.step === 2 && !available ? 1 : draft.step;
  const [locating, locatingNow] = useState(false);
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [replacement, setReplacement] = useState<File | null>(null);
  const photoDialog = useRef<HTMLDialogElement>(null);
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
    update({ loc: found });
  }

  function choose(file?: File) {
    if (!file) return;
    if (file.type && !file.type.startsWith("image/")) {
      setMessage("Choose a photo from your device.");
      return;
    }
    setMessage("");
    if (photo && (pack || category || nameGuess || wonder || photoType !== "WHOLE")) {
      setReplacement(file);
      photoDialog.current?.showModal();
    } else {
      replacePhoto(file, false);
    }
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
        <Link className={buttonVariants()} to={journalLink(saved)}>
          See my discovery
        </Link>
        <Button variant="outline" onClick={() => setSaved(null)}>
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
      className="discovery"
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
            onSuccess: (entry) => {
              rememberCategory(entry.id, category);
              reset();
              setSaved(entry.id);
            },
          },
        );
      }}
    >
      <header className="discovery-steps">
        <div className="flex flex-wrap items-center justify-between gap-2">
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
        <ol>
          {steps.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              className={i < step ? "completed" : undefined}
            >
              <span>{i < step ? <RiCheckLine aria-label="Completed" size={18} /> : i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <FieldArt index={1} />
      </header>
      <fieldset disabled={create.isPending} key={step} className="reveal grid min-w-0 gap-5">
        {step === 0 ? (
          <>
            <h2 className="guide-title">What did you spot?</h2>
            <p className="text-muted-foreground">
              Photograph nature only. Keep faces, homes and name tags out of the picture.
            </p>
            <label className="photo-picker">
              {photo ? (
                <img className="max-h-64 rounded-xl" ref={preview} alt="Your discovery" />
              ) : (
                <span>
                  <RiImageAddLine className="mx-auto mb-3 text-primary" size={54} />
                  Choose a photo
                </span>
              )}
              {photo && <span className="mt-2">Change photo</span>}
              <input
                className="absolute inset-0 w-full cursor-pointer opacity-0"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <label className="relative flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-input font-bold focus-within:ring-3 md:hidden">
              <RiCameraLine />
              Take a photo
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="absolute inset-0 w-full opacity-0"
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <dialog
              ref={photoDialog}
              aria-labelledby="replace-heading"
              onClose={() => setReplacement(null)}
              className="m-auto w-[min(92vw,26rem)] rounded-xl bg-card p-6 text-foreground backdrop:bg-black/40"
            >
              <h2 id="replace-heading">Is this the same discovery?</h2>
              <p className="my-4">
                You can keep your details or start fresh. Changing the photo removes its GPS location.
              </p>
              <div className="grid gap-2">
                <Button
                  type="button"
                  onClick={() => {
                    if (replacement) replacePhoto(replacement, true);
                    photoDialog.current?.close();
                  }}
                >
                  Keep my details
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (replacement) replacePhoto(replacement, false);
                    photoDialog.current?.close();
                  }}
                >
                  Start fresh with this photo
                </Button>
                <Button type="button" variant="ghost" onClick={() => photoDialog.current?.close()}>
                  Cancel
                </Button>
              </div>
            </dialog>
          </>
        ) : (
          <>
            <div className="flex items-center gap-4">
              <img
                className="size-20 shrink-0 rounded-lg bg-muted sm:size-32 object-contain"
                ref={preview}
                alt="Your discovery"
              />
              <div>
                <h2>
                  {step === 1
                    ? "Tell us about your find"
                    : nameGuess.trim()
                      ? "My guess · " + nameGuess.trim()
                      : "Name unknown"}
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
                    if (slug !== pack)
                      update({ pack: slug, spot: "", waterLevel: "", manualElevation: null });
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
                    className="min-h-24 rounded-lg border border-input bg-white p-3 placeholder:text-muted-foreground"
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
                            onChange={(e) => update({ manualElevation: e.target.value })}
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
                <div className="grid gap-3 rounded-lg bg-muted p-4">
                  <strong>Location (optional)</strong>
                  <p>
                    Only add this at the spot with permission. Researchers get your precise location. Others
                    may see the wider area on the map.
                  </p>
                  <p role="status" className="empty:sr-only" aria-atomic="true">
                    {loc &&
                      (automaticElevation
                        ? "Location added. Removing it will also clear the automatic elevation."
                        : "Location added.")}
                  </p>
                  {loc ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        update({ loc: null });
                        setMessage(
                          automaticElevation
                            ? "Location and automatic elevation removed."
                            : "Location removed.",
                        );
                      }}
                    >
                      Remove location (±{Math.round(loc.accuracy)} m)
                    </Button>
                  ) : (
                    <Button type="button" variant="outline" disabled={locating} onClick={locate}>
                      <RiMapPin2Line />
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
