import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { builders } from "./worlds";
import { leaf, linings, stock } from "./stock";
const { sin, cos, PI } = Math;
const mix = (x: number, y: number, t: number) => x + (y - x) * t;
function ease(x: number) {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
}
const segments = 36,
  rows = 5;
function contact(parent: T.Group, opacity: number, softness: number) {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { opacity: { value: opacity }, softness: { value: softness } },
    vertexShader:
      "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform float opacity,softness;
 void main(){vec2 p=abs(v-.5);float k=pow(p.x*2.,6.)+pow(p.y*2.,2.);
 gl_FragColor=vec4(.28,.095,.035,opacity*pow(max(0.,1.-k),softness));}`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(), m);
  parent.add(mesh);
  return mesh;
}
export function binding(parent: T.Group, covers: T.Material[]) {
  const root = new T.Group(),
    hinge = new T.Group(),
    pop = new T.Group();
  parent.add(root);
  root.add(hinge, pop);
  const paper = leaf(0xffefd7),
    edge = leaf(0xe8c69f),
    print = leaf(0xffefd7, true),
    cloth = stock(0xc71c09, true);
  const boards = [0, 1].map(() => {
    const pivot = new T.Group();
    hinge.add(pivot);
    const board = new T.Mesh(
      new RoundedBoxGeometry(1, 4 / 3, 0.024, 2, 0.011),
      cloth,
    );
    board.castShadow = board.receiveShadow = true;
    board.position.x = 0.5;
    pivot.add(board);
    return pivot;
  });
  const front = new T.Mesh(new T.PlaneGeometry(0.995, 1.329), covers[0]);
  front.position.set(0.5, 0, 0.01235);
  boards[0].add(front);
  const lining = new T.Mesh(new T.PlaneGeometry(0.991, 1.322), linings[0]);
  lining.position.set(0.5, 0, -0.0124);
  lining.rotation.y = PI;
  boards[0].add(lining);
  const spine = new T.Mesh(
    new T.CylinderGeometry(0.061, 0.061, 1.327, 30),
    cloth,
  );
  hinge.add(spine);
  const pages = Array.from({ length: 22 }, (_, i) => {
    const geo = new T.PlaneGeometry(1, 1.28, segments, rows);
    const m = new T.Mesh(geo, i % 3 === 1 ? edge : paper);
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    hinge.add(m);
    return m;
  });
  const worlds = builders.map((build) => {
    const g = new T.Group();
    pop.add(g);
    return { g, step: build(g) };
  });
  const ambient = contact(parent, 0.26, 3),
    tight = contact(parent, 0.51, 1.55);
  let cached = -1;
  function turnLeaves(open: number) {
    if (open === cached) return;
    cached = open;
    // Integrate a tangent along each sheet. Its arc length stays constant as
    // the fore-edge trails the spine. The outer corner follows a little later.
    pages.forEach((page, i) => {
      const geo = page.geometry,
        pos = geo.attributes.position;
      const left = i < 11,
        depth = Math.min(i, 21 - i) / 10;
      const stack = 0.018 + 0.099 * depth;
      for (let row = 0; row <= rows; row++) {
        const f = row / rows;
        const turn = left
          ? ease((open - 0.388 - 0.013 * i - 0.022 * f) / 0.209)
          : 0;
        const moving = sin(turn * PI);
        const settle = left ? turn : ease(open / 0.43);
        let x = 0,
          z = mix(0.044 - i * 0.0042, stack, settle);
        for (let j = 0; j <= segments; j++) {
          const u = j / segments;
          if (j) {
            const v = (j - 0.5) / segments;
            const bow =
              (0.021 + 0.192 * depth) * cos(PI * v) +
              0.19 * depth * Math.exp(-v * 15) +
              0.033 * sin(2 * PI * v + 0.22 * i);
            const wave =
              0.91 * moving * (1 - 2 * v) + 0.095 * moving * (f - 0.5);
            const angle = turn * PI + wave + bow * settle * (left ? -1 : 1);
            const step = (0.974 - 0.007 * depth) / segments;
            x += step * cos(angle);
            z += step * sin(angle);
          }
          pos.setXYZ(
            row * (segments + 1) + j,
            x,
            (0.5 - f) * 1.292,
            z + 0.008 * moving * sin(PI * u) * cos(PI * f),
          );
        }
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
  }
  return (
    id: number,
    a: number,
    t: number,
    w: number,
    h: number,
    x: number,
    y: number,
    bw: number,
    mob: boolean,
    mx: number,
    my: number,
    strength: number,
  ) => {
    root.visible = ambient.visible = tight.visible = a > 0.00001;
    if (!root.visible) return;
    const side = id % 2 ? -1 : 1;
    const focus = ease(a / 0.48),
      open = ease((a - 0.09) / 0.843);
    const cover =
      0.945 * ease(open / 0.356) + 0.055 * ease((open - 0.425) / 0.155);
    const popStart = id === 3 ? 0.638 : 0.724;
    const rise = ease((open - popStart) / (1 - popStart));
    const closeup = ease((a - 0.16) / 0.32) * (1 - ease((a - 0.53) / 0.41));
    const overhead = id === 3 ? ease((open - 0.711) / 0.289) : 0;
    const width = mix(
      bw,
      Math.min(w * (mob ? 0.413 : 0.247), h * (mob ? 0.215 : 0.465)),
      focus,
    );
    const tx =
      mix(x, mob ? 0 : side * w * 0.219, focus) -
      closeup * w * (mob ? 0 : 0.12) * side;
    const ty =
      mix(
        y,
        h * ((mob ? 0.166 : -0.153) + (mob ? 0.09 : 0.115) * overhead),
        focus,
      ) -
      h * closeup * (mob ? 0.036 : 0.068);
    const tilt =
      focus *
      (-1.207 +
        0.84 * overhead +
        0.122 * closeup +
        0.022 * sin(t * 0.49) +
        0.042 * strength * Math.tanh((my / h) * 3));
    const yaw =
      focus *
      (-0.106 * side +
        0.205 * closeup +
        0.05 * sin(t * 0.55) +
        0.075 * strength * Math.tanh(((mx - tx) / w) * 3));
    const size = width * (1 + closeup * (mob ? 0.27 : 0.545));
    root.position.set(tx, ty, 1);
    root.rotation.set(0, yaw, 0.148 * closeup, "ZYX");
    root.scale.setScalar(size);
    hinge.rotation.x = tilt;
    hinge.position.x = -0.5 * (1 - cover);
    spine.position.z = 0.004 * cover;
    spine.scale.z = 1 - 0.63 * cover;
    boards[0].position.z = 0.056 * (1 - cover);
    boards[1].position.z = -0.056 * (1 - open);
    boards[0].rotation.y = -PI * cover;
    front.material = covers[id];
    lining.material = linings[id];
    for (const i of [10, 11]) pages[i].material = id === 2 ? print : paper;
    turnLeaves(open);
    pop.visible = rise > 0.0001;
    pop.position.set(0, -0.125 * sin(tilt), 0.125 * cos(tilt));
    pop.rotation.x = tilt + PI / 2;
    const spread = id % 2 === 0 ? ease(rise / 0.122) : Math.sqrt(rise);
    pop.scale.set(
      0.37 * (id === 3 ? 1 : spread),
      0.37 * (id === 3 ? 1 : rise),
      0.37 * (id === 3 ? 1 : spread),
    );
    worlds.forEach(({ g, step }, i) => {
      g.visible = i === id;
      if (g.visible && pop.visible) step(t, rise);
    });
    const ground = ty - size * mix(0.67, 0.666 * cos(tilt) + 0.024, focus);
    ambient.position.set(tx + 0.025 * size, ground + 0.036 * size, -7);
    ambient.scale.set(
      size * (1.64 + 1.53 * cover),
      size * (0.3 + 0.38 * focus),
      1,
    );
    tight.position.set(tx, ground, -6.97);
    tight.scale.set(
      size * (1.16 + 1.12 * cover),
      size * (0.076 + 0.074 * focus),
      1,
    );
    tight.material.uniforms.opacity.value = 0.49 * (1 - closeup);
  };
}
