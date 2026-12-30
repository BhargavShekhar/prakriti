import * as T from "three";
import type { Guide, Villager } from "./outing";

import { frames, type FieldImages } from "../../components/fieldbook";

export function fieldTexture(images: FieldImages, index: number) {
  const { x, y, w, h, path, src } = frames[index];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(-x, -y);
  if (path) ctx.clip(new Path2D(path));
  ctx.drawImage(images.get(src)!, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

// A two-dimensional, jointed paper character. Feet swing on opposite beats and
// plant according to distance travelled, independently of the display frame rate.
export function illustrator(
  scene: T.Scene,
  person: Guide["name"] | "Asha" | "Ira" | "Meera" | Villager = "Asha",
) {
  const canvas = document.createElement("canvas");
  canvas.width = 248;
  canvas.height = 352;
  const ctx = canvas.getContext("2d")!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const sprite = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false, depthTest: false }));
  sprite.center.set(0.5, 6 / 176);
  sprite.scale.set(1.58, 2.24, 1);
  sprite.renderOrder = 4;
  scene.add(sprite);
  const asha = person === "Asha",
    ira = person === "Ira",
    meera = person === "Meera",
    tara = person === "Tara" || ira || meera,
    biren = person === "Biren";
  const photographer = person === "Mira",
    post = person === "Ravi",
    keeper = person === "Uma";
  const trim = photographer
    ? "#622753"
    : post
      ? "#185d51"
      : keeper
        ? "#474570"
        : asha
          ? "#da5023"
          : tara
            ? "#086458"
            : biren
              ? "#203960"
              : "#902731";
  const ink = "#35202a",
    hair = ira ? "#b7a8a0" : keeper ? "#625058" : biren ? "#c6b9a6" : "#39212b",
    coat = ira
      ? "#aa6030"
      : meera
        ? "#378a7e"
        : photographer
          ? "#b55d99"
          : post
            ? "#90bd4b"
            : keeper
              ? "#7866bf"
              : asha
                ? "#f79728"
                : tara
                  ? "#16a8a1"
                  : biren
                    ? "#3876ae"
                    : "#ce423c",
    skin = tara ? "#9b5234" : "#b96242",
    gold = "#ffc451";
  function shape(d: string, c: string, stroke = 2) {
    const path = new Path2D(d);
    ctx.fillStyle = c;
    ctx.fill(path);
    if (stroke) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = stroke;
      ctx.stroke(path);
    }
  }
  function oval(x: number, y: number, w: number, h: number, c: string, stroke = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
    ctx.fillStyle = c;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = stroke;
      ctx.stroke();
    }
  }
  function limb(x: number, y: number, a: number, leg: boolean) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    if (leg) {
      shape("M-8 0H8L7 24L6 44H-6L-9 23Z", tara ? "#c5945d" : "#28405a");
      shape("M-8 38H7L12 44Q15 50 10 51H-8Z", "#85452d");
      shape("M-8 48H12V52H-8Z", "#372831", 1);
      shape("M-5 39H6V42H-5Z", gold, 0);
    } else {
      oval(0, 36, 6, 7, skin, 1.7);
      shape("M-6 1Q0 -7 7 0L8 17L6 34H-6L-8 18Z", coat);
      shape("M-6 26H7V32H-6Z", trim, 0);
    }
    ctx.restore();
  }
  let prior = "";
  function paint(step: number, amount: number, dx: number, dz: number, t: number) {
    const side = Math.abs(dx) > 0.58,
      back = dz < -0.45 && !side;
    const blink = t % 4.3 < 0.11;
    const swing = Math.round(Math.sin(step) * amount * 12) / 12;
    const working = !amount && !asha && !side;
    const pulse = working ? Math.round(Math.sin(t * 3) * 4) : 0;
    const key = [working, pulse, swing, side, back, dx < 0, blink].join();
    if (key === prior) return;
    prior = key;
    ctx.resetTransform();
    ctx.clearRect(0, 0, 248, 352);
    ctx.translate(124, 0);
    ctx.scale(dx < 0 ? -2 : 2, 2);
    ctx.lineJoin = "round";
    const bob = -Math.abs(swing) * 2;
    ctx.translate(0, bob);
    limb(side ? -4 : -10, 118, swing * (side ? 0.64 : 0.18), true);
    limb(side ? 4 : 10, 118, -swing * (side ? 0.64 : 0.18), true);
    if (!side) limb(21, 83, -swing * 0.43, false);
    if (side) shape("M-19 77Q-39 71 -38 95L-35 119Q-34 127 -12 122V79Z", "#1c6764");
    shape("M-12 72H13Q25 80 20 97L24 121Q6 129 -24 121L-19 98Q-26 80 -12 72Z", coat);
    shape("M-18 82L-6 89L-7 116L-19 116Z", asha ? gold : trim, 0);
    shape("M-21 115Q3 121 22 115L23 121Q3 128 -23 121Z", trim, 1);
    if (!back) shape("M3 78H5V119H3Z", "#8c3a26", 0);
    limb(side ? -6 : -21, 83, swing * 0.49, false);
    shape("M-22 65Q1 58 21 70L18 83Q2 90 -21 78Z", asha ? "#ba3426" : biren ? "#db8128" : trim);
    if (back) {
      shape("M-21 91Q-22 79 0 80Q21 80 21 94V117Q21 126 0 126Q-21 126 -21 117Z", "#196260");
      shape("M-20 95Q0 107 20 95V89Q-1 77 -20 89Z", "#3c8780");
      shape("M-14 104H14V118H-14Z", "#327470");
      shape("M0 88L5 93L0 98L-5 93Z", gold, 1);
    }
    oval(-2, 48, 35, 32, hair, 2);
    if (side && asha) oval(-32, 61, 12, 22, hair, 2);
    if (!back) {
      const off = side ? 13 : 1;
      oval(off, 52, side ? 24 : 29, 25, skin, 2);
      oval(off, 49, side ? 22 : 27, 24, tara ? "#d18758" : "#df8d58");
      oval(side ? -11 : -27, 56, 6, 7, skin, 1.3);
      shape(
        side
          ? "M-28 43Q-9 28 26 34Q15 46 -3 48L-9 61Z"
          : "M-32 41Q-8 16 29 36L29 58L19 39Q7 49 -4 44L-22 51L-24 60Z",
        hair,
        1,
      );
      for (const x of side ? [24] : [-10, 13]) {
        oval(x, 55, 3.2, blink ? 0.8 : 5, ink);
        if (!blink) oval(x + 1, 53, 1.15, 1.15, "white");
        oval(x - 2, 62, 4, 1.7, "#da7054");
      }
      shape(side ? "M25 65Q29 69 33 64Q29 72 25 65Z" : "M-4 64Q2 68 8 64Q2 73 -4 64Z", ink, 0);
    } else {
      oval(-10, 70, 10, 15, hair, 1);
      oval(-13, 82, 8, 9, hair, 1);
    }
    if (photographer || post || keeper) {
      if (photographer) {
        shape("M-38 35Q-27 4 -6 10Q27 4 36 35L42 42L-41 42Z", "#f4d790");
        shape("M-31 28Q0 22 30 28L36 36H-36Z", trim);
        ctx.save();
        ctx.translate(side ? 17 : 1, working ? 59 + pulse : 97);
        shape("M-17 -10H-7L-4 -14H5L8 -10H17V10H-17Z", "#39445d");
        oval(0, 0, 10, 10, "#99cdcf", 2);
        oval(0, 0, 6, 6, "#194263");
        oval(-15, 5, 5, 6, skin, 1.6);
        oval(15, 5, 5, 6, skin, 1.6);
        if (working && pulse === 4) shape("M8 -14L13 -25L16 -16L26 -17L18 -10L20 -4L11 -8Z", "#fffcef", 0);
        ctx.restore();
      } else if (post) {
        shape("M-34 35Q-25 1 5 10Q30 8 36 36L17 32L-20 33Z", trim);
        shape("M-35 31Q-2 24 36 33L44 40L-36 39Z", "#c4e352");
        if (!back) {
          shape("M-20 81L-13 81L26 108L22 115Z", "#744230");
          ctx.save();
          ctx.translate(side ? 13 : 3, working ? 87 + pulse : 109);
          shape("M-16 -10H16V11H-16Z", "#fff5c4");
          shape("M-16 -10L0 3L16 -10Z", "#fbd08b", 1.3);
          oval(0, 2, 3, 3, "#bd412a");
          oval(-16, 6, 5, 6, skin, 1);
          ctx.restore();
        }
      } else {
        oval(-11, 20, 19, 13, hair, 2);
        shape("M-35 39Q-18 19 30 28L36 39Q-6 31 -35 49Z", "#e58865");
        ctx.save();
        ctx.translate(31, working ? 86 + pulse : 110);
        ctx.rotate(swing * 0.36);
        oval(0, -9, 7, 8, trim, 2);
        oval(0, 3, 13, 16, working ? "#ffed73" : "#ffab38", 2);
        shape("M-10 -12H10V-8H-10ZM-10 15H10V19H-10Z", "#a94221", 1);
        oval(-8, -10, 5, 6, skin, 1);
        ctx.restore();
      }
    } else if (asha) {
      shape("M-36 37Q-37 7 -4 7Q30 6 35 35Z", "#c33d29", 2);
      shape("M-26 25Q-20 12 -4 12Q6 12 12 16Q-9 15 -21 27Z", "#f47339", 0);
      shape("M-37 32Q-3 24 36 32L37 43Q-5 36 -37 43Z", "#f96734", 2);
      shape("M10 32H21V40H10Z", "#ffdfa1", 0.9);
    } else if (meera) {
      oval(side ? -26 : -31, 63, 8, 22, hair, 1.4);
      shape("M-28 36Q-8 4 22 27L28 33Q-2 16 -28 41Z", "#f8c541", 1.2);
      shape("M-20 105L-2 101L18 105V122L-2 117L-20 121Z", "#fff7cf", 1.4);
      oval(15, 116, 6, 6, skin, 1.4);
    } else if (tara) {
      // Braid, round glasses and a leaf pin.
      for (let j = 0; j < 4; j++)
        oval((side ? -33 : -27) + (j % 2) * 3, 66 + j * 9, 7 - j * 0.6, 8, hair, 1.6);
      oval(side ? -32 : -25, 99, 5, 3, gold, 1.2);
      oval(-6, 19, 22, 12, hair, 2);
      oval(-24, 33, 8, 4, "#95ca71", 1.3);
      oval(-18, 27, 4, 7, "#aada76", 1.3);
      if (side) shape("M-7 51L14 53L14 55L-7 53Z", ink, 0);
      else shape("M0 53H3V55H0Z", ink, 0);
      for (const x of side ? [24] : [-10, 13]) {
        oval(x, 55, 10.4, 9.5, "#94eaff19", 2);
        oval(x - 4, 51, 2, 1, "#fff8df");
      }
      if (ira) {
        shape("M-39 32L-25 9L20 6L38 31L46 38L-44 39Z", "#d9aa69");
        shape("M-30 24H30L34 31H-36Z", "#27514e");
      }
      ctx.save();
      ctx.translate(0, pulse);
      // Field notebook under one arm.
      shape("M-16 99L9 96L12 120L-13 124Z", "#8d4b2e", 1.8);
      shape("M-13 99L8 97L9 101L-12 104Z", "#ffe5a4", 0);
      oval(-1, 112, 4, 3, "#a4d570");
      oval(-12, 116, 6, 6, skin, 1.6);
      shape("M12 107L25 86L28 88L16 110Z", gold, 1);
      oval(21, 101, 6, 6, skin, 1.6);
      ctx.restore();
    } else if (biren) {
      shape("M-35 35Q-35 7 -2 7Q29 7 34 35Z", "#dc8020");
      shape("M-37 34Q-1 25 35 34L36 44Q-2 36 -37 44Z", "#f6b934");
      for (let i = -32; i <= 30; i += 7) {
        const lift = i * i * 0.004;
        oval(i, 35 + lift, 0.9, 4, "#c9791e");
      }
      ctx.save();
      ctx.translate(side ? 28 : 1, 64);
      shape("M0 0Q-7 -4 -15 6Q-6 9 0 4Q8 9 15 6Q7 -4 0 0Z", "#ebdfc3", 1.25);
      ctx.restore();
      const bx = side ? 17 : 1;
      ctx.beginPath();
      ctx.moveTo(-11, 84);
      ctx.lineTo(bx, 104);
      ctx.lineTo(18, 84);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      const lift = working && Math.sin(t * 1.45) > 0 ? 48 : 0;
      ctx.save();
      ctx.translate(0, -lift);
      if (lift) for (const x of [-13, 15]) oval(x, 108, 6, 6, skin, 1.5);
      for (const sign of [-1, 1]) {
        oval(bx + sign * 6, 105, 6, 10, "#34465a", 1.5);
        oval(bx + sign * 6, 112, 6, 4, "#7fbaba", 1.5);
      }
      ctx.restore();
    } else {
      // Windblown hair, looped pack straps and a walking stick.
      shape(
        "M-35 44Q-47 26 -31 22L-37 12Q-22 16 -17 14Q-8 1 7 13Q27 4 32 23Q44 28 36 40Q17 44 6 31Q1 44 -19 42L-12 34Z",
        hair,
      );
      shape("M-28 25Q-14 14 2 20Q-13 20 -22 30Z", "#704334", 0);
      for (const sx of side ? [-14] : [-15, 15]) {
        shape("M" + sx + " 83l4 0l1 24l-5 0Z", "#47765b", 1);
      }
      shape("M30 77L35 75L34 169L30 169Z", "#aa6533", 1.6);
      oval(32, 77, 4, 5, gold, 1.4);
      oval(28, 116, 7, 6, skin, 1.8);
      if (working) {
        ctx.save();
        ctx.translate(-9, 104 + pulse);
        shape("M-19 -13L-2 -16L18 -12V13L-1 10L-19 14Z", "#fde6aa");
        shape("M-16 5L-8 -6L-1 3L9 -9L15 2Z", "#658754", 0);
        oval(-17, 8, 5, 6, skin, 1.4);
        ctx.restore();
      }
    }
    map.needsUpdate = true;
  }
  return { sprite, paint };
}
