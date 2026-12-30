import { useEffect, useState } from "react";
import { Asset } from "expo-asset";

function loadArt() {
  return Asset.loadAsync([
    require("../../assets/games/river-map.png"),
    require("../../assets/games/sprites.png"),
    require("../../assets/games/ghats.png"),
  ]);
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
