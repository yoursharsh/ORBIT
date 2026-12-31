import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { demo } from "./Demos";
const { sin, cos, PI } = Math;
const red = paper(0xe42b11),
  cream = paper(0xffefd8),
  ink = paper(0x1b1714),
  brick = paper(0x901605),
  tan = paper(0xd3ae89);
const cube = new T.BoxGeometry(),
  globe = new T.SphereGeometry(1, 16, 12);
function paper(color: number) {
  return new T.MeshStandardMaterial({
    color,
    roughness: 1,
    side: T.DoubleSide,
  });
}
function add(
  g: T.Object3D,
  geo: T.BufferGeometry,
  m: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const o = new T.Mesh(geo, m);
  g.add(o);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}
function box(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: T.Material = red,
) {
  const o = add(g, cube, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function rod(
  g: T.Group,
  x: number,
  y: number,
  z: number,
  X: number,
  Y: number,
  Z: number,
  r: number,
  m = red,
) {
  const v = new T.Vector3(X - x, Y - y, Z - z);
  const o = box(g, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, r, v.length(), r, m);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  return o;
}
// Batch the stationary paper cutouts so each colour needs just one draw.
function batch(g: T.Group) {
  const bins = new Map<T.Material, T.BufferGeometry[]>();
  for (const child of [...g.children]) {
    if (!(child instanceof T.Mesh)) continue;
    child.updateMatrix();
    const geo = child.geometry.index
      ? child.geometry.toNonIndexed()
      : child.geometry.clone();
    geo.applyMatrix4(child.matrix);
    const list = bins.get(child.material) || [];
    list.push(geo);
    bins.set(child.material, list);
    g.remove(child);
  }
  for (const [m, geos] of bins) {
    add(g, mergeGeometries(geos), m);
    geos.forEach((a) => a.dispose());
  }
}
function print(label: string, fg: string, bg: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 144;
  const c = canvas.getContext("2d")!;
  c.fillStyle = bg;
  c.fillRect(0, 0, 512, 144);
  c.fillStyle = fg;
  c.font = "bold 94px Arial";
  c.textAlign = "center";
  c.fillText(label, 256, 104, 478);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map: tex });
}
const unit = new T.PlaneGeometry();
type Animate = (time: number, open: number) => void;
function civic(root: T.Group): Animate {
  const g = new T.Group();
  root.add(g);
  for (let i = 0; i < 4; i++)
    box(
      g,
      -0.7,
      0.065 + 0.1 * i,
      0.04,
      3.15 - 0.12 * i,
      0.12,
      1.85 - 0.19 * i,
      cream,
    );
  box(g, -0.7, 1.13, -0.39, 2.66, 1.5, 0.6, brick);
  for (let i = 0; i < 6; i++) {
    const x = -1.94 + 0.499 * i;
    add(g, new T.CylinderGeometry(0.088, 0.107, 1.42, 12), cream, x, 1.12, 0.3);
    for (const y of [0.44, 1.79]) box(g, x, y, 0.3, 0.253, 0.108, 0.255, cream);
  }
  box(g, -0.7, 1.89, -0.1, 3.08, 0.14, 1.48);
  const face = new T.Shape();
  face.moveTo(-1.48, 0);
  face.lineTo(0, 0.79);
  face.lineTo(1.48, 0);
  face.closePath();
  add(
    g,
    new T.ExtrudeGeometry(face, { depth: 1.4, bevelEnabled: false }),
    cream,
    -0.7,
    1.96,
    -0.81,
  );
  for (const s of [-1, 1])
    box(g, -0.7 + s * 0.77, 2.36, -0.1, 1.8, 0.073, 1.54).rotation.z =
      -s * 0.49;
  add(
    g,
    unit,
    print("CIVIC SERVICES", "#2d1713", "#ffebc9"),
    -0.7,
    2.16,
    0.61,
  ).scale.set(1.39, 0.235, 1);
  for (let i = 0; i < 5; i++) {
    const x = -2.09 + i * 0.335,
      z = 0.89 + i * 0.092;
    add(g, globe, i % 2 ? brick : red, x, 0.55, z).scale.setScalar(0.078);
    add(
      g,
      new T.CylinderGeometry(0.07, 0.11, 0.36, 10),
      i % 2 ? brick : red,
      x,
      0.274,
      z,
    );
  }
  box(g, 1.28, 1, 0.4, 1.56, 2.05, 0.09);
  box(g, 1.37, 0.96, 0.49, 1.51, 1.93, 0.07, cream);
  box(g, 1.35, 1.73, 0.54, 1.08, 0.076, 0.02, ink);
  const checks = [0, 1, 2].map((i) => {
    const y = 1.37 - i * 0.46;
    box(g, 1.55, y, 0.54, 0.74, 0.034, 0.02, ink);
    box(g, 1.47, y - 0.115, 0.54, 0.58, 0.018, 0.02, tan);
    add(g, new T.TorusGeometry(0.136, 0.013, 6, 24), tan, 0.93, y, 0.54);
    const mark = new T.Group();
    root.add(mark);
    mark.position.set(0.93, y, 0.57);
    rod(mark, -0.09, 0, 0, 0, -0.08, 0, 0.042);
    rod(mark, 0, -0.08, 0, 0.18, 0.15, 0, 0.042);
    return mark;
  });
  batch(g);
  return () => checks.forEach((m, i) => (m.visible = demo.checked[i]));
}
function city(root: T.Group): Animate {
  const g = new T.Group();
  root.add(g);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++) {
      const x = (i - 3) * 0.676,
        z = (j - 1.5) * 0.78;
      if (i === 3 || (j >= 2 && i === 4)) continue;
      const h = (0.51 + 0.28 * cos(i * 7 + j * 2.3)) * (1.7 - 0.32 * j);
      box(g, x, h / 2, z, 0.548, h, 0.556, cream);
      box(g, x, h, z, 0.586, 0.046, 0.589, (i + j) % 6 ? cream : red);
      for (let a = -1; a <= 1; a++)
        for (let b = 0.15; b < h - 0.04; b += 0.22)
          box(
            g,
            x + 0.144 * a,
            b,
            z + 0.283,
            0.074,
            0.103,
            0.02,
            Math.abs(a + b) > 0.92 ? tan : brick,
          );
      if ((i + j) % 3 === 0)
        add(
          g,
          new T.CylinderGeometry(0.103, 0.104, 0.19, 12),
          ink,
          x,
          h + 0.095,
          z,
        );
      if ((i + 2 * j) % 5 === 0)
        add(g, globe, cream, x, h, z).scale.setScalar(0.24);
    }
  for (let side = 0; side < 4; side++) {
    const point = (i: number, s: number) =>
      new T.Vector3(
        s * (0.39 - i * 0.042),
        i * 0.293,
        0.39 - i * 0.042,
      ).applyAxisAngle(new T.Vector3(0, 1, 0), (side * PI) / 2);
    for (let i = 0; i < 8; i++) {
      const a = point(i, -1),
        b = point(i, 1),
        c = point(i + 1, -1),
        d = point(i + 1, 1);
      for (const [p, q] of [
        [a, b],
        [a, c],
        [a, d],
        [b, c],
      ])
        rod(g, p.x, p.y, p.z, q.x, q.y, q.z, 0.034);
    }
  }
  box(g, 0, 2.47, 0, 0.056, 0.47, 0.056);
  // Streets, a small park and aligned rooftop rails fill the printed map.
  for (const side of [-1, 1]) {
    for (let row = 0; row < 3; row++) {
      box(g, side * 1.3, 0.112, (row - 1) * 0.78, 2.04, 0.012, 0.018, tan);
      for (let j = 0; j < 5; j++)
        box(
          g,
          side * (0.53 + j * 0.41),
          0.118,
          (row - 1) * 0.78 - 0.07,
          0.125,
          0.011,
          0.016,
          tan,
        );
    }
    for (let j = 0; j < 3; j++)
      box(g, side * (0.325 + j * 0.681), 0.114, 0, 0.018, 0.012, 2.96, tan);
  }
  for (const [x, z] of [
    [-0.36, 1.27],
    [0.49, 0.53],
    [0.88, 0.67],
    [-1.73, 0.1],
    [-0.99, -0.69],
  ]) {
    box(g, x, 0.32, z, 0.047, 0.43, 0.047, tan);
    for (let j = 0; j < 7; j++)
      add(
        g,
        globe,
        cream,
        x + 0.104 * sin(j * 2.4),
        0.53 + 0.069 * sin(j * 4.2),
        z + 0.094 * cos(j * 2.4),
      ).scale.set(0.098, 0.128, 0.098);
  }
  const tip = add(root, globe, red, 0, 2.73, 0);
  const rings = [0, 1, 2].map(() => {
    const ring = add(
      root,
      new T.TorusGeometry(1, 0.014, 6, 96),
      red,
      0,
      2.72,
      0,
    );
    ring.rotation.x = PI / 2;
    return ring;
  });
  const path = Array.from({ length: 19 }, (_, i) => {
    const v = i / 18;
    const m = add(
      root,
      globe,
      red,
      1.44 * v,
      0.095,
      0.23 + 1.27 * v + 0.26 * sin(v * PI),
    );
    m.scale.setScalar(0.037);
    return m;
  });
  const pin = add(root, globe, red, 1.45, 0.53, 1.51);
  pin.scale.set(0.3, 0.3, 0.11);
  add(
    g,
    new T.ConeGeometry(0.16, 0.36, 12),
    red,
    1.45,
    0.247,
    1.51,
  ).rotation.z = PI;
  add(g, unit, print("SOS", "#fff5df", "#e12a12"), 1.45, 0.55, 1.64).scale.set(
    0.401,
    0.157,
    1,
  );
  batch(g);
  return (t, open) => {
    tip.scale.setScalar(0.1 + 0.015 * sin(4 * t));
    rings.forEach((r, i) => {
      r.visible = true;
      r.scale.setScalar(
        (demo.signal ? 1 : 0.65) * (0.42 + i * 0.525 + 0.067 * sin(t * 3 - i)),
      );
    });
    path.forEach((p, i) => {
      p.material = demo.signal ? red : tan;
      p.scale.setScalar(
        0.033 + (demo.signal ? 0.034 * Math.max(0, cos(t * 5 - i * 0.38)) : 0),
      );
    });
  };
}
function waves(root: T.Group, mix: boolean): Animate {
  const rows = Array.from({ length: mix ? 3 : 1 }, (_, i) => {
    const m = new T.InstancedMesh(
      new T.SphereGeometry(1, 10, 8),
      i === 1 ? ink : red,
      75,
    );
    m.castShadow = true;
    m.frustumCulled = false;
    root.add(m);
    return m;
  });
  const receipt = new T.Group();
  if (!mix) {
    root.add(receipt);
    receipt.position.set(1.17, 0.025, 1.01);
    const geo = new T.PlaneGeometry(1.43, 2.24, 1, 42);
    const a = geo.attributes.position;
    for (let n = 0; n < a.count; n++) {
      const u = a.getY(n) + 1.12;
      a.setXYZ(
        n,
        a.getX(n),
        u < 1.37 ? u : 1.37 + 0.34 * sin((u - 1.37) * 3),
        u < 1.37 ? 0 : 0.34 * (cos((u - 1.37) * 3) - 1),
      );
    }
    geo.computeVertexNormals();
    add(receipt, geo, cream);
    add(
      receipt,
      unit,
      print("₹250", "#191411", "#ffefdc"),
      0,
      1.03,
      0.016,
    ).scale.set(1.15, 0.35, 1);
    for (let j = 0; j < 6; j++)
      box(
        receipt,
        0,
        0.73 - 0.093 * j,
        0.017,
        j % 3 ? 0.95 : 1.14,
        0.03,
        0.008,
        ink,
      );
  }
  const dummy = new T.Object3D();
  return (t, open) => {
    receipt.scale.setScalar(0.78 + 0.29 * demo.progress);
    rows.forEach((row, i) => {
      const active = mix
        ? demo.playing[i]
        : demo.progress > 0 && demo.progress < 1;
      const strength = mix
        ? demo.solo === -1 || demo.solo === i
          ? demo.levels[i]
          : 0.025
        : 1;
      for (let j = 0; j < 75; j++) {
        const u = j / 37 - 1;
        const height =
          0.047 +
          strength *
            (mix ? 0.54 : 1.09) *
            (1 - u * u) *
            (0.23 +
              0.77 * cos(u * 7.6 + i * 1.9 - t * (active ? 4 : 0.48)) ** 2) *
            (0.83 + 0.17 * cos(u * 51 + t * 3));
        dummy.position.set(
          2.39 * u,
          mix ? 0.24 + (1 - open) * (1.7 - i * 0.7) : 1.26,
          (mix ? (i - 1) * 1.06 : 0) + (mix ? 0.015 : 0.1) * cos(5 * u + t),
        );
        dummy.position.y += sin(u * 5 + i * 2) * (1 - open) * 1.34;
        dummy.rotation.z = (1 - open) * 0.79 * sin(u * 5);
        dummy.scale.set(0.032, height, mix ? 0.125 : 0.167);
        dummy.rotation.x = mix ? (-PI / 2) * open : 0;
        dummy.updateMatrix();
        row.setMatrixAt(j, dummy.matrix);
      }
      row.instanceMatrix.needsUpdate = true;
    });
  };
}
export const builders = [
  civic,
  (g: T.Group) => waves(g, false),
  city,
  (g: T.Group) => waves(g, true),
];
