import * as T from "three";

export function texture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function shadow(scene: T.Scene) {
  const map = texture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(22,16,9,.68)");
    g.addColorStop(1, "rgba(22,16,9,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
  const shade = new T.Mesh(
    new T.PlaneGeometry(1.4, 1.5),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  );
  shade.rotation.x = -Math.PI / 2;
  scene.add(shade);
  return shade;
}
