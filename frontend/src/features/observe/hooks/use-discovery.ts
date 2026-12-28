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
  // null allows a GPS suggestion. An empty string means the student cleared it.
  manualElevation: null as string | null,
  waterLevel: "",
  loc: null as PreciseLocation | null,
};

// Keep photos and GPS in the signed-in shell only. Never write drafts to browser storage.
export function useDiscoveryDraft() {
  const [draft, setDraft] = useState(blank);
  // Older journal responses can omit the category. Keep the student's own
  // choice for entries created in this signed-in session.
  const [savedCategories, setSavedCategories] = useState<Record<string, Category>>({});
  const create = useCreateObservation();
  function rememberCategory(id: string, category: Category) {
    setSavedCategories(previous => ({ ...previous, [id]: category }));
  }
  function update(changes: Partial<typeof blank>) {
    setDraft((previous) => ({ ...previous, ...changes }));
  }
  function reset() {
    create.reset();
    setDraft(blank);
  }
  function replacePhoto(photo: File, keepNotes: boolean) {
    setDraft(previous => ({ ...(keepNotes ? previous : blank), photo, loc: null }));
  }
  return { draft, update, reset, create, replacePhoto, savedCategories, rememberCategory };
}

export function useDiscovery() {
  return useOutletContext<ReturnType<typeof useDiscoveryDraft>>();
}
