import * as T from "three";
const { sin, cos, PI } = Math;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => {
  n = clamp(n);
  return n * n * (3 - 2 * n);
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const red = new T.MeshStandardMaterial({ color: 0xf12c10, side: T.DoubleSide });
const dark = new T.MeshStandardMaterial({ color: 0x121110, roughness: 0.57 });
const ivory = new T.MeshStandardMaterial({
  color: 0xffefdb,
  side: T.DoubleSide,
});
const plane = new T.PlaneGeometry(),
  box = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 48, 32);
const covers = [0, 1, 2, 3].map((i) => {
  const tex = new T.TextureLoader().load("/cover" + i + ".svg", () =>
    window.dispatchEvent(new Event("resize")),
  );
  tex.colorSpace = T.SRGBColorSpace;
  return new T.MeshBasicMaterial({ map: tex, side: T.FrontSide });
});
function mesh(
  group: T.Object3D,
  geo: T.BufferGeometry,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  const o = new T.Mesh(geo, material);
  o.position.set(x, y, z);
  group.add(o);
  return o;
}
function block(
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  m: T.Material = red,
) {
  const o = mesh(g, box, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function shadow(g: T.Object3D, w: number, h: number) {
  const o = mesh(
    g,
    plane,
    new T.ShaderMaterial({
      uniforms: { opacity: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "uniform float opacity;varying vec2 v;void main(){vec2 d=v-.5;gl_FragColor=vec4(.27,.06,.01,.48*opacity*exp(-dot(d,d)*16.)*(1.-smoothstep(.36,.5,length(d))));}",
    }),
  );
  o.position.z = -8;
  o.scale.set(w, h, 1);
  return o;
}
type Paint = (
  w: number,
  h: number,
  t: number,
  p: number,
  mx: number,
  my: number,
  strength: number,
) => void;
function sculpture(g: T.Group, end = false): Paint {
  const n = 80;
  // Whole fin pitches are interchangeable while the ring is closed.
  // Hold the phase on scroll so every fin keeps its assigned book.
  const pitch = (2 * PI) / n;
  let spin = 0,
    lastTime = 0,
    roll = 0;
  const pose = new T.Quaternion(),
    axis = new T.Vector3();
  const geo = new T.PlaneGeometry(1, 1, 12, 12);
  const pos = geo.attributes.position;
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k),
      y = pos.getY(k);
    pos.setXYZ(
      k,
      x * (1 - 0.26 * y * y),
      y * (1 - 0.2 * x * x),
      0.29 * x * y + 0.41 * x * x + 0.13 * y * y,
    );
  }
  geo.computeVertexNormals();
  const paper = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { fold: { value: 0 } },
    vertexShader: `
 varying vec2 v; varying vec3 N; varying vec3 P; uniform float fold;
 void main(){v=uv;N=normalize(mat3(instanceMatrix)*normal);vec3 sheet=position;sheet.xy=mix(sheet.xy,uv-.5,fold);vec4 q=instanceMatrix*vec4(sheet,1.);P=q.xyz;gl_Position=projectionMatrix*modelViewMatrix*q;}`,
    fragmentShader: `
 varying vec2 v;
 varying vec3 N;
 varying vec3 P;
 uniform float fold;
 float seed(vec2 p) {return fract(52.982*fract(dot(p, vec2(.06711056,.00583715))));}
 float pulp(vec2 p){
   vec2 f=fract(p),i=floor(p);
   f=f*f*(3.-2.*f);
   return mix(mix(seed(i),seed(i+vec2(1.,0.)),f.x),
              mix(seed(i+vec2(0.,1.)),seed(i+vec2(1.)),f.x),f.y)-.5;
 }
 void main(){
   vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
   float key=dot(n,normalize(vec3(.53,1.,.28)))*.5+.5;
   float rim=2.*max(abs(v.x-.5),abs(v.y-.5));
   float edge=1.-smoothstep(.0,max(.009,fwidth(rim)*1.3),1.-rim);
   float fiber=pulp(v*vec2(58.,148.))*.055+pulp(v*vec2(220.,134.))*.1;
   float occlusion=smoothstep(.48,1.,rim);
   float shade=clamp(.045+.33*key+.41*occlusion+.089*P.y+.058*P.z,0.,1.);
   vec3 c=mix(vec3(.23,.008,.002),vec3(.96,.093,.033),smoothstep(.015,.82,shade));
   c+=vec3(.085,.116,.061)*smoothstep(.69,1.,shade);
   c+=vec3(.17,.12,.068)*edge*(.5+key);
   c=mix(c,vec3(.99,.896,.78)*(.81+.19*key)+.075*edge,fold);
   gl_FragColor=vec4(c+fiber,1.);
 }`,
  });
  const fins = new T.InstancedMesh(geo, paper, n);
  fins.frustumCulled = false;
  g.add(fins);
  // Project the same fin vertices onto the cream ground from the upper right.
  const shade = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: { base: { value: 0 }, soft: { value: 0 } },
    vertexShader: `uniform float base;varying float y;
      void main(){vec3 q=(instanceMatrix*vec4(position,1.)).xyz;
      y=max(0.,q.y-base);q.x-=.67*y;q.y=base-.155*q.z+.054*y;q.z=-7.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
    fragmentShader: `uniform float soft; varying float y;
    void main(){gl_FragColor=vec4(.255,.035,.01,soft*(.019+.078*exp(-y*.82)));}`,
  });
  const projection = new T.InstancedMesh(geo, shade, n);
  projection.instanceMatrix = fins.instanceMatrix;
  projection.frustumCulled = false;
  g.add(projection);

  const o = new T.Object3D(),
    s = shadow(g, 10, 1.55),
    ball = mesh(g, sphere, dark);
  const cards = covers.map((m) => mesh(g, plane, m));
  const shadows = cards.map(() => shadow(g, 4, 0.4));
  return (w, h, t, p, mx, my, strength) => {
    const dt = Math.min(0.06, Math.max(0, t - lastTime));
    lastTime = t;
    if (p === 0) {
      spin = (spin + dt * 0.115) % pitch;
      roll += dt * 0.34;
    }
    const mob = innerWidth <= innerHeight,
      radius = end
        ? Math.min(w * 0.199, h * 0.28)
        : mob
          ? Math.min(w * 0.295, h * 0.13)
          : Math.min(w * 0.166, h * 0.309);
    const r = radius,
      cx = end ? 0 : mob ? 0 : w * (0.262 - 0.019 * ease((p - 0.17) / 0.19)),
      cy = end ? 0 : mob ? -h * 0.151 : h * 0.039;
    const twist = ease(p / 0.62),
      split = ease((p - 0.49) / 0.49);
    const stacked = mob && innerWidth <= 760;
    const bw = Math.min(
        w * (stacked ? 0.295 : 0.168),
        h * (stacked ? 0.213 : 0.404),
      ),
      bh = (bw * 4) / 3;
    const center = (j: number) => [
      stacked ? ((j % 2) - 0.5) * w * 0.45 : (j - 1.5) * w * 0.235,
      stacked ? (j < 2 ? 0.17 : -0.15) * h : -h * 0.039,
    ];
    const dx = (mx - cx) / r,
      dy = (my - cy) / r;
    const influence =
      ease(1 - Math.hypot(dx, dy) / 2.45) * (1 - twist) * strength;
    const lean = 0.34 + 0.062 * sin(roll) + 0.135 * dx * influence;
    const tilt = -0.9 + 0.135 * dy * influence + 0.025 * cos(roll);
    const pointerAngle = Math.atan2(
      (dy * cos(lean) - dx * sin(lean)) / cos(tilt),
      dx * cos(lean) + dy * sin(lean),
    );
    pose.setFromEuler(new T.Euler(tilt, 0, lean, "ZXY"));
    let bottom = Infinity;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1),
        j = Math.floor(i / 20),
        v = (i % 20) / 19;
      const a = ((i - n / 2) * pitch + spin) * (1 - twist);
      const fan =
        Math.exp(-8 * (1 - cos(pointerAngle - a))) *
        influence *
        ease(Math.hypot(dx, dy) / 0.45);
      const theta = a + 0.34 * fan * sin(a - pointerAngle);
      axis
        .set(cos(theta), sin(theta), 0)
        .applyQuaternion(pose)
        .multiplyScalar(r * (1 + 0.105 * fan));
      const [tx, ty] = center(j);
      const px = mix(cx + axis.x, (u - 0.5) * w * 0.91, twist);
      const py = mix(
        cy + axis.y,
        0.09 * h * sin(u * 6.28 - p * 7.4 + 0.15 * sin(t)),
        twist,
      );
      o.position.set(
        mix(px, tx + (v - 0.5) * bw * 0.09, split),
        mix(py, ty + (v - 0.5) * bh * 0.027, split),
        mix(axis.z * (1 - twist), v * 0.34, split),
      );
      o.rotation.set(0, 0, 0);
      o.rotateZ(lean * (1 - twist));
      o.rotateX(tilt * (1 - twist));
      o.rotateZ(theta);
      o.rotateY((0.64 + fan * 0.38) * (1 - twist) - 1.2 * twist * (1 - split));
      o.rotateX(-PI * 0.5 * (1 - twist));
      o.rotateZ(
        (theta * 0.5 + 0.84 + 0.25 * sin(roll) + twist * 0.55) * (1 - twist),
      );
      const size = (1 + 0.055 * fan) * (1 - twist) + twist;
      o.scale.set(
        mix(r * 0.89 * size, bw, split),
        mix(r * 0.84 * size, bh, split),
        r * (1 - split) + 0.001,
      );
      o.updateMatrix();
      o.matrix.elements[0] *= 1 + 0.24 * (1 - twist);
      o.matrix.elements[4] *= 1 + 0.24 * (1 - twist);
      const m = o.matrix.elements;
      bottom = Math.min(
        bottom,
        m[13] - 0.47 * (Math.abs(m[1]) + Math.abs(m[5])),
      );
      fins.setMatrixAt(i, o.matrix);
    }
    fins.instanceMatrix.needsUpdate = true;
    paper.uniforms.fold.value = ease((split - 0.55) * 3);
    shade.uniforms.base.value = mix(bottom + 0.05 * r, -h * 0.27, twist);
    shade.uniforms.soft.value = 1 - split;
    s.visible = split < 0.98;
    (s.material as T.ShaderMaterial).uniforms.opacity.value =
      1 - ease((split - 0.24) / 0.74);
    s.position.set(
      mix(cx - r * 0.22, 0, twist),
      mix(bottom + 0.02 * r, -h * 0.32, twist),
      -8,
    );
    s.scale.set(mix(r * 4.2, w, twist), r * 0.55, 1);
    ball.visible = p < 0.95;
    ball.scale.setScalar((r * 0.082 + 0.055 * sin(p * PI)) * (1 - split));
    ball.position.set(
      mix(cx + r * 0.15 * cos(t * 0.83), -0.38 * w, twist),
      cy + 0.05 * r * sin(t * 0.83) + sin(p * PI) * h * 0.31,
      5,
    );
    cards.forEach((c, j) => {
      const [x, y] = center(j),
        a = ease((split - 0.72 - j * 0.032) * 5.5);
      c.visible = shadows[j].visible = a > 0.001;
      const hinge = -1.565 * (1 - a);
      c.position.set(
        x + bw * 0.5 * (cos(hinge) - 1),
        y,
        0.38 - bw * 0.5 * sin(hinge),
      );
      c.rotation.y = hinge;
      c.scale.set(bw, bh, 1);
      shadows[j].position.set(x - 0.04 * bw, y - bh * 0.51, -7);
      shadows[j].scale.set(1.45 * bw, 0.27 * bw * a, 1);
    });
  };
}
function book(g: T.Group, k: number): Paint {
  const base = new T.Group(),
    pop = new T.Group();
  g.add(base, pop);
  const pages = Array.from({ length: 20 }, (_, i) => {
    const page = new T.Group();
    base.add(page);
    const cover = i === 0 || i === 19;
    block(page, 1.35, 0, 0, 2.7, 3.6, 0.014, cover ? red : ivory);
    if (i === 0)
      mesh(page, plane, covers[k], 1.35, 0, 0.01).scale.set(2.7, 3.6, 1);
    return page;
  });
  const sh = shadow(g, 8, 1.8);
  const move: ((t: number) => void)[] = [];
  if (k === 0) {
    block(pop, -0.6, 0.18, 0, 3.15, 0.22, 0.64);
    block(pop, -0.6, 1.73, 0, 3.1, 0.19, 0.5);
    for (let i = 0; i < 5; i++)
      block(pop, -1.8 + i * 0.6, 0.95, 0, 0.32, 1.5, 0.36);
    for (const j of [-1, 1])
      block(pop, -0.6 + j * 0.73, 2.12, 0, 1.72, 0.15, 0.34).rotation.z =
        -j * 0.43;
    block(pop, 1.32, 1, 0.36, 1.64, 2.2, 0.13, red);
    block(pop, 1.32, 1, 0.46, 1.5, 2.06, 0.09, ivory);
    for (let i = 0; i < 4; i++) {
      block(pop, 1.51, 0.4 + i * 0.41, 0.56, 0.78, 0.047, 0.04, dark);
      block(pop, 0.92, 0.4 + i * 0.41, 0.56, 0.22, 0.062, 0.04).rotation.z =
        0.85;
      block(pop, 0.81, 0.36 + i * 0.41, 0.56, 0.12, 0.062, 0.04).rotation.z =
        -0.76;
    }
  } else if (k === 1) {
    block(pop, 1.27, 1.28, -0.45, 1.55, 2.55, 0.14);
    block(pop, 1.27, 1.28, -0.34, 1.41, 2.41, 0.1, ivory);
    for (let i = 0; i < 5; i++)
      block(pop, 1.12, 2.24 - 0.21 * i, -0.26, 0.94, 0.053, 0.04, dark);
    for (let i = 0; i < 39; i++) {
      const x = (i - 19) * 0.12;
      const a = block(pop, x, 1, 0.35, 0.082, 1, 0.24);
      move.push(
        (t) =>
          (a.scale.y =
            0.1 +
            2 *
              Math.exp(-((x + 0.5) ** 2) / 1.5) *
              (0.27 + 0.73 * cos(5 * x - t * 2.5) ** 2)),
      );
    }
  } else if (k === 2) {
    for (let i = 0; i < 6; i++)
      mesh(
        pop,
        new T.TorusGeometry(0.28 + i * 0.24, 0.048, 9, 80),
        red,
        0,
        1.43,
        0.08 * i,
      );
    mesh(pop, sphere, dark, 0, 1.43, 0.46).scale.setScalar(0.18);
    const rotor = new T.Group();
    pop.add(rotor);
    rotor.position.set(0, 1.43, 0.48);
    for (let i = 0; i < 5; i++) {
      const a = i * PI * 0.4;
      mesh(
        rotor,
        sphere,
        dark,
        1.36 * cos(a),
        1.36 * sin(a),
        0,
      ).scale.setScalar(0.105);
      block(
        rotor,
        0.68 * cos(a),
        0.68 * sin(a),
        0,
        1.36,
        0.018,
        0.02,
        dark,
      ).rotation.z = a;
    }
    move.push((t) => (rotor.rotation.z = t * 0.41));
  } else {
    for (let j = 0; j < 3; j++)
      for (let l = 0; l < 6; l++) {
        const m = mesh(
          pop,
          new T.PlaneGeometry(4.65, 0.032, 80, 1),
          j === 1 ? dark : red,
          0,
          0.46 + j * 0.78 + l * 0.058,
          0.6 - j * 0.6 - l * 0.08,
        );
        const pos = m.geometry.attributes.position;
        move.push((t) => {
          for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            pos.setY(
              i,
              (i < 81 ? 0.019 : -0.019) +
                (0.13 + 0.04 * l) *
                  sin(x * 3.7 + j * 2 + t * 2) *
                  cos(0.66 * x) ** 2,
            );
          }
          pos.needsUpdate = true;
        });
      }
  }
  return (w, h, t, p) => {
    const a = ease((p - 0.02) / 0.62),
      b = ease((p - 0.32) / 0.52);
    const scale = Math.min(w / 6.6, h / 5.85);
    base.scale.setScalar(scale);
    base.rotation.x = -1.18 * a;
    base.rotation.y = -0.28 * (1 - a);
    base.position.set(-1.31 * scale * (1 - a), -0.9 * scale * a, 0);
    pages.forEach((page, i) => {
      const v = i / 19;
      page.rotation.y =
        -(i < 10 ? PI : 0) * a +
        sin(PI * a) * 0.85 * (v - 0.5) +
        0.28 * a * (v - 0.5);
      page.position.z =
        0.4 * (0.5 - v) * (1 - a) + 0.36 * Math.min(v, 1 - v) * a;
    });
    pop.scale.set(scale, b * scale, scale);
    pop.position.set(0, -0.89 * scale, 0.6);
    pop.rotation.y = sin(t * 0.6) * 0.19;
    pop.visible = b > 0.001;
    sh.position.y = -1.88 * scale;
    sh.scale.set((5 + 3 * a) * scale, 1.16 * scale, 1);
    move.forEach((f) => f(t));
  };
}
function other(g: T.Group, type: string): Paint {
  const group = new T.Group();
  g.add(group);
  const ball = mesh(group, sphere, dark);
  ball.scale.setScalar(0.16);
  if (type === "head") {
    const shape = new T.Shape();
    shape.moveTo(-1.35, -2.2);
    shape.lineTo(-0.56, -1.7);
    shape.lineTo(-0.53, -1.2);
    shape.lineTo(-1.25, -1.24);
    shape.quadraticCurveTo(-1.54, -1.23, -1.32, -0.88);
    for (const [x, y] of [
      [-1.5, -0.71],
      [-1.4, -0.64],
      [-1.54, -0.54],
      [-1.46, -0.35],
      [-1.78, -0.24],
      [-1.38, 0.45],
      [-1.46, 0.58],
    ])
      shape.lineTo(x, y);
    shape.bezierCurveTo(-1.3, 3.07, 2.4, 2.58, 1.7, 0.12);
    shape.bezierCurveTo(1.39, -0.86, 0.51, -1, 1.77, -2.2);
    shape.closePath();
    const geometry = new T.ExtrudeGeometry(shape, {
      depth: 0.022,
      bevelSegments: 2,
      bevelSize: 0.012,
      bevelThickness: 0.011,
    });
    const head = new T.Group();
    group.add(head);
    for (let i = -8; i <= 8; i++) {
      const layer = mesh(head, geometry, red, 0, -i * i * 0.004, i * 0.19);
      layer.scale.set(1 - i * i * 0.003, 1 - i * i * 0.002, 1);
    }
    head.rotation.y = 0.81;
  } else if (type === "orb") {
    mesh(group, sphere, dark).scale.setScalar(1.74);
  }
  if (type === "fold") {
    ball.visible = false;
    for (let i = 0; i < 10; i++) {
      const a = mesh(group, plane, red, (i - 4.5) * 0.51, 0, 0);
      a.scale.set(1, 1.75, 1);
      a.rotation.y = (i % 2 ? 1 : -1) * Math.acos(0.51);
    }
  } else {
    const ring = mesh(
      group,
      new T.TorusGeometry(2.75, type === "head" ? 0.009 : 0.05, 12, 128),
      type === "head" ? dark : red,
    );
    ring.rotation.order = "ZXY";
    ring.rotation.z = 0.28;
    ring.rotation.x = 1.36;
  }
  shadow(group, 6.4, 0.94).position.y = type === "fold" ? -1.16 : -2.16;
  return (w, h, t) => {
    group.scale.setScalar(
      Math.min(w / 6.1, h / (type === "fold" ? 3.15 : 5.32)),
    );
    ball.position.set(
      2.68 * cos(t),
      0.76 * cos(t) + 0.54 * sin(t),
      2.71 * sin(t),
    );
    group.rotation.y = 0.1 * sin(t * 0.66);
    if (type === "fold") {
      group.rotation.x = 0.42;
      group.scale.x *= 0.9 + 0.1 * sin(t);
    }
  };
}
export function start() {
  const heroCanvas =
    document.querySelector<HTMLCanvasElement>('[data-art="hero"]')!;
  const heroRenderer = new T.WebGLRenderer({
    canvas: heroCanvas,
    alpha: true,
    antialias: true,
  });
  const sharedRenderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  const s = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 80);
  cam.position.z = 30;
  const sun = new T.DirectionalLight(0xfff5e5, 2.55);
  sun.position.set(-3, 6, 4);
  s.add(new T.HemisphereLight(0xfff3eb, 0xffdaca, 1.26), sun);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let x = -9999,
    y = -9999,
    px = x,
    py = y,
    pointerGain = 0,
    inside = false;
  function leave() {
    inside = false;
  }
  document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  window.addEventListener("pointerup", (e) => {
    if (e.pointerType !== "mouse") leave();
  });
  window.addEventListener("pointermove", (e) => {
    inside = true;
    x = e.clientX;
    y = e.clientY;
    if (px === -9999) {
      px = x;
      py = y;
    }
  });
  const elements = Array.from(
    document.querySelectorAll<HTMLCanvasElement>("[data-art]"),
  ).map((canvas) => {
    const group = new T.Group(),
      type = canvas.dataset.art!,
      context = canvas === heroCanvas ? null : canvas.getContext("2d")!;
    const paint =
      type === "hero" || type === "end"
        ? sculpture(group, type === "end")
        : type.startsWith("book")
          ? book(group, +type.slice(-1))
          : other(group, type);
    return { canvas, group, paint, context, type };
  });
  let scrollPose = -1;
  let last = -1,
    dirty = true;
  addEventListener("scroll", () => (dirty = true), { passive: true });
  addEventListener("resize", () => (dirty = true));
  reduce.addEventListener("change", () => (dirty = true));
  function frame(ms: number) {
    requestAnimationFrame(frame);
    if (document.hidden || (!dirty && (reduce.matches || ms - last < 16)))
      return;
    const delta = Math.min(80, Math.max(1, ms - last));
    last = ms;
    dirty = false;
    const response = 1 - Math.exp(-delta / 110);
    pointerGain += (Number(inside) - pointerGain) * response;
    px += (x - px) * response;
    py += (y - py) * response;
    for (const { canvas, context, type, group, paint } of elements) {
      const renderer = canvas === heroCanvas ? heroRenderer : sharedRenderer;
      const r = canvas.getBoundingClientRect();
      if (r.top >= innerHeight || r.bottom <= 0 || !r.width || !r.height)
        continue;
      const h = 10,
        w = (h * r.width) / r.height;
      const ratio = Math.min(devicePixelRatio, 1.6, 1800 / r.width);
      const W = Math.round(r.width * ratio),
        H = Math.round(r.height * ratio);
      if (context && (canvas.width !== W || canvas.height !== H)) {
        canvas.width = W;
        canvas.height = H;
      }
      if (renderer.domElement.width !== W || renderer.domElement.height !== H)
        renderer.setSize(W, H, false);
      cam.left = -w / 2;
      cam.right = w / 2;
      cam.updateProjectionMatrix();
      let p = clamp(
        (innerHeight - r.top) / (innerHeight * 0.53 + r.height * 0.24),
      );
      if (type === "hero") {
        const stage = canvas.closest<HTMLElement>(".stage")!,
          root = stage.parentElement!;
        p = clamp(
          (stage.getBoundingClientRect().top -
            root.getBoundingClientRect().top) /
            (root.offsetHeight - stage.offsetHeight),
        );
        if (reduce.matches) p = +(p > 0.5);
        if (scrollPose < 0 || reduce.matches) scrollPose = p;
        scrollPose += (p - scrollPose) * (1 - Math.exp(-delta / 83));
        if (Math.abs(scrollPose - p) < 0.0003) scrollPose = p;
        p = scrollPose;
        stage.style.setProperty("--intro", String(1 - ease(p * 3.8)));
        stage.style.setProperty("--rise", -p * 45 + "vh");
        stage.style.setProperty("--shelf", String(ease((p - 0.81) / 0.16)));
        stage.classList.toggle("unfolded", p > 0.27);
        stage.classList.toggle("shelved", p > 0.95);
      } else if (type === "end") p = 1 - ease(p);
      if (reduce.matches && type !== "hero") p = type === "end" ? 0 : 1;
      paint(
        w,
        h,
        reduce.matches ? 0 : ms / 1000,
        p,
        reduce.matches ? -9999 : ((px - r.left) * w) / r.width - w / 2,
        h / 2 - ((py - r.top) * h) / r.height,
        reduce.matches ? 0 : pointerGain,
      );

      s.add(group);
      renderer.render(s, cam);
      s.remove(group);
      context?.clearRect(0, 0, W, H);
      context?.drawImage(renderer.domElement, 0, 0);
    }
  }
  frame(0);
}
