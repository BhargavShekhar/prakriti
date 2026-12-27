import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}

export function shapes() {
  const shapes = {
    box: new T.BoxGeometry(),
    stone: new T.DodecahedronGeometry(0.5),
    rod: new T.CylinderGeometry(0.5, 0.5, 1, 8),
    tent: new T.ConeGeometry(0.5, 1, 4),
  };
  const paints = new Map<number, T.MeshLambertMaterial>();
  function part(
    parent: T.Object3D,
    kind: keyof typeof shapes,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    if (!paints.has(color)) paints.set(color, new T.MeshLambertMaterial({ color }));
    const m = new T.Mesh(shapes[kind], paints.get(color));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    parent.add(m);
    return m;
  }
  return part;
}

// Combine static scenery into a single draw call.
export function bake(root: T.Group) {
  const chunks: T.BufferGeometry[] = [];
  root.updateMatrixWorld();
  root.traverse((child) => {
    if (!(child instanceof T.Mesh)) return;
    const geo = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
    geo.applyMatrix4(child.matrixWorld);
    const n = geo.attributes.position.count;
    const colors = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) child.material.color.toArray(colors, i * 3);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    chunks.push(geo);
  });
  root.clear();
  root.add(new T.Mesh(mergeGeometries(chunks), new T.MeshLambertMaterial({ vertexColors: true })));
  chunks.forEach((g) => g.dispose());
}
