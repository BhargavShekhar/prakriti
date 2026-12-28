import { HabitatArt } from "../../../components/field-art";
import { useState } from "react";
import { Link } from "react-router";
import { RiArrowDownSLine } from "@remixicon/react";
import { Button, buttonVariants } from "../../../components/ui/button";
import { useStartAttempt } from "../hooks/use-start-attempt";
import type { Pack } from "../../packs/types";
import type { MyAttempt } from "../types";

export function PackQuizCard({ pack, attempt }: { pack: Pack; attempt?: MyAttempt }) {
  const [shareLocation, setShareLocation] = useState(false);
  const [open, setOpen] = useState(false);
  const start = useStartAttempt();
  const done = attempt?.status === "FINISHED";
  const terrainNames = pack.terrains
    .map(({ terrain }) => terrain.name)
    .filter((name) => attempt || name !== pack.location);

  return (
    <article className="pack" data-pack={pack.slug}>
      <div className="pack-summary">
        <HabitatArt slug={pack.slug} />
        <div className="min-w-0 flex-1">
          <h3 className="text-xl">{pack.name}</h3>
          <span className="text-sm text-muted-foreground">
            {done ? attempt.score + " points" : attempt ? "In progress" : pack.location || "New quiz"}
          </span>
        </div>
        {attempt ? (
          <Link
            to={"/quiz/" + attempt.attemptId}
            aria-label={done ? "Results for " + pack.name : "Resume " + pack.name}
            className={buttonVariants({ size: "sm", variant: done ? "outline" : "default" })}
          >
            {done ? "Results" : "Resume"}
          </Link>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            aria-expanded={open}
            aria-label={(open ? "Close " : "Play ") + pack.name + " quiz"}
            disabled={start.isPending}
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Play"}
            <RiArrowDownSLine className={open ? "rotate-180" : ""} />
          </Button>
        )}
      </div>
      {pack.description && <p className="mt-2 text-[15px] text-muted-foreground">{pack.description}</p>}
      {!!terrainNames.length && <p className="mt-2 text-sm text-primary">{terrainNames.join(" · ")}</p>}
      {open && !attempt && (
        <div className="reveal mt-4 grid gap-3 border-t pt-4">
          <strong>One try per quiz. You can pause and come back. Checked answers are final.</strong>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="size-5 shrink-0"
              checked={shareLocation}
              disabled={start.isPending}
              onChange={(e) => setShareLocation(e.target.checked)}
            />
            Share my precise location with researchers. A wider area may appear on the map. (Optional)
          </label>
          <Button
            disabled={start.isPending}
            onClick={() => start.mutate({ packSlug: pack.slug, shareLocation })}
          >
            {start.isPending ? "Starting…" : "Start quiz"}
          </Button>
          {start.error && (
            <p role="alert" className="text-destructive">
              {start.error.message}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
