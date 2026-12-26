import { useState } from "react";
import { Link } from "react-router";
import { ChevronDown, MountainSnow, Trees, Waves } from "lucide-react";
import { Button, buttonVariants } from "../../../components/ui/button";
import { useStartAttempt } from "../hooks/use-start-attempt";
import type { Pack } from "../../packs/types";
import type { MyAttempt } from "../types";

export function PackQuizCard({ pack, attempt }: { pack: Pack; attempt?: MyAttempt }) {
  const [shareLocation, setShareLocation] = useState(false);
  const [open, setOpen] = useState(false);
  const start = useStartAttempt();
  const Icon = pack.slug === "mountain" ? MountainSnow : pack.slug === "varanasi" ? Waves : Trees;
  const done = attempt?.status === "FINISHED";

  return (
    <article className="pack">
      <div className="flex items-center gap-3">
        <span className="habitat">
          <Icon size={29} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-xl">{pack.name}</h3>
          <span className="text-sm text-muted-foreground">
            {done ? attempt.score + " points" : attempt ? "In progress" : pack.location || "New quiz"}
          </span>
        </div>
        {attempt ? (
          <Link
            to={"/quiz/" + attempt.attemptId}
            className={buttonVariants({ size: "sm", variant: done ? "outline" : "default" })}
          >
            {done ? "Results" : "Resume"}
          </Link>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            aria-expanded={open}
            disabled={start.isPending}
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Play"}
            <ChevronDown className={open ? "rotate-180" : ""} />
          </Button>
        )}
      </div>
      {pack.description && <p className="mt-3 text-muted-foreground">{pack.description}</p>}
      {!!pack.terrains.length && (
        <p className="mt-2 text-sm text-primary">
          {pack.terrains.map(({ terrain }) => terrain.name).join(" · ")}
        </p>
      )}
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
