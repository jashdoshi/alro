"use client";

import { useEffect, useRef, useState } from "react";
import { box } from "@/components/p/layout";

const MODES = ["Off", "Flare", "Prism", "Bend"] as const;

/** Each lens: how far in from the frame it reaches, and how long its rays run (smear) and how far their colours part (split). */
const LOOKS = {
  bend: { reach: 45, smear: 18, split: 12 },
  prism: { reach: 55, smear: 30, split: 40 },
  flare: { reach: 42, smear: 44, split: 32 },
  tunnel: { reach: 45, smear: 10, split: 6 },
} as const;
type Mode = keyof typeof LOOKS;

/** Left alone, the lens walks through its modes as the section scrolls, each swelling and settling. */
const KEYS: { mode: Mode; keys: [number, number][] }[] = [
  { mode: "bend", keys: [[0, 0], [0.3, 190], [0.45, 137]] },
  { mode: "prism", keys: [[0.45, 163], [0.54, 219], [0.62, 159]] },
  { mode: "flare", keys: [[0.62, 203], [0.71, 260], [0.8, 187]] },
  { mode: "tunnel", keys: [[0.8, 88], [0.9, 120], [1, 87]] },
];
const BLENDS = 0.08;
const UI = ["off", "flare", "prism", "bend"];

const smoother = (x: number) => {
  const t = Math.min(Math.max(x, 0), 1);
  return t * t * t * (t * (6 * t - 15) + 10);
};
const keyed = (k: [number, number][], p: number) => {
  if (p <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (p <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * smoother((p - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
};
const strength = (mode: Mode, amount: number) => {
  const { reach, smear, split } = LOOKS[mode];
  const s = mode === "bend" || mode === "tunnel" ? (amount / 100) * 1.2 : amount / 100;
  const len = ((smear + split) / 1080) * (mode === "prism" ? amount / 100 : Math.min(1, amount / 100));
  return [s, reach / 100, len] as [number, number, number];
};

function scrolled(p: number) {
  const look: Record<Mode, [number, number, number]> = { bend: [0, 0, 0], prism: [0, 0, 0], flare: [0, 0, 0], tunnel: [0, 0, 0] };
  let mode = 0, amount = 0;
  KEYS.forEach((m, i) => {
    const next = KEYS[i + 1];
    const w = (i === 0 ? 1 : smoother((p - m.keys[0][0] + BLENDS / 2) / BLENDS)) * (1 - (next ? smoother((p - next.keys[0][0] + BLENDS / 2) / BLENDS) : 0));
    const a = keyed(m.keys, p);
    const [s, r, l] = strength(m.mode, a);
    look[m.mode] = [s * w, r, l * w];
    mode += w * UI.indexOf(m.mode === "tunnel" ? "bend" : m.mode);
    amount += w * a;
  });
  return { look, mode: Math.round(mode), amount: p <= 0 ? 0 : amount };
}

const VERT = `#version 300 es
in vec2 a; out vec2 vUv;
void main() { vUv = a * 0.5 + 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D img; uniform vec2 size; uniform float pixel;
uniform vec3 dFlare; uniform vec3 dPrism; uniform vec3 dBend; uniform vec3 dTunnel;
vec4 tap(vec2 p) {
  vec2 uv = p / size;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
  return texture(img, vec2(uv.x, 1.0 - uv.y));
}
vec3 spectrum(float t) {
  vec3 c = clamp(abs(mod(t * 4.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return mix(vec3(1.0), c, 0.85);
}
float ease(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
void main() {
  vec2 q = vUv;
  float aspect = size.x / size.y;
  vec2 m = q - 0.5;
  float corner = (aspect * aspect + 1.0) / 4.0;
  // where this pixel takes its colour from: across its lane for a flare, then bent outwards, then inwards
  float lane = 0.0;
  if (dFlare.x > 0.0) {
    lane = ease((abs(2.0 * q.x - 1.0) - (1.0 - dFlare.y)) / max(dFlare.y, 1e-4));
    q.y = 0.5 + (q.y - 0.5) / (1.0 + dFlare.x * lane);
  }
  if (dBend.x > 0.0) {
    vec2 b = q - 0.5; vec2 s = vec2(b.x * aspect, b.y);
    q = 0.5 + b * (1.0 + dBend.x * dot(s, s)) / (1.0 + dBend.x * corner);
  }
  if (dTunnel.x > 0.0) {
    vec2 b = q - 0.5; vec2 s = vec2(b.x * aspect, b.y);
    float inner = min(aspect, 1.0) * min(aspect, 1.0) / 4.0;
    float back = 1.0 + dTunnel.x * corner;
    q = 0.5 + b * (back / sqrt(1.0 + (back * back - 1.0) / inner * dot(s, s)));
  }
  // how far it is drawn out: from the middle for a prism, a bend and a tunnel, across the lane for a flare
  float rim = max(abs(2.0 * m.x), abs(2.0 * m.y));
  float outward = size.x * (
    dPrism.z * ease((rim - (1.0 - dPrism.y)) / max(dPrism.y, 1e-4)) +
    dBend.z * ease((rim - (1.0 - dBend.y)) / max(dBend.y, 1e-4)) +
    dTunnel.z * ease((rim - (1.0 - dTunnel.y)) / max(dTunnel.y, 1e-4)));
  float across = size.x * dFlare.z * lane;
  vec2 p = q * size;
  vec2 c = p - size * 0.5;
  float dist = length(c);
  vec2 dir = dist > 0.0 ? c / dist : vec2(0.0);
  vec2 stretch = dir * outward + vec2(0.0, m.y < 0.0 ? -across : across);
  float reach = length(stretch);
  vec2 way = reach > 0.0 ? stretch / reach : dir;
  vec3 col;
  if (reach < 0.75 * pixel) col = tap(p).rgb;
  else {
    vec3 acc = vec3(0.0), wsum = vec3(0.0);
    float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float taps = clamp(ceil(reach / (3.0 * pixel)), 4.0, 24.0);
    for (int i = 0; i < 24; i++) {
      if (float(i) >= taps) break;
      float t = (float(i) + grain) / taps;
      vec3 k = spectrum(t);
      acc += tap(p + way * reach * (t - 0.5)).rgb * k;
      wsum += k;
    }
    col = acc / wsum;
  }
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy + 17.0, vec2(0.06711056, 0.00583715))));
  o = vec4(col + (noise - 0.5) / 255.0, 1.0);
}`;

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number, fx = 0.5) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s, sh = h / s;
  ctx.drawImage(img, (img.width - sw) * fx, (img.height - sh) * 0.5, sw, sh, x, y, w, h);
}

/** The work, full frame, under a lens: it walks through its modes as you scroll, or you pick one and push it. */
export function Distort({ shots }: { shots: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [amt, setAmt] = useState<number | null>(null);
  const [shown, setShown] = useState({ mode: 3, amount: 0 });
  const user = useRef({ pick, amt });
  user.current = { pick, amt };

  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext("webgl2");
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const tex = gl.createTexture();

    // the frame: a wall of the work, ink between the pieces
    const imgs = shots.map((s) => {
      const im = new Image();
      im.src = s;
      return im;
    });
    Promise.all(imgs.map((im) => im.decode().catch(() => null))).then(() => {
      const c2 = document.createElement("canvas");
      c2.width = 2560;
      c2.height = 1600;
      const x = c2.getContext("2d")!;
      x.fillStyle = "#1d1d1f";
      x.fillRect(0, 0, 2560, 1600);
      const g = 18;
      cover(x, imgs[0], 0, 0, 700, 790, 0.7);
      cover(x, imgs[1], 0, 790 + g, 700, 1600 - 790 - g, 0.2);
      cover(x, imgs[2], 700 + g, 0, 1100, 1600, 0.55);
      cover(x, imgs[3], 1800 + 2 * g, 0, 2560 - 1800 - 2 * g, 760, 0.6);
      cover(x, imgs[4], 1800 + 2 * g, 760 + g, 2560 - 1800 - 2 * g, 1600 - 760 - g, 0.35);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });

    let raf = 0, last = "";
    const section = cv.closest<HTMLElement>("[data-p]")!;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const sb = box(section), cb = box(cv);
      if (sb.top + sb.height < scrollY || sb.top > scrollY + innerHeight) return;
      const r = { width: cb.width, height: cb.height };
      const dpr = Math.min(devicePixelRatio, 1.5);
      const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      gl.viewport(0, 0, W, H);
      const p = Number(section.style.getPropertyValue("--p") || 0);
      const auto = scrolled(p);
      let look = auto.look, mode = auto.mode, amount = auto.amount;
      const u = user.current;
      if (u.pick !== null || u.amt !== null) {
        mode = u.pick ?? auto.mode;
        amount = u.amt ?? (mode === 0 ? 0 : Math.max(auto.amount, 140));
        const name = UI[mode] as Mode | "off";
        look = { bend: [0, 0, 0], prism: [0, 0, 0], flare: [0, 0, 0], tunnel: [0, 0, 0] };
        if (name !== "off") look[name] = strength(name, amount);
      }
      gl.uniform2f(U("size"), W, H);
      gl.uniform1f(U("pixel"), dpr);
      gl.uniform3f(U("dFlare"), ...look.flare);
      gl.uniform3f(U("dPrism"), ...look.prism);
      gl.uniform3f(U("dBend"), ...look.bend);
      gl.uniform3f(U("dTunnel"), ...look.tunnel);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const key = `${mode}|${Math.round(amount)}`;
      if (key !== last) {
        last = key;
        setShown({ mode, amount });
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [shots]);

  return (
    <>
      <canvas ref={ref} className="distort-cv" aria-hidden="true" />
      <div className="distort-ui">
        <div className="seg" role="radiogroup" aria-label="Lens" style={{ "--at": shown.mode } as React.CSSProperties}>
          <span className="seg-pill" aria-hidden="true" />
          {MODES.map((m, i) => (
            <button key={m} type="button" role="radio" aria-checked={shown.mode === i} className={shown.mode === i ? "on" : ""} onClick={() => setPick(i)}>
              {m}
            </button>
          ))}
        </div>
        <label className="amt">
          <span>Amount</span>
          <input type="range" min={0} max={300} step={1} value={Math.round(shown.amount)} onChange={(e) => setAmt(Number(e.target.value))} />
          <b>{Math.round(shown.amount)}%</b>
        </label>
      </div>
    </>
  );
}
