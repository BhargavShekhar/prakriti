import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { format } from "date-fns";
import { FieldArt } from "../../../components/field-art";
import "./journal.css";
import { RiCameraLine, RiMapPin2Line, RiFullscreenLine, RiCloseLine } from "@remixicon/react";

import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Button, buttonVariants } from "../../../components/ui/button";
import { Skeleton } from "../../../components/ui/skeleton";
import { useDiscovery } from "../hooks/use-discovery";
import { useObservations } from "../hooks/use-observations";
import { discoveryLabel } from "../journal";

const PHOTO_LABEL = { WHOLE: "Whole", CLOSE_UP: "Close-up", HABITAT: "Habitat" } as const;

function JournalPhoto({ src, title }: { src: string; title: string }) {
  const viewer = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="journal-photo"
        aria-haspopup="dialog"
        aria-label={"View full photo. " + title}
        onClick={() => viewer.current?.showModal()}
      >
        <img src={src} alt={title} loading="lazy" />
        <RiFullscreenLine size={36} aria-hidden />
      </button>
      <dialog
        className="photo-viewer"
        aria-label={title}
        ref={viewer}
        onClick={(event) => {
          if (event.target === event.currentTarget) viewer.current?.close();
        }}
      >
        <button aria-label="Close photo" onClick={() => viewer.current?.close()}>
          <RiCloseLine />
        </button>
        <img src={src} loading="lazy" alt={title} />
      </dialog>
    </>
  );
}

export function JournalPage() {
  const { data, isPending, isFetching, isError, refetch } = useObservations();
  const { savedCategories } = useDiscovery();
  const [params] = useSearchParams();
  const requested = params.get("entry");
  const target = data?.find((entry) => entry.id === requested)?.id;
  const selected = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!target) return;
    // Wait for the shell's route scroll reset and the requested entry to mount.
    const frame = requestAnimationFrame(() => {
      selected.current?.focus({ preventScroll: true });
      selected.current?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return (
    <div className="journal">
      <header className="section-heading">
        <div>
          <h1>My journal</h1>
          {!!data?.length && (
            <p className="mt-2 text-muted-foreground">
              {data.length} {data.length === 1 ? "discovery" : "discoveries"}
            </p>
          )}
        </div>
        <Link to="/observe" className={buttonVariants({ size: "sm" })}>
          <RiCameraLine aria-hidden /> Add photo
        </Link>
      </header>

      {isPending && (
        <div role="status" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Opening your journal…</span>
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      )}

      {isError ? (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            We couldn’t load your {data ? "latest discoveries" : "journal"}.
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      ) : (
        requested &&
        !target &&
        !isFetching && <p role="status">We couldn’t find that discovery in your journal.</p>
      )}

      {data?.length === 0 && (
        <div className="journal-empty">
          <FieldArt index={3} />
          <h2 className="guide-title">Your first page awaits</h2>
          <p>Add a photo of something you spot on your next walk.</p>
        </div>
      )}

      <div className="journal-grid">
        {data?.map((entry) => {
          const { title, category } = discoveryLabel(entry, savedCategories[entry.id]);
          const active = target === entry.id;
          const date = format(new Date(entry.createdAt), "d MMM yyyy");
          const details = [
            category,
            PHOTO_LABEL[entry.photoType],
            entry.spot,
            entry.elevationM != null && entry.elevationM + " m",
            entry.waterLevel && "Water level · " + entry.waterLevel,
          ];
          return (
            <article
              key={entry.id}
              ref={active ? selected : undefined}
              tabIndex={-1}
              aria-label={title + ", " + date}
              className={
                "min-w-0 scroll-mt-2 rounded-lg " + (active ? "ring-2 ring-primary ring-offset-4" : "")
              }
            >
              <JournalPhoto src={entry.imageUrl} title={title} />
              <div className="journal-caption">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                  <span className="inline-flex items-center gap-1 font-bold text-primary">
                    <RiMapPin2Line size={16} aria-hidden />
                    {entry.pack.name}
                  </span>
                  <time dateTime={entry.createdAt}>{date}</time>
                </div>
                <h2 className="guide-title">{title}</h2>
                <p className="text-sm text-muted-foreground">{details.filter(Boolean).join(" · ")}</p>
                {entry.wonder?.trim() && (
                  <div className="mt-4 border-t pt-3">
                    <h3 className="text-sm font-bold text-muted-foreground">My notes and questions</h3>
                    <p className="mt-1 whitespace-pre-wrap" dir="auto">
                      {entry.wonder}
                    </p>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
