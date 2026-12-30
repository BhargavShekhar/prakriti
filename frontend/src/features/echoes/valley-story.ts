import * as T from "three";
import { texture } from "./landscape";
import { group, shapes } from "./models";
import { camp, lanterns, lookout, objective, outpost, panels, type Point, type FieldBook } from "./outing";

// All props live in the same coordinates as the encounter footprints.
export function valleyStory(scene: T.Scene, fixed: T.Group, part: ReturnType<typeof shapes>) {
  const [ox, oz] = outpost;
  const wood = 0x6e3827;
  for (const x of [ox - 2.08, ox + 0.14]) {
    part(fixed, "box", wood, x, 1.5, oz, 0.16, 3, 0.18);
    part(fixed, "box", 0xe49d55, x, 2.86, oz, 0.28, 0.19, 0.34);
  }
  part(fixed, "box", wood, ox - 0.97, 1.85, oz, 2.18, 1.77, 0.14);
  part(fixed, "box", 0xcf8349, ox - 0.97, 1.85, oz + 0.1, 2, 1.56, 0.09);
  part(fixed, "box", 0x226157, ox - 0.97, 3.05, oz, 2.85, 0.18, 0.94).rotation.x = 0.3;
  for (let i = 0; i < 3; i++) {
    const x = ox - 1.6 + i * 0.62;
    const y = 1.72 + (i % 2) * 0.26;
    part(fixed, "box", 0xffedc5, x, y, oz + 0.18, 0.54, 0.91, 0.04).rotation.z = i === 0 ? 0.12 : -0.09;
    part(fixed, "box", [0x82b58e, 0x71aec9, 0xe6a058][i], x, y + 0.06, oz + 0.22, 0.39, 0.41, 0.05);
    part(fixed, "stone", 0xb32529, x, y + 0.42, oz + 0.24, 0.15, 0.14, 0.16);
  }
  const [lx, lz] = lookout;
  part(fixed, "stone", 0x88788c, lx, 1.12, lz, 2.1, 3, 1.4);
  for (const side of [-1, 1]) {
    part(fixed, "box", 0xfedc97, lx + side * 0.24, 1.83, lz + 0.62, 0.09, 0.65, 0.1).rotation.z =
      -side * 0.58;
    part(fixed, "rod", 0x877682, 42, 1.87, side * 4.5, 1.1, 4, 1.23);
  }
  part(fixed, "box", 0x9d8690, 42, 4.12, 0, 1.65, 0.67, 10.5);
  const gate = group(scene, 42, 0, 0);
  for (let i = -4; i <= 4; i++) part(gate, "box", wood, 0, 0.84, i, 0.25, 1.88, 0.35);
  part(gate, "box", wood, 0, 1.4, 0, 0.18, 0.25, 9);
  const glow = texture(96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 1, 48, 48, 48);
    g.addColorStop(0, "#fffbc5");
    g.addColorStop(0.22, "#ffb533ad");
    g.addColorStop(1, "#fe780000");
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
  });
  function halo(x: number, y: number, z: number, size: number) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, depthTest: false, depthWrite: false }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.set(size, size, 1);
    sprite.renderOrder = 6;
    scene.add(sprite);
    return sprite;
  }
  const lights = lanterns.map(([x, z]) => halo(x, 1.48, z, 2.6));
  for (let i = 0; i < 8; i++) {
    const x = camp[0] - 6 + i * 1.65,
      z = camp[1] - 2.42 + Math.sin(i * 0.8) * 0.18;
    const y = 3.75 + Math.cos(i * 0.91) * 0.3;
    const lamp = halo(x, y, z, 1.85);
    lights.push(lamp);
    part(fixed, "rod", wood, x, y + 0.38, z, 0.04, 0.58, 0.04);
    part(fixed, "stone", 0xf97531, x, y, z, 0.46, 0.65, 0.46);
  }
  // The torn frame and three separate leaves of coloured paper.
  const lamp = group(scene);
  const draw = shapes();
  for (const side of [-1, 1]) {
    draw(lamp, "box", wood, 0, 0.59 * side, 0, 1.14, 0.13, 0.6);
    draw(lamp, "box", wood, side * 0.46, 0, 0, 0.082, 1.2, 0.46);
    draw(lamp, "box", wood, side * 0.14, 0.78, 0, 0.062, 0.44, 0.06).rotation.z = side * 0.62;
  }
  draw(lamp, "rod", 0xb92f1a, 0, -0.81, 0, 0.11, 0.42, 0.11);
  const leaves = [0x8fcd66, 0x65c7dc, 0xff9c43].map((color, i) =>
    draw(lamp, "box", color, 0, (1 - i) * 0.35, 0, 0.87, 0.32, 0.45),
  );
  lamp.traverse((m) => {
    if (m instanceof T.Mesh) {
      m.renderOrder = 7;
      m.material.depthTest = false;
      m.material.transparent = true;
    }
  });
  const shine = halo(0, 0, 0, 1.9);
  shine.material.opacity = 0.68;
  // Keep the photographer and her lantern outside Mira's lens.
  lamp.traverse((node) => node.layers.set(1));
  shine.layers.set(1);
  shine.renderOrder = 8;
  const sparks = [halo(0, 0, 0, 1.3), halo(0, 0, 0, 1.05)];
  const tracks = [8, 9].map((_, i) => {
    const path = group(scene);
    for (let j = 0; j < 15; j++) {
      const x = i === 0 ? 18 + j * 0.88 : -18 - j * 0.93;
      const z = (i === 0 ? -17 - j * 0.09 : 6 + j * 0.4) + Math.sin(j * 3.6) * 0.3;
      draw(path, "stone", 0x724121, x, 0.065, z, 0.23, 0.04, 0.29);
      for (const toe of [-1, 0, 1])
        draw(
          path,
          "stone",
          0x724121,
          x + (i === 0 ? 1 : -1) * (0.22 - 0.04 * Math.abs(toe)),
          0.065,
          z + toe * 0.13,
          0.104,
          0.04,
          0.1,
        );
    }
    return path;
  });
  return (b: FieldBook, at: Point, t: number, intro?: number, festival?: number) => {
    gate.visible = !b.lit;
    const goal = objective(b);
    tracks.forEach(
      (path, i) =>
        (path.visible =
          goal?.stop === i + 8 && (b.replies.Niko === "kind" || (b.companion === 6 && b.stage === "second"))),
    );
    const carrying = b.lit || panels(b)[0];
    lamp.position.set(
      carrying ? at[0] + 0.56 : camp[0] + 0.08,
      carrying ? 0.98 : 1.87,
      carrying ? at[1] + 0.12 : camp[1] - 1.91,
    );
    lamp.scale.setScalar(carrying ? 0.53 : 1.18);
    lamp.rotation.z = Math.sin(t * 3.2) * (carrying ? 0.09 : 0.045);
    const complete = panels(b);
    leaves.forEach((m, i) => {
      const wind = intro === undefined ? 0 : Math.max(0, intro - 2.95 - 0.1 * i);
      m.visible = complete[i] || (intro !== undefined && wind < 1.6);
      m.position.x = wind * (3 + i);
      m.position.y = (1 - i) * 0.35 + wind * 1.52;
      m.rotation.z = wind * 6;
    });
    sparks.forEach((light, i) => {
      const age = (intro ?? 0) - 3.1 - i * 0.38;
      light.visible = age >= 0 && age < 3.4;
      light.position.set(camp[0] + age * 3.25, 1 + Math.sin(age * 6) * 0.24, camp[1] + 1.25 + i * 0.48);
    });
    shine.position.copy(lamp.position);
    shine.visible = b.lit;
    lights.forEach((l, i) => {
      l.visible = b.lit && (festival === undefined || festival > (i % 6) * 0.28);
    });
  };
}
