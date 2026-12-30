export type Point = [number, number];
export const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const kinds = ["Bird", "Plant", "Mammal"] as const;
type Discovery = {
  name: string;
  kind: (typeof kinds)[number];
  point: Point;
  watchFrom?: Point;
  range?: number;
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
    point: [-10, 2],
    watchFrom: [-7.8, 3.3],
    ask: "There! On that branch. Which detail would help our friends spot this magpie again?",
    replies: ["That long blue tail", "Those short brown wings"],
    answer: 0,
    fact: "The magpie has a bright red bill and a long blue tail tipped with white.",
    response: "I saw the tail before I even spotted the bird!",
  },
  {
    name: "Fern",
    kind: "Plant",
    point: [-2, -5],
    ask: "Look inside the green curl. What do you think it will open into?",
    replies: ["A flower", "A new frond"],
    answer: 1,
    fact: "A fern leaf is called a frond. This young one is curled like the scroll of a violin.",
    response: "Now I see why people call it a fiddlehead.",
  },
  {
    name: "Himalayan goral",
    range: 0.65,
    kind: "Mammal",
    point: [-22, -9],
    watchFrom: [-19.4, -8],
    ask: "A goral is standing by the rocks. How can we watch without disturbing it?",
    replies: ["Sit quietly here", "Go closer for a selfie"],
    answer: 0,
    fact: "Look for the pale throat and short, curved horns. We can see both from the path.",
    response: "It blends right into the rocks. I almost walked past!",
  },
  {
    name: "Common kingfisher",
    kind: "Bird",
    point: [5, -7],
    ask: "It keeps looking down from its perch. Where would you watch for its next move?",
    replies: ["The treetops", "The water below"],
    answer: 1,
    fact: "A kingfisher watches the water for prey. Its blue back and orange chest are easy to tell apart.",
    response: "I’ll watch for a blue flash over the stream.",
  },
  {
    name: "Rhododendron",
    kind: "Plant",
    point: [19, 7],
    ask: "That splash of red looks like one big bloom. Look closer. What do you see?",
    replies: ["A cluster of little flowers", "One giant petal"],
    answer: 0,
    fact: "Several flowers grow together in a cluster above dark, glossy leaves.",
    response: "I’ll draw the little bells and leave the flowers for the next group.",
  },
  {
    name: "Himalayan marmot",
    kind: "Mammal",
    point: [-14, 15],
    ask: "Did you catch that whistle? Watch the marmot’s paws. Which pair is off the ground?",
    replies: ["The back pair", "The front pair"],
    answer: 1,
    fact: "Standing on its hind legs gives this marmot a view over the grass. Marmots whistle to warn one another.",
    response: "It’s the lookout! I can barely see over this grass myself.",
  },
  {
    name: "Himalayan monal",
    kind: "Bird",
    point: [-34, -23],
    ask: "The sun just caught his feathers! Which colour would you use for his crest?",
    replies: ["Emerald green", "Rusty brown"],
    answer: 0,
    fact: "This male monal has a green crest and a coppery neck. The rusty feathers are in his tail.",
    response: "I’ll need almost every pencil in my tin for this one.",
  },
  {
    name: "Spotted owlet",
    kind: "Bird",
    point: [19, 26],
    ask: "Two golden eyes are watching us from the old stump. What pattern do you see on the owl’s head?",
    replies: ["Long black stripes", "Little white spots"],
    answer: 1,
    fact: "Tiny white spots cover this owlet’s brown crown. Pale eyebrows frame its yellow eyes.",
    response: "Those eyebrows make it look surprised to see us!",
  },
  {
    name: "Red panda",
    range: 1.15,
    kind: "Mammal",
    point: [34, -19],
    watchFrom: [30.9, -18],
    ask: "A tail is peeking out of the trees. How can we tell this is the red panda’s tail?",
    replies: ["A single white tip", "Light and dark rings"],
    answer: 1,
    fact: "The red panda has a long, ringed tail. Look for the white patches on its face and its dark legs too.",
    response: "I counted the rings until it tucked its tail away.",
  },
  {
    name: "Red fox",
    range: 1.15,
    kind: "Mammal",
    point: [-34, 11],
    watchFrom: [-30.9, 12],
    ask: "Something rustled in the long grass. Which part of the fox turned towards the sound?",
    replies: ["Its pointed ears", "Its white tail tip"],
    answer: 0,
    fact: "A fox can swivel its ears to follow a sound. This one has dark feet and a white tip on its tail.",
    response: "I wonder what it heard before we did.",
  },
  {
    name: "Blue poppy",
    kind: "Plant",
    point: [-24, 26],
    ask: "Look at the middle of the blue petals. What colour are those tiny stamens?",
    replies: ["Blue like the petals", "Golden yellow"],
    answer: 1,
    fact: "A cluster of golden stamens stands out against the blue petals. The stamens produce pollen.",
    response: "Like a little sun in a patch of sky.",
  },
  {
    name: "Deodar cedar",
    kind: "Plant",
    point: [33, 5],
    ask: "Trace the outline of the cedar against the sky. Which way do the tips of the branches bend?",
    replies: ["They droop down", "They point straight up"],
    answer: 0,
    fact: "The drooping tips give this cedar a soft outline. Its leaves are slender green needles.",
    response: "It looks like the branches are bowing to us.",
  },
];

export type Guide = {
  name: "Tara" | "Biren" | "Niko";
  role: string;
  standSide: 1 | -1;
  point: Point;
  greeting: string;
  choices: [string, string];
  replies: [string, string];
};
export const guides: Guide[] = [
  {
    name: "Tara",
    role: "Botanist & lantern maker",
    standSide: 1,
    point: [-4, 11],
    greeting: "I’m Tara. I made your lantern! Can you sketch a flower for the torn paper?",
    choices: ["I’d love to help.", "Flowers are boring."],
    replies: [
      "Find the blue poppy to the southwest. Sketch its golden centre.",
      "Then draw a cedar instead. Look for drooping branches across the river.",
    ],
  },
  {
    name: "Biren",
    role: "Birdwatcher",
    standSide: 1,
    point: [-19, -24],
    greeting: "I’m Biren. Shh! You scared off the monal I’ve been watching all morning.",
    choices: ["Sorry! Can I help?", "It’s just a bird. Relax."],
    replies: [
      "Here’s its call. Whistle softly on the ridge to the west and wait for it.",
      "Then find it yourself. Watch quietly from a distance, then come back.",
    ],
  },
  {
    name: "Niko",
    role: "Trail keeper",
    standSide: -1,
    point: [16, -19],
    greeting: "I’m Niko. No ash, just paw prints. Help me check both trails before we let the children walk?",
    choices: ["Let’s follow them together.", "I know better than you."],
    replies: [
      "I’ve marked the prints east to Emberwood. Find the ringed tail first.",
      "Go on then. Find the white tip in the western meadow first. No trail marks.",
    ],
  },
];
export function guideFacing([x, z]: Point, [px, pz]: Point) {
  return (px - x) ** 2 + (pz - z) ** 2 < 3.7 ** 2 && Math.abs(px - x) > 0.65 ? Math.sign(px - x) : 0;
}
export const destinations = [...discoveries, ...guides];
export const camp: Point = [-8, -16];
export const outpost: Point = [-4, 0];
export const lookout: Point = [50, 0];
export const boardStop = destinations.length;
export const ridgeStop = boardStop + 1;
export const stops = [...destinations.map((item) => item.point), outpost, lookout, camp];
export const fireStop = stops.length - 1;
export const stopNames = [
  ...destinations.map((item) => item.name),
  "Ira’s research board",
  "Forgotten lookout",
  "Campfire",
];
export const startPoint: Point = [-3, 5];
export const stream = (z: number) => 3 + 0.48 * Math.sin(z * 0.61);
export const bridges = [-22, 0, 22];
export const onBridge = (x: number, z: number) =>
  bridges.some((at) => Math.abs(z - at) < 0.89 && Math.abs(x - stream(at)) < 2);
const inValley = (x: number, z: number) =>
  (Math.abs(x) <= 42 && Math.abs(z) <= 32) || (x > 42 && x <= 53 && Math.abs(z) <= 4);
const dry = (x: number, z: number) => inValley(x, z) && (Math.abs(x - stream(z)) >= 1.32 || onBridge(x, z));

// World coordinates of the two front pegs. The canvas runs north from here.
export const tents: Point[] = [
  [-11.3, -17.95],
  [-6.6, -17.95],
];
// Only the distant tree line is decorative. Every object inside the walk
// has one placement used by the renderer, terrain bake and path finder.
export const trees: [x: number, z: number, tile: number, height: number][] = [
  [-39, -15, 0, 5],
  [-36, -13, 1, 4],
  [-27, -16, 0, 3.8],
  [-15, -12, 1, 4.5],
  [-2, -25, 0, 4.2],
  [-37, 1, 5, 4],
  [-27, 4, 1, 4.6],
  [-24, 5, 0, 3.2],
  [-15, -1, 5, 3.5],
  [-8, -4, 1, 3.3],
  [-37, 23, 1, 5.4],
  [-33, 24, 0, 3.2],
  [-21, 18, 5, 4.2],
  [-10, 23, 0, 4],
  [-7, 25, 1, 3],
  [10, -25, 2, 4],
  [21, -24, 1, 4.5],
  [24, -23, 2, 3.7],
  [37, -24, 2, 5],
  [12, -10, 2, 4.5],
  [17, -6, 5, 3.5],
  [25, -12, 2, 5],
  [39, -10, 1, 5],
  [36, -9, 2, 4],
  [21, 0, 2, 3.8],
  [24, 1, 1, 4.5],
  [11, 11, 5, 3.8],
  [28, 14, 0, 5.2],
  [32, 15, 1, 4.5],
  [39, 21, 0, 5],
  [15, 19, 1, 3.7],
  [9, 30, 0, 4],
  [30, 29, 1, 5],
];
export const rocks: [x: number, z: number, size: number][] = [
  [-38, -26, 2.7],
  [-35, -27, 1.7],
  [-29, -27, 2.2],
  [-26, -26, 1.4],
  [-16, -28, 2.8],
  [-31, -18, 2.1],
  [-25, -11, 1.9],
  [-13, -6, 1.4],
  [-20, 3, 1.9],
  [-30, 20, 1.8],
  [-9, 10, 1.3],
  [10, -16, 1.6],
  [19, -12, 2],
  [30, -7, 2.3],
  [9, 6, 1.4],
  [24, 21, 2.1],
];
export const cairns: Point[] = [
  [-28, -20],
  [-38, -21],
  [-21, -17],
];
export const lanterns: Point[] = bridges.flatMap((z) =>
  [-1, 1].map((side): Point => [stream(z) + side * 2.45, z - 1.38]),
);
export const trails: Point[][] = [
  [[-31, 12], [-23, 10], [-16, 5], [-8, 4], startPoint, [1, 0], [6, 0], [12, 4], [18, 8], [25, 9], [31, 6]],
  [
    [-22, 27],
    [-18, 22],
    [-12, 16],
    [-4, 14],
    [-2, 11],
    startPoint,
    [-0.5, -4],
    [-2, -10],
    [-6, -14],
    [-12, -11],
    [-19, -7],
    [-28, -4],
    [-32, 4],
    [-31, 12],
  ],
  [
    [-19, -7],
    [-18, -15],
    [-21, -24],
    [-27, -24],
    [-32, -22],
  ],
  [
    [-21, -24],
    [-20, -26],
    [-13, -26],
    [-6, -23],
    [0, -22],
    [6, -22],
    [14, -19],
    [16, -17],
    [20, -17],
    [26, -19],
    [31, -18],
    [32, -12],
    [34, -4],
    [31, -1],
    [31, 6],
  ],
  [
    [6, 0],
    [7, -6],
    [8, -14],
    [8, -18],
    [14, -19],
  ],
  [
    [-22, 27],
    [-15, 28],
    [-5, 28],
    [0, 22],
    [6, 22],
    [12, 25],
    [17, 27],
    [19, 18],
    [18, 8],
  ],
  [
    [0, 22],
    [-3, 17],
    [-2, 11],
  ],
];

export const story = [
  { title: "The last lantern", text: "Asha, it’s your turn to lead the village walk tonight!" },
  {
    title: "A sudden gust",
    text: "Oh no! Our lantern tore. Did you see those two flames run across the river?",
  },
  {
    title: "Before the walk",
    text: "I’m Meera, your trail buddy. Let’s find Tara, mend the lantern and see what left those tracks.",
  },
];
export const campStory = (seen: number[]) =>
  seen.includes(8) && seen.includes(9)
    ? "Niko · “The two flames were tails catching the sunset. The walk is safe!”"
    : "";

type Footprint = { left: number; right: number; top: number; bottom: number; hint: string; stop: Point };
function footprint(
  [x, z]: Point,
  halfWidth: number,
  halfDepth: number,
  hint: string,
  stop: Point,
): Footprint {
  return { left: x - halfWidth, right: x + halfWidth, top: z - halfDepth, bottom: z + halfDepth, hint, stop };
}

// Include room for Asha's boots. Keep each animal's full ground stride
// reserved, so a resting animal can't later walk through a stationary player.
const obstacles = [
  footprint([-4.72, -0.25], 1.86, 1.08, "Stand beside Ira’s board.", outpost),
  footprint(lookout, 1.2, 1, "Walk around the old stone.", lookout),
  ...trees.map(([x, z, tile, h]) =>
    footprint(
      [x, z - h * 0.47],
      h * (tile === 2 ? 0.38 : 0.3) + 0.31,
      h * 0.47 + 0.42,
      "Walk around the tree.",
      camp,
    ),
  ),
  ...rocks.map(([x, z, r]) =>
    footprint([x, z - 0.16 * r], r * 0.5 + 0.38, r * 0.59 + 0.38, "Walk around the rock.", camp),
  ),
  ...cairns.map((point) => footprint(point, 0.85, 0.83, "Walk around the stones.", camp)),
  ...lanterns.map((point) => footprint(point, 0.53, 0.51, "Walk around the lantern.", camp)),
  ...tents.map(([x, z]) => footprint([x, z - 1.8], 2.16, 2.16, "Walk around the tent.", camp)),
  footprint(camp, 1.07, 1.07, "Stay clear of the fire.", camp),
  ...guides.map(({ point, name }) =>
    footprint(point, 0.98, 0.85, "Stand beside " + name + " to chat.", point),
  ),
  ...discoveries.map(({ point, kind, name, range = 0 }, index) => {
    // A mature cedar projects north from its trunk in the fixed camera.
    if (index === 11) return footprint([point[0], point[1] - 2], 1.38, 2.6, "Walk around the cedar.", point);
    if (kind === "Plant")
      return footprint(point, 0.85, 0.78, "Stay on the path beside the " + name.toLowerCase() + ".", point);
    const mammal = kind === "Mammal";
    return footprint(
      point,
      range + (mammal ? 1.45 : 1.03),
      mammal ? 1.28 : 0.92,
      "Give the " + name.toLowerCase() + " some space.",
      point,
    );
  }),
];
function obstacleAt(x: number, z: number) {
  return obstacles.find((o) => x >= o.left && x <= o.right && z >= o.top && z <= o.bottom);
}
export function land(x: number, z: number) {
  return dry(x, z) && !obstacleAt(x, z);
}
export function blockedHint([x, z]: Point) {
  if (!inValley(x, z)) return "You’ve reached the edge of the valley.";
  return obstacleAt(x, z)?.hint ?? "Choose dry ground or use a bridge.";
}
// Leave room for the full stride and tail, even when the animal turns around.
export function approach([x, z]: Point): Point {
  // Stand beside a guide on the same ground line, facing them.
  const guide = guides.find(({ point }) => point[0] === x && point[1] === z);
  if (guide) return [x + guide.standSide * 1.85, z];
  const subject = discoveries.find((d) => d.point[0] === x && d.point[1] === z);
  return subject?.watchFrom ?? [x + (x >= 10 ? -1.63 : 1.63), z + 0.75];
}
export function nearbyStop(pos: Point) {
  return stops.findIndex((point, i) => {
    const lookout = discoveries[i]?.watchFrom;
    return (
      distance(pos, point) < (discoveries[i]?.kind === "Mammal" ? 3.65 : 2.8) ||
      (lookout && distance(pos, lookout) < 0.75)
    );
  });
}

const stages = [
  "tara",
  "plant",
  "repair",
  "biren",
  "bird",
  "trust",
  "board",
  "niko",
  "first",
  "second",
  "camp",
  "ridge",
  "photo",
  "report",
  "free",
] as const;
type Stage = (typeof stages)[number];
export type Reply = "kind" | "blunt";
export type FieldBook = {
  stage: Stage;
  photo?: string;
  replies: Partial<Record<Guide["name"], Reply>>;
  plant: number | null;
  bird: number | null;
  seen: number[];
  pos: Point;
  favorite: number | null;
  started: boolean;
  muted: boolean;
  met: number[];
  companion: number | null;
  lit: boolean;
};
export const freshBook = (): FieldBook => ({
  stage: "tara",
  replies: {},
  plant: null,
  bird: null,
  seen: [],
  pos: [...startPoint],
  favorite: null,
  started: false,
  muted: false,
  met: [],
  companion: null,
  lit: false,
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
      dry(b.pos[0], b.pos[1]) &&
      typeof b.started === "boolean" &&
      typeof b.muted === "boolean" &&
      Array.isArray(b.seen) &&
      b.seen.every((i: number) => Number.isInteger(i) && i >= 0 && i < discoveries.length) &&
      new Set(b.seen).size === b.seen.length &&
      (b.favorite === null || (b.seen.includes(b.favorite) && kindsSeen(b).size === 3))
    ) {
      // Older books have sightings but no story progress. Preserve the player's
      // choice to travel alone, even after finding more birds.
      b.met = Array.isArray(b.met) ? guides.map((_, i) => i).filter((i) => b.met.includes(i)) : [];
      b.companion =
        b.companion === undefined
          ? (friends(b)[0] ?? null)
          : friends(b).includes(b.companion)
            ? b.companion
            : null;
      // A v1 journal may contain sightings from anywhere. Migrate only contiguous
      // completed panels. An old sighting can never satisfy a future objective.
      const plant = b.seen.find((i: number) => discoveries[i].kind === "Plant") ?? null;
      const bird = friends(b)[0] ?? null;
      if (!stages.includes(b.stage)) {
        const forest = b.met.includes(0) && plant !== null;
        const sky = forest && b.met.includes(1) && bird !== null;
        const shadows = sky && b.met.includes(2) && b.seen.includes(8) && b.seen.includes(9);
        b.stage = shadows ? (b.lit === true ? "ridge" : "camp") : sky ? "board" : forest ? "biren" : "tara";
        b.plant = forest ? plant : null;
        b.bird = sky ? bird : null;
      }
      b.replies = Object.fromEntries(
        guides.flatMap(({ name }) =>
          ["kind", "blunt"].includes(b.replies?.[name]) ? [[name, b.replies[name]]] : [],
        ),
      );
      if (!b.seen.includes(b.plant) || discoveries[b.plant]?.kind !== "Plant") b.plant = null;
      if (!friends(b).includes(b.bird)) b.bird = null;
      if (
        (reached(b, "repair") && b.plant === null) ||
        (reached(b, "trust") && b.bird === null) ||
        (reached(b, "camp") && (!b.seen.includes(8) || !b.seen.includes(9)))
      ) {
        b.stage = "tara";
        b.plant = null;
        b.bird = null;
        b.replies = {};
      }
      if (
        typeof b.photo !== "string" ||
        b.photo.length > 160000 ||
        !b.photo.startsWith("data:image/jpeg;base64,")
      )
        delete b.photo;
      b.lit = reached(b, "ridge");
      if (!b.lit && b.pos[0] > 42) b.pos = [41, 0];
      // Older walks could be saved inside a newly solid tent or encounter.
      const obstacle = obstacleAt(b.pos[0], b.pos[1]);
      if (obstacle) b.pos = approach(obstacle.stop);
      return b;
    }
  } catch {
    /* Unreadable entries fall back to a fresh field guide. */
  }
  return freshBook();
}

// Intersect the entire step with each solid footprint. Endpoint-only tests
// let diagonal movements and smoothed routes cut through corners.
function intersects([x, z]: Point, [tx, tz]: Point, box: Footprint) {
  if (
    Math.max(x, tx) < box.left ||
    Math.min(x, tx) > box.right ||
    Math.max(z, tz) < box.top ||
    Math.min(z, tz) > box.bottom
  )
    return false;
  if (x === tx || z === tz) return true;
  const x1 = (box.left - x) / (tx - x),
    x2 = (box.right - x) / (tx - x);
  const z1 = (box.top - z) / (tz - z),
    z2 = (box.bottom - z) / (tz - z);
  return Math.max(Math.min(x1, x2), Math.min(z1, z2)) <= Math.min(Math.max(x1, x2), Math.max(z1, z2));
}
export function clearLine(a: Point, b: Point) {
  if (!dry(...a) || !dry(...b) || obstacles.some((box) => intersects(a, b, box))) return false;
  // The narrow eastern spur meets the valley at x=42. Both endpoints
  // can be dry even if the segment cuts across a corner outside the map.
  if (a[0] > 42 !== b[0] > 42) {
    const u = (42 - a[0]) / (b[0] - a[0]);
    if (Math.abs(a[1] + (b[1] - a[1]) * u) > 4) return false;
  }
  // No winding bank can reach beyond these two limits.
  if (Math.max(a[0], b[0]) < 1.2 || Math.min(a[0], b[0]) > 4.8) return true;
  const count = Math.ceil(distance(a, b) / 0.04);
  for (let i = 1; i < count; i++) {
    const u = i / count;
    if (!dry(a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]))) return false;
  }
  return true;
}

// Static sight lines between corners and bridge ends are shared by every walk.
const corners: Point[] = [
  [42, 3.9],
  [42, -3.9],
];
for (const box of obstacles) {
  for (const x of [box.left - 0.09, box.right + 0.09])
    for (const z of [box.top - 0.09, box.bottom + 0.09]) if (land(x, z)) corners.push([x, z]);
}
for (const z of bridges) corners.push([0.8, z], [5.2, z]);
const visibility = new Map<number, boolean>();
function connected(nodes: Point[], a: number, b: number) {
  if (a >= corners.length || b >= corners.length) return clearLine(nodes[a], nodes[b]);
  const key = Math.min(a, b) * corners.length + Math.max(a, b);
  if (!visibility.has(key)) visibility.set(key, clearLine(nodes[a], nodes[b]));
  return visibility.get(key)!;
}

export function walkPath(from: Point, to: Point): Point[] {
  if (!land(...from) || !land(...to)) return [];
  if (clearLine(from, to)) return [to];
  const nodes = [...corners, from, to];
  const start = corners.length,
    end = start + 1;
  for (const z of [from[1], to[1]]) {
    for (const x of [0.8, 5.2]) if (land(x, z)) nodes.push([x, z]);
  }
  const cost = nodes.map(() => Infinity),
    prev: number[] = [],
    visited = new Set<number>();
  const estimate = nodes.map((p) => distance(p, to));
  cost[start] = 0;
  for (;;) {
    let a = -1,
      best = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const score = cost[i] + estimate[i];
      if (!visited.has(i) && score < best) {
        a = i;
        best = score;
      }
    }
    if (a === -1) return [];
    if (a === end) break;
    visited.add(a);
    for (let b = 0; b < nodes.length; b++) {
      if (visited.has(b)) continue;
      const candidate = cost[a] + distance(nodes[a], nodes[b]);
      if (candidate < cost[b] && connected(nodes, a, b)) {
        cost[b] = candidate;
        prev[b] = a;
      }
    }
  }
  const path: Point[] = [];
  for (let i = end; i !== start; i = prev[i]) path.unshift(nodes[i]);
  return path;
}

// Keep the same approach side during an encounter. A wider exit radius
// stops a walker on the boundary from repeatedly startling the animal.
export function approachSide(index: number, player: Point, previous: number) {
  const home = discoveries[index].point;
  const d = distance(home, player);
  if (d > 7) return 0;
  return previous || (d <= 5.4 ? (player[0] < home[0] ? -1 : 1) : 0);
}

// The pocket map follows the same coordinates as the playable valley.
export const riverLine = Array.from({ length: 69 }, (_, i) => [stream(i - 34).toFixed(2), i - 34]).join(" ");
export const regions: [number, number, string][] = [
  [-25, -29, "Prism Ridge"],
  [24, -27, "Emberwood"],
  [-27, 19, "Skyglass Hollow"],
  [25, 18, "Cedar Vale"],
];
export function mapStops(book: FieldBook) {
  return stops.map(([x, z], i) => ({
    x,
    z,
    name: stopNames[i],
    color:
      i === fireStop
        ? "#bc4927"
        : i >= discoveries.length
          ? "#056e72"
          : book.seen.includes(i)
            ? "#216134"
            : "#f7b83d",
  }));
}

export function friends(book: FieldBook) {
  return book.seen.filter((i) => discoveries[i].kind === "Bird");
}
const scouts: Record<number, { title: string; kind: Discovery["kind"] }> = {
  0: { title: "Magpie · hidden plants", kind: "Plant" },
  3: { title: "Kingfisher · bird calls", kind: "Bird" },
  6: { title: "Monal · animal tracks", kind: "Mammal" },
  7: { title: "Owlet · unseen wildlife", kind: "Mammal" },
};
// Companion hints are optional in free play. They never select a task or move Asha.
export function compassGoal(book: FieldBook) {
  const mission = objective(book);
  if (mission || book.companion === null) return mission;
  const scout = scouts[book.companion];
  if (!scout) return null;
  const stop = discoveries.findIndex(
    (d, i) => !book.seen.includes(i) && (book.companion === 7 ? d.kind !== "Plant" : d.kind === scout.kind),
  );
  return stop < 0 ? null : { stop, title: scout.title };
}
function reached(book: FieldBook, stage: Stage) {
  return stages.indexOf(book.stage) >= stages.indexOf(stage);
}
const guideStages = ["tara", "biren", "niko"] as const;

export function canReplay(book: FieldBook, i: number) {
  const stage = guideStages[i];
  return !!stage && reached(book, stage) && book.stage !== stage;
}

// Only the active story is rewound. Existing field notes never resolve a
// discovery in the new branch, even when the same species is selected.
export function restartBook(book: FieldBook, guide?: number): FieldBook {
  if (guide === undefined) return { ...freshBook(), muted: book.muted };
  if (!canReplay(book, guide)) return book;
  const replies = { ...book.replies };
  for (const g of guides.slice(guide)) delete replies[g.name];
  return {
    ...book,
    stage: guideStages[guide],
    pos: approach(guides[guide].point),
    replies,
    met: book.met.filter((i) => i < guide),
    plant: guide > 0 ? book.plant : null,
    bird: guide > 1 ? book.bird : null,
    companion: guide > 1 ? book.companion : null,
    lit: false,
  };
}
export function panels(book: FieldBook) {
  return [reached(book, "biren"), reached(book, "board"), reached(book, "camp")];
}
export const lanternReady = (book: FieldBook) => panels(book).every(Boolean);
export type Goal = { chapter: string; title: string; clue: string; stop: number };
export function objective(b: FieldBook): Goal | null {
  const first = b.replies.Niko === "blunt" ? 9 : 8;
  const guide = discoveries.length;
  const goal = (chapter: string, title: string, stop: number, clue: string) => ({
    chapter,
    title,
    stop,
    clue,
  });
  const forest = "1 · Paper forest",
    sky = "2 · A shy friend",
    tracks = "4 · Wandering flames",
    ridge = "6 · The forgotten trail";
  switch (b.stage) {
    case "tara":
      return goal(forest, "Meet Tara", guide, "Look for the botanist south of the middle bridge.");
    case "plant":
      return b.replies.Tara === "blunt"
        ? goal(forest, "Sketch the cedar", 11, "Cross the middle bridge and head east to Cedar Vale.")
        : goal(forest, "Sketch the blue poppy", 10, "Follow the southwest trail past the marmot.");
    case "repair":
      return goal(forest, "Bring Tara your sketch", guide, "Tara can cut a paper forest from your drawing.");
    case "biren":
      return goal(
        sky,
        "Earn Biren’s trust",
        guide + 1,
        "Find the birdwatcher on Prism Ridge, northwest of camp.",
      );
    case "bird":
      return goal(
        sky,
        b.replies.Biren === "blunt" ? "Watch the monal quietly" : "Call the monal",
        6,
        "Head west along Prism Ridge. Stop a few steps away.",
      );
    case "trust":
      return goal(
        sky,
        "Make peace with Biren",
        guide + 1,
        "Show Biren the monal you watched without disturbing it.",
      );
    case "board":
      return goal(
        "3 · Messages from beyond",
        "Check Ira’s board",
        boardStop,
        "Compare the two tails at the research board just west of the middle bridge.",
      );
    case "niko":
      return goal(tracks, "Show Niko the clue", guide + 2, "Find the trail keeper across the north bridge.");
    case "first":
    case "second":
      return (b.stage === "first" ? first : 17 - first) === 8
        ? goal(tracks, "Find the ringed tail", 8, "Look in Emberwood, east of Niko.")
        : goal(tracks, "Find the white tip", 9, "Search the long grass in the far western meadow.");
    case "camp":
      return goal(
        "5 · Lantern night",
        "Light the lantern",
        fireStop,
        "Return to the two tents northwest of the middle bridge.",
      );
    case "ridge":
      return goal(
        ridge,
        "Read the old carving",
        ridgeStop,
        "Ira’s journal shows a new path east of Cedar Vale. Look beyond the stone arch.",
      );
    case "photo":
      return goal(
        ridge,
        "Photograph the goral",
        2,
        "Match the horns on the carving to the animal on the rocks southwest of camp.",
      );
    case "report":
      return goal(
        ridge,
        "Take the photo to Ira",
        boardStop,
        "Return to the research board by the middle bridge.",
      );
    case "free":
      return null;
  }
}
export function canVisit(book: FieldBook, stop: number) {
  if (!stops[stop]) return false;
  return (
    book.stage === "free" ||
    objective(book)?.stop === stop ||
    stop === fireStop ||
    (stop === boardStop && reached(book, "board")) ||
    (stop >= discoveries.length && stop < boardStop && !!book.replies[guides[stop - discoveries.length].name])
  );
}
export function relationship(book: FieldBook, i: number) {
  const reply = book.replies[guides[i].name];
  if (!reply) return book.met.includes(i) ? "Acquaintance" : "Stranger";
  if (reply === "blunt") return "Wary";
  if (book.lit) return "Close friend";
  return panels(book)[i] ? "Trusted friend" : "Friend";
}
export function guideLine(b: FieldBook, i: number) {
  if (i === 0 && b.stage === "repair")
    return "Your sketch fits! I’ll cut the paper. Now make friends with Biren on Prism Ridge.";
  if (i === 1 && b.stage === "trust")
    return "You waited for the monal! I was worried you’d chase him. Shall we start over?";
  const g = guides[i];
  if (!b.replies[g.name]) return g.greeting;
  if (objective(b)?.stop !== i + discoveries.length && ["plant", "bird", "first", "second"].includes(b.stage))
    return b.replies[g.name] === "blunt" ? "I’ll give you some space." : "Good luck out there, Asha!";
  if (b.replies[g.name] === "blunt") return "That stung a little. Are we ready to try again?";
  return [
    "Your paper forest looks lovely, Asha.",
    "Hear that? Our friend remembers your whistle.",
    "Thanks for keeping the trail safe.",
  ][i];
}
export function talk(book: FieldBook, index: number, reply: Reply): FieldBook {
  const guide = guides[index];
  if (!guide || !canVisit(book, index + discoveries.length)) return book;
  const name = guide.name;
  const current = objective(book)?.stop === index + discoveries.length;
  if (!current && book.replies[name] !== "blunt") return book;
  const stage = current
    ? (
        { tara: "plant", repair: "biren", biren: "bird", trust: "board", niko: "first" } as Partial<
          Record<Stage, Stage>
        >
      )[book.stage]
    : book.stage;
  if (!stage) return book;
  // An apology after a task starts changes the relationship, never its target.
  if (!current && ["plant", "bird", "first", "second"].includes(book.stage)) return book;
  return {
    ...book,
    stage,
    met: book.met.includes(index) ? book.met : [...book.met, index],
    replies: { ...book.replies, [name]: reply },
  };
}
export function completeStop(book: FieldBook, stop: number): FieldBook {
  if (objective(book)?.stop !== stop) return book;
  switch (book.stage) {
    case "board":
      return { ...book, stage: "niko" };
    case "camp":
      return { ...book, stage: "ridge", lit: true };
    case "ridge":
      return { ...book, stage: "photo" };
    case "report":
      return { ...book, stage: "free" };
    default:
      return book;
  }
}
export function recordSighting(book: FieldBook, i: number): FieldBook {
  if (!discoveries[i] || !canVisit(book, i)) return book;
  const seen = book.seen.includes(i) ? book.seen : [...book.seen, i];
  const b = { ...book, seen };
  switch (book.stage) {
    case "plant":
      return { ...b, plant: i, stage: "repair" };
    case "bird":
      return { ...b, bird: i, companion: i, stage: book.replies.Biren === "blunt" ? "trust" : "board" };
    case "first":
      return { ...b, stage: "second" };
    case "second":
      return { ...b, stage: "camp" };
    case "photo":
      return { ...b, stage: "report" };
    default:
      return b;
  }
}
export function lanternCast(book: FieldBook) {
  return { plant: book.plant!, bird: book.bird! };
}
export function finale(book: FieldBook) {
  const { plant, bird } = lanternCast(book);
  return (
    "The " +
    discoveries[bird].name.toLowerCase().replace("himalayan", "Himalayan") +
    " sweeps over the " +
    discoveries[plant].name.toLowerCase() +
    ". Asha leads the children home."
  );
}

export const villagers = ["Mira", "Ravi", "Uma"] as const;
export type Villager = (typeof villagers)[number];

// Join consecutive segments only. A walker can change trails at a junction,
// but can't cut from one bank to the other or through the forest.
const junctions = new Map<string, Point[]>();
for (const trail of trails)
  for (let i = 1; i < trail.length; i++) {
    for (const [a, b] of [
      [trail[i - 1], trail[i]],
      [trail[i], trail[i - 1]],
    ]) {
      const exits = junctions.get(a.join()) ?? [];
      if (!exits.some((p) => distance(p, b) < 0.01)) exits.push(b);
      junctions.set(a.join(), exits);
    }
  }

export function resident(row: number, random = Math.random) {
  const choose = <T>(options: T[]) => options[Math.floor(random() * options.length)];
  const start = choose(
    [
      [
        [1, 0],
        [-8, 4],
        [-0.5, -4],
      ],
      [
        [-18, 22],
        [-21, -24],
        [19, 18],
      ],
      [
        [14, -19],
        [0, 22],
        [25, 9],
      ],
    ][row] as Point[],
  );
  let from = start,
    to = choose(junctions.get(start.join())!),
    along = 0,
    rest = 0,
    step = 0;
  const speed = [1.55, 2.7, 1.85][row];
  return (dt: number, player: Point) => {
    if (rest > 0) rest = Math.max(0, rest - dt);
    else {
      const walked = Math.min(distance(from, to) - along, dt * speed);
      step += walked * 4;
      along += walked;
      if (along >= distance(from, to) - 0.0001) {
        const exits = junctions.get(to.join())!;
        const onward = exits.filter((p) => distance(p, from) > 0.01);
        from = to;
        to = choose(onward.length ? onward : exits);
        along = 0;
        if (!onward.length || random() < [0.7, 0.27, 0.54][row]) rest = 2 + random() * 3;
      }
    }
    const length = distance(from, to);
    const dx = (to[0] - from[0]) / length,
      dz = (to[1] - from[1]) / length;
    let pos: Point = [from[0] + dx * along, from[1] + dz * along];
    // Step aside for Asha where the path has room.
    const space = Math.max(0, 1.35 - distance(player, pos) * 0.68);
    if (space) {
      const side = (player[0] - pos[0]) * dz - (player[1] - pos[1]) * dx >= 0 ? 1 : -1;
      const next: Point = [pos[0] - dz * side * space, pos[1] + dx * side * space];
      if (clearLine(pos, next)) pos = next;
    }
    return { pos, step, dx, dz, working: rest > 0 };
  };
}

// The bird banks behind the walker, then circles back alongside when she stops.
export type Flight = { point: Point; facing: number };
export function flyingFriend() {
  let offset = 1.85;
  return (pos: Point, heading: number, time: number, dt: number): Flight => {
    const side = heading > 0 ? -1 : heading < 0 ? 1 : Math.cos(time * 0.76);
    offset += (side * 1.95 - offset) * (1 - Math.exp(-dt * 4.2));
    return {
      point: [
        pos[0] + offset,
        pos[1] - 0.85 - 0.62 * Math.sin(time * 2.9) - 1.45 * (1 - Math.min(1, Math.abs(offset) / 1.95)),
      ] as Point,
      facing: side < 0 ? 1 : -1,
    };
  };
}
