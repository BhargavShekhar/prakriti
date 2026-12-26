import { useState } from "react";
import { useOutletContext } from "react-router";
import type { PreciseLocation } from "../../../lib/geo";
import type { Category, PhotoType } from "../types";
import { useCreateObservation } from "./use-create-observation";

const blank = {
  step: 0,
  photo: null as File | null,
  pack: "",
  category: "" as Category | "",
  photoType: "WHOLE" as PhotoType,
  nameGuess: "",
  wonder: "",
  spot: "",
  elevation: "",
  waterLevel: "",
  loc: null as PreciseLocation | null,
};

// Keep photos and GPS in the signed-in shell only. Never write drafts to browser storage.
export function useDiscoveryDraft() {
  const [draft, setDraft] = useState(blank);
  const create = useCreateObservation();
  function update(changes: Partial<typeof blank>) {
    setDraft((previous) => ({ ...previous, ...changes }));
  }
  function reset() {
    create.reset();
    setDraft(blank);
  }
  return { draft, update, reset, create };
}

export function useDiscovery() {
  return useOutletContext<ReturnType<typeof useDiscoveryDraft>>();
}
