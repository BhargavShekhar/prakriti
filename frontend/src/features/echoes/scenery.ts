import * as T from "three";
import { texture } from "./landscape";

// Each layer faces the fixed orthographic camera. The pivot is at the
// trunk or the front of the tent, so changing scale never lifts it.
export function scenery(scene: T.Scene, atlas: HTMLImageElement) {
  const layers = new Map<number, T.InstancedMesh<T.PlaneGeometry, T.MeshBasicMaterial>>();
  const transform = new T.Object3D();
  function place(tile: number, x: number, z: number, size: number, tint = 0xffffff) {
    let layer = layers.get(tile);
    if (!layer) {
      const map = texture(512, 512, (ctx) => {
        ctx.drawImage(atlas, (tile % 3) * 512, Math.floor(tile / 3) * 512, 512, 512, 0, 0, 512, 512);
      });
      const tent = tile === 3 || tile === 4;
      const plane = new T.PlaneGeometry().translate(0, tent ? 0.43 : 0.46, 0);
      const material = new T.MeshBasicMaterial({ map, alphaTest: 0.32 });
      layer = new T.InstancedMesh(plane, material, tent ? 1 : 512);
      layer.count = 0;
      layers.set(tile, layer);
      scene.add(layer);
    }
    transform.position.set(x, 0.05, z);
    transform.rotation.x = -Math.atan2(24, 23);
    transform.scale.setScalar(size);
    transform.updateMatrix();
    layer.setMatrixAt(layer.count, transform.matrix);
    layer.setColorAt(layer.count++, new T.Color(tint));
  }
  function light(night: boolean) {
    for (const [tile, layer] of layers) {
      const tent = tile === 3 || tile === 4;
      layer.material.color.set(night ? (tent ? 0xffc490 : 0x8993b3) : 0xffffff);
    }
  }
  return { place, light };
}
