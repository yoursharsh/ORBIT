import { binding } from "./binding";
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
  const n = 96;
  const openBook = end ? null : binding(g, covers);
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
  const lift = [0, 0, 0, 0];
  const cards = covers.map((m) => mesh(g, plane, m));
  const shadows = cards.map(() => shadow(g, 4, 0.4));
  return (w, h, t, p, mx, my, strength) => {
    const dt = Math.min(0.06, Math.max(0, t - lastTime));
    lastTime = t;
    if (p === 0) {
      spin = (spin + dt * 0.115) % pitch;
      roll += dt * 0.34;
    }
    const chapter = Math.min(3, Math.max(0, Math.floor((p - 2.2) / 2)));
    const amount = end
      ? 0
      : clamp((1 - Math.abs(p - (3.2 + chapter * 2)) - 0.045) / 0.746);
    p = end ? p : clamp(p / 2.08);
    const mob = innerWidth <= innerHeight,
      radius = end
        ? Math.min(w * 0.199, h * 0.28)
        : mob
          ? Math.min(w * 0.295, h * 0.13)
          : Math.min(w * 0.166, h * 0.309);
    const zoom = ease((p - 0.02) / 0.31) * (1 - ease((p - 0.34) / 0.28));
    const r = radius * (1 + zoom * (mob ? 2.35 : 1.93)),
      cx = end ? 0 : mob ? 0 : w * 0.26 * (1 - ease(p / 0.32)),
      cy = end ? 0 : mob ? -h * 0.151 * (1 - zoom) : h * 0.039;
    const twist = ease((p - 0.365) / 0.35),
      split = ease((p - 0.726) / 0.274);
    const stacked = mob;
    const bw = Math.min(
        w * (stacked ? 0.295 : 0.168),
        h * (stacked ? 0.213 : 0.404),
      ),
      bh = (bw * 4) / 3;
    const center = (j: number) => [
      stacked ? ((j % 2) - 0.5) * w * 0.45 : (j - 1.5) * w * 0.235,
      stacked ? (j < 2 ? 0.17 : -0.15) * h : -h * 0.039,
    ];
    const [bx, by] = center(chapter);
    openBook?.(chapter, amount, t, w, h, bx, by, bw, mob, mx, my, strength);
    if (amount >= 0.68) {
      fins.visible = projection.visible = s.visible = ball.visible = false;
      for (let j = 0; j < 4; j++) {
        cards[j].visible = shadows[j].visible = false;
      }
      return;
    }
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
      const j = Math.floor(i / 24),
        v = (i % 24) / 23;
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
      const fanSpread = (1 - split) * twist;
      const px = mix(cx + axis.x, tx + (v - 0.5) * bw * 0.92, twist);
      const py = mix(
        cy + axis.y,
        ty + bw * (0.43 * sin(v * PI) - 0.1 + 0.09 * cos(j * 2 + p * 5)),
        twist,
      );
      o.position.set(
        mix(px, tx + (v - 0.5) * bw * 0.044, split),
        mix(py, ty + (v - 0.5) * bh * 0.012, split),
        mix(axis.z * (1 - twist), (v - 0.5) * bw * 0.11, split),
      );
      if (amount > 0 && j === chapter) o.position.y = -40;
      else o.position.y -= h * ease(amount / 0.425);
      o.rotation.set(0, 0, 0);
      o.rotateZ(lean * (1 - twist) + 1.3 * (v - 0.5) * fanSpread);
      o.rotateX(tilt * (1 - twist));
      o.rotateZ(theta);
      o.rotateY((0.64 + fan * 0.38) * (1 - twist) - 1.2 * twist * (1 - split));
      o.rotateX(-PI * 0.5 * (1 - twist));
      o.rotateZ(
        (theta * 0.5 + 0.84 + 0.25 * sin(roll) + twist * 0.55) * (1 - twist),
      );
      const size = (1 + 0.055 * fan) * (1 - twist) + twist;
      o.scale.set(
        mix(mix(r * 0.89 * size, bw * 0.76, twist), bw, split),
        mix(mix(r * 0.84 * size, bh * 0.76, twist), bh, split),
        r * (1 - twist) + 0.001,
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
    shade.uniforms.soft.value = (1 - split) * (1 - zoom);
    projection.visible = split < 0.999;
    fins.visible = amount < 0.68;
    s.visible = split < 0.98;
    (s.material as T.ShaderMaterial).uniforms.opacity.value =
      1 - ease((split - 0.24) / 0.74);
    s.position.set(
      mix(cx - r * 0.22, 0, twist),
      mix(bottom + 0.02 * r, -h * 0.32, twist),
      -8,
    );
    s.scale.set(mix(r * 4.2, w, twist), r * 0.55, 1);
    ball.visible = amount < 0.05;
    ball.scale.setScalar(
      (r * 0.082 + 0.055 * sin(p * PI)) * (1 - ease(amount / 0.05)),
    );
    ball.position.set(
      mix(cx + r * 0.15 * cos(t * 0.83), -0.38 * w, twist),
      mix(cy + 0.05 * r * sin(t * 0.83) + twist * h * 0.31, -h * 0.29, split),
      5 + zoom * 9,
    );

    cards.forEach((c, j) => {
      const [x, cy0] = center(j),
        y = cy0 - h * ease(amount / 0.425),
        a = ease((split - 0.72 - j * 0.032) * 5.5);
      c.visible = shadows[j].visible =
        a > 0.001 && !(amount > 0 && j === chapter) && amount < 0.68;
      const hover =
        amount === 0 &&
        a === 1 &&
        Math.abs(mx - x) < bw * 0.62 &&
        Math.abs(my - y) < bh * 0.62
          ? strength
          : 0;
      lift[j] += (hover - lift[j]) * (1 - Math.exp(-dt * 11));
      const hinge = -1.565 * (1 - a) - 0.23 * lift[j] * (1 - ease(amount * 8));
      c.position.set(
        x + bw * 0.5 * (cos(hinge) - 1),
        y,
        bw * 0.068 - bw * 0.5 * sin(hinge),
      );
      c.rotation.y = hinge;
      c.scale.set(bw, bh, 1);
      shadows[j].position.set(x - 0.04 * bw, y - bh * 0.51, -7);
      shadows[j].scale.set(1.45 * bw, 0.27 * bw * a, 1);
    });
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
    const frame = new T.EdgesGeometry(new T.PlaneGeometry(1.37, 1.33));
    const wire = new T.LineBasicMaterial({ color: 0x21130a });
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * 2 * PI;
      const a =
        i < 26 ? mesh(group, plane, red) : new T.LineSegments(frame, wire);
      if (i < 26) a.scale.set(1.37, 1.33, 1);
      else group.add(a);
      a.position.set(1.92 * sin(angle), 0, 1.72 * cos(angle));
      a.rotation.order = "YXZ";
      a.rotation.y = angle + PI * 0.5;
      a.rotation.z = angle * 0.5;
    }
  } else {
    if (type === "orb")
      for (let i = 1; i < 7; i++) {
        const ribbon = mesh(
          group,
          new T.TorusGeometry(2.75 - i * 0.062, 0.023, 7, 112),
          red,
        );
        ribbon.rotation.order = "ZXY";
        ribbon.rotation.z = 0.28;
        ribbon.rotation.x = 1.36 - i * 0.018;
      }
    const ring = mesh(
      group,
      new T.TorusGeometry(2.75, type === "head" ? 0.009 : 0.05, 12, 128),
      type === "head" ? dark : red,
    );
    ring.rotation.order = "ZXY";
    ring.rotation.z = 0.28;
    ring.rotation.x = 1.36;
  }
  const ground = shadow(group, 6.4, 0.94);
  ground.position.y = type === "fold" ? -1.49 : -2.16;
  if (type === "fold") ground.position.z = -2.6;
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
      group.rotation.x = 0.32;
      ground.position.y = -2.1;
      group.rotation.y = 0.18 + 0.25 * sin(t * 0.48);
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
  heroRenderer.shadowMap.enabled = true;
  heroRenderer.shadowMap.type = T.PCFShadowMap;
  const sun = new T.DirectionalLight(0xfff5e5, 2.55);
  sun.position.set(-8, 13, 12);
  sun.castShadow = true;
  const quality = innerWidth > 960 ? 2048 : 1024;
  sun.shadow.mapSize.set(quality, quality);
  sun.shadow.radius = quality / 420;
  Object.assign(sun.shadow.camera, {
    left: -11,
    right: 11,
    bottom: -9,
    top: 9,
    near: 1,
    far: 48,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00019;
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
        : other(group, type);
    return { canvas, group, paint, context, type };
  });
  let scrollPose = -1;
  const stageRoot = document.querySelector<HTMLElement>(".stage")!;
  const chapters = stageRoot.querySelectorAll<HTMLElement>(".chapter");
  const links = stageRoot.querySelectorAll(".strip a");
  const strip = stageRoot.querySelector<HTMLElement>(".strip");
  let flight: {
    from: number;
    to: number;
    start: number;
    duration: number;
  } | null = null;
  const stopFlight = () => {
    flight = null;
  };
  addEventListener("wheel", stopFlight, { passive: true });
  addEventListener("touchstart", stopFlight, { passive: true });
  addEventListener("keydown", stopFlight);
  // The four shelf poses are identical. Travel via the nearest one instead
  // of flipping through unrelated projects when a book is chosen directly.
  document.addEventListener("click", (e) => {
    if (
      !(e instanceof MouseEvent) ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey ||
      e.defaultPrevented
    )
      return;
    const a =
      e.target instanceof Element
        ? e.target.closest<HTMLAnchorElement>("a[href^='#']")
        : null;
    if (!a) return;
    const cue = document.getElementById(a.hash.slice(1));
    if (!cue?.dataset.at || reduce.matches) {
      stopFlight();
      return;
    }
    const to = Number(cue.dataset.at);
    if (
      stageRoot.getBoundingClientRect().bottom < innerHeight - 5 ||
      scrollPose < 0
    )
      return;
    e.preventDefault();
    const from = scrollPose;
    flight = {
      from,
      to,
      start: performance.now(),
      duration:
        (from < 2 ? 2150 : from > 2.4 ? 1380 : 0) + (to > 2.3 ? 2650 : 0),
    };
    if (location.hash !== a.hash) history.pushState(null, "", a.hash);
    cue.scrollIntoView({ behavior: "instant" });
    if (e.detail === 0) {
      stageRoot.tabIndex = -1;
      stageRoot.focus({ preventScroll: true });
    }
  });
  function travel(ms: number) {
    const f = flight!;
    const elapsed = ms - f.start;
    const first = f.duration - (f.to > 2.3 ? 2650 : 0);
    if (elapsed >= f.duration) {
      flight = null;
      return f.to;
    }
    if (elapsed < first) {
      const shelf =
        f.from < 2.2 ? 2.2 : 2.2 + 2 * Math.round((f.from - 2.2) / 2);
      return mix(f.from, shelf, ease(elapsed / first));
    }
    const u = (elapsed - first) / 2650;
    // Slow the camera at the flyleaf without pausing the page turn.
    return f.to - 1 + u + 0.061 * Math.sin(2 * Math.PI * u);
  }
  let last = -1,
    dirty = true;
  addEventListener("scroll", () => (dirty = true), { passive: true });
  addEventListener("resize", () => (dirty = true));
  reduce.addEventListener("change", () => {
    stopFlight();
    dirty = true;
  });
  for (const event of ["click", "input", "timeupdate", "playing", "pause"])
    stageRoot.addEventListener(
      event,
      () => {
        dirty = true;
      },
      true,
    );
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
      const ratio = Math.min(devicePixelRatio, 1.65, 1900 / r.width);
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
        p =
          clamp(
            (stage.getBoundingClientRect().top -
              root.getBoundingClientRect().top) /
              (root.offsetHeight - stage.offsetHeight),
          ) * 10.2;
        if (reduce.matches)
          p =
            p < 1
              ? 0
              : p < 2.48
                ? 2.2
                : Math.min(9.2, 3.2 + 2 * Math.floor((p - 2.48) / 2));
        if (flight && !reduce.matches) p = scrollPose = travel(ms);
        if (scrollPose < 0 || reduce.matches) scrollPose = p;
        scrollPose += (p - scrollPose) * (1 - Math.exp(-delta / 126));
        if (Math.abs(scrollPose - p) < 0.0004) scrollPose = p;
        p = scrollPose;
        stage.style.setProperty("--intro", String(1 - ease(p / 0.41)));
        stage.style.setProperty("--rise", -Math.min(p, 1) * 32 + "vh");
        stage.classList.toggle("unfolded", p > 0.41);
        let active = -1;
        chapters.forEach((el, i) => {
          const dist = Math.abs(p - (3.2 + i * 2));
          const alpha = 1 - ease((dist - 0.255) / (i === 3 ? 0.137 : 0.2));
          el.style.opacity = String(alpha);
          el.style.transform = "translateY(" + (1 - alpha) * 3 + "vh)";
          el.style.visibility = alpha > 0 ? "visible" : "hidden";
          const hidden = alpha < 0.6;
          if (el.inert !== hidden) el.inert = hidden;
          if (alpha > 0.5) active = i;
          const lift =
            ease((0.86 - dist) / 0.16) * (1 - ease((0.657 - dist) / 0.124));
          const cue = el.parentElement?.querySelector<HTMLElement>(
            '[data-opening="' + i + '"]',
          );
          if (cue) cue.style.opacity = String(lift);
        });
        links.forEach((a, i) => a.classList.toggle("red", active === i));
        const shelf =
          ease((p - 1.93) / 0.15) *
          (1 -
            ease(
              (Math.abs(p - 2.2 - 2 * Math.round((p - 2.2) / 2)) - 0.08) / 0.2,
            ));
        stage.style.setProperty("--shelf", String(shelf));
        stage.classList.toggle("shelved", shelf > 0.88);
        const distance =
          p < 2.2 ? 1 : Math.abs(p - (3.2 + 2 * Math.round((p - 3.2) / 2)));
        const opacity =
          1 -
          ease((p - 0.05) / 0.25) +
          ease((p - 1.69) / 0.29) *
            ease((Math.abs(distance - 0.58) - 0.16) / 0.114);
        stage.style.setProperty("--strip", String(opacity));
        if (strip && strip.inert !== opacity < 0.4) strip.inert = opacity < 0.4;
        stage.style.setProperty("--read", (100 * p) / 10.2 + "%");
        heroRenderer.shadowMap.enabled = p > 2.25;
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
