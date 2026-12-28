import type { Category, Observation } from "./types";

export const categories = {
  PLANT: "Plant", BIRD: "Bird", ANIMAL: "Animal", FUNGI: "Fungi", OTHER: "Other",
} satisfies Record<Category, string>;

export function discoveryLabel(entry: Observation, remembered?: Category) {
  const key = entry.category ?? remembered;
  const category = key && Object.hasOwn(categories, key) ? categories[key as Category] : undefined;
  const guess = entry.nameGuess?.trim();
  const title = guess ? "My guess · " + guess : (category || "Discovery") + " · Name unknown";
  return { title, category: guess ? category : undefined };
}

export function journalLink(id: string) {
  return "/journal?" + new URLSearchParams({ entry: id });
}
