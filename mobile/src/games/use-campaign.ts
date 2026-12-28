import { usePassport } from "../explorer/passport";
import { riverBadges } from "../explorer/rewards";
import { useEffect, useRef, useState } from "react";
import { restore } from "./campaign";
import type { Progress, Sync } from "./campaign";

export function useCampaign(sync: Sync) {
  const { award } = usePassport();
  const [progress, setProgress] = useState<Progress>();
  const [status, setStatus] = useState<"loading" | "saving" | "saved" | "error" | "conflict">("loading");
  const [attempt, setAttempt] = useState(0);
  const revision = useRef(0);
  const pending = useRef<Progress | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    let live = true;
    sync().then(
      (save) => {
        if (!live) return;
        award(riverBadges(save.projects), false);
        revision.current = save.revision;
        setProgress(restore(save));
        setStatus("saved");
      },
      () => {
        if (live) setStatus("error");
      },
    );
    return () => {
      live = false;
    };
  }, [sync, attempt, award]);

  // Show taps immediately. Coalesce rapid pickups behind one in-flight save
  // so late responses never roll a player's progress back.
  async function flush() {
    if (busy.current) return;
    busy.current = true;
    setStatus("saving");
    try {
      while (pending.current) {
        const snapshot = pending.current;
        const saved = await sync({ ...snapshot, revision: revision.current });
        revision.current = saved.revision;
        award(riverBadges(saved.projects), !saved.conflict);
        if (saved.conflict) {
          pending.current = null;
          setProgress(restore(saved));
          setStatus("conflict");
          return;
        }
        if (pending.current === snapshot) pending.current = null;
      }
      setStatus("saved");
    } catch {
      setStatus("error");
    } finally {
      busy.current = false;
    }
  }

  function update(next: Progress) {
    pending.current = next;
    setProgress(next);
    void flush();
  }

  // A pickup and a visitor drop can happen in the same animation frame.
  // Apply both to the newest pending save before React renders again.
  function changeLitter(id: number, pickedUp: boolean) {
    const latest = pending.current ?? progress;
    if (!latest || latest.collected.includes(id) === pickedUp) return;
    const collected = pickedUp ? [...latest.collected, id] : latest.collected.filter((n) => n !== id);
    update({ ...latest, collected });
  }

  function retry() {
    if (progress) void flush();
    else {
      setStatus("loading");
      setAttempt((n) => n + 1);
    }
  }

  return { progress, status, update, retry, changeLitter };
}
