export type Point = [number, number];
export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const kinds = ["Bird", "Plant", "Mammal"] as const;
type Discovery = {
  name: string;
  kind: (typeof kinds)[number];
  point: Point;
  emoji: string;
  ask: string;
  replies: [string, string];
  answer: number;
  fact: string;
  response: string;
};
export const discoveries: Discovery[] = [
  {
    name: "Red-billed blue magpie",
    kind: "Bird",
    point: [-5, 2],
    emoji: "🤩",
    ask: "There! On that branch. Which detail would help our friends spot this magpie again?",
    replies: ["That long blue tail", "Those short brown wings"],
    answer: 0,
    fact: "The magpie has a bright red bill and a long blue tail tipped with white.",
    response: "I saw the tail before I even spotted the bird!",
  },
  {
    name: "Fern",
    kind: "Plant",
    point: [0, -2],
    emoji: "🌿",
    ask: "Look inside the green curl. What do you think it will open into?",
    replies: ["A flower", "A new frond"],
    answer: 1,
    fact: "A fern leaf is called a frond. This young one is curled like the scroll of a violin.",
    response: "Now I see why people call it a fiddlehead.",
  },
  {
    name: "Himalayan goral",
    kind: "Mammal",
    point: [-10, -5],
    emoji: "😮",
    ask: "A goral is standing by the rocks. How can we watch without disturbing it?",
    replies: ["Sit quietly here", "Go closer for a selfie"],
    answer: 0,
    fact: "Look for the pale throat and short, curved horns. We can see both from the path.",
    response: "It blends right into the rocks. I almost walked past!",
  },
  {
    name: "Common kingfisher",
    kind: "Bird",
    point: [5, -3],
    emoji: "😍",
    ask: "It keeps looking down from its perch. Where would you watch for its next move?",
    replies: ["The treetops", "The water below"],
    answer: 1,
    fact: "A kingfisher watches the water for prey. Its blue back and orange chest are easy to tell apart.",
    response: "I’ll watch for a blue flash over the stream.",
  },
  {
    name: "Rhododendron",
    kind: "Plant",
    point: [10, 4],
    emoji: "😊",
    ask: "That splash of red looks like one big bloom. Look closer. What do you see?",
    replies: ["A cluster of little flowers", "One giant petal"],
    answer: 0,
    fact: "Several flowers grow together in a cluster above dark, glossy leaves.",
    response: "I’ll draw the little bells and leave the flowers for the next group.",
  },
  {
    name: "Himalayan marmot",
    kind: "Mammal",
    point: [-6, 8],
    emoji: "😲",
    ask: "Did you catch that whistle? Watch the marmot’s paws. Which pair is off the ground?",
    replies: ["The back pair", "The front pair"],
    answer: 1,
    fact: "Standing on its hind legs gives this marmot a view over the grass. Marmots whistle to warn one another.",
    response: "It’s the lookout! I can barely see over this grass myself.",
  },
];
export const camp: Point = [-3, -8];
export const startPoint: Point = [-1, 4];
export const stream = (z: number) => 3 + 0.48 * Math.sin(z * 0.61);
export const onBridge = (x: number, z: number) => Math.abs(z) < 0.89 && Math.abs(x - 3) < 2;
export const land = (x: number, z: number) =>
  Math.abs(x) <= 12 && Math.abs(z) <= 10 && (Math.abs(x - stream(z)) >= 1.32 || onBridge(x, z));
export const approach = ([x, z]: Point): Point => [x + (x === 0 || x === 10 ? -1.63 : 1.63), z + 0.75];

export type FieldBook = {
  seen: number[];
  pos: Point;
  favorite: number | null;
  started: boolean;
  muted: boolean;
};
export const freshBook = (): FieldBook => ({
  seen: [],
  pos: [...startPoint],
  favorite: null,
  started: false,
  muted: false,
});
export function kindsSeen(book: FieldBook) {
  return new Set(book.seen.map((i) => discoveries[i].kind));
}
export function openBook(text: string | null): FieldBook {
  try {
    const b = JSON.parse(text || "null");
    if (
      b &&
      Array.isArray(b.pos) &&
      b.pos.length === 2 &&
      b.pos.every(Number.isFinite) &&
      land(b.pos[0], b.pos[1]) &&
      typeof b.started === "boolean" &&
      typeof b.muted === "boolean" &&
      Array.isArray(b.seen) &&
      b.seen.every((i: number) => Number.isInteger(i) && i >= 0 && i < discoveries.length) &&
      new Set(b.seen).size === b.seen.length &&
      (b.favorite === null || (b.seen.includes(b.favorite) && kindsSeen(b).size === 3))
    )
      return b;
  } catch {
    /* Unreadable entries fall back to a fresh field guide. */
  }
  return freshBook();
}

// A tiny visibility graph routes around the winding bank and across the bridge.
// Travellers may stop anywhere on dry ground, including partway over the bridge.
export function clearLine(a: Point, b: Point) {
  const count = Math.ceil(distance(a, b) / 0.08);
  for (let i = 1; i < count; i++) {
    const u = i / count;
    if (!land(a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]))) return false;
  }
  return land(...b);
}
export function walkPath(from: Point, to: Point): Point[] {
  if (!land(...to)) return [];
  if (clearLine(from, to)) return [to];
  const nodes: Point[] = [from, to, [1, 0], [5, 0]];
  for (let z = -10; z <= 10; z += 0.5) for (const side of [-1, 1]) nodes.push([stream(z) + side * 1.42, z]);
  const cost = nodes.map(() => Infinity),
    prev: number[] = [],
    visited = new Set<number>();
  cost[0] = 0;
  for (;;) {
    let a = -1;
    for (let i = 0; i < nodes.length; i++) if (!visited.has(i) && cost[i] < (cost[a] ?? Infinity)) a = i;
    if (a === -1) return [];
    if (a === 1) break;
    visited.add(a);
    for (let b = 1; b < nodes.length; b++) {
      const c = cost[a] + distance(nodes[a], nodes[b]);
      if (!visited.has(b) && c < cost[b] && clearLine(nodes[a], nodes[b])) {
        cost[b] = c;
        prev[b] = a;
      }
    }
  }
  const path: Point[] = [];
  for (let i = 1; i !== 0; i = prev[i]) path.unshift(nodes[i]);
  return path;
}
