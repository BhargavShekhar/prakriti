import * as T from "three";
import { group } from "./models";
import { shadow } from "./landscape";
import { type Flight, approachSide, discoveries, type Point } from "./outing";

const { sin, cos, PI } = Math;
const ease = (t: number) => T.MathUtils.smoothstep(t, 0, 1);
const ink = 0x241b22,
  snow = 0xfff2cd,
  rust = 0xd0521b;

// Each pose is built around a local +X spine. Keep the feet, shoulders and
// neck on separate pivots so the head can track a sound while the body rests.
export function wildlife(scene: T.Scene) {
  const geometry = new T.IcosahedronGeometry(0.5, 1);
  const coats = new Map<number, T.MeshLambertMaterial>();
  function form(
    parent: T.Group,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    if (!coats.has(color)) coats.set(color, new T.MeshLambertMaterial({ color, flatShading: true }));
    const mesh = new T.Mesh(geometry, coats.get(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }

  function mammal(root: T.Group, index: number) {
    const goral = index === 2,
      marmot = index === 5,
      panda = index === 8;
    const fur = goral ? 0x857162 : marmot ? 0xb17a41 : rust;
    const hip = goral ? 0.78 : marmot ? 0.35 : 0.54;
    const body = group(root, -0.38, hip);
    form(body, fur, 0.37, 0.1, 0, 1.48, marmot ? 0.85 : 0.74, 0.72);
    form(body, panda ? ink : snow, 0.58, -0.06, 0, 0.91, 0.5, 0.57);
    const head = group(body, 0.79, 0.18);
    const lift = goral ? 0.48 : 0.22;
    form(head, fur, 0.04, lift / 2, 0, 0.48, lift + 0.36, 0.48);
    form(head, fur, 0.24, lift, 0, 0.72, 0.65, panda ? 0.83 : 0.63);
    form(head, snow, 0.52, lift - 0.085, 0, goral || index === 9 ? 0.5 : 0.32, 0.29, 0.4);
    form(head, ink, goral || index === 9 ? 0.73 : 0.65, lift - 0.04, 0, 0.15, 0.13, 0.17);
    const ears: T.Group[] = [],
      legs: { leg: T.Group; phase: number; front: boolean }[] = [];
    for (const s of [-1, 1]) {
      const ear = group(head, 0.11, lift + 0.19, s * 0.22);
      ears.push(ear);
      form(ear, panda ? snow : fur, 0, 0.12, 0, 0.22, marmot ? 0.17 : 0.37, 0.17).rotation.z = 0.28;
      form(ear, ink, 0.06, 0.12, 0, 0.11, marmot ? 0.09 : 0.24, 0.12);
      if (goral) form(head, ink, 0.19, lift + 0.38, s * 0.12, 0.1, 0.56, 0.1).rotation.z = 0.4;
      if (panda) {
        form(head, snow, 0.33, lift - 0.06, s * 0.31, 0.36, 0.29, 0.21);
        form(head, snow, 0.46, lift + 0.17, s * 0.2, 0.19, 0.11, 0.18);
      }
      form(head, ink, 0.49, lift + 0.05, s * (panda ? 0.26 : 0.21), 0.105, 0.12, 0.1);
      for (const front of [false, true]) {
        const leg = group(front ? body : root, front ? 0.74 : -0.38, front ? 0 : hip, s * 0.21);
        const length = marmot && front ? 0.31 : hip;
        form(leg, panda ? ink : fur, 0, -length * 0.26, 0, 0.3, length * 0.85, 0.26);
        form(leg, goral ? 0x453832 : ink, 0, -length * 0.71, 0, 0.15, length * 0.56, 0.16);
        form(leg, ink, 0.055, -length + 0.06, 0, 0.25, 0.13, 0.18);
        legs.push({ leg, phase: front ? s : -s, front });
      }
    }
    const tail = group(body, -0.12, 0.14);
    if (!goral && !marmot) {
      for (let i = 0; i < 8; i++) {
        const width = 0.24 + 0.22 * sin(i * 0.45);
        const color = panda ? (i % 2 ? 0x8b3519 : 0xe98939) : i >= 6 ? snow : fur;
        form(tail, color, -i * 0.16, -0.23 * sin(i * 0.36), 0, 0.31, width, width);
      }
    } else form(tail, fur, -0.13, 0, 0, 0.44, 0.21, 0.22);
    return (t: number, side: number, elapsed: number, attention: number) => {
      // They watch Asha for a moment, then go back to grazing and playing.
      attention *= 1 - ease((elapsed - 2.3) / 1.5);
      const sniff = Math.max(0, sin(t * 1.62)) ** 4 * (1 - attention);
      // A panda investigates, a goral steps uphill, a fox bounds away.
      const direction = side * (panda ? 1 : -1);
      const reaction = ease((elapsed - 0.22) / (panda ? 1.65 : goral ? 1.1 : 0.68));
      const dash = Math.sin(PI * reaction) * attention;
      const look = ease(elapsed / 0.28) * attention;
      const alert = ease((sin(t * 1.07) + 0.5) * 1.8);
      const cycle = t % 12;
      // Pause to forage at each end, then turn before the return stride.
      const u = cycle % 6;
      const facing = cycle < 6 ? 1 : -1;
      const duration = goral ? 2.7 : panda ? 3.4 : 1.6;
      const progress = ease(u / duration);
      const stride = Math.sqrt(Math.max(0, sin(PI * progress))) * (1 - attention) + dash;
      const turn = ease((u - 5) / 1);
      const run =
        (discoveries[index].range ?? 0.56) *
        T.MathUtils.lerp(facing * (2 * progress - 1), direction * reaction, attention);
      const beat = T.MathUtils.lerp((goral ? 4 : 6) * PI * progress, 4 * PI * reaction, attention);
      root.position.x += run;
      root.position.z += (marmot ? 0.29 : 0.51) * sin(progress * PI) * facing * (1 - attention) + 0.12;
      if (!marmot) {
        root.rotation.y = -PI / 2 + T.MathUtils.lerp(facing * (1.34 - 2.68 * turn), direction * 1.27, look);
        root.position.y += (index === 9 ? 0.19 : goral ? 0.09 : 0.06) * stride * Math.abs(sin(beat));
      } else {
        root.rotation.y = -PI / 2 + T.MathUtils.lerp(facing * (1.12 - 2.24 * turn), side, attention);
        root.position.y += 0.12 * stride * Math.abs(sin(beat));
      }
      body.rotation.z = marmot
        ? 0.11 + T.MathUtils.lerp(alert * (1 - stride), 1, attention) * 1.07
        : 0.025 * sin(t * 3) - 0.09 * sniff;
      head.rotation.z = marmot ? -0.8 * body.rotation.z : -(goral ? 1.38 : 0.85) * sniff * (1 - stride);
      head.rotation.y =
        0.38 * sin(1.75 * t) * (1 - stride) * (1 - attention) +
        side * reaction * attention * (panda || marmot ? 0.1 : 0.88);
      head.rotation.z += look * (0.16 + 0.08 * sin(elapsed * 6));
      for (const { leg, phase, front } of legs) {
        leg.rotation.z = marmot && front ? -0.54 * body.rotation.z : 0.55 * phase * stride * cos(beat);
        leg.position.y = (front ? 0 : hip) + 0.12 * stride * Math.max(0, phase * sin(beat));
      }
      tail.rotation.y = 0.35 * sin(2.2 * t) + 0.25 * stride * sin(beat / 2);
      tail.rotation.z = 0.12 * cos(t * 2.3);
      ears[0].rotation.x = -0.3 + 0.56 * Math.max(0, cos(t * 4)) ** 16;
    };
  }

  function bird(root: T.Group, index: number) {
    const owl = index === 7,
      monal = index === 6,
      king = index === 3;
    const back = owl ? 0x89634b : monal ? 0x175999 : king ? 0x009bb2 : 0x4066a9;
    const chest = owl ? 0xedd6a4 : monal ? 0x163349 : king ? 0xfa791d : snow;
    const body = group(root, 0, 0.5);
    form(body, chest, 0, 0, 0, 0.99, 0.74, 0.69);
    form(body, back, -0.15, 0.12, 0, 0.87, 0.68, 0.69);
    const tail = group(body, -0.3, 0.08);
    const length = index === 0 ? 1.24 : monal ? 0.76 : 0.32;
    form(tail, monal ? rust : back, -length / 2, 0, 0, length + 0.28, 0.15, 0.33);
    if (index === 0) form(tail, snow, -length, 0, 0, 0.26, 0.14, 0.31);
    const head = group(body, owl ? 0.02 : 0.31, 0.22);
    if (monal) form(head, 0xbf581e, 0, 0.12, 0, 0.49, 0.79, 0.48);
    const h = monal ? 0.53 : 0.25;
    form(
      head,
      owl ? back : monal ? 0x009664 : king ? back : ink,
      0.09,
      h,
      0,
      owl ? 0.86 : 0.62,
      owl ? 0.8 : 0.57,
      owl ? 1 : 0.58,
    );
    if (monal)
      for (const s of [-1, 0, 1])
        form(head, 0x007b5e, -0.04, h + 0.33, s * 0.08, 0.08, 0.34, 0.09).rotation.z = 0.52;
    form(
      head,
      index === 0 ? 0xf13912 : king ? ink : 0xf4ac35,
      king ? 0.56 : 0.43,
      h - 0.04,
      0,
      king ? 0.74 : 0.36,
      0.14,
      0.15,
    );
    const wings: { wing: T.Group; s: number }[] = [];
    for (const s of [-1, 1]) {
      if (owl) {
        form(head, snow, 0.39, h + 0.05, s * 0.21, 0.23, 0.42, 0.42);
        form(head, 0xffb720, 0.47, h + 0.05, s * 0.21, 0.13, 0.3, 0.3);
        for (let j = 0; j < 3; j++) form(head, snow, 0.12 + j * 0.1, h + 0.34, s * 0.15, 0.07, 0.07, 0.07);
      }
      form(head, ink, owl ? 0.52 : 0.29, h + 0.06, s * 0.21, 0.12, 0.14, 0.13);
      if (!owl) form(head, snow, 0.29, h + 0.1, s * 0.25, 0.045, 0.045, 0.045);
      form(root, 0x923e22, 0.05, 0.13, s * 0.12, 0.09, 0.28, 0.09);
      form(root, 0xcc7332, 0.11, 0.04, s * 0.12, 0.32, 0.08, 0.12);
      const wing = group(body, 0.14, 0.11, s * 0.26);
      form(wing, back, -0.32, 0, s * 0.09, 0.95, 0.36, 0.25);
      form(wing, monal ? 0x007c6a : back, -0.61, 0, s * 0.1, 0.69, 0.19, 0.2);
      wings.push({ wing, s });
    }
    return (t: number, side: number, elapsed: number, attention: number, escort = 0) => {
      // Each bird departs and returns to its own perch. The kingfisher
      // skims the stream, the owlet glides, and the monal hops between pecks.
      const cycle = side ? elapsed : t;
      const duration = king ? 3.6 : owl ? 5.6 : monal ? 2.2 : 4.8;
      const u = Math.min(1, (cycle % 12) / duration);
      const flying = escort > 0;
      const flight = Math.max(escort, sin(PI * u) ** 2);
      const sweep = sin(2 * PI * u) * (1 - escort);
      const peck = monal && !flying ? Math.max(0, sin(t * 3)) ** 4 * (1 - flight) : 0;
      const bank = ease((u - 0.37) / 0.26) - ease((u - 0.87) / 0.13);
      if (escort < 1) {
        root.position.x += (king ? -2.15 : monal ? 0.55 : owl ? -3.2 : 3.55) * flight;
        root.position.z -= sweep * flight * (king ? 3.7 : monal ? 0.7 : 2.8);
        root.position.y +=
          (king ? -0.78 : monal ? 0.48 : owl ? 0.92 : 1.5) * flight + 0.3 * Math.abs(sweep) * flight;
      }
      root.rotation.y = flying ? -0.32 : owl || king ? -2.84 + 2.57 * bank : -0.28 - 2.62 * bank;
      root.rotation.x = 0.38 * flight * sweep;
      body.rotation.z = -0.53 * peck + (king ? -0.52 : 0.3) * sweep * flight;
      head.rotation.z = -1.29 * peck + (king ? -0.4 : 0.07) * cos(2 * t);
      head.rotation.y = (owl ? 1.06 * Math.tanh(4 * sin(t * 0.95)) : 0.42 * sin(2.2 * t)) * (1 - flight);
      if (owl && !flying) {
        root.rotation.y = T.MathUtils.lerp(-PI / 2, root.rotation.y, ease(flight * 4));
        head.rotation.y = T.MathUtils.lerp(head.rotation.y, side * 1.1, attention * (1 - flight));
      } else {
        root.rotation.y = T.MathUtils.lerp(
          root.rotation.y,
          -PI / 2 + 1.25 * side,
          attention * ease((cycle - duration) * 3),
        );
        head.rotation.z += 0.28 * attention * (1 - flight);
      }
      tail.rotation.z = 0.13 + 0.13 * sin(3 * t) - 0.42 * peck;
      const open = ease(flight * 4);
      for (const { wing, s } of wings) {
        wing.rotation.order = "XYZ";
        wing.rotation.y = s * 1.32 * open;
        wing.rotation.x =
          -s *
          open *
          (0.25 + sin(t * (flying ? 8 * PI : king ? 34 : owl ? 13 : 24)) * (owl && !flying ? 0.48 : 0.95));
      }
    };
  }
  return (index: number, [x, z]: Point, perch: number) => {
    const root = group(scene);
    const shade = shadow(scene);
    const isBird = [0, 3, 6, 7].includes(index);
    const pose = isBird ? bird(root, index) : mammal(root, index);
    // Asha is 2.1 units tall from boot to cap. Leave the kingfisher
    // smallest and the ground-dwelling monal largest, including its crest.
    const birdScale: Record<number, number> = { 0: 0.6, 3: 0.48, 6: 0.76, 7: 0.58 };
    const scale = birdScale[index] ?? (index === 2 ? 1.19 : 1.05);
    root.scale.setScalar(scale);
    let side = 0,
      since = 0,
      turnFrom = 0;
    const previous = new T.Vector3();
    const airborne = new T.Vector3();
    return (time: number, player?: Point, follow?: Flight, escort = 0): Point => {
      const next = player ? approachSide(index, player, side) : 0;
      if (next !== side) {
        previous.copy(root.position);
        turnFrom = root.rotation.y;
        since = time;
        side = next;
      }
      const elapsed = time - since;
      const attention = side ? ease(elapsed / 0.35) : 0;
      root.position.set(x, perch, z);
      pose(time + index * 1.38, side, elapsed, attention * (1 - escort), escort);
      // Continue from the pose already on screen, including mid-flight
      // approaches and the return to foraging after Asha walks away.
      if (player && since > 0 && elapsed < 0.4) {
        const blend = ease(elapsed / 0.4);
        root.position.lerp(previous, 1 - blend);
        root.rotation.y = T.MathUtils.lerp(turnFrom, root.rotation.y, blend);
      }
      if (follow && escort > 0) {
        airborne.set(follow.point[0], 2.65, follow.point[1]);
        root.position.lerp(airborne, escort);
        root.rotation.y = T.MathUtils.lerp(root.rotation.y, follow.facing === 1 ? -0.32 : -PI + 0.32, escort);
      }
      const p = root.position;
      shade.position.set(p.x, 0.06, p.z);
      shade.scale.set(1.5, 0.88, 1).multiplyScalar((isBird ? scale : 1) / (1 + p.y * 0.3));
      return [p.x, p.z];
    };
  };
}
