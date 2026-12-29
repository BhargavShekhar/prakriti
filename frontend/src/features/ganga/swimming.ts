type Route = (seconds: number) => { x: number; y: number };
type Swimmer = {
  kind: "fish" | "turtle" | "dolphin";
  size: number;
  route: Route;
  phase: number;
};

// Keep the habitats fixed in river coordinates as the camera follows the boat.
const swimmers: Swimmer[] = [];
for (let reach = 0; reach < 4; reach++) {
  const side = reach % 2 ? 1 : -1;
  const middle = 192 + reach * 384;
  // Shoal mates follow the leader around the same bends, slightly offset.
  for (const [lag, offset, size] of [
    [0, 0, 46],
    [0.68, -22, 39],
    [1.1, 21, 42],
  ]) {
    swimmers.push({
      kind: "fish",
      size,
      phase: lag * 4 + reach,
      route(t) {
        // A burst travels down the school, followed by a slower glide.
        const u = t - lag;
        const a = u * (0.39 + reach * 0.018) + reach * 1.02 + 0.18 * Math.sin(0.85 * u + reach);
        const spread = offset * (1 + 0.18 * Math.sin(t * 1.3 + lag));
        return {
          x: 512 - side * 73 + (81 + spread) * Math.cos(a) + 12 * Math.sin(2 * a) + 13 * Math.sin(0.34 * u),
          y: middle + (111 + spread) * Math.sin(a) + 14 * Math.cos(0.53 * u + reach),
        };
      },
    });
  }
  swimmers.push({
    kind: "turtle",
    size: 57,
    phase: reach * 2,
    route(t) {
      // A little acceleration on each paddle, then a glide through the shallows.
      const a = 0.16 * t + reach * 1.1 + 0.18 * Math.sin(0.32 * t + reach) + 0.019 * Math.sin(4 * t + reach * 4);
      return {
        x: 512 + side * (166 + 40 * Math.cos(a)),
        y: middle + 118 * Math.sin(a),
      };
    },
  });
}

// Long passes through midstream. Wrap only once the entire dolphin is off the map.
for (let i = 0; i < 3; i++) {
  const dir = i === 1 ? -1 : 1;
  swimmers.push({
    kind: "dolphin",
    size: 106,
    phase: i * 2.4,
    route(t) {
      const surge = 2 * Math.sin(t * 3.8 + i * 2.4) + 6 * Math.sin(t * 0.88 + i * 2.4);
      const y = ((t * 68 + surge + i * 576 + 182) % 1728) - 96;
      return {
        x: 512 + dir * (42 + 30 * Math.sin(y / 99 + i)) + 7 * Math.sin(1.4 * t),
        y: dir === 1 ? y : 1536 - y,
      };
    },
  });
}

export function swimming(wildlife: number, seconds: number) {
  const poses = [];
  for (const [id, { kind, size, route, phase }] of swimmers.entries()) {
    if (wildlife < (kind === "fish" ? 1 : kind === "turtle" ? 2 : 3)) continue;
    const { x, y } = route(seconds);
    const next = route(seconds + 0.02);
    const angle = Math.atan2(next.x - x, y - next.y);
    const beat = kind === "fish" ? 14 : kind === "turtle" ? 2 : 3.8;
    const effort = kind === "fish" ? Math.min(1, Math.hypot(next.x - x, next.y - y) / 1.35) : 1;
    const stroke = Math.sin(seconds * beat + phase + 0.45 * Math.sin(seconds + phase)) * (0.25 + 0.75 * effort);
    const surface = kind === "dolphin" ? (0.5 + 0.5 * Math.cos(seconds * 0.88 + phase)) ** 3 : 0;
    poses.push({ id, kind, size, x, y, angle, stroke, surface });
  }
  return poses;
}
