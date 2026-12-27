import * as T from "three";

// Atlas bounds are in source pixels. The irregular edges keep overlapping rows and tails separate.
export const frames = [
  [20, 32, 374, 575, "M20 32H338V340L380 520V607H20Z"],
  [348, 29, 497, 549, "M348 29H845V578H404L392 470L348 355Z"],
  [846, 42, 406, 514, "M846 42H1252V556H846Z"],
  [18, 656, 403, 542, "M18 656H421V780L348 833V1198H18Z"],
  [358, 618, 493, 589, "M358 618H851V1207H358V785H428V690H358Z"],
  [865, 613, 364, 604, "M865 613H1229V1217H865Z"],
] as const;
export function fieldTextures() {
  const art = new Image();
  const textures = frames.map(([x, y, w, h, path]) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    art.addEventListener(
      "load",
      () => {
        ctx.translate(-x, -y);
        ctx.clip(new Path2D(path));
        ctx.drawImage(art, 0, 0);
        texture.needsUpdate = true;
      },
      { once: true },
    );
    return texture;
  });
  art.src = "/fieldbook.webp";
  return textures;
}

// A two-dimensional, jointed paper character. Feet swing on opposite beats and
// plant according to distance travelled, independently of the display frame rate.
export function illustrator(scene: T.Scene) {
  const canvas = document.createElement("canvas");
  canvas.width = 248;
  canvas.height = 352;
  const ctx = canvas.getContext("2d")!;
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const sprite = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false }));
  sprite.center.set(0.5, 0);
  sprite.scale.set(1.58, 2.24, 1);
  sprite.renderOrder = 4;
  scene.add(sprite);
  const ink = "#35202a",
    hair = "#39212b",
    coat = "#f79728",
    skin = "#b96242",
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
      shape("M-8 0H8L7 24L6 44H-6L-9 23Z", "#28405a");
      shape("M-8 38H7L12 44Q15 50 10 51H-8Z", "#85452d");
      shape("M-8 48H12V52H-8Z", "#372831", 1);
      shape("M-5 39H6V42H-5Z", gold, 0);
    } else {
      oval(0, 36, 6, 7, skin, 1.7);
      shape("M-6 1Q0 -7 7 0L8 17L6 34H-6L-8 18Z", coat);
      shape("M-6 26H7V32H-6Z", "#da5023", 0);
    }
    ctx.restore();
  }
  let prior = "";
  function paint(step: number, amount: number, dx: number, dz: number, t: number) {
    const side = Math.abs(dx) > 0.58,
      back = dz < -0.45 && !side;
    const blink = t % 4.3 < 0.11;
    const swing = Math.round(Math.sin(step) * amount * 12) / 12;
    const key = [swing, side, back, dx < 0, blink].join();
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
    shape("M-18 82L-6 89L-7 116L-19 116Z", gold, 0);
    shape("M-21 115Q3 121 22 115L23 121Q3 128 -23 121Z", "#d64d28", 1);
    if (!back) shape("M3 78H5V119H3Z", "#8c3a26", 0);
    limb(side ? -6 : -21, 83, swing * 0.49, false);
    shape("M-22 65Q1 58 21 70L18 83Q2 90 -21 78Z", "#ba3426");
    if (back) {
      shape("M-21 91Q-22 79 0 80Q21 80 21 94V117Q21 126 0 126Q-21 126 -21 117Z", "#196260");
      shape("M-20 95Q0 107 20 95V89Q-1 77 -20 89Z", "#3c8780");
      shape("M-14 104H14V118H-14Z", "#327470");
      shape("M0 88L5 93L0 98L-5 93Z", gold, 1);
    }
    oval(-2, 48, 35, 32, hair, 2);
    if (side) oval(-32, 61, 12, 22, hair, 2);
    if (!back) {
      const off = side ? 13 : 1;
      oval(off, 52, side ? 24 : 29, 25, skin, 2);
      oval(off, 49, side ? 22 : 27, 24, "#df8d58");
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
    shape("M-36 37Q-37 7 -4 7Q30 6 35 35Z", "#c33d29", 2);
    shape("M-26 25Q-20 12 -4 12Q6 12 12 16Q-9 15 -21 27Z", "#f47339", 0);
    shape("M-37 32Q-3 24 36 32L37 43Q-5 36 -37 43Z", "#f96734", 2);
    shape("M10 32H21V40H10Z", "#ffdfa1", 0.9);
    map.needsUpdate = true;
  }
  return { sprite, paint };
}
