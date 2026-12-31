import * as T from "three";
import { projects } from "./content";

// Fixed seed and sheet-space fibres keep the grain attached during a turn.
let seed = 102;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function surface(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d")!;
}
function map(c: CanvasRenderingContext2D) {
  const t = new T.CanvasTexture(c.canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const fibres = surface(512, 512);
const img = fibres.createImageData(512, 512);
for (let i = 0; i < img.data.length; i += 4) {
  const value = 216 + 39 * (random() + random() - 1);
  img.data.set([value, value, value, 255], i);
}
fibres.putImageData(img, 0, 0);
for (let i = 0; i < 28000; i++) {
  const x = random() * 512,
    y = random() * 512,
    a = random() * Math.PI;
  fibres.strokeStyle = i % 2 ? "#fff6" : "#56322029";
  fibres.lineWidth = 0.28 + random() * 0.73;
  fibres.beginPath();
  fibres.moveTo(x, y);
  fibres.lineTo(x + 6 * Math.cos(a), y + 3 * Math.sin(a));
  fibres.stroke();
}
const bump = new T.CanvasTexture(fibres.canvas);
bump.wrapS = bump.wrapT = T.RepeatWrapping;
bump.repeat.set(1.8, 2.4);
export function stock(color: number, cloth = false) {
  const m = new T.MeshStandardMaterial({
    color,
    side: T.DoubleSide,
    roughness: 0.94,
    bumpMap: bump,
    bumpScale: cloth ? 0.028 : 0.008,
  });
  return m;
}
export const linings = projects.map(({ name }) => {
  const c = surface(768, 1024);
  c.fillStyle = "#a80e05";
  c.fillRect(0, 0, 768, 1024);
  c.globalCompositeOperation = "overlay";
  c.globalAlpha = 0.57;
  c.drawImage(fibres.canvas, 0, 0, 768, 1024);
  c.globalAlpha = 0.8;
  c.globalCompositeOperation = "multiply";
  c.drawImage(fibres.canvas, 0, 0, 768, 1024);
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  const edge = c.createLinearGradient(680, 0, 768, 0);
  edge.addColorStop(0, "#66090000");
  edge.addColorStop(0.67, "#5e00004d");
  edge.addColorStop(1, "#360500be");
  c.fillStyle = edge;
  c.fillRect(680, 0, 88, 1024);
  c.strokeStyle = "#850f0970";
  c.lineWidth = 3;
  c.strokeRect(35, 35, 665, 954);
  c.textAlign = "center";
  c.font = "900 135px Arial";
  for (const [color, offset] of [
    ["#ff7d50", 4],
    ["#650c02", -3],
    ["#9e1507", 0],
  ] as const) {
    c.fillStyle = color;
    c.fillText(name, 366, 455 + offset, 590);
  }
  const m = stock(0xffeee6, true);
  m.map = map(c);
  m.side = T.FrontSide;
  return m;
});
function streets() {
  const c = surface(1024, 1024);
  c.fillStyle = "#fff8ee";
  c.fillRect(0, 0, 1024, 1024);
  c.translate(512, 512);
  c.rotate(-0.24);
  for (let y = -810; y < 810; y += 110)
    for (let x = -810; x < 810; x += 160) {
      const w = 59 + random() * 49;
      for (const [left, len] of [
        [x, w],
        [x + w + 5, 140 - w],
      ]) {
        c.lineWidth = 2;
        c.strokeStyle = "#b37c5873";
        c.strokeRect(left, y, len, 91);
        c.fillStyle = "#cc875522";
        c.fillRect(left + 6, y + 6, len - 14, 44);
        c.strokeRect(left + 5, y + 61, len - 12, 21);
      }
    }
  c.strokeStyle = "#fe4225";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-720, 214);
  c.lineTo(-187, 214);
  c.lineTo(-187, -147);
  c.lineTo(280, -147);
  c.lineTo(280, -626);
  c.stroke();
  return map(c);
}
export const streetPlan = streets();
export function leaf(tint: number, printed = false) {
  const m = stock(tint);
  if (printed) m.map = streetPlan;
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `
 #include <color_fragment>
 vec2 st=vBumpMapUv/vec2(1.8,2.4);
 float fiber=texture2D(bumpMap,vBumpMapUv).r-.84;
 float gutter=1.-smoothstep(.0,.175,st.x);
 float rim=smoothstep(.97,1.,max(st.x,abs(st.y-.5)*2.));
 diffuseColor.rgb*=(1.+.86*fiber)*(1.-gutter*vec3(.21,.29,.38)-rim*vec3(.04,.09,.14));
 `,
    );
  };
  return m;
}
