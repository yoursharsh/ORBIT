import * as T from "three";
import { builders } from "./worlds";
const { sin, cos, PI } = Math;
const mix = (x: number, y: number, t: number) => x + (y - x) * t;
function smooth(x: number) {
  x = Math.min(1, Math.max(0, x));
  return x * x * (3 - 2 * x);
}
export function binding(
  parent: T.Group,
  covers: T.Material[],
  red: T.Material,
) {
  const root = new T.Group(),
    hinge = new T.Group(),
    pop = new T.Group();
  parent.add(root);
  root.add(hinge, pop);
  const paper = new T.MeshStandardMaterial({
    color: 0xfff0d9,
    roughness: 1,
    side: T.DoubleSide,
  });
  const edge = new T.MeshStandardMaterial({
    color: 0xe6bf98,
    roughness: 1,
    side: T.DoubleSide,
  });
  for (const m of [edge, paper]) {
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
 #include <color_fragment>
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.067,.0058))));
 float crease=.78+.22*smoothstep(0.,.105,vUv.x);
 diffuseColor.rgb*=crease*(.98+.04*grain);
 `,
      );
    };
    Object.assign(m, { defines: { STANDARD: "", USE_UV: "" } });
  }
  // Let a page lift before the final spread settles. The angle is shared with
  // the pop-up so everything stays registered to the hinge as it tilts.
  const pages = Array.from({ length: 24 }, (_, i) => {
    const geo = new T.PlaneGeometry(1, 4 / 3, 24, 1);
    const o = new T.Mesh(
      geo,
      i === 23 || !i ? red : i % 4 === 1 ? edge : paper,
    );
    o.receiveShadow = true;
    o.castShadow = true;
    hinge.add(o);
    o.frustumCulled = false;
    return o;
  });
  const front = new T.Mesh(new T.PlaneGeometry(1, 4 / 3), covers[0]);
  hinge.add(front);
  const worlds = builders.map((build) => {
    const g = new T.Group();
    pop.add(g);
    return { g, step: build(g) };
  });
  const spine = new T.Mesh(new T.BoxGeometry(0.028, 4 / 3, 0.109), red);
  hinge.add(spine);
  const shade = new T.Mesh(
    new T.PlaneGeometry(),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 v;void main(){vec2 q=v-.5;gl_FragColor=vec4(.21,.048,.013,.49*exp(-dot(q,q)*17.));}",
    }),
  );
  parent.add(shade);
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
    root.visible = shade.visible = a > 0.00001;
    if (!root.visible) return;
    const side = id % 2 ? -1 : 1;
    const focus = smooth(a / 0.69),
      open = smooth((a - 0.19) / 0.72),
      rise = smooth((a - 0.53) / 0.43);
    const width = mix(
      bw,
      Math.min(w * (mob ? 0.414 : 0.254), h * (mob ? 0.215 : 0.47)),
      focus,
    );
    const tx = mix(x, mob ? 0 : side * w * 0.226, focus);
    const overhead = id === 3 ? smooth((open - 0.68) / 0.32) : 0;
    const ty = mix(
      y,
      (mob ? h * 0.166 : -h * 0.161) + h * (mob ? 0.09 : 0.11) * overhead,
      focus,
    );
    const tilt =
      focus *
      (-1.15 +
        overhead * 0.8 +
        0.036 * sin(t * 0.64) +
        0.055 * strength * Math.tanh((my / h) * 3));
    const yaw =
      focus *
      (-side * 0.14 +
        0.32 * sin(open * PI) +
        0.067 * sin(t * 0.62) +
        0.1 * strength * Math.tanh(((mx - tx) / w) * 3));
    root.position.set(tx, ty, 1);
    root.rotation.y = yaw;
    root.scale.setScalar(width * (1 + 0.22 * sin(PI * open)));
    hinge.rotation.x = tilt;
    hinge.position.x = -0.5 * (1 - open);
    const turn = smooth(open * 1.14);
    spine.scale.z = 1 + 0.3 * open;
    spine.position.z = 0.018 * open;
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i],
        left = i < 12,
        v = i / 23,
        cover = i === 0 || i === 23;
      const phase = left ? smooth((open - i * 0.031) / (1 - i * 0.031)) : 0;
      const phi = i === 0 ? PI * turn : phase * PI;
      // Curl the leading edge behind the spine and fan the leaves out in order.
      const geo = page.geometry,
        pos = geo.attributes.position;
      const z =
        (0.5 - v) * 0.109 * (1 - open) +
        (0.102 - 0.008 * Math.abs(11.5 - i)) * open;
      for (let n = 0; n < 25; n++) {
        const u = n / 24;
        const curl = cover ? 0 : sin(PI * phase) * 0.124 * sin(PI * u);
        const height =
          (cover ? 0 : (0.065 - 0.0038 * Math.abs(11.5 - i)) * sin(PI * u)) *
          open;
        const px = u * cos(phi) + curl * sin(phi);
        const pz =
          z +
          u * sin(phi) -
          curl * cos(phi) +
          height +
          (cover ? 0 : open * (0.021 * (1 - u) - 0.032 * u * u));
        for (const r of [n, n + 25]) pos.setXYZ(r, px, pos.getY(r), pz);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    }
    front.material = covers[id];
    front.rotation.y = -PI * turn;
    front.position.set(
      0.5 * cos(PI * turn),
      0,
      0.0545 * (1 - open) +
        0.01 * open +
        0.5 * sin(PI * turn) +
        0.002 * cos(PI * turn),
    );
    pop.visible = rise > 0.001;
    pop.position.set(0, 0.143, 0.018);
    pop.rotation.x = tilt + PI / 2;
    pop.scale.set(0.37 * rise, 0.37 * rise, 0.37 * rise);
    worlds.forEach(({ g, step }, i) => {
      g.visible = i === id;
      if (g.visible && pop.visible) step(t, rise);
    });
    shade.position.set(
      tx,
      ty - width * mix(0.67, 0.29 + overhead * 0.31, focus),
      -7,
    );
    shade.scale.set(
      width * (1.6 + 1.42 * focus),
      width * (0.18 + 0.59 * focus),
      1,
    );
  };
}
