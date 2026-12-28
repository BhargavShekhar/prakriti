// Stable keys are the only achievement data stored locally. No scores or personal details.
export const badges = {
  lens: ["First find", "Save a photo to your journal."],
  leaf: ["Quiz sprout", "Finish a nature quiz."],
  peak: ["Mountain scout", "Find a bird, a plant and a mammal in Echoes of the Mountains."],
  fire: ["Story keeper", "Choose a favourite sighting at the campfire."],
  wing: ["Keen eye", "Record all six sightings on one mountain walk."],
  fish: ["First ripple", "Complete a project in Save the Ganga."],
  turtle: ["Turtle haven", "Restore two habitats in one river voyage."],
  boat: ["River keeper", "Restore all eight stops along the Ganga."],
  lotus: ["In balance", "Finish with four water and four habitat projects."],
} as const;
export type Badge = keyof typeof badges;
export const ids = Object.keys(badges) as Badge[];
export const animals = ["Red panda", "Otter", "Owl"] as const;
export const scarves = { Marigold: "#ffbd31", Teal: "#12bda6", Berry: "#e64e70", Sky: "#62aeed" };
export type Avatar = { animal: (typeof animals)[number]; scarf: keyof typeof scarves };
export type Passport = { avatar: Avatar; earned: Badge[] };
export const blank: Passport = { avatar: { animal: "Red panda", scarf: "Marigold" }, earned: [] };
export const levels = [
  [0, "Seed"],
  [2, "Sprout"],
  [4, "Sapling"],
  [6, "Young tree"],
  [ids.length, "Forest guardian"],
] as const;
export function level(count: number) {
  const index = levels.reduce<number>((i, [threshold], n) => (count >= threshold ? n : i), 0);
  return { number: index + 1, name: levels[index][1], next: levels[index + 1]?.[0] };
}
export function readPassport(raw: string | null): Passport {
  try {
    const value = JSON.parse(raw || "null");
    const a = value?.avatar;
    return {
      avatar:
        animals.includes(a?.animal) && typeof a?.scarf === "string" && Object.hasOwn(scarves, a.scarf)
          ? { animal: a.animal, scarf: a.scarf }
          : blank.avatar,
      earned: Array.isArray(value?.earned)
        ? Array.from(new Set<Badge>(value.earned.filter((id: Badge) => ids.includes(id))))
        : [],
    };
  } catch {
    return blank;
  }
}

export function walkBadges(kinds: number, seen: number, favorite: number | null): Badge[] {
  const result: Badge[] = [];
  if (kinds === 3) {
    result.push("peak");
    if (favorite !== null) result.push("fire");
    if (seen === 6) result.push("wing");
  }
  return result;
}
export function riverBadges(projects: readonly string[]): Badge[] {
  const water = projects.filter((p) => p === "water").length,
    habitat = projects.filter((p) => p === "habitat").length;
  const result: Badge[] = [];
  if (water + habitat > 0) result.push("fish");
  if (habitat >= 2) result.push("turtle");
  if (water + habitat === 8) result.push("boat");
  if (water === 4 && habitat === 4) result.push("lotus");
  return result;
}
export function collect(passport: Passport, rewards: Badge[]) {
  const fresh = ids.filter((id) => rewards.includes(id) && !passport.earned.includes(id));
  if (!fresh.length) return;
  const earned = [...passport.earned, ...fresh];
  const next = level(earned.length);
  return {
    passport: { ...passport, earned },
    fresh,
    promotion: next.number > level(passport.earned.length).number ? next : undefined,
  };
}
