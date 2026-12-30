import { useEffect, useState } from "react";
import map from "./river-map.webp";
import sprites from "./sprites.webp";
import ghats from "./ghats.webp";

async function loadArt() {
  await Promise.all(
    [map, sprites, ghats].map(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
    }),
  );
}

export function useRiverArt() {
  const [state, set] = useState<"loading" | "ready" | "failed">("loading");
  useEffect(() => {
    if (state !== "loading") return;
    let live = true;
    // Give the cover one short transition even when everything is cached.
    const entry = new Promise<void>((resolve) => setTimeout(resolve, 650));
    Promise.all([loadArt(), entry]).then(
      () => {
        if (live) set("ready");
      },
      () => {
        if (live) set("failed");
      },
    );
    return () => {
      live = false;
    };
  }, [state]);
  return { ready: state === "ready", failed: state === "failed", retry: () => set("loading") };
}
