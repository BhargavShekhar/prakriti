import * as T from "three";
import {
  type Point,
  type Flight,
  type FieldBook,
  outpost,
  lookout,
  guideFacing,
  villagers,
  resident,
  flyingFriend,
  distance,
  camp,
  tents,
  trees,
  rocks,
  lanterns,
  cairns,
  trails,
  bridges,
  destinations,
  stops,
  stream,
  onBridge,
} from "./outing";
import { bake, group, shapes } from "./models";
import { shadow, texture } from "./landscape";
import { frames, type FieldImages } from "../../components/fieldbook";
import { wildlife } from "./wildlife";
import { fieldTexture, illustrator } from "./storybook";
import { scenery } from "./scenery";
import { valleyStory } from "./valley-story";
import { createRiver } from "./river";
import { hearth } from "./atmosphere";

function meadowFloor(rand: () => number) {
  return texture(2400, 1840, (c) => {
    c.scale(20, 20);
    c.translate(60, 46);
    c.fillStyle = "#8eab53";
    c.fillRect(-60, -46, 120, 92);
    // Give each trail its own palette, fading into the central meadow.
    for (const [x, z, color] of [
      [-31, -24, "#998ca0"],
      [30, -18, "#bc803a"],
      [-21, 26, "#499985"],
      [30, 10, "#437d50"],
    ] as const) {
      const wash = c.createRadialGradient(x, z, 3, x, z, 27);
      wash.addColorStop(0, color);
      wash.addColorStop(1, color + "00");
      c.fillStyle = wash;
      c.fillRect(x - 27, z - 27, 54, 54);
    }
    for (let i = 0; i < 21000; i++) {
      c.fillStyle = rand() < 0.5 ? "#366b3929" : "#e8d56026";
      c.beginPath();
      c.arc(rand() * 120 - 60, rand() * 92 - 46, rand() * 0.91, 0, Math.PI * 2);
      c.fill();
    }
    c.lineJoin = "round";
    c.lineCap = "round";
    for (const points of [
      ...trails,
      [
        [31, 6],
        [36, 2],
        [42, 0],
        [50, 0],
      ],
    ]) {
      c.beginPath();
      for (const [x, z] of points) c.lineTo(x, z);
      for (let i = 0; i < 8; i++) {
        c.lineWidth = 2.36 - i * 0.17;
        c.strokeStyle = "#e6ba7b33";
        c.stroke();
      }
    }
    for (let i = 0; i < 405000; i++) {
      c.fillStyle = rand() < 0.52 ? "#32342329" : "#fffac33b";
      const r = rand() ** 4 * 0.15 + 0.02;
      c.fillRect(120 * rand() - 60, 92 * rand() - 46, r, r * 0.7);
    }
  });
}

export function createMeadow(canvas: HTMLCanvasElement, images: FieldImages) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 120);
  const sun = new T.DirectionalLight(0xffe3ad, 2.1);
  sun.position.set(-8, 18, -7);
  const ambient = new T.HemisphereLight(0xfff7ef, 0xb5c3aa, 1.88);
  scene.add(sun, ambient);
  let seed = 57438;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const map = meadowFloor(rand);
  const ground = new T.Mesh(new T.PlaneGeometry(120, 92), new T.MeshLambertMaterial({ map }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const part = shapes(),
    fixed = group(scene);
  const river = createRiver(scene, fixed, part);
  const shadeMap = texture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#0c3023a0");
    g.addColorStop(0.63, "#13332765");
    g.addColorStop(1, "#142d2100");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const shadows = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: shadeMap, transparent: true, depthWrite: false }),
    1100,
  );
  const dummy = new T.Object3D();
  let n = 0;
  function shade(x: number, z: number, w: number, h: number) {
    dummy.position.set(x, 0.047, z);
    dummy.rotation.set(-Math.PI / 2, 0, -0.4);
    dummy.scale.set(w, h, 1);
    dummy.updateMatrix();
    shadows.setMatrixAt(n++, dummy.matrix);
  }
  for (const z of bridges) {
    const offset = stream(z) - 3;
    for (let i = 0; i < 13; i++) {
      const x = offset + 1.14 + i * 0.31;
      part(fixed, "box", i % 3 === 0 ? 0xbd7942 : 0xa36238, x, 0.15, z, 0.297, 0.19, 1.96 + rand() * 0.1);
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++)
        part(fixed, "rod", 0x734a2f, offset + 1.22 + i * 1.77, 0.5, z + s * 0.97, 0.16, 1, 0.16);
      part(fixed, "box", 0x7b4729, offset + 3, 0.86, z + s * 0.97, 3.82, 0.11, 0.12);
    }
  }
  const forest = scenery(scene, images.get("/valley-scenery.png")!);
  function plant(x: number, z: number, tile: number, h: number) {
    forest.place(tile, x, z, h);
    shade(x + h * 0.09, z + 0.12, h * 0.86, h * 0.39);
  }
  for (const tree of trees) plant(...tree);
  for (let i = 0; i < 1050; i++) {
    const x = rand() * 116 - 58,
      z = rand() * 88 - 44;
    if ((Math.abs(x) < 45 && z > -34 && z < 39) || Math.abs(x - stream(z)) < 2) continue;
    if (x > 42 && Math.abs(z) < 7) continue;
    plant(x, z, x > 10 && z < 0 ? 2 : i % 2, 3.9 + rand() * 3.3);
  }
  for (const [x, z, r] of rocks) {
    part(fixed, "stone", z < -15 ? 0x716881 : 0x827a69, x, 0.15, z, r, r * 1.15, r);
    shade(x, z, r * 1.6, r);
  }
  for (const [x, z] of cairns) {
    for (let i = 0; i < 4; i++)
      part(fixed, "stone", 0xaa9ea1, x, 0.17 + i * 0.28, z, 0.95 - i * 0.18, 0.38, 0.82 - i * 0.14);
  }
  for (const [x, z] of lanterns) {
    part(fixed, "rod", 0x693320, x, 0.82, z, 0.12, 1.64, 0.12);
    part(fixed, "box", 0xffc342, x, 1.45, z, 0.38, 0.48, 0.38);
    part(fixed, "tent", 0x783e2b, x, 1.85, z, 0.84, 0.44, 0.84);
  }
  const trailLines = trails.map((points) =>
    new T.Path(points.map(([x, z]) => new T.Vector2(x, z))).getSpacedPoints(160),
  );
  const flowers = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), new T.MeshLambertMaterial(), 14500);
  let k = 0;
  for (let i = 0; i < 1100; i++) {
    const x = rand() * 92 - 46,
      z = rand() * 72 - 36;
    if (Math.abs(x - stream(z)) < 1.52 || stops.some(([a, b]) => Math.hypot(a - x, b - z) < 1.4)) continue;
    if (trailLines.some((line) => line.some((p) => (p.x - x - 0.37) ** 2 + (p.y - z - 0.31) ** 2 < 1.6)))
      continue;
    const c =
      z > 10 && x < 0 ? (i % 2 ? 0x51baff : 0x8fa2ff) : [0xfbf4c5, 0xeaa02a, 0xb28fda, 0xff7441][i % 4];
    for (let j = 0; j < 10; j++) {
      const h = rand() * 0.33 + 0.16;
      dummy.position.set(x + rand() * 0.74, 0.08, z + rand() * 0.62);
      dummy.rotation.set(0.2, j, j % 2 ? 0.47 : -0.49);
      dummy.scale.set(0.13, h, 0.099);
      dummy.updateMatrix();
      flowers.setMatrixAt(k, dummy.matrix);
      flowers.setColorAt(k++, new T.Color(j % 3 === 0 ? 0x508240 : 0x698f32));
      if (j < 3) {
        dummy.position.y = 0.12 + h * 0.43;
        dummy.scale.set(0.11, 0.093, 0.11);
        dummy.updateMatrix();
        flowers.setMatrixAt(k, dummy.matrix);
        flowers.setColorAt(k++, new T.Color(c));
      }
    }
  }
  flowers.count = k;
  scene.add(flowers);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    part(
      fixed,
      "stone",
      0x62534a,
      camp[0] + 0.62 * Math.cos(a),
      0.14,
      camp[1] + 0.62 * Math.sin(a),
      0.49,
      0.34,
      0.44,
    );
  }
  for (const s of [-1, 1]) {
    part(fixed, "rod", 0x532a1e, camp[0], 0.18, camp[1] + 0.18 * s, 0.22, 1.05, 0.22).rotation.z = 1.57;
    part(fixed, "rod", 0x653222, camp[0] + 0.23 * s, 0.33, camp[1], 0.17, 0.96, 0.17).rotation.x = 1.6;
    const [tentX, tentZ] = tents[s === 1 ? 1 : 0];
    forest.place(s === 1 ? 4 : 3, tentX, tentZ, 3.85);
    shade(tentX, tentZ - 0.6, 4.25, 2.7);
  }
  const flame = hearth(scene, camp[0], camp[1], 0);
  shade(...camp, 2.1, 1.65);
  const animal = wildlife(scene);
  const fly = flyingFriend();
  const subjects = destinations.map((item, i) => {
    const [x, z] = item.point;
    if ("role" in item) {
      const guide = illustrator(scene, item.name);
      guide.sprite.position.set(x, 0, z);
      const feet = shadow(scene);
      feet.position.set(x, 0.067, z);
      return {
        height: 1.54,
        move(t: number, player: Point) {
          guide.sprite.renderOrder = player[1] < z ? 5 : 3;
          guide.paint(0, 0, guideFacing(item.point, player), 1, t + (i - 11) * 0.74);
          return item.point;
        },
      };
    }
    if (item.kind !== "Plant") {
      const perch = i === 0 ? 1.35 : i === 3 ? 0.98 : i === 7 ? 1.65 : 0;
      if (perch) {
        part(fixed, "rod", 0x76462f, x, perch / 2, z, 0.39, perch, 0.4);
        part(fixed, "rod", 0x946039, x, perch - 0.08, z, 0.21, 1.08, 0.22).rotation.z = 1.57;
      } else if (i === 2 || i === 5) {
        for (let r = 0; r < 5; r++)
          part(fixed, "stone", 0x837967, x + rand() * 1.6 - 0.8, 0.16, z - 0.79, 0.71, 0.64, 0.69);
      }
      const animate = animal(i, item.point, perch);
      return {
        move(t: number, pos: Point, reduced: boolean, friend?: Flight) {
          // Keep the map pin over the bird's home as it flies out to join Asha.
          const weight = friend ? T.MathUtils.smoothstep(distance(pos, item.point), 2.8, 5.6) : 0;
          const at = animate(t, reduced ? undefined : pos, friend, weight);
          return weight > 0 ? item.point : at;
        },
        height: perch + 1.06,
      };
    }
    const { w, h } = frames[i];
    const size = i === 11 ? 4.2 : i === 4 ? 1.98 : 1.54;
    const subject = new T.Sprite(
      new T.SpriteMaterial({
        map: fieldTexture(images, i),
        depthWrite: false,
        depthTest: false,
        alphaTest: 0.06,
      }),
    );
    subject.scale.set((size * w) / h, size, 1);
    subject.center.set(0.5, 0);
    subject.position.set(x, 0, z);
    subject.renderOrder = 2;
    scene.add(subject);
    shade(x, z, 2.3, 1.4);
    return { move: () => item.point, height: size * 0.68 };
  });
  const storyProps = valleyStory(scene, fixed, part);
  const professor = illustrator(scene, "Ira");
  professor.sprite.position.set(outpost[0] + 0.68, 0, outpost[1] + 0.32);
  const buddy = illustrator(scene, "Meera");
  shade(outpost[0] - 0.6, 0, 3.65, 1.3);
  shade(...lookout, 2.9, 1.6);
  shadows.count = n;
  scene.add(shadows);
  bake(fixed);
  const neighbours = villagers.map((name, i) => ({
    actor: illustrator(scene, name),
    feet: shadow(scene),
    advance: resident(i),
  }));
  const player = illustrator(scene),
    playerShadow = shadow(scene);
  camera.layers.enable(1);
  player.sprite.layers.set(1);
  playerShadow.layers.set(1);
  const ring = new T.Mesh(
    new T.RingGeometry(0.235, 0.285, 32),
    new T.MeshBasicMaterial({ color: 0xffed9b, side: T.DoubleSide }),
  );
  ring.rotation.x = -Math.PI / 2;
  scene.add(ring);
  let width = 1,
    height = 1;
  function resize() {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, Math.sqrt(2000000 / (width * height))));
    renderer.setSize(width, height, false);
    const half = Math.min((16 * height) / width, Math.max(5.6, Math.min(8, (5 * height) / width)));
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * width) / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function pick(x: number, y: number): Point {
    ray.setFromCamera(new T.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
    const target = new T.Vector3();
    ray.ray.intersectPlane(plane, target);
    return [target.x, target.z];
  }
  let center: Point | undefined;
  const marker = new T.Vector3();
  function screen(x: number, y: number, z: number): Point {
    marker.set(x, y, z).project(camera);
    return [(1 + marker.x) * width * 0.5, (1 - marker.y) * height * 0.5];
  }
  let cameraSubject: Point = [0, 0];
  // Use a second, close view for Mira's camera. Copy immediately, before
  // WebGL clears its drawing buffer. No device camera or network access.
  function photograph() {
    const [x, z] = cameraSubject;
    const lens = new T.OrthographicCamera(-2.25, 2.25, 1.5, -1.5, 0.1, 120);
    lens.position.set(x, 14, z + 22);
    lens.lookAt(x, 0.94, z);
    const photo = document.createElement("canvas");
    photo.width = 360;
    photo.height = 240;
    renderer.render(scene, lens);
    photo.getContext("2d")!.drawImage(canvas, 0, 0, photo.width, photo.height);
    renderer.render(scene, camera);
    return photo.toDataURL("image/jpeg", 0.86);
  }
  function draw(
    pos: Point,
    dir: Point,
    step: number,
    speed: number,
    time: number,
    dt: number,
    night: boolean,
    reducedMotion: boolean,
    target: Point | undefined,
    watching: Point | undefined,
    covered = 0,
    companion: number | null = null,
    walking: boolean,
    book: FieldBook,
    intro?: number,
    festival?: number,
  ) {
    if (reducedMotion) {
      if (intro !== undefined) intro = 7;
      if (festival !== undefined) festival = 9;
    }
    // Cutscenes only stage the actors. Never change the player's saved location.
    if (intro !== undefined) {
      pos = [camp[0] - 1.6, camp[1] + 1];
      dir = [1, 0];
    }
    const march = festival === undefined ? 0 : Math.min(6, festival);
    if (festival !== undefined) {
      pos = [camp[0] - 1 + march, camp[1] + 2.25];
      dir = [1, 0];
      speed = march < 6 ? 2 : 0;
      step = march * 4;
    }
    storyProps(book, pos, reducedMotion ? 1 : time, intro, festival);
    buddy.sprite.visible = intro !== undefined;
    if (intro !== undefined) {
      buddy.sprite.position.set(pos[0] + 3.1 + Math.max(0, 3 - intro * 2), 0, pos[1] + 0.18);
      buddy.paint(intro * 7, intro < 1.5 ? 1 : 0, -1, 0, intro);
    }
    professor.paint(0, 0, 0, 1, reducedMotion ? 1 : time);
    const [x, z] = pos,
      y = onBridge(x, z) ? 0.25 : 0;
    // Keep Asha's eyes open and freeze the decorative animations together.
    const t = reducedMotion ? 1 : time;
    let greeting: { text: string; point: Point } | undefined;
    for (const [index, { actor, feet, advance }] of neighbours.entries()) {
      const { pos: at, working, step: stride, dx, dz } = advance(walking && !reducedMotion ? dt : 0, pos);
      if (festival !== undefined) {
        const fx = x - 1.45 * (index + 1),
          fz = z + 0.22 * (index % 2);
        actor.sprite.visible = feet.visible = true;
        actor.sprite.position.set(fx, 0, fz);
        feet.position.set(fx, 0.067, fz);
        actor.paint(step + index, speed ? 1 : 0, 1, 0, t);
        continue;
      }
      if (walking && distance(pos, at) < 3.2 && !greeting) {
        const lines = book.lit
          ? [
              "Mira · Bring Ira a goral photo!",
              "Ravi · The east gate is open!",
              "Uma · The lamps are glowing!",
            ]
          : [
              "Mira · Wildlife photographer",
              "Ravi · Delivering invitations",
              "Uma · Checking the festival lamps",
            ];
        greeting = { text: lines[index], point: at };
      }
      const elevation = onBridge(...at) ? 0.25 : 0;
      actor.sprite.visible = feet.visible = walking;
      actor.sprite.position.set(at[0], elevation, at[1]);
      feet.position.set(at[0], elevation + 0.067, at[1]);
      actor.sprite.renderOrder = at[1] > z ? 5 : 3;
      if (walking) actor.paint(stride, working ? 0 : 1, working ? 0 : dx, working ? 1 : dz, t);
    }
    const wing = fly(pos, speed ? dir[0] : 0, t, reducedMotion ? 0 : dt);
    const frameX =
      intro !== undefined
        ? camp[0]
        : festival !== undefined
          ? x - 1.75
          : watching
            ? (x + watching[0]) / 2
            : x;
    // Frame the conversation partners above the actual dialogue window.
    const frameZ =
      (intro !== undefined ? camp[1] : festival !== undefined ? z : watching ? (z + watching[1]) / 2 : z) -
      (covered ? 1.12 : 0) +
      (covered * camera.top * Math.hypot(24, 23)) / (height * 24);
    if (!center) center = [frameX, frameZ];
    if (reducedMotion) {
      // Hold the view during small keyboard movements. Reframe without a pan.
      if (
        !speed ||
        Math.abs(x - center[0]) > camera.right * 0.7 ||
        Math.abs(z - center[1]) > camera.top * 0.65
      )
        center = [frameX, frameZ];
    } else {
      const follow = 1 - Math.exp(-dt * 8);
      center[0] += (frameX - center[0]) * follow;
      center[1] += (frameZ - center[1]) * follow;
    }
    // On short, wide windows the follow camera must stop before the meadow edge.
    const edge = 60 - camera.right;
    const focusX = T.MathUtils.clamp(center[0], -edge, edge);
    camera.position.set(focusX, 24, center[1] + 23);
    camera.lookAt(focusX, 0, center[1]);
    camera.updateMatrixWorld();
    player.sprite.position.set(x, y, z);
    playerShadow.position.set(x, y + 0.067, z);
    player.paint(step, reducedMotion ? 0 : Math.min(1, speed * 0.54), ...dir, t);
    river.update(t, night);
    flame(camera, t);
    forest.light(night);
    ambient.intensity = night ? 1.02 : 1.88;
    sun.intensity = night ? 0.62 : 2.1;
    ambient.color.set(night ? 0xb8caff : 0xfff7ef);
    ring.visible = !!target;
    if (target) ring.position.set(target[0], onBridge(...target) ? 0.27 : 0.065, target[1]);
    ring.scale.setScalar(1 + Math.sin(t * 5) * 0.09);
    const labels = subjects.map(({ move, height }, i) => {
      const [sx, sz] = move(reducedMotion ? 4 : t, pos, reducedMotion, i === companion ? wing : undefined);
      if (i === 2) cameraSubject = [sx, sz];
      return screen(sx, height, sz);
    });
    labels.push(screen(outpost[0], 2.25, outpost[1]), screen(lookout[0], 2.2, lookout[1]));
    renderer.render(scene, camera);
    return {
      greeting: greeting && {
        text: greeting.text,
        point: screen(greeting.point[0], 3.55, greeting.point[1]),
      },
      hero: screen(x, y + 3.36, z),
      labels,
      camp: screen(camp[0], 1.14, camp[1]),
    };
  }

  return {
    draw,
    pick,
    photograph,
    resetCamera() {
      center = undefined;
    },
    dispose() {
      observer.disconnect();
      river.dispose();
      const materials = new Set<T.Material>();
      const geometries = new Set<T.BufferGeometry>();
      scene.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Sprite) {
          materials.add(o.material);
          geometries.add(o.geometry);
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => {
        if ("map" in m && m.map instanceof T.Texture) m.map.dispose();
        m.dispose();
      });
      renderer.dispose();
    },
  };
}
