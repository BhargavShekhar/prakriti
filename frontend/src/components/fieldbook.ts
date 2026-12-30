// Atlas bounds are in source pixels. The irregular edges keep overlapping rows and tails separate.
const original = [
  [20, 32, 374, 575, "M20 32H338V340L380 520V607H20Z"],
  [348, 29, 497, 549, "M348 29H845V578H404L392 470L348 355Z"],
  [846, 42, 406, 514, "M846 42H1252V556H846Z"],
  [18, 656, 403, 542, "M18 656H421V780L348 833V1198H18Z"],
  [358, 618, 493, 589, "M358 618H851V1207H358V785H428V690H358Z"],
  [865, 613, 364, 604, "M865 613H1229V1217H865Z"],
] as const;

const valley = [
  [40, 0, 355, 367],
  [470, 17, 264, 343],
  [800, 100, 450, 245],
  [20, 390, 410, 340],
  [465, 375, 325, 355],
  [855, 357, 370, 378],
  [103, 741, 230, 510],
  [497, 734, 252, 518],
  [895, 744, 274, 507],
] as const;
export const frames = [
  ...original.map(([x, y, w, h, path]) => ({ x, y, w, h, path, src: "/fieldbook.webp" })),
  ...valley.map(([x, y, w, h]) => ({ x, y, w, h, path: "", src: "/whisperveil.png" })),
];

export async function loadFieldArt() {
  const sources = new Set(frames.map((f) => f.src));
  sources.add("/valley-scenery.png");
  const images = new Map<string, HTMLImageElement>();
  await Promise.all(
    [...sources].map(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      images.set(src, image);
    }),
  );
  return images;
}
export type FieldImages = Awaited<ReturnType<typeof loadFieldArt>>;
