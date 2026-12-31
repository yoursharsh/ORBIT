import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { stock } from "./stock";
import { demo } from "./Demos";
const { sin, cos, PI } = Math;
const red = paper(0xe42b11),
  cream = stock(0xffefd8),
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
  if (label !== "SOS") c.fillRect(0, 0, 512, 144);
  c.fillStyle = fg;
  c.font = "bold 94px Arial";
  c.textAlign = "center";
  c.fillText(label, 256, 104, 478);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map: tex, alphaTest: 0.4 });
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
  arcade(g, -0.7, 0.41, 0.002, 5, 2.54, 1.25);
  for (let i = 0; i < 26; i++)
    box(g, -2.11 + i * 0.113, 1.825, 0.51, 0.061, 0.075, 0.12, cream);
  batch(g);
  const card = new T.Group();
  root.add(card);
  box(card, 1.28, 1, 0.4, 1.56, 2.05, 0.09);
  box(card, 1.37, 0.96, 0.49, 1.51, 1.93, 0.07, cream);
  box(card, 1.35, 1.73, 0.54, 1.08, 0.076, 0.02, ink);
  const checks = [0, 1, 2].map((i) => {
    const y = 1.37 - i * 0.46;
    box(card, 1.55, y, 0.54, 0.74, 0.034, 0.02, ink);
    box(card, 1.47, y - 0.115, 0.54, 0.58, 0.018, 0.02, tan);
    add(card, new T.TorusGeometry(0.136, 0.013, 6, 24), tan, 0.93, y, 0.54);
    const mark = new T.Group();
    card.add(mark);
    mark.position.set(0.93, y, 0.57);
    rod(mark, -0.09, 0, 0, 0, -0.08, 0, 0.042);
    rod(mark, 0, -0.08, 0, 0.18, 0.15, 0, 0.042);
    return mark;
  });
  batch(card);
  return (_, open) => {
    card.rotation.x = -1.22 * (1 - fold((open - 0.19) / 0.81));
    checks.forEach((m, i) => (m.visible = demo.checked[i]));
  };
}
const sandstone = paper(0xf0d3ac),
  recess = paper(0x855337);
function fold(value: number) {
  return T.MathUtils.smootherstep(value, 0, 1);
}
// A cut-paper arcade with a continuous scalloped lower edge.
function arcade(
  g: T.Group,
  x: number,
  y: number,
  z: number,
  n: number,
  w: number,
  h: number,
) {
  const s = new T.Shape(),
    pitch = w / n,
    r = pitch * 0.36;
  s.moveTo(0, 0);
  for (let i = 0; i < n; i++) {
    const c = (i + 0.5) * pitch;
    s.lineTo(c - r, 0);
    s.lineTo(c - r, h * 0.54);
    s.absarc(c, h * 0.54, r, PI, 0, true);
    s.lineTo(c + r, 0);
  }
  s.lineTo(w, 0);
  s.lineTo(w, h);
  s.lineTo(0, h);
  s.closePath();
  add(
    g,
    new T.ExtrudeGeometry(s, {
      depth: 0.051,
      curveSegments: 6,
      bevelEnabled: false,
    }),
    cream,
    x - w / 2,
    y,
    z,
  );
  box(g, x, y + h / 2, z - 0.046, w, h, 0.025, recess);
  box(g, x, y + h, z + 0.018, w + 0.035, 0.025, 0.112, cream);
}
function pavilion(g: T.Group, x: number, z: number) {
  box(g, x, 0.34, z, 0.77, 0.67, 0.65, sandstone);
  arcade(g, x, 0.13, z + 0.343, 3, 0.77, 0.51);
  for (const [r, y] of [
    [0.5, 0.69],
    [0.46, 0.735],
    [0.416, 0.78],
  ])
    box(g, x, y, z, r * 2, 0.048, r * 1.76, cream);
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      box(g, x + s * 0.31, 1.03, z + d * 0.26, 0.068, 0.51, 0.065, cream);
      box(g, x + s * 0.31, 1.24, z + d * 0.26, 0.12, 0.09, 0.115, sandstone);
    }
  box(g, x, 1.308, z, 0.89, 0.068, 0.8, cream);
  add(
    g,
    new T.SphereGeometry(0.358, 32, 16, 0, 2 * PI, 0, PI / 2),
    cream,
    x,
    1.34,
    z,
  );
  for (let i = 0; i < 12; i++) {
    const rib = add(
      g,
      new T.TorusGeometry(0.36, 0.007, 5, 16, PI / 2),
      sandstone,
      x,
      1.34,
      z,
    );
    rib.rotation.y = (PI * i) / 6;
  }
  add(g, new T.ConeGeometry(0.042, 0.23, 12), sandstone, x, 1.76, z);
  add(g, globe, cream, x, 1.748, z).scale.setScalar(0.049);
}
function tree(g: T.Group, x: number, z: number) {
  rod(g, x, 0, z, x, 0.56, z, 0.043, tan);
  for (let j = 0; j < 11; j++) {
    const a = j * 2.4,
      dx = 0.23 * cos(a) * sin(j * 1.71),
      dy = 0.55 + 0.16 * sin(a),
      dz = 0.18 * sin(a * 2.2);
    rod(g, x, 0.29, z, x + dx, dy, z + dz, 0.018, tan);
    for (let k = 0; k < 3; k++) {
      const leaf = add(
        g,
        globe,
        k === 0 ? sandstone : cream,
        x + dx,
        dy + k * 0.046,
        z + dz,
      );
      leaf.scale.set(0.107 - k * 0.014, 0.074, 0.027);
      leaf.rotation.set(-0.52, a + k, 0.36 * cos(a));
    }
  }
}
function city(root: T.Group): Animate {
  const g = new T.Group();
  root.add(g);
  const layers = Array.from({ length: 4 }, (_, j) => {
    const row = new T.Group(),
      z = (j - 1.5) * 0.76;
    root.add(row);
    row.position.z = z;
    row.position.y = 0.093;
    for (let i = 0; i < 7; i++) {
      if (
        i === 3 ||
        (i === 4 && j >= 2) ||
        (i === 5 && j === 3) ||
        (i === 1 && j === 3)
      )
        continue;
      const x = (i - 3) * 0.672 + 0.045 * sin(j + i * 5);
      if (i === 0 && j === 2) {
        pavilion(row, x + 0.096, 0);
        continue;
      }
      if (i === 0 && j === 3) {
        tree(row, x + 0.29, 0.012);
        continue;
      }
      const w = 0.505 + 0.09 * sin(i * 4 + j),
        d = 0.53 + 0.087 * cos(i + j);
      const h =
        0.43 + (0.345 + 0.248 * cos(i * 7 + j * 2.3)) * (2.13 - 0.695 * j);
      box(row, x, h / 2, 0, w, h, d, (i + j) % 3 ? cream : sandstone);
      // Recessed terrace and folded parapets.
      box(row, x, h, 0, w + 0.047, 0.038, d + 0.047, cream);
      box(row, x, h + 0.023, 0, w - 0.04, 0.014, d - 0.04, tan);
      for (const sign of [-1, 1]) {
        box(row, x + sign * w * 0.49, h + 0.066, 0, 0.025, 0.105, d, cream);
        box(row, x, h + 0.066, sign * d * 0.49, w, 0.105, 0.026, cream);
        for (let a = 0; a < 3; a++)
          for (let b = h - 0.14; b > 0.16; b -= 0.275) {
            box(
              row,
              x + sign * w * 0.5,
              b,
              (a - 1) * 0.127,
              0.014,
              0.129,
              0.067,
              tan,
            );
          }
      }
      if ((i + j) % 2 === 0) arcade(row, x, 0.075, d / 2 + 0.068, 3, w, 0.285);
      for (
        let b = h - 0.14;
        b > ((i + j) % 2 === 0 ? 0.445 : 0.185);
        b -= 0.275
      ) {
        for (let a = -1; a < 2; a++) {
          const u = x + w * a * 0.266;
          box(
            row,
            u,
            b,
            d / 2 + 0.005,
            0.087,
            0.145,
            0.017,
            (a + i + j) % 4 ? recess : tan,
          );
          box(row, u, b - 0.08, d / 2 + 0.021, 0.112, 0.018, 0.051, cream);
        }
        box(row, x, b + 0.089, d / 2 + 0.025, w + 0.024, 0.021, 0.064, cream);
      }
      if ((i + 2 * j) % 4 === 1) {
        add(
          row,
          new T.CylinderGeometry(0.106, 0.11, 0.231, 20),
          ink,
          x,
          h + 0.15,
          0,
        );
        for (let k = 0; k < 5; k++)
          add(
            row,
            new T.CylinderGeometry(0.115, 0.115, 0.012, 20),
            ink,
            x,
            h + 0.058 + k * 0.046,
            0,
          );
        add(
          row,
          new T.CylinderGeometry(0.074, 0.074, 0.045, 16),
          ink,
          x,
          h + 0.279,
          0,
        );
        rod(row, x + 0.09, h + 0.24, 0, x + 0.178, h + 0.24, 0, 0.017, ink);
        rod(row, x + 0.178, h + 0.24, 0, x + 0.178, h + 0.033, 0, 0.017, ink);
      } else if ((i + j) % 3 === 0) {
        box(row, x - 0.043, h + 0.134, -0.06, w * 0.65, 0.24, d * 0.61, cream);
        box(row, x - 0.043, h + 0.265, -0.06, w * 0.74, 0.026, d * 0.68, cream);
        box(
          row,
          x - 0.07,
          h + 0.153,
          d * 0.31 - 0.06,
          0.082,
          0.128,
          0.02,
          recess,
        );
      }
      if (
        (j === 1 && i === 1) ||
        (j === 2 && i === 5) ||
        (j === 3 && i === 2)
      ) {
        for (const s of [-1, 1])
          box(row, x + s * 0.29, h + 0.166, 0.21, 0.016, 0.292, 0.018, tan);
        rod(
          row,
          x - 0.29,
          h + 0.297,
          0.21,
          x + 0.29,
          h + 0.273,
          0.21,
          0.01,
          ink,
        );
        for (let a = 0; a < 3; a++)
          box(
            row,
            x - 0.17 + a * 0.162,
            h + 0.208,
            0.21,
            0.131,
            0.18 - 0.02 * a,
            0.02,
            a === 1 ? brick : red,
          ).rotation.x = 0.18 * sin(i + a);
      }
    }
    if (j === 2) tree(row, 0.6, 0.09);
    batch(row);
    return row;
  });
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
  const tip = add(root, globe, red, 0, 2.73, 0);
  const rings = [0, 1, 2].map(() => {
    const ring = add(
      root,
      new T.TorusGeometry(1, 0.018, 6, 96),
      red,
      0,
      2.72,
      0,
    );
    ring.rotation.x = PI / 2;
    return ring;
  });
  const path = Array.from({ length: 34 }, (_, i) => {
    const v = i / 33;
    const m = add(
      root,
      globe,
      red,
      1.45 * v + 0.18 * sin(v * PI * 4),
      0.049 + 0.188 * sin(v * 1.74),
      0.29 + 1.22 * v + 0.22 * sin(v * PI * 3),
    );
    m.scale.setScalar(0.037);
    return m;
  });
  const pin = add(root, globe, red, 1.45, 0.754, 1.51);
  pin.scale.set(0.3, 0.3, 0.11);
  add(
    g,
    new T.ConeGeometry(0.238, 0.39, 24),
    red,
    1.45,
    0.417,
    1.51,
  ).rotation.z = PI;
  add(g, unit, print("SOS", "#fff5df", "#e12a12"), 1.45, 0.765, 1.64).scale.set(
    0.442,
    0.175,
    1,
  );
  batch(g);
  return (t, open) => {
    layers.forEach((row, i) => {
      const progress = fold((open - 0.065 * i) / 0.805);
      row.rotation.x = -(1 - progress) * 1.16;
      row.scale.y = 0.18 + 0.82 * progress;
    });
    tip.scale.setScalar(0.066 + 0.015 * sin(4 * t));
    rings.forEach((r, i) => {
      r.visible = open > 0.22;
      r.scale.setScalar(
        fold((open - 0.22) / 0.76) *
          (demo.signal ? 1.14 : 0.97) *
          (0.42 + i * 0.525 + 0.067 * sin(t * 3 - i)),
      );
    });
    path.forEach((p, i) => {
      p.material = demo.signal ? red : brick;
      p.scale.setScalar(
        0.025 + (demo.signal ? 0.034 * Math.max(0, cos(t * 5 - i * 0.38)) : 0),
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
    receipt.position.set(1.17, 0.174, 1.01);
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
    receipt.rotation.x = -1.25 * (1 - fold((open - 0.15) / 0.85));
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
        // Follow the flyleaf as a twisted paper ribbon, then settle each
        // rib into the corresponding sample of the flat waveform.
        const unwind = mix ? fold((open - 0.31) / 0.69) : 1;
        const growth = fold((open - 0.04 * i) / 0.48);
        const phase = u * 4.3 - i * 0.85 + t * 0.55;
        const width = 0.032;
        if (mix) {
          const lift = (1 - unwind) * growth;
          dummy.position.set(
            u * 2.39 * (unwind + (1 - unwind) * growth) + lift * 0.68,
            0.218 + lift * (1.44 - 0.465 * i + 0.25 * sin(phase)),
            (i - 1) * 1.043 + 0.015 * cos(5 * u + t) + lift * 0.21 * cos(phase),
          );
          dummy.rotation.set(
            phase * 0.89 * (1 - unwind) - (unwind * PI) / 2,
            0,
            0.32 * lift * cos(phase),
          );
          dummy.scale.set(
            width * growth,
            (height * unwind + 0.424 * (1 - unwind)) * growth,
            0.105 * growth,
          );
        } else {
          dummy.position.set(
            2.39 * u,
            1.26 + 0.68 * (1 - open) * sin(phase),
            0.1 * cos(5 * u + t),
          );
          dummy.rotation.z = (1 - open) * 0.73 * sin(u * 5);
          dummy.scale.set(width, height, 0.167);
        }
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
