"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { layoutVersion } from "@/components/p/layout";
import { SYMBOL_PATHS, SYMBOL_VIEWBOX } from "@/lib/logo-paths";

/**
 * The first room: real footage of the Himalaya above a sea of cloud, in black and white, played
 * by the scroll: forward as you go down, back as you come up, every frame blended into the next.
 * Over it a little snow falls, and in the open sky hangs the Alro mark as glowing dust; where the
 * pointer rests, flakes come loose and fall away like snow, and the mark fills back in.
 */

export const SCENES = 7;
const FRAMES = 176;
const frameSrc = (i: number) => `/intro/f${String(i + 1).padStart(3, "0")}.webp`;

/** Cloud layers the camera flies into: image, where it sits off-centre, how strong, mirrored or not. */
const CLOUDS: [number, number, number, number, boolean][] = [
  [0, -0.18, 0.12, 0.9, false], [1, 0.22, -0.1, 0.8, false], [2, -0.05, 0.2, 0.85, true], [3, 0.3, 0.05, 0.7, true],
  [4, -0.28, -0.06, 0.75, false], [5, 0.1, -0.2, 0.8, true], [6, 0.0, 0.25, 0.9, false], [7, -0.15, 0.3, 0.7, true],
  [1, 0.26, 0.18, 0.7, true], [3, -0.3, -0.18, 0.65, false],
];

const flakeVert = /* glsl */ `
attribute vec3 seed;
uniform float t;
uniform float px;
varying float vA;
void main() {
  // a box of snow in front of the mark, falling and drifting, wrapping round
  vec3 p = position;
  p.y = mod(p.y - t * (0.18 + seed.x * 0.25) + 3.0, 6.0) - 3.0;
  p.x = mod(p.x + sin(t * 0.5 + seed.y * 6.28) * 0.15 + t * 0.05 + 5.0, 10.0) - 5.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = -mv.z;
  gl_PointSize = px * (1.0 + seed.z * 2.6) * (5.0 / d);
  vA = (0.25 + 0.5 * seed.z) * smoothstep(0.6, 2.0, d);
}`;
const flakeFrag = /* glsl */ `
uniform float fade;
varying float vA;
void main() {
  float a = smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5)) * fade;
  // a cool grey, so the snow shows on a white sky
  gl_FragColor = vec4(vec3(0.5, 0.58, 0.72) * a * vA, a * vA);
}`;

const dustVert = /* glsl */ `
attribute vec3 off;
attribute vec2 sv;
attribute vec3 seed;
uniform float t;
uniform float yaw;
uniform float pitch;
uniform float warp;
uniform float px;
varying float vA;
varying float vSeed;
varying float vDepth;
varying float vFall;
varying float vTop;
varying float vStretch;
varying float vAng;
void main() {
  vec3 p = position;
  // the mark turns in the air, so it shows its depth
  float c = cos(yaw), s = sin(yaw);
  p = vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c);
  float cp = cos(pitch), sp = sin(pitch);
  p = vec3(p.x, p.y * cp - p.z * sp, p.y * sp + p.z * cp);
  p += 0.012 * vec3(sin(t * (0.6 + seed.x) + seed.y * 6.28), cos(t * (0.5 + seed.y) + seed.z * 6.28), sin(t * 0.7 + seed.x * 6.28));
  p.xy += vec2(sin(p.y * 9.0 + t * 2.0), cos(p.x * 9.0 + t * 1.7)) * 0.016 * warp;
  vec4 mv = modelViewMatrix * vec4(p + off, 1.0);
  gl_Position = projectionMatrix * mv;
  float falling = clamp(length(off) * 6.0, 0.0, 1.0);
  // a dot at rest is round; a moving one is drawn long along its way (speed in px a frame)
  float spd = length(sv);
  vStretch = spd < 0.3 ? 1.0 : min(2.6, 1.0 + spd * 0.12);
  vAng = atan(-sv.y, sv.x);
  // fine grain: small dots, so the mark is a texture of points rather than a fill
  gl_PointSize = px * (1.1 + seed.y * 1.9) * (4.2 / -mv.z) * vStretch;
  vA = 1.0;
  vSeed = seed.x;
  vDepth = p.z;
  vFall = falling;
  vTop = position.y;
}`;
const dustFrag = /* glsl */ `
uniform float fade;
uniform float t;
varying float vA;
varying float vSeed;
varying float vDepth;
varying float vFall;
varying float vTop;
varying float vStretch;
varying float vAng;
void main() {
  // long along its path, a little thin across it: the sprite is s wide, the dot r*s by r/sqrt(s)
  vec2 q = gl_PointCoord - 0.5;
  float ca = cos(vAng), sa = sin(vAng);
  q = vec2(q.x * ca + q.y * sa, -q.x * sa + q.y * ca);
  q.y *= vStretch * sqrt(vStretch);
  float r = length(q);
  // a bright core in a soft glow
  float a = smoothstep(0.5, 0.0, r);
  a = a * a * 0.6 + smoothstep(0.22, 0.0, r) * 0.6;
  float front = smoothstep(-0.25, 0.3, vDepth);
  // lit from above and in front, like the range below it; the odd grain glinting
  float g = mix(0.86, 1.0, front) * (0.92 + 0.08 * smoothstep(-0.5, 0.5, vTop)) * mix(0.94, 1.0, vSeed);
  float glint = step(0.94, vSeed) * (0.5 + 0.5 * sin(t * 2.6 + vSeed * 80.0));
  g = mix(g + glint * 0.6, 1.0, vFall);
  // thin enough that the grain shows through: many dots, each light, dense only where they gather
  float k = min(1.0, a * vA * fade * (0.7 + 0.45 * front + vFall * 0.3) * 0.9);
  // white grains, each with the faintest shadow at its edge, the way snow catches the light;
  // the shadow keeps the mark crisp against a bright sky without turning it grey
  float core = smoothstep(0.32, 0.12, r);
  vec3 col = mix(vec3(0.42, 0.46, 0.55), vec3(1.0), core) * g;
  float ka = min(1.0, k * mix(0.55, 1.15, core));
  gl_FragColor = vec4(col * ka, ka);
}`;

const markFrag = /* glsl */ `
uniform sampler2D scene;
uniform sampler2D sdf;
uniform vec4 box;     // logo canvas: inner offset (xy) and inner size (zw), as fractions of the texture
uniform float range;  // the distance the logo field encodes, in field texels
uniform float texH;   // the logo field's inner height, in texels
uniform float aspect;
uniform float logoAspect;
uniform float scale;  // the mark's height, in screen heights
uniform vec2 centre;
uniform vec2 screen;  // the screen, in CSS pixels
uniform float form;
uniform float rot;
uniform float pull;
uniform sampler2D tsdf;
uniform vec4 tbox;    // the heading's field: left, top, width, height in CSS pixels
uniform float trange; // the distance the heading field encodes, in CSS pixels
uniform float morph;
uniform float gone;
varying vec2 vUv;
void main() {
  vec2 q = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5) - centre;
  // the cloud is drawn in: each point shows the cloud from further out and further round,
  // so it streams inward and turns as it goes
  float r = length(q);
  float a = pull * 1.1 / (0.25 + r * 2.0);
  float cs = cos(a), sn = sin(a);
  vec2 qs = mat2(cs, -sn, sn, cs) * q * (1.0 + pull * 1.6);
  vec2 suv = vec2((qs.x + centre.x) / aspect + 0.5, qs.y + centre.y + 0.5);
  // past the screen's edge the cloud is mirrored back, so it stays one sky with no border to show
  vec2 mu = 1.0 - abs(1.0 - mod(suv, 2.0));
  vec3 sky = texture2D(scene, clamp(mu, 0.001, 0.999)).rgb;
  float cr = cos(rot), sr = sin(rot);
  q = mat2(cr, sr, -sr, cr) * q;

  // how far inside the mark, in CSS pixels
  vec2 luv = vec2(q.x / (scale * logoAspect), q.y / scale) + 0.5;
  // beyond the field the distance keeps growing from where the field leaves off, so the glow has no edge
  float lpx = scale * screen.y;
  vec2 tu = box.xy + luv * box.zw;
  vec2 texels = vec2(texH * logoAspect / box.z, texH / box.w);
  float beyond = length(max(abs(tu - 0.5) - 0.5, 0.0) * texels);
  float d = (texture2D(sdf, clamp(tu, 0.0, 1.0)).r - 0.5) * 2.0 * range - beyond;
  float dl = d * lpx / texH;
  // and inside the heading it becomes
  vec2 sp = vec2(vUv.x * screen.x, (1.0 - vUv.y) * screen.y);
  vec2 tuv = (sp - tbox.xy) / tbox.zw;
  vec2 tout = max(max(tbox.xy - sp, sp - tbox.xy - tbox.zw), 0.0);
  float dt = (texture2D(tsdf, clamp(tuv, 0.0, 1.0)).r - 0.5) * 2.0 * trange;
  if (length(tout) > 0.0) dt = -trange - length(tout);
  float px = mix(dl, dt, morph);

  vec3 bg = vec3(0.039);
  // the cloud gathers: a wide soft edge that tightens to a clean one
  float soft = mix(50.0, 0.6, form);
  float inside = smoothstep(-soft, soft, px);
  vec3 white = vec3(0.95) + (sky - 0.5) * 0.06 * (1.0 - form);
  // day goes to night through a deep blue dusk, not through grey
  vec3 dusk = mix(vec3(0.05, 0.09, 0.2), bg, smoothstep(0.45, 1.0, form));
  vec3 col = mix(mix(sky, dusk, smoothstep(0.0, 0.8, form)), mix(sky, white, form), inside);
  // a halo of the cloud's light around it, thinning as it becomes words
  // (measured from the edge of what the fields know, so it fades to nothing rather than to a plateau)
  float hl = mix(22.0, 5.0, morph);
  float reach = mix(range * lpx / texH, trange, morph);
  float halo = max(exp(-max(-px, 0.0) / hl) - exp(-reach / hl), 0.0) / (1.0 - exp(-reach / hl));
  col += vec3(0.14) * halo * form * (1.0 - inside) * (1.0 - morph * 0.75);
  // the page's own heading takes over
  col = mix(col, bg, gone);
  gl_FragColor = vec4(col, 1.0);
}`;

/** A signed distance field from a coverage mask: positive inside, a little blurred so big edges stay round. */
function fieldOf(inn: Uint8Array, W: number, H: number, R: number, blur: number, upward: boolean) {
  const dist = (want: number) => {
    const d = new Float32Array(W * H).fill(1e6);
    for (let i = 0; i < W * H; i++) if (inn[i] === want) d[i] = 0;
    const s1 = 1, s2 = Math.SQRT2;
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      const i = y * W + xx;
      if (xx > 0) d[i] = Math.min(d[i], d[i - 1] + s1);
      if (y > 0) {
        d[i] = Math.min(d[i], d[i - W] + s1);
        if (xx > 0) d[i] = Math.min(d[i], d[i - W - 1] + s2);
        if (xx < W - 1) d[i] = Math.min(d[i], d[i - W + 1] + s2);
      }
    }
    for (let y = H - 1; y >= 0; y--) for (let xx = W - 1; xx >= 0; xx--) {
      const i = y * W + xx;
      if (xx < W - 1) d[i] = Math.min(d[i], d[i + 1] + s1);
      if (y < H - 1) {
        d[i] = Math.min(d[i], d[i + W] + s1);
        if (xx < W - 1) d[i] = Math.min(d[i], d[i + W + 1] + s2);
        if (xx > 0) d[i] = Math.min(d[i], d[i + W - 1] + s2);
      }
    }
    return d;
  };
  const toOut = dist(0), toIn = dist(1);
  let sdv = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) sdv[i] = inn[i] ? toOut[i] - 0.5 : -(toIn[i] - 0.5);
  for (let pass = 0; pass < blur; pass++) {
    const n = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
      let sum = 0, k = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const yy = y + dy, xq = xx + dx;
        if (yy >= 0 && yy < H && xq >= 0 && xq < W) {
          sum += sdv[yy * W + xq];
          k++;
        }
      }
      n[y * W + xx] = sum / k;
    }
    sdv = n;
  }
  const out = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let xx = 0; xx < W; xx++) {
    const o = ((upward ? H - 1 - y : y) * W + xx) * 4;
    out[o] = Math.round(Math.min(Math.max(sdv[y * W + xx] / R / 2 + 0.5, 0), 1) * 255);
    out[o + 3] = 255;
  }
  const tex = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

const maskOf = (x: CanvasRenderingContext2D, W: number, H: number) => {
  const a = x.getImageData(0, 0, W, H).data;
  const inn = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) inn[i] = a[i * 4 + 3] > 127 ? 1 : 0;
  return inn;
};

/** The mark as a distance field, so it can be drawn crisp at any size and melt into other shapes. */
function markField() {
  const [vx, vy, vw, vh] = SYMBOL_VIEWBOX.split(" ").map(Number);
  const R = 48, IW = 512, IH = Math.round((IW * vh) / vw);
  const W = IW + R * 2, H = IH + R * 2;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.translate(R, R);
  x.scale(IW / vw, IH / vh);
  x.translate(-vx, -vy);
  x.fillStyle = "#fff";
  for (const d of SYMBOL_PATHS) x.fill(new Path2D(d));
  return {
    tex: fieldOf(maskOf(x, W, H), W, H, R, 3, true), range: R, texH: IH, logoAspect: vw / vh,
    box: new THREE.Vector4(R / W, R / H, IW / W, IH / H),
  };
}

/**
 * The next section's heading as a distance field, laid exactly where it sits once that section
 * is on screen: each letter is drawn where the page itself puts it.
 */
function headingField(el: HTMLElement, pin: HTMLElement) {
  const cs = getComputedStyle(el);
  const top0 = pin.getBoundingClientRect().top;
  const hr = el.getBoundingClientRect();
  const M = 24, k = 2, R = 16;
  const left = hr.left - M, top = hr.top - top0 - M, w = hr.width + M * 2, h = hr.height + M * 2;
  const W = Math.ceil(w * k), H = Math.ceil(h * k);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.scale(k, k);
  x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  x.fillStyle = "#fff";
  x.textBaseline = "alphabetic";
  const upper = cs.textTransform === "uppercase";
  const range = document.createRange();
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) {
    for (let i = 0; i < n.data.length; i++) {
      const ch = upper ? n.data[i].toUpperCase() : n.data[i];
      if (!ch.trim()) continue;
      range.setStart(n, i);
      range.setEnd(n, i + 1);
      const r = range.getClientRects()[0];
      if (!r || !r.width) continue;
      const asc = x.measureText(ch).fontBoundingBoxAscent;
      x.fillText(ch, r.left - left, r.top - top0 - top + asc);
    }
  }
  return {
    tex: fieldOf(maskOf(x, W, H), W, H, R * k, 1, false), range: R,
    box: new THREE.Vector4(left, top, w, h),
    // where the words sit, as the mark's own measures: centre and height
    mid: [hr.left + hr.width / 2, hr.top - top0 + hr.height / 2, hr.height] as const,
  };
}

const rnd = () => Math.random();

/** The mark as dust: dense, thicker through the middle of each leaf than at its edge. */
function sampleLogo(count: number) {
  const [vx, vy, vw, vh] = SYMBOL_VIEWBOX.split(" ").map(Number);
  const W = 560, H = Math.round((W * vh) / vw);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  x.scale(W / vw, H / vh);
  x.translate(-vx, -vy);
  x.fillStyle = "#fff";
  for (const d of SYMBOL_PATHS) x.fill(new Path2D(d));
  const data = x.getImageData(0, 0, W, H).data;
  const on = (qx: number, qy: number) => data[(Math.min(H - 1, Math.max(0, qy)) * W + Math.min(W - 1, Math.max(0, qx))) * 4 + 3] > 128;
  const depth = (px: number, py: number) => {
    let n = 0;
    for (const [dx, dy] of [[6, 0], [-6, 0], [0, 6], [0, -6], [12, 0], [-12, 0], [0, 12], [0, -12]]) if (on(px + dx, py + dy)) n++;
    return n / 8;
  };
  const out = new Float32Array(count * 3);
  let i = 0, guard = 0;
  while (i < count && guard++ < count * 60) {
    const px = Math.floor(rnd() * W), py = Math.floor(rnd() * H);
    if (on(px, py)) {
      out.set([(px / W - 0.5) * (vw / vh), -(py / H - 0.5), (rnd() - 0.5) * (0.08 + 0.32 * depth(px, py))], i * 3);
      i++;
    }
  }
  return out;
}

/** Where the mark hangs in each scene, and how large, in the open sky: x, y and scale. */
const PLACES: [number, number, number][] = [
  [0.3, 0.62, 1.15],
  [1.2, 0.55, 0.95],
  [0.0, 0.78, 1.2],
  [-1.1, 0.55, 0.9],
  [0.0, 0.65, 1.0],
  [0.0, 0.3, 2.8],
  [0.0, 0.3, 2.8],
];

const filmVert = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const filmFrag = /* glsl */ `
uniform sampler2D texA;
uniform sampler2D texB;
uniform float mixAB;
uniform vec2 frac;
uniform float zoom;
uniform vec2 off;
uniform float dim;
varying vec2 vUv;
void main() {
  // the frame cut to cover the screen, pushed in, leaned by the pointer, blended into the next
  vec2 uv = (vUv - 0.5) * frac / zoom + 0.5 + off;
  vec3 c = mix(texture2D(texA, uv).rgb, texture2D(texB, uv).rgb, mixAB);
  // daylight behind it all: white, a tenth cobalt overhead, paling to nothing at the horizon
  vec3 high = vec3(0.955, 0.962, 0.975);
  vec3 low = vec3(0.99, 0.99, 0.993);
  vec3 sky = mix(low, high, smoothstep(0.0, 1.0, vUv.y * 0.9 + 0.1));
  // the film kept white: a little less colour, and the high sky lifted into a haze
  // the range in its own colour, the sky a deep blue for the white mark to stand against
  gl_FragColor = vec4(mix(sky, c, dim), 1.0);
}`;
const cloudVert = /* glsl */ `
uniform vec2 centre;
uniform vec2 size;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(centre + position.xy * size * 0.5, 0.0, 1.0); }`;
const cloudFrag = /* glsl */ `
uniform sampler2D tex;
uniform float alpha;
uniform float flip;
varying vec2 vUv;
void main() {
  vec2 uv = vec2(flip > 0.5 ? 1.0 - vUv.x : vUv.x, vUv.y);
  float c = texture2D(tex, uv).r;
  // the photograph's brightness is how much cloud there is; daylit, it is white where it is thick
  // and a soft blue-grey where it thins or turns from the sun
  float a = smoothstep(0.06, 0.62, c);
  // white where it is thick; where it thins, a cool grey with a tenth of cobalt in it
  vec3 col = mix(vec3(0.70, 0.73, 0.78), vec3(1.0), smoothstep(0.3, 0.92, c));
  // feathered to nothing at its edges, so no photo shows its frame
  float feather = smoothstep(1.0, 0.35, length((vUv - 0.5) * 2.0));
  a *= feather * alpha;
  gl_FragColor = vec4(col * a, a);
}`;

export function Lake() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const pin = cv.closest<HTMLElement>(".pin")!;
    const section = cv.closest<HTMLElement>("[data-p]")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = innerWidth < 700;
    const dpr = Math.min(devicePixelRatio, small ? 1.5 : 1.75);

    // one canvas, one GPU pass: the film, the cloud, the snow and the mark
    const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x0a0a0a, 1);
    renderer.autoClear = false;

    // the film: frames load first-and-coarse, then fill in, so the scroll never waits on all of them
    const imgs: (HTMLImageElement | null)[] = new Array(FRAMES).fill(null);
    let cancelled = false;
    const order: number[] = [];
    for (const step of [FRAMES, 16, 8, 4, 2, 1]) for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
    (async () => {
      const queue = [...order];
      const worker = async () => {
        while (queue.length && !cancelled) {
          const i = queue.shift()!;
          const im = new Image();
          im.decoding = "async";
          im.src = frameSrc(i);
          try {
            await im.decode();
            imgs[i] = im;
            // the first frame in hand is what the gate waits for
            if (i === 0) document.documentElement.style.setProperty("--load", "1");
          } catch {}
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
    })();
    const nearest = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (imgs[i - d]) return imgs[i - d];
        if (imgs[i + d]) return imgs[i + d];
      }
      return null;
    };
    const mkTex = () => {
      const t = new THREE.Texture();
      t.generateMipmaps = false;
      t.minFilter = t.magFilter = THREE.LinearFilter;
      return t;
    };
    const texA = mkTex(), texB = mkTex();
    const cache = new Map<HTMLImageElement, THREE.Texture>();
    const texFor = (im: HTMLImageElement | null, at: number) => {
      if (!im) return null;
      let tx = cache.get(im);
      if (!tx) {
        tx = mkTex();
        tx.image = im;
        tx.needsUpdate = true;
        (tx.userData as { at: number }).at = at;
        cache.set(im, tx);
        if (cache.size > 10) {
          let far: HTMLImageElement | null = null, fd = -1;
          for (const [k, v] of cache) {
            const d = Math.abs((v.userData as { at: number }).at - at);
            if (d > fd && v !== filmMat.uniforms.texA.value && v !== filmMat.uniforms.texB.value) [far, fd] = [k, d];
          }
          if (far) {
            cache.get(far)!.dispose();
            cache.delete(far);
          }
        }
      }
      return tx;
    };
    const back = new THREE.Scene();
    const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const filmMat = new THREE.ShaderMaterial({
      vertexShader: filmVert, fragmentShader: filmFrag,
      uniforms: { texA: { value: texA }, texB: { value: texB }, mixAB: { value: 0 }, frac: { value: new THREE.Vector2(1, 1) }, zoom: { value: 1.06 }, off: { value: new THREE.Vector2() }, dim: { value: 0 } },
      depthTest: false, depthWrite: false,
    });
    const filmQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), filmMat);
    filmQuad.frustumCulled = false;
    filmQuad.renderOrder = 0;
    back.add(filmQuad);

    // the cloud: photographs on black, laid over the film as light ("screen"), never darkening it
    const cloudTex = Array.from({ length: 8 }, (_, i) => {
      const t = new THREE.TextureLoader().load(`/clouds/c${i}.webp`, (x) => {
        x.needsUpdate = true;
        renderer.initTexture(x);
      });
      t.minFilter = THREE.LinearMipmapLinearFilter;
      return t;
    });
    const cloudMeshes = CLOUDS.map(([img, , , , flip], i) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: cloudVert, fragmentShader: cloudFrag,
        uniforms: { tex: { value: cloudTex[img] }, alpha: { value: 0 }, flip: { value: flip ? 1 : 0 }, centre: { value: new THREE.Vector2() }, size: { value: new THREE.Vector2(1, 1) } },
        transparent: true, depthTest: false, depthWrite: false,
        blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
      mesh.frustumCulled = false;
      mesh.renderOrder = 1 + i;
      back.add(mesh);
      return mesh;
    });

    // the end of the room: the cloud becomes the mark, and the mark lets you through
    const field = markField();
    const rt = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
    const markMat = new THREE.ShaderMaterial({
      vertexShader: filmVert, fragmentShader: markFrag,
      uniforms: {
        scene: { value: rt.texture }, sdf: { value: field.tex }, box: { value: field.box }, range: { value: field.range }, texH: { value: field.texH },
        aspect: { value: 1 }, logoAspect: { value: field.logoAspect }, scale: { value: 0.3 }, centre: { value: new THREE.Vector2() }, screen: { value: new THREE.Vector2(1, 1) },
        form: { value: 0 }, rot: { value: 0 }, pull: { value: 0 },
        tsdf: { value: field.tex }, tbox: { value: new THREE.Vector4(0, 0, 1, 1) }, trange: { value: 1 }, morph: { value: 0 }, gone: { value: 0 },
      },
      depthTest: false, depthWrite: false,
    });
    const markScene = new THREE.Scene();
    const markQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), markMat);
    markQuad.frustumCulled = false;
    markScene.add(markQuad);
    const bufSize = new THREE.Vector2();
    // compiled now, not on the frame the cloud starts to gather
    renderer.compile(markScene, flatCam);
    renderer.initTexture(field.tex);

    // the section the mark lies down into: it is told how far the horizon has drawn and when to arrive
    const next = document.getElementById("what");
    let lastLine = "", lastLand = "", lastHead = "", lastFade = "", landedCls = false;
    // the heading the mark melts into, measured when the page is laid out and again if it changes
    const head = next?.querySelector<HTMLElement>(".hz-h") ?? null;
    const headPin = head?.closest<HTMLElement>(".pin") ?? null;
    let words: ReturnType<typeof headingField> | null = null, wordsVer = -1, building = false;
    const buildWords = () => {
      if (!head || !headPin || building) return;
      building = true;
      document.fonts.ready.then(() => {
        const go = () => {
          building = false;
          if (cancelled) return;
          wordsVer = layoutVersion();
          const nw = headingField(head, headPin);
          words?.tex.dispose();
          words = nw;
          const mu = markMat.uniforms;
          mu.tsdf.value = nw.tex;
          mu.tbox.value.copy(nw.box);
          mu.trange.value = nw.range;
          renderer.initTexture(nw.tex);
        };
        if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 600 });
        else setTimeout(go, 50);
      });
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.set(0, 0, 5);

    const FL = small ? 500 : 1100;
    const flakeGeo = new THREE.BufferGeometry();
    flakeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(FL * 3).map((_, i) => (i % 3 === 0 ? (rnd() - 0.5) * 10 : i % 3 === 1 ? (rnd() - 0.5) * 6 : rnd() * 4.2 - 1.5)), 3));
    flakeGeo.setAttribute("seed", new THREE.BufferAttribute(new Float32Array(FL * 3).map(rnd), 3));
    const flakeMat = new THREE.ShaderMaterial({
      vertexShader: flakeVert, fragmentShader: flakeFrag,
      uniforms: { t: { value: 0 }, px: { value: dpr }, fade: { value: 1 } },
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    const flakes = new THREE.Points(flakeGeo, flakeMat);
    flakes.frustumCulled = false;
    scene.add(flakes);

    const N = small ? 20000 : 42000;
    const rest = sampleLogo(N);
    // each dot: how far it is from home, how fast it is going, and that speed on screen for the stretch
    const off = new Float32Array(N * 3), vel = new Float32Array(N * 3), sv = new Float32Array(N * 2);
    // they start scattered and gather into the mark when the visitor comes in
    for (let i = 0; i < N && !still; i++) {
      const a = rnd() * Math.PI * 2, d = 0.4 + rnd() * 1.6;
      off[i * 3] = Math.cos(a) * d;
      off[i * 3 + 1] = Math.sin(a) * d * 0.7;
      off[i * 3 + 2] = (rnd() - 0.5) * 0.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(rest, 3));
    const offAttr = new THREE.BufferAttribute(off, 3).setUsage(THREE.DynamicDrawUsage);
    const svAttr = new THREE.BufferAttribute(sv, 2).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("off", offAttr);
    geo.setAttribute("sv", svAttr);
    geo.setAttribute("seed", new THREE.BufferAttribute(new Float32Array(N * 3).map(rnd), 3));
    const dust = new THREE.ShaderMaterial({
      vertexShader: dustVert,
      fragmentShader: dustFrag,
      uniforms: { px: { value: dpr }, fade: { value: 1 }, t: { value: 0 }, yaw: { value: 0 }, pitch: { value: 0 }, warp: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    const points = new THREE.Points(geo, dust);
    points.frustumCulled = false;
    const holder = new THREE.Group();
    holder.add(points);
    scene.add(holder);

    let w = 0, h = 0, halfH = 1, halfW = 1;
    const size = () => {
      w = cv.clientWidth;
      h = cv.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfH = Math.tan((35 * Math.PI) / 360) * 5;
      halfW = halfH * camera.aspect;
      const A = w / h, I = 16 / 9;
      filmMat.uniforms.frac.value.set(Math.min(1, A / I), Math.min(1, I / A));
      renderer.getDrawingBufferSize(bufSize);
      rt.setSize(bufSize.x, bufSize.y);
      markMat.uniforms.aspect.value = A;
      markMat.uniforms.screen.value.set(w, h);
    };
    size();
    addEventListener("resize", size);

    let mx = 9, my = 9, over = false;
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      over = e.clientY < r.bottom && e.clientY > r.top;
      mx = ((e.clientX - r.left) / r.width) * 2 - 1;
      my = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    addEventListener("pointermove", onMove, { passive: true });
    // a press on the open sky throws a shockwave through the mark
    let shock: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a, button, input, .sld")) return;
      const r = cv.getBoundingClientRect();
      if (e.clientY > r.bottom || e.clientY < r.top) return;
      shock = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -(((e.clientY - r.top) / r.height) * 2 - 1) };
    };
    addEventListener("pointerdown", onDown, { passive: true });

    const ease = (x: number) => x * x * (3 - 2 * x);
    const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1);
    const lerpRow = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
    const clock = new THREE.Clock();
    const tmp = new THREE.Vector3();
    let raf = 0, t = 0, gather = still ? 1 : 0, lookX = 0, lookY = 0, scene0 = -1, visible = true, fSmooth = 0, lastF = 0, warp = 0;
    let px0 = 9, py0 = 9, hadPtr = false, lastMoving = 1, sx0 = 0, sy0 = 0, hadShock = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) {
        clock.getDelta();
        return;
      }
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!still) t += dt;
      if (document.documentElement.classList.contains("entered")) gather = 1;

      const p = Number(section.style.getPropertyValue("--p") || 0);
      const fTarget = Math.min(p * SCENES, SCENES - 0.0001);
      fSmooth += (fTarget - fSmooth) * (1 - Math.exp(-dt * 5));
      const f = fSmooth;
      warp += (Math.min((Math.abs(f - lastF) / Math.max(dt, 1e-3)) * 0.6, 1) - warp) * 0.1;
      lastF = f;
      const k = Math.min(Math.floor(fTarget), SCENES - 1);
      if (k !== scene0) {
        scene0 = k;
        pin.dataset.scene = String(k);
      }

      // the film, at the scroll's frame, blended into the next; a slow push in; the pointer leans it
      lookX += ((over ? mx : 0) - lookX) * 0.04;
      lookY += ((over ? my : 0) - lookY) * 0.04;
      const fi = Math.min(f / 5.4, 1) * (FRAMES - 1);
      const i0 = Math.floor(fi), i1 = Math.min(i0 + 1, FRAMES - 1);
      const filmOn = f < 1.6;
      if (filmOn) {
        const ta = texFor(imgs[i0] ?? nearest(i0), i0);
        if (ta) {
          filmMat.uniforms.texA.value = ta;
          filmMat.uniforms.texB.value = texFor(imgs[i1], i1) ?? ta;
        }
      }
      // into the cloud: it gathers slowly through the first scene and thins before the last
      const cloud = ease(clamp01((f - 0.2) / 1.3));
      // the cloud draws itself into the mark, slowly; the mark holds, then lies down and becomes
      // the horizon the next section stands on
      const formIn = clamp01((f - 5.0) / 1.1);
      const form = ease(formIn);
      // formed, it glides to where the next heading sits and melts into its words
      const travel = ease(clamp01((f - 6.12) / 0.38));
      const morph = ease(clamp01((f - 6.45) / 0.4));
      // the page's own heading takes over in the same place, then the horizon draws under it
      const headIn = clamp01((fTarget - 6.86) / 0.06);
      const line = ease(clamp01((fTarget - 6.9) / 0.09));
      // the section arrives with the scroll itself, once it is pinned in place
      const land = ease(clamp01((fTarget - 6.88) / 0.08));
      filmMat.uniforms.mixAB.value = imgs[i1] ? fi - i0 : 0;
      filmMat.uniforms.zoom.value = 1.06 + f * 0.012 + cloud * 0.06;
      filmMat.uniforms.off.value.set(lookX * 0.012, lookY * 0.008);
      filmMat.uniforms.dim.value = filmMat.uniforms.texA.value !== texA && filmOn ? 1 - ease(clamp01((f - 0.3) / 1.0)) : 0;
      const A = w / h;
      cloudMeshes.forEach((mesh, li) => {
        const [, ox, oy, strength] = CLOUDS[li];
        // rising through the cloud: every layer slides up the screen as you scroll, the near ones
        // (bigger, brighter) faster than the far ones, and comes round again from below
        const depth = 0.45 + (li % 5) * 0.14;
        const sc = 0.9 + depth * 0.9;
        const u = (mesh.material as THREE.ShaderMaterial).uniforms;
        const img = u.tex.value.image as HTMLImageElement | undefined;
        const ia = img ? img.naturalHeight / img.naturalWidth : 0.66;
        const wN = 2.2 * sc;
        const hN = wN * ia * A;
        const span = 2 + hN;
        const y = ((((oy * 3 + li * 0.73 + f * depth * 0.95 + t * depth * 0.018) % span) + span) % span) - span / 2;
        u.alpha.value = cloud * strength * (0.45 + depth * 0.45);
        mesh.visible = u.alpha.value > 0.002;
        u.size.value.set(wN, hN);
        u.centre.value.set(ox * 1.6 + Math.sin(t * 0.07 * depth + li) * 0.04 - lookX * depth * 0.02, y + lookY * depth * 0.012);
      });

      // the mark's place in the sky
      const fk = Math.min(Math.floor(f), SCENES - 1), fk2 = Math.min(fk + 1, SCENES - 1);
      const into = ease(Math.min(Math.max((f - fk - 0.55) / 0.45, 0), 1));
      const [ax, ay, as] = lerpRow(PLACES[fk], PLACES[fk2], into);
      holder.position.set(ax * (small ? 0.4 : 1), ay, 0);
      holder.scale.setScalar(as * (small ? 0.72 : 1));
      const last = Math.max(0, f - (SCENES - 1));
      // no particle mark over the range any more: the A only ever appears as a gap in the cloud
      dust.uniforms.fade.value = 0;
      dust.uniforms.yaw.value = Math.sin(t * 0.3) * 0.55;
      dust.uniforms.pitch.value = Math.sin(t * 0.21) * 0.12;
      dust.uniforms.warp.value = warp;
      camera.position.set(lookX * 0.1, lookY * 0.06, 5);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      holder.updateMatrixWorld();
      // the pointer on the mark, in its own units
      if (over) {
        tmp.set(mx * halfW + camera.position.x, my * halfH + camera.position.y, 0);
        holder.worldToLocal(tmp);
        px0 = tmp.x;
        py0 = tmp.y;
        hadPtr = true;
      } else hadPtr = false;
      hadShock = false;
      if (shock && !still) {
        tmp.set(shock.x * halfW + camera.position.x, shock.y * halfH + camera.position.y, 0);
        holder.worldToLocal(tmp);
        sx0 = tmp.x;
        sy0 = tmp.y;
        hadShock = true;
      }
      shock = null;

      // the dust: Bencho's particles. The pointer pushes dots away, a spring brings them home behind
      // it, a press throws a shockwave out. Written in screen pixels and frames, as the original is,
      // and turned into the mark's own units here: `pk` is one screen pixel in them
      const dustOn = dust.uniforms.fade.value > 0.002;
      points.visible = dustOn;
      const pk = (2 * halfH) / Math.max(h, 1) / Math.max(holder.scale.x, 0.01);
      const fr = Math.min(dt * 60, 2.5);
      const R = 90 * pk, S = 6.6 * pk, keep = Math.pow(0.84, fr);
      const W2 = 200 * pk, Sw = 1.12;
      let moving = 0;
      for (let i = 0; dustOn && gather > 0.5 && i < N; i++) {
        const j = i * 3, q = i * 2;
        let vx = vel[j], vy = vel[j + 1], vz = vel[j + 2];
        const x = rest[j] + off[j], y = rest[j + 1] + off[j + 1];
        if (hadPtr) {
          const dx = x - px0, dy = y - py0, dd = Math.hypot(dx, dy);
          if (dd < R && dd > 1e-5) {
            const f = (1 - dd / R) * (1 - dd / R) * S;
            vx += (dx / dd) * f * fr;
            vy += (dy / dd) * f * fr;
          }
        }
        if (hadShock) {
          const dx = x - sx0, dy = y - sy0, dd = Math.hypot(dx, dy);
          if (dd < W2 && dd > 1e-5) {
            const f = (1 - dd / W2) * 30 * Sw * pk;
            vx += (dx / dd) * f;
            vy += (dy / dd) * f;
          }
        }
        vx = (vx - off[j] * 0.05 * fr) * keep;
        vy = (vy - off[j + 1] * 0.05 * fr) * keep;
        vz = (vz - off[j + 2] * 0.05 * fr) * keep;
        off[j] += vx * fr;
        off[j + 1] += vy * fr;
        off[j + 2] += vz * fr;
        if (Math.abs(off[j]) < 0.05 * pk && Math.abs(off[j + 1]) < 0.05 * pk && Math.abs(off[j + 2]) < 0.05 * pk && Math.abs(vx) < 0.02 * pk && Math.abs(vy) < 0.02 * pk) {
          off[j] = off[j + 1] = off[j + 2] = 0;
          vx = vy = vz = 0;
        } else moving++;
        vel[j] = vx;
        vel[j + 1] = vy;
        vel[j + 2] = vz;
        sv[q] = vx / pk;
        sv[q + 1] = vy / pk;
      }
      if (moving || lastMoving) {
        offAttr.needsUpdate = true;
        svAttr.needsUpdate = true;
      }
      lastMoving = moving;

      flakeMat.uniforms.t.value = t;
      dust.uniforms.t.value = t;
      flakeMat.uniforms.fade.value = 1 - form;
      // at the very end the room itself fades, so the night sky behind the next rooms shows through
      // where it was, rather than its edge scrolling away
      const fadeOut = ease(clamp01((fTarget - 6.93) / 0.06)).toFixed(3);
      if (fadeOut !== lastFade) {
        lastFade = fadeOut;
        pin.style.opacity = String(1 - Number(fadeOut));
      }
      if (next) {
        const lv = line.toFixed(3), ld = land.toFixed(3);
        if (lv !== lastLine) {
          lastLine = lv;
          next.style.setProperty("--line", lv);
        }
        const hd = headIn.toFixed(3);
        if (hd !== lastHead) {
          lastHead = hd;
          next.style.setProperty("--head", hd);
        }
        if (ld !== lastLand) {
          lastLand = ld;
          next.style.setProperty("--land", ld);
        }
        const on = land > 0.5;
        if (on !== landedCls) {
          landedCls = on;
          next.classList.toggle("is-landed", on);
        }
      }
      if (form > 0) {
        const mu = markMat.uniforms;
        const settle = 1 - ease(Math.min(formIn * 1.15, 1));
        // formed: in the middle of the sky, breathing a little
        const s0 = 0.34 * (1 + settle * 0.45) * (1 + Math.sin(t * 0.8) * 0.008 * (1 - travel));
        const c0x = -lookX * 0.01 * (1 - travel), c0y = 0.03 + lookY * 0.006 * (1 - travel);
        if (head && wordsVer !== layoutVersion()) buildWords();
        // arrived: over the heading, the height of its lines
        let s1 = s0, c1x = c0x, c1y = c0y;
        if (words) {
          const [mx0, my0, mh] = words.mid;
          s1 = (mh / h) * 0.9;
          c1x = (mx0 / w - 0.5) * (w / h);
          c1y = 0.5 - my0 / h;
        }
        mu.form.value = form;
        mu.morph.value = words ? morph : 0;
        mu.gone.value = words ? headIn : ease(clamp01((f - 6.5) / 0.3));
        mu.pull.value = Math.sin(Math.PI * Math.min(formIn * 1.1, 1)) * 0.55 + settle * 0.15;
        mu.rot.value = (settle * 0.35 + Math.sin(t * 0.5) * 0.012) * (1 - travel);
        mu.scale.value = s0 * Math.pow(s1 / s0, travel);
        mu.centre.value.set(c0x + (c1x - c0x) * travel, c0y + (c1y - c0y) * travel);
        renderer.setRenderTarget(rt);
        renderer.clear();
        renderer.render(back, flatCam);
        renderer.setRenderTarget(null);
        renderer.clear();
        renderer.render(markScene, flatCam);
      } else {
        renderer.clear();
        renderer.render(back, flatCam);
      }
      renderer.render(scene, camera);
    };
    loop();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", size);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      geo.dispose();
      dust.dispose();
      flakeGeo.dispose();
      flakeMat.dispose();
      filmMat.dispose();
      markMat.dispose();
      rt.dispose();
      field.tex.dispose();
      words?.tex.dispose();
      texA.dispose();
      cache.forEach((x) => x.dispose());
      texB.dispose();
      cloudTex.forEach((x) => x.dispose());
      cloudMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="lake" aria-hidden="true" />;
}
