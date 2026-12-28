// Atlas bounds are in source pixels. The irregular edges keep overlapping rows and tails separate.
export const frames = [
  [20, 32, 374, 575, "M20 32H338V340L380 520V607H20Z"],
  [348, 29, 497, 549, "M348 29H845V578H404L392 470L348 355Z"],
  [846, 42, 406, 514, "M846 42H1252V556H846Z"],
  [18, 656, 403, 542, "M18 656H421V780L348 833V1198H18Z"],
  [358, 618, 493, 589, "M358 618H851V1207H358V785H428V690H358Z"],
  [865, 613, 364, 604, "M865 613H1229V1217H865Z"],
] as const;
