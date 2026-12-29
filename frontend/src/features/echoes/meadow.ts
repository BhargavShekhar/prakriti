import * as T from "three";
import { type Point, camp, discoveries, stream, onBridge } from "./outing";
import { bake, group, shapes } from "./models";
import { shadow, texture } from "./landscape";
import { frames } from "../../components/fieldbook";
import { fieldTextures, illustrator } from "./storybook";
import { hearth } from "./atmosphere";

function meadowFloor(rand: () => number) {
  const paths: Point[][] = [
    [
      [-17, 3],
      [-10, 2],
      [-5, 3],
      [-1, 4],
      [1, 0],
      [5, 0],
      [9, 5],
      [16, 7],
    ],
    [
      [-6, 15],
      [-6, 9],
      [-1, 4],
      [-1, 0],
      [-4, -6],
      [-4, -16],
    ],
    [
      [-4, -6],
      [-10, -4],
      [-16, -8],
    ],
    [
      [5, 0],
      [6, -2],
      [11, -9],
      [14, -14],
    ],
  ];
  return texture(1536, 1536, (c) => {
    c.scale(32, 32);
    c.translate(24, 24);
    c.fillStyle = "#8eab53";
    c.fillRect(-24, -24, 48, 48);
    for (let i = 0; i < 4000; i++) {
      c.fillStyle = rand() < 0.5 ? "#366b3929" : "#e8d56026";
      c.beginPath();
      c.arc(rand() * 48 - 24, rand() * 48 - 24, rand() * 0.91, 0, Math.PI * 2);
      c.fill();
    }
    c.lineJoin = "round";
    c.lineCap = "round";
    for (const points of paths) {
      c.beginPath();
      for (const [x, z] of points) c.lineTo(x, z);
      for (let i = 0; i < 8; i++) {
        c.lineWidth = 2.36 - i * 0.17;
        c.strokeStyle = "#e6ba7b33";
        c.stroke();
      }
    }
    for (let i = 0; i < 130000; i++) {
      c.fillStyle = rand() < 0.52 ? "#32342329" : "#fffac33b";
      const r = rand() ** 4 * 0.15 + 0.02;
      c.fillRect(48 * rand() - 24, 48 * rand() - 24, r, r * 0.7);
    }
  });
}

export function createMeadow(canvas: HTMLCanvasElement) {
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
  const ground = new T.Mesh(new T.PlaneGeometry(48, 48), new T.MeshLambertMaterial({ map }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  const part = shapes(),
    fixed = group(scene);
  // The stream, both banks and the footbridge use the same coordinates as the walker.
  const waterMap = texture(256, 256, (c) => {
    c.fillStyle = "#368e92";
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 340; i++) {
      c.fillStyle = rand() < 0.3 ? "#2c646e55" : "#b2f3df72";
      c.fillRect(rand() * 256, rand() * 256, rand() * 19 + 1, rand() * 2);
    }
  });
  waterMap.wrapT = T.RepeatWrapping;
  waterMap.repeat.y = 10;
  const streamGeo = new T.PlaneGeometry(2.67, 48, 1, 220).rotateX(-Math.PI / 2);
  const pts = streamGeo.attributes.position;
  for (let i = 0; i < pts.count; i++) pts.setX(i, pts.getX(i) + stream(pts.getZ(i)));
  const water = new T.Mesh(streamGeo, new T.MeshBasicMaterial({ map: waterMap }));
  water.position.y = 0.025;
  scene.add(water);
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
    640,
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
  for (let i = 0; i < 230; i++) {
    const z = rand() * 42 - 21;
    if (Math.abs(z) < 1) continue;
    const x = stream(z) + (i % 2 ? 1 : -1) * (1.22 + rand() * 0.25),
      r = 0.16 + rand() * 0.39;
    part(fixed, "stone", rand() < 0.4 ? 0x695f52 : 0x918675, x, 0.04, z, r, r * 0.7, r).rotation.y =
      rand() * 6;
    shade(x, z, r * 1.4, r);
  }
  for (let i = 0; i < 13; i++) {
    const x = 1.14 + i * 0.31;
    part(fixed, "box", i % 3 === 0 ? 0xbd7942 : 0xa36238, x, 0.15, 0, 0.297, 0.19, 1.96 + rand() * 0.1);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) part(fixed, "rod", 0x734a2f, 1.22 + i * 1.77, 0.5, s * 0.97, 0.16, 1, 0.16);
    part(fixed, "box", 0x7b4729, 3, 0.86, s * 0.97, 3.82, 0.11, 0.12);
  }
  // Tree trunks stay outside the walking area so the fixed view never traps the player.
  const fir = new T.InstancedMesh(
    new T.ConeGeometry(1, 1, 11),
    new T.MeshLambertMaterial({ flatShading: true }),
    520,
  );
  let count = 0;
  for (let i = 0; i < 127; i++) {
    const x = rand() * 40 - 20,
      z = rand() * 38 - 20;
    if ((Math.abs(x) < 13 && z > -11 && z < 14) || Math.abs(x - stream(z)) < 2) continue;
    const h = 3 + rand() * 4;
    part(fixed, "rod", 0x70422c, x, h * 0.19, z, 0.29, h * 0.42, 0.31);
    shade(x + 0.84, z + 0.48, h * 1.22, h * 0.64);
    for (let j = 0; j < 4; j++) {
      dummy.position.set(x, h * (0.36 + j * 0.144), z);
      dummy.rotation.set(0, i + j, 0);
      const w = h * (0.26 - j * 0.038);
      dummy.scale.set(w, h * 0.44, w);
      dummy.updateMatrix();
      fir.setMatrixAt(count, dummy.matrix);
      fir.setColorAt(count++, new T.Color([0x174e43, 0x216052, 0x347353, 0x508558][j]));
    }
  }
  fir.count = count;
  scene.add(fir);
  const paths = [...discoveries.map((d) => d.point), camp];
  const flowers = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), new T.MeshLambertMaterial(), 6800);
  let k = 0;
  for (let i = 0; i < 510; i++) {
    const x = rand() * 34 - 17,
      z = rand() * 34 - 17;
    if (Math.abs(x - stream(z)) < 1.52 || paths.some(([a, b]) => Math.hypot(a - x, b - z) < 1.4)) continue;
    const c = [0xfbf4c5, 0xeaa02a, 0xb28fda, 0xff7441][i % 4];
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
    const tentX = camp[0] + s * 2.7;
    part(fixed, "tent", s === 1 ? 0xe89938 : 0x237471, tentX, 1, -10.3, 4, 2.14, 4.2).rotation.y = 0.78;
    part(fixed, "tent", 0x3f3330, tentX, 0.67, -9.65, 1.57, 1.6, 2.87).rotation.y = 0.78;
    shade(tentX, -10.1, 4.7, 3.66);
  }
  const flame = hearth(scene, camp[0], camp[1], 0);
  shade(...camp, 2.1, 1.65);
  const textures = fieldTextures();
  const subjectSizes = [1.48, 1.54, 2.03, 1.32, 1.98, 1.4];
  const subjects = discoveries.map(({ point: [x, z], kind }, i) => {
    const [, , w, h] = frames[i];
    const size = subjectSizes[i];
    const subject = new T.Sprite(
      new T.SpriteMaterial({ map: textures[i], depthWrite: false, depthTest: false, alphaTest: 0.06 }),
    );
    subject.scale.set((size * w) / h, size, 1);
    subject.center.set(0.5, 0);
    subject.position.set(x, 0, z);
    subject.renderOrder = 2;
    scene.add(subject);
    if (kind === "Bird") {
      const trunk = i === 0 ? 1.86 : 0.98;
      part(fixed, "rod", 0x74432c, x - 0.16, trunk / 2, z, 0.25, trunk, 0.23);
      part(fixed, "rod", 0x683822, x - 0.16, trunk * 0.7, z, 0.12, 0.72, 0.13).rotation.z = -0.86;
      subject.position.y = 0.55;
    } else if (kind === "Mammal") {
      for (let r = 0; r < 4; r++)
        part(fixed, "stone", 0x837967, x + rand() * 2 - 1, 0.26, z - 0.57, 0.97, 0.9, 1);
    }
    shade(x, z, 2.3, 1.4);
    return subject;
  });
  shadows.count = n;
  scene.add(shadows);
  bake(fixed);
  const player = illustrator(scene),
    playerShadow = shadow(scene);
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
  function draw(
    pos: Point,
    dir: Point,
    step: number,
    speed: number,
    time: number,
    dt: number,
    night: boolean,
    reducedMotion: boolean,
    target?: Point,
  ) {
    const [x, z] = pos,
      y = onBridge(x, z) ? 0.25 : 0;
    // Keep Asha's eyes open and freeze the decorative animations together.
    const t = reducedMotion ? 1 : time;
    if (!center) center = [x, z];
    if (reducedMotion) {
      // Hold the view during small keyboard movements. Reframe without a pan.
      if (!speed || Math.abs(x - center[0]) > camera.right * 0.7 ||
          Math.abs(z - center[1]) > camera.top * 0.65) center = [x, z];
    } else {
      const follow = 1 - Math.exp(-dt * 8);
      center[0] += (x - center[0]) * follow;
      center[1] += (z - center[1]) * follow;
    }
    // On short, wide windows the follow camera must stop before the meadow edge.
    const edge = 24 - camera.right;
    const focusX = T.MathUtils.clamp(center[0], -edge, edge);
    camera.position.set(focusX, 24, center[1] + 23);
    camera.lookAt(focusX, 0, center[1]);
    player.sprite.position.set(x, y, z);
    playerShadow.position.set(x, y + 0.067, z);
    player.paint(step, reducedMotion ? 0 : Math.min(1, speed * 0.54), ...dir, t);
    waterMap.offset.y = t * 0.23;
    flame(camera, t);
    water.material.color.set(night ? 0x7893b9 : 0xffffff);
    ambient.intensity = night ? 1.02 : 1.88;
    sun.intensity = night ? 0.62 : 2.1;
    ambient.color.set(night ? 0xb8caff : 0xfff7ef);
    ring.visible = !!target;
    if (target) ring.position.set(target[0], onBridge(...target) ? 0.27 : 0.065, target[1]);
    ring.scale.setScalar(1 + Math.sin(t * 5) * 0.09);
    subjects.forEach((s, i) => {
      const subject = discoveries[i];
      if (subject.kind === "Bird") {
        // A brief hop between two perches, with a long rest between landings.
        const interval = i === 0 ? 4.2 : 6.7;
        const cycle = (t + i) % (2 * interval);
        const flight = Math.min(1, (cycle % interval) / 0.34);
        const side = cycle < interval ? 1 : -1;
        s.position.y = 0.55 + 0.8 * flight * (1 - flight);
        s.position.x = subject.point[0] + side * (flight - 0.5) * 0.22;
        s.material.rotation = side * 0.08 * Math.sin(Math.PI * flight);
      } else if (subject.kind === "Mammal") {
        // Keep the feet planted while breathing and leaning in to investigate.
        const alert = Math.max(0, Math.cos(t * 0.83 + i)) ** 6;
        s.scale.y = subjectSizes[i] * (1 + 0.013 * Math.sin(t * 3 + i) + 0.035 * alert);
        s.material.rotation = 0.042 * alert;
      }
    });
    renderer.render(scene, camera);
    return {
      hero: screen(x, y + 3.36, z),
      labels: subjects.map((s) => screen(s.position.x, s.position.y + s.scale.y * 0.68, s.position.z)),
      camp: screen(camp[0], 1.14, camp[1]),
    };
  }

  return {
    draw,
    pick,
    dispose() {
      observer.disconnect();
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
