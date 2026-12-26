import { SYMBOL_PATHS } from "@/lib/logo-paths";
import { BACK, CARD_F, CARD_V, CLOUDS, CUBE_F, CUBE_V, FINAL, GLYPH_F, GLYPH_V, VERT } from "./shaders";
import { createWorld, euler, type Hand, type Home, type Layout, type Letter, type Place, type V3, type World } from "./world";

export type { V3 } from "./world";
export type Light = { zen: V3; hor: V3; sunCol: V3; lit: V3; shade: V3; stars: number; disc: number };
export type SkyState = {
  cam: V3; look: V3; fov: number; light: Light; sun: V3;
  mark: number[]; fold: number; // x, y, scale, z; how far the leaves are shut
  word: number; up: number; base: number; z: number; wide: number; tall: number; // which word, how much of it is out, where it stands, how big it may be
  speed: number; road: number; swell: number; crowd: number; open: number; cz: number; orbit: number;
  flock: number; lead: number; leadUp: number; side: number; roll: number;
  dim: number; // how far the near cloud falls into shade, so the words over it can be read
  // only the film uses these
  pf?: number;            // the lens the words were set for, so a longer lens really brings them closer
  under?: number; city?: number; rain?: number; bolt?: [number, number, number]; bot?: number;
  iris?: [number, number, number, number]; veil?: [number, number, number, number];
  drop?: boolean;         // the letters fall out of the cloud above instead of climbing out of the one below
  run?: number;           // how fast the full stop spins as it rolls
  hold?: boolean;         // after a cut, find the words already standing
  sq?: [number, number];  // the sun as a square: half its size in radians, and its glow
  wall?: [number, number, number, number, number]; // the towers that spell the name: lit, city dark, our window, how far, how wide the name may be
  heart: number; beat: number; // is the full stop beating, and how bright it is right now
};
export type Shot = { src: string; owner: number; once?: boolean }; // once: it flies by itself, the others fill the sky

const EM = 440, CELL = 500, PAD = 16;
type Cut = { u: [number, number, number, number]; x0: number; x1: number };

/** Every letter the page needs, once, white on black. */
function atlas(chars: string[], family: string) {
  const cols = 8, rows = Math.ceil(chars.length / cols), c = document.createElement("canvas");
  c.width = cols * CELL; c.height = rows * CELL;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#fff"; x.font = `500 ${EM}px ${family}`; x.textBaseline = "alphabetic";
  const cut: Record<string, Cut> = {};
  chars.forEach((ch, i) => {
    const a = (i % cols) * CELL, b = Math.floor(i / cols) * CELL, w = x.measureText(ch).width;
    x.fillText(ch, a + PAD, b + 0.80 * EM + 8);
    cut[ch] = { u: [a / c.width, (b + 2) / c.height, (a + w + PAD * 2) / c.width, (b + CELL - 4) / c.height], x0: -PAD / EM, x1: (w + PAD) / EM };
  });
  // how each line falls, kerning included, in ems
  const lay = (lines: string[]): Layout => {
    const letters: Letter[] = []; let width = 0, stop: Layout["stop"] = null;
    lines.forEach((l, line) => {
      let k = 0;
      for (let i = 0; i < l.length; i++) {
        const ch = l[i], w = x.measureText(ch).width / EM, at = (x.measureText(l.slice(0, i + 1)).width - x.measureText(ch).width) / EM - 0.045 * k; k++;
        if (ch === " ") continue;
        if (ch === "." && line === lines.length - 1) { stop = { x: at + 0.135, line, side: 0.142 }; width = Math.max(width, at + 0.21); continue; }
        letters.push({ ch, line, x: at, w }); width = Math.max(width, at + w);
      }
    });
    return { letters, width, lines: lines.length, stop };
  };
  return { c, cut, lay };
}

/** The website everybody has. */
function siteCanvas(name = "", family = "sans-serif") {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 640;
  const x = c.getContext("2d")!;
  const r = (a: number, b: number, w: number, h: number, rr: number, f: string) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, rr); x.fill(); };
  r(0, 0, 1024, 640, 0, "#f3f4f6");
  r(0, 0, 1024, 58, 0, "#fbfbfc");
  const say = (px: number, a: number, b: number, max: number, f: string) => { x.fillStyle = f; x.font = `600 ${px}px ${family}`; const w = x.measureText(name).width, k = Math.min(1, max / w); x.save(); x.translate(a, b); x.scale(k, k); x.fillText(name, 0, 0); x.restore(); };
  if (name) say(34, 40, 41, 300, "#6d727c"); else r(40, 20, 84, 18, 5, "#a9adb5");
  for (let i = 0; i < 4; i++) r(600 + i * 74, 24, 50, 10, 5, "#c9ccd2");
  r(904, 14, 84, 30, 15, "#9ba0a9");
  if (name) say(92, 60, 206, 440, "#7d828c"); else { r(64, 120, 400, 40, 8, "#9fa4ad"); r(64, 172, 320, 40, 8, "#9fa4ad"); }
  r(64, 236, 360, 12, 6, "#ccd0d6"); r(64, 258, 300, 12, 6, "#ccd0d6");
  r(64, 296, 128, 42, 21, "#8f949e"); r(206, 296, 128, 42, 21, "#dfe1e6");
  r(548, 104, 412, 250, 16, "#d5d8de");
  x.fillStyle = "#c3c7ce"; x.beginPath(); x.moveTo(590, 330); x.lineTo(700, 200); x.lineTo(780, 290); x.lineTo(836, 236); x.lineTo(924, 330); x.fill();
  for (let i = 0; i < 3; i++) {
    const a = 64 + i * 304;
    r(a, 404, 288, 190, 14, "#ffffff");
    r(a + 22, 426, 38, 38, 19, "#c9ccd3"); r(a + 22, 482, 150, 14, 7, "#aeb2ba");
    r(a + 22, 510, 236, 9, 4, "#d7dade"); r(a + 22, 528, 210, 9, 4, "#d7dade"); r(a + 22, 546, 170, 9, 4, "#d7dade");
  }
  return c;
}

/** Distance to each leaf's edge (negative inside), one leaf to a channel, in the mark's own units. */
function markField() {
  const W = 768, H = 614, S = W / 3, n = W * H, INF = 1e20; // the domain is 3 by 2.4
  const res = new Float32Array(n * 2);
  SYMBOL_PATHS.slice(0, 2).forEach((path, ch) => {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true })!, k = (1.6 / 312) * S;
    x.translate(W / 2, H / 2); x.scale(k, k); x.translate(-277.5, -286); x.fill(new Path2D(path));
    const a = x.getImageData(0, 0, W, H).data, out = new Float64Array(n), inn = new Float64Array(n);
    for (let i = 0; i < n; i++) { const v = a[i * 4 + 3] / 255; out[i] = v === 1 ? 0 : v === 0 ? INF : Math.max(0, 0.5 - v) ** 2; inn[i] = v === 1 ? INF : v === 0 ? 0 : Math.max(0, v - 0.5) ** 2; }
    const f = new Float64Array(W), z = new Float64Array(W + 1), v = new Uint16Array(W);
    const pass = (g: Float64Array, o: number, st: number, len: number) => {
      v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = g[o];
      for (let q = 1, kk = 0, s = 0; q < len; q++) { f[q] = g[o + q * st]; do { const r = v[kk]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[kk] && --kk > -1); v[++kk] = q; z[kk] = s; z[kk + 1] = INF; }
      for (let q = 0, kk = 0; q < len; q++) { while (z[kk + 1] < q) kk++; const r = v[kk]; g[o + q * st] = f[r] + (q - r) * (q - r); }
    };
    for (const g of [out, inn]) { for (let i = 0; i < W; i++) pass(g, i, W, H); for (let j = 0; j < H; j++) pass(g, j * W, 1, W); }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) res[((H - 1 - j) * W + i) * 2 + ch] = (Math.sqrt(out[j * W + i]) - Math.sqrt(inn[j * W + i])) / S;
  });
  return { W, H, data: res };
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export function createSky(canvas: HTMLCanvasElement, words: string[][], shots: Shot[], family: string, still: boolean) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const half = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
  const small = Math.min(innerWidth, innerHeight) < 600;

  const program = (vs: string, fs: string, names: string[]) => {
    const p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const sh = gl.createShader(t)!; gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error("sky shader: " + gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    names.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("sky link: " + gl.getProgramInfoLog(p));
    const loc = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n: string) => { if (!loc.has(n)) loc.set(n, gl.getUniformLocation(p, n)); return loc.get(n)!; } };
  };
  type Prog = ReturnType<typeof program>;
  let clouds: Prog, behind: Prog, final: Prog, glyph: Prog, card: Prog, cube: Prog;
  try { clouds = program(VERT, CLOUDS, ["a"]); behind = program(VERT, BACK, ["a"]); final = program(VERT, FINAL, ["a"]); glyph = program(GLYPH_V, GLYPH_F, []); card = program(CARD_V, CARD_F, ["a"]); cube = program(CUBE_V, CUBE_F, ["p", "n"]); } catch (e) { console.error(e); return null; }

  const mesh = (data: Float32Array, sizes: number[]) => {
    const v = gl.createVertexArray()!; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = sizes.reduce((a, b) => a + b, 0) * 4; let o = 0;
    sizes.forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, stride, o); o += s * 4; });
    return { v, n: data.length / (stride / 4) };
  };
  const full = mesh(new Float32Array([-1, -1, 3, -1, -1, 3]), [2]);
  const none = gl.createVertexArray()!;
  const sheet = (() => { const X = 20, Y = 12, d: number[] = []; for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) { const a = i / X, b = j / Y, c = (i + 1) / X, e = (j + 1) / Y; d.push(a, b, c, b, c, e, a, b, c, e, a, e); } return mesh(new Float32Array(d), [2]); })();
  const block = (() => {
    const d: number[] = [];
    for (const [n, u, v] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]])
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) d.push(...[0, 1, 2].map((k) => n[k] + u[k] * a + v[k] * b), ...n);
    return mesh(new Float32Array(d), [3, 3]);
  })();

  const tex = (min: number, wrap: number, kind: number = gl.TEXTURE_2D) => {
    const t = gl.createTexture()!; gl.bindTexture(kind, t);
    gl.texParameteri(kind, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(kind, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(kind, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(kind, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  // noise: green is red moved by (37, 239), so one look-up gives two slices
  const noise = tex(gl.LINEAR, gl.REPEAT);
  {
    const d = new Uint8Array(131072), r = new Uint8Array(65536); let s = 1234567;
    for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; r[i] = s >>> 24; }
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = y * 256 + x; d[i * 2] = r[i]; d[i * 2 + 1] = r[((y - 239 + 512) % 256) * 256 + ((x - 37 + 256) % 256)]; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, 256, 256, 0, gl.RG, gl.UNSIGNED_BYTE, d);
  }
  const sdf = tex(gl.LINEAR, gl.CLAMP_TO_EDGE);
  { const f = markField(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, f.W, f.H, 0, gl.RG, gl.FLOAT, f.data); }
  const site = tex(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, siteCanvas()); gl.generateMipmap(gl.TEXTURE_2D);

  const alphabet = (w: string[][]) => [...new Set(w.flat().join("").replace(/[ .]/g, ""))];
  let at = atlas(alphabet(words), family);
  const letters = tex(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, at.c); gl.generateMipmap(gl.TEXTURE_2D);
  if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  let layouts = words.map(at.lay), nameR = 4;
  const nameT = tex(gl.LINEAR, gl.CLAMP_TO_EDGE);
  /** the name as the city writes it: stretched to fill the picture, which is squeezed back to its own shape on the towers */
  const lights = (n: string) => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#000"; x.fillRect(0, 0, 1024, 256); x.fillStyle = "#fff"; x.font = `700 300px ${family}`;
    const w = Math.max(1, x.measureText(n).width); nameR = w / 256; x.setTransform(1008 / w, 0, 0, 1, 8, 236); x.fillText(n, 0, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, nameT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  };
  lights("Alro");

  // the projects' screens, all in one stack
  const SW = small ? 512 : 768, SH = small ? 320 : 480, /* they never fly closer than this */ tint: V3[] = shots.map(() => [0.2, 0.2, 0.2]);
  const stack = tex(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE, gl.TEXTURE_2D_ARRAY);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(SW)) + 1, gl.RGBA8, SW, SH, shots.length);
  if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  let loaded = 0;
  shots.forEach((s, i) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas"); c.width = SW; c.height = SH; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(im, 0, 0, SW, SH);
      const o = document.createElement("canvas"); o.width = o.height = 1; const ox = o.getContext("2d", { willReadFrequently: true })!; ox.drawImage(im, 0, 0, 1, 1); const p = ox.getImageData(0, 0, 1, 1).data; tint[i] = [p[0] / 255, p[1] / 255, p[2] / 255];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, stack); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, SW, SH, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
      if (++loaded === shots.length) gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    };
    im.src = s.src;
  });

  const world: World = createWorld(layouts, shots.map((s, layer) => ({ layer, owner: s.owner, once: s.once })), small, still);

  // where the visitor has wiped (screen) and what has passed through the sea (world)
  const paint = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d")!; x.fillStyle = "#000"; x.fillRect(0, 0, w, h); return { c, x, w, h, t: tex(gl.LINEAR, gl.CLAMP_TO_EDGE) }; };
  let strokes = paint(256, 160), mask = paint(256, 160);
  const wake = paint(288, 256);
  const puff = (l: { x: CanvasRenderingContext2D }, a: number, b: number, r: number, k: number) => {
    const g = l.x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(255,255,255,${k})`); g.addColorStop(1, "rgba(255,255,255,0)");
    l.x.fillStyle = g; l.x.beginPath(); l.x.arc(a, b, r, 0, 7); l.x.fill();
  };
  const stir = (x: number, z: number, r: number, k: number) => puff(wake, (x / 36 + 0.5) * wake.w, ((z + 16) / 32) * wake.h, r * 8, k);
  const leafPath = SYMBOL_PATHS.map((d) => new Path2D(d));

  // a small flat picture of the letters, for the shadow they throw across the cloud
  const CW = 512, CH = 256, cast = tex(gl.LINEAR_MIPMAP_LINEAR, gl.CLAMP_TO_EDGE), castF = gl.createFramebuffer()!;
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, CW, CH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, castF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cast, 0);

  let W = 0, H = 0, lw = 0, lh = 0, q = 0.42, dprCap = 1.5, fresh = 3, had = false, shown = false;
  type Buf = { f: WebGLFramebuffer; t: WebGLTexture[] };
  let ping: Buf[] = [];
  const sceneT = tex(gl.LINEAR, gl.CLAMP_TO_EDGE), sceneF = gl.createFramebuffer()!;
  const size = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, dpr = Math.min(devicePixelRatio || 1, dprCap);
    W = canvas.width = Math.round(w * dpr); H = canvas.height = Math.round(h * dpr);
    lw = Math.max(160, Math.round(w * q)); lh = Math.max(120, Math.round(h * q));
    gl.activeTexture(gl.TEXTURE0);
    for (const b of ping) { gl.deleteFramebuffer(b.f); b.t.forEach((t) => gl.deleteTexture(t)); }
    ping = [0, 1].map(() => {
      const f = gl.createFramebuffer()!, t = [0, 1, 2].map(() => tex(gl.LINEAR, gl.CLAMP_TO_EDGE));
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      t.forEach((x, i) => {
        gl.bindTexture(gl.TEXTURE_2D, x);
        if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, lw, lh, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, lw, lh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, x, 0);
      });
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
      return { f, t };
    });
    gl.bindTexture(gl.TEXTURE_2D, sceneT);
    if (half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sceneF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneT, 0);
    const mh = Math.max(96, Math.round((256 * h) / w));
    gl.deleteTexture(strokes.t); gl.deleteTexture(mask.t); strokes = paint(256, mh); mask = paint(256, mh);
    fresh = 3;
  };
  size();

  let basis: number[] = [1, 0, 0, 0, 1, 0, 0, 0, 1], cur: SkyState | null = null, wind = 0, clock = 0, travel = 0, idx = 0, shift = 0;
  let last: { x: number; y: number } | null = null, lastW: { x: number; z: number } | null = null, travelled = 0;

  const ray = (nx: number, ny: number): V3 => {
    const v = [(nx * 2 - 1) * (W / H), 1 - ny * 2, -(cur?.fov ?? 1.6)];
    return norm([0, 1, 2].map((i) => basis[i] * v[0] + basis[3 + i] * v[1] + basis[6 + i] * v[2]) as V3);
  };
  const onZ = (nx: number, ny: number, z: number) => { const d = ray(nx, ny), c = cur?.cam ?? [0, 2, 10]; const t = Math.abs(d[2]) < 0.02 ? 20 : clampT((z - c[2]) / d[2]); return { x: c[0] + d[0] * t, y: c[1] + d[1] * t }; };
  const clampT = (t: number) => (t < 0 ? 40 : Math.min(t, 80));
  const ground = (nx: number, ny: number) => { if (!cur) return null; const d = ray(nx, ny); if (d[1] > -0.015) return null; const t = (0.3 - cur.cam[1]) / d[1]; return t > 0 && t < 60 ? { x: cur.cam[0] + d[0] * t, z: cur.cam[2] + d[2] * t } : null; };
  const toScreen = (x: number, y: number, z: number) => {
    const c = cur?.cam ?? [0, 2, 10], p = [x - c[0], y - c[1], z - c[2]], f = cur?.fov ?? 1.6;
    const a = p[0] * basis[0] + p[1] * basis[1] + p[2] * basis[2], b = p[0] * basis[3] + p[1] * basis[4] + p[2] * basis[5], d = Math.max(0.05, -(p[0] * basis[6] + p[1] * basis[7] + p[2] * basis[8]));
    return { x: (f * a) / d / (W / H) / 2 + 0.5, y: 0.5 - (f * b) / d / 2, k: f / d / 2 }; // k: screen heights to one unit
  };

  /** the word's size and place on this screen */
  const place = (s: SkyState): { at: Place; stop: Home } => {
    const L = layouts[Math.max(0, s.word)], D = Math.max(1, 10 - s.z), a = W / H, pf = s.pf ?? s.fov, hw = (D / pf) * a * 0.92, hh = D / pf;
    const em = Math.min(s.wide / L.width, (2 * hw) / L.width, (hh * 2 * s.tall) / (0.78 + (L.lines - 1) * 0.9));
    const pl = { cx: 0, base: s.base, em, z: s.z };
    const st = L.stop; return { at: pl, stop: st ? { x: (st.x - L.width / 2) * em, y: s.base + (L.lines - 1 - st.line) * 0.9 * em + st.side * 0.72 * em, z: s.z + 0.12, side: st.side * em, key: "w" + s.word } : null };
  };

  /** where a landed screen hangs, and how wide it is */
  const leadAt = (s: SkyState): [number, number, number, number] => { const a = W / H, D = 10 - 2.2, pf = s.pf ?? s.fov, hw = (D / pf) * a, w = Math.min(10.4, hw * 1.86, ((D / pf) * 2 * 0.565) / 0.625); return [a > 1 ? s.side * 0.35 : 0, a < 0.85 ? 3.0 : 0.05 + w * 0.3125, 2.2, w]; };

  const bind = (u: number, t: WebGLTexture, kind: number = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(kind, t); };
  const common = (g: Prog, s: SkyState) => {
    gl.useProgram(g.p);
    bind(0, noise); gl.uniform1i(g.u("uNoise"), 0); bind(1, sdf); gl.uniform1i(g.u("uSdf"), 1);
    gl.uniform1f(g.u("uT"), wind); gl.uniform1f(g.u("uTravel"), travel); gl.uniform1f(g.u("uFov"), s.fov); gl.uniform1f(g.u("uAspect"), W / H);
    gl.uniform3fv(g.u("uCam"), s.cam); gl.uniform3fv(g.u("uSun"), s.sun); gl.uniform3fv(g.u("uSunCol"), s.light.sunCol); gl.uniform3fv(g.u("uLit"), s.light.lit); gl.uniform3fv(g.u("uShade"), s.light.shade); gl.uniform3fv(g.u("uHor"), s.light.hor); gl.uniform3fv(g.u("uZen"), s.light.zen);
    gl.uniformMatrix3fv(g.u("uBasis"), false, basis);
    const v = world.leaves; gl.uniform3fv(g.u("uLeafC"), [v[0].x, v[0].y, v[0].z, v[1].x, v[1].y, v[1].z]); gl.uniformMatrix3fv(g.u("uLeafR"), false, [...euler(v[0].rx, v[0].ry, v[0].rz), ...euler(v[1].rx, v[1].ry, v[1].rz)]); gl.uniform1f(g.u("uLeafS"), s.mark[2]);
  };
  const solid = (g: Prog, s: SkyState, flat: boolean) => {
    gl.useProgram(g.p); gl.uniform1f(g.u("uFlat"), flat ? 1 : 0); gl.uniform3fv(g.u("uCam"), s.cam); gl.uniformMatrix3fv(g.u("uBasis"), false, basis); gl.uniform1f(g.u("uFov"), s.fov); gl.uniform1f(g.u("uAspect"), W / H);
    gl.uniform3fv(g.u("uSun"), s.sun); gl.uniform3fv(g.u("uSunCol"), s.light.sunCol); gl.uniform3fv(g.u("uLit"), s.light.lit); gl.uniform3fv(g.u("uShade"), s.light.shade); gl.uniform3fv(g.u("uHor"), s.light.hor);
  };
  const drawWords = (s: SkyState, flat: boolean) => {
    let any = false;
    world.words.forEach((w) => {
      const { em, base } = w.at, L = w.layout, order = L.letters.map((_, i) => i).filter((i) => (w.drop ? w.b[i].y < base + 7 : w.b[i].y > base - 0.75 * em - 0.6)).sort((a, b) => w.b[a].z - w.b[b].z);
      if (!order.length) return;
      if (!any) { any = true; solid(glyph, s, flat); gl.bindVertexArray(none); bind(2, letters); gl.uniform1i(glyph.u("uAtlas"), 2); gl.uniform4f(glyph.u("uHeart"), world.dot.b.x, world.dot.b.y, world.dot.b.z, flat ? 0 : s.beat); }
      const n = flat ? 1 : s.pf ? 14 : small ? 5 : 9; gl.uniform1i(glyph.u("uSheets"), n); gl.uniform1f(glyph.u("uDeep"), flat ? 0 : 0.11 * em);
      for (const i of order) {
        const l = L.letters[i], b = w.b[i], c = at.cut[l.ch];
        gl.uniform3f(glyph.u("uPos"), b.x, b.y, b.z); gl.uniformMatrix3fv(glyph.u("uRot"), false, euler(b.rx, b.ry, b.rz));
        const top = 0.80 + 6 / EM - 0.35, bot = 0.80 + 8 / EM - (CELL - 4) / EM - 0.35;
        gl.uniform4f(glyph.u("uQuad"), (c.x0 - l.w / 2) * em, bot * em, (c.x1 - l.w / 2) * em, top * em); gl.uniform4fv(glyph.u("uUv"), c.u); gl.uniform1f(glyph.u("uHit"), w.hit[i]);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n);
      }
    });
    return any;
  };
  const drawDot = (s: SkyState) => {
    if (world.dot.mode === "wait") return;
    solid(cube, s, false); gl.bindVertexArray(block.v); gl.uniform3f(cube.u("uPos"), world.dot.b.x, world.dot.b.y, world.dot.b.z); gl.uniformMatrix3fv(cube.u("uRot"), false, world.dot.m); gl.uniform1f(cube.u("uSide"), world.dot.side * (1 + s.beat * 0.22)); gl.uniform1f(cube.u("uHot"), world.dot.hot + s.beat * 1.2);
    gl.enable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, block.n); gl.disable(gl.CULL_FACE);
  };

  return {
    world, toScreen, ground, onZ,
    /** how far the visitor has wiped, in screen widths */
    get travelled() { return travelled; },
    resetWipe() { travelled = 0; strokes.x.fillStyle = "#000"; strokes.x.fillRect(0, 0, strokes.w, strokes.h); },
    lift() { last = null; lastW = null; },
    /** nx, ny in 0 to 1. Inside the cloud the hand wipes, above it the hand parts the sea */
    stroke(nx: number, ny: number, wiping: boolean) {
      if (wiping) {
        const a = nx * strokes.w, b = ny * strokes.h, r = Math.max(strokes.w, strokes.h) * 0.10, p = last ?? { x: a, y: b }, d = Math.hypot(a - p.x, b - p.y), n = Math.max(1, Math.ceil(d / 4));
        for (let i = 1; i <= n; i++) puff(strokes, p.x + ((a - p.x) * i) / n, p.y + ((b - p.y) * i) / n, r, 0.5);
        travelled += d / strokes.w; last = { x: a, y: b }; return;
      }
      last = null; const g = ground(nx, ny); if (!g) { lastW = null; return; }
      const p = lastW ?? g, d = Math.min(Math.hypot(g.x - p.x, g.z - p.z), 16), n = Math.max(1, Math.ceil(d / 0.35)), far = 1 + Math.max(0, 6 - g.z) * 0.05;
      for (let i = 1; i <= n; i++) stir(p.x + ((g.x - p.x) * i) / n, p.z + ((g.z - p.z) * i) / n, 1.15 * far, 0.30);
      lastW = g;
    },
    /** a press, anywhere: on the sea, on a letter, on the open sky */
    press(nx: number, ny: number, k = 1) {
      if (!cur) return; const g = ground(nx, ny), w = onZ(nx, ny, cur.word >= 0 && cur.up > 0.5 ? cur.z : g ? 2 : -2);
      const near = g && g.z > cur.z ? { x: g.x, y: 0.4, z: g.z } : { x: w.x, y: w.y, z: cur.word >= 0 ? cur.z : g ? Math.max(g.z, -8) : -2 };
      world.press(near.x, near.y, near.z, k, nx, ny); if (g) stir(g.x, g.z, 2.2, 0.8);
    },
    /** press a landed screen: it ripples from there */
    tap(nx: number, ny: number) {
      const c = world.cards.find((x) => x.lead); if (!c) return false; const p = onZ(nx, ny, c.b.z), u = ((p.x - c.b.x) / c.w) * 2, v = ((p.y - c.b.y) / (c.w * 0.625)) * 2;
      if (Math.abs(u) > 1 || Math.abs(v) > 1) return false; c.tap = { u, v, t: 0 }; c.b.wy += u * 1.6; c.b.wx -= v * 1.1; c.b.vz -= 3; return true;
    },
    /** which flying screen is under the hand, as the project it belongs to */
    pick(nx: number, ny: number) {
      let best = -1, bd = 1e9; for (const c of world.cards) { if (c.lead) continue; const p = toScreen(c.b.x, c.b.y, c.b.z), r = c.w * p.k * 0.6, d = Math.hypot((nx - p.x) * (W / H), ny - p.y); if (d < r && c.b.z > -20 && -c.b.z < bd) { bd = -c.b.z; best = shots[c.layer].owner; } } return best;
    },
    place, leadAt,
    /** a cut: nothing of the last shot may show in the next, not even in the cloud's memory */
    /** new words, and the name they carry: the sentence, the grey sites and the towers all change to it */
    rename(next: string[][], name: string) {
      gl.activeTexture(gl.TEXTURE0); at = atlas(alphabet(next), family); gl.bindTexture(gl.TEXTURE_2D, letters); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, at.c); gl.generateMipmap(gl.TEXTURE_2D);
      layouts = next.map(at.lay); world.reword(layouts); lights(name || "Your name");
      gl.bindTexture(gl.TEXTURE_2D, site); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, siteCanvas(name, family)); gl.generateMipmap(gl.TEXTURE_2D);
    },
    cut() { fresh = 2; world.cut(); lastW = null; },
    quality(nq: number, cap: number) { if (Math.abs(nq - q) > 0.01 || cap !== dprCap) { q = nq; dprCap = cap; size(); } },
    get q() { return q; }, get cap() { return dprCap; }, size,
    /** milliseconds a frame really costs, by making the graphics card finish it */
    cost(n: number) { if (!cur) return 0; const px = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) { this.draw(cur, 0.016, [0, 0], { on: false, nx: 0, ny: 0, vx: 0, vy: 0, speed: 0, at: () => ({ x: 0, y: 0 }) }, 0); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return (performance.now() - t) / n; },

    /** point the camera; call before asking where anything is on screen */
    aim(s: SkyState, roll: number) {
      cur = s; const back = norm(sub(s.cam, s.look)), right0 = norm(cross([0, 1, 0], back)), up0 = cross(back, right0), c = Math.cos(roll), n = Math.sin(roll);
      const right = [0, 1, 2].map((i) => right0[i] * c + up0[i] * n) as V3, up = [0, 1, 2].map((i) => up0[i] * c - right0[i] * n) as V3; basis = [...right, ...up, ...back];
    },
    /** move the air and everything in it. fly: how far the scroll has carried us forward */
    move(s: SkyState, dt: number, fly: number, home: Home, lean: number, hand: Hand) {
      wind += dt * s.speed; clock += dt; const go = dt * 0.75 * s.speed + (s.speed < 0.02 ? 0 : fly); travel += go; shift += (go / 32) * wake.h;
      const pl = place(s);
      world.step(dt, { word: s.word, up: s.up, at: pl.at, calm: 0, mark: s.mark, fold: s.fold, lean, flock: s.flock, lead: s.lead, leadUp: s.leadUp, leadAt: leadAt(s), home, drop: s.drop, run: s.run, hold: s.hold, roll: s.roll, floor: (s.crowd > 0.4 && s.open < 0.6) || s.under ? -50 : 0.12, clock: s.speed < 0.02 ? 0 : 1, edge: W / H / s.fov }, hand);
      for (const p of world.splashes) stir(p.x, p.z, 1.0 + p.k * 0.7, 0.55 * p.k + 0.2); world.splashes.length = 0;
      const g = world.gust; if (g.x > -14 && g.x < 14 && s.speed > 0.05) stir(g.x, g.z + Math.sin(g.x * 0.6) * 0.8, 0.8, 0.20);
      const dd = world.dot; if ((dd.mode === "free" || s.roll >= 0) && dd.b.y < 0.7) stir(dd.b.x, dd.b.z, 0.8, 0.4);
    },
    draw(s: SkyState, dt: number, look: [number, number], hand: Hand, rush: number) {
      idx++; gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
      // both paintings heal: the cloud always closes again. What passed drifts towards us with the sea
      const fade = (l: typeof wake, k: number) => { l.x.fillStyle = `rgba(0,0,0,${Math.min(1, k * dt)})`; l.x.fillRect(0, 0, l.w, l.h); };
      const px = Math.trunc(shift); if (px) { shift -= px; wake.x.globalCompositeOperation = "copy"; wake.x.drawImage(wake.c, 0, px); wake.x.globalCompositeOperation = "destination-over"; wake.x.fillStyle = "#000"; wake.x.fillRect(0, 0, wake.w, wake.h); wake.x.globalCompositeOperation = "source-over"; }
      fade(wake, 0.62); gl.bindTexture(gl.TEXTURE_2D, wake.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wake.c);
      if (s.crowd > 0.001) {
        if (s.open < 0.01) fade(strokes, 0.28);
        mask.x.drawImage(strokes.c, 0, 0);
        if (s.open > 0.001) {
          const o = s.open, kk = (mask.h / 312) * (0.05 + 0.95 * o + 26 * Math.pow(o, 4)) * Math.min(1, (mask.w / mask.h) * 0.8 + 0.2), f = Math.min(1, o * 1.4);
          mask.x.save(); mask.x.translate(mask.w / 2, mask.h * 0.5); mask.x.scale(kk, kk); mask.x.translate(-277.5 + 57 * f, -286 - 34 * f);
          mask.x.fillStyle = "#fff"; mask.x.shadowColor = "#fff"; mask.x.shadowBlur = 10 + 34 * o; for (const p of leafPath) mask.x.fill(p); mask.x.restore();
        }
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, mask.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask.c); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      }

      const a = ping[idx & 1], b = ping[(idx + 1) & 1], need = s.crowd < 0.5 || s.open > 0 || travelled > 0;
      if (need && !had) fresh = Math.max(fresh, 2); had = need;
      const shocks = world.shocks.slice(-3), leadCard = world.cards.find((c) => c.lead);
      if (need) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, castF); gl.viewport(0, 0, CW, CH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const lettersOut = drawWords(s, true); gl.disable(gl.BLEND); bind(7, cast); if (lettersOut) gl.generateMipmap(gl.TEXTURE_2D);

        gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.viewport(0, 0, lw, lh); gl.bindVertexArray(full.v); common(clouds, s);
        b.t.forEach((t, i) => { bind(3 + i, t); gl.uniform1i(clouds.u("uP" + i), 3 + i); });
        bind(6, wake.t); gl.uniform1i(clouds.u("uWake"), 6); gl.uniform1i(clouds.u("uCast"), 7); bind(8, stack, gl.TEXTURE_2D_ARRAY); gl.uniform1i(clouds.u("uShots"), 8);
        gl.uniform1f(clouds.u("uBlend"), fresh > 0 ? 1 : Math.min(1, 0.16 + dt * 4 + rush * 3)); gl.uniform1f(clouds.u("uSeed"), still ? 1 : idx % 64);
        gl.uniform1f(clouds.u("uRoad"), s.road); gl.uniform1f(clouds.u("uSwell"), s.swell); gl.uniform1f(clouds.u("uSplit"), s.z); gl.uniform1f(clouds.u("uSplit2"), s.mark[3]); gl.uniform1f(clouds.u("uCastOn"), lettersOut && !s.under ? 1 : 0);
        const live = shocks.map((k) => [k.x, k.z, k.r, k.k * Math.exp(-k.t * 1.35)]); while (live.length < 3) live.push([0, 0, 0, 0]);
        gl.uniform4fv(clouds.u("uShock"), live.flat()); gl.uniform1i(clouds.u("uShocks"), shocks.length); gl.uniform1f(clouds.u("uTop"), 1.65 + 0.95 * Math.min(1, live.reduce((m, k) => Math.max(m, k[3]), 0)));
        gl.uniform1f(clouds.u("uGlow"), leadCard && s.leadUp > 0 ? Math.min(1, leadCard.w / 9) * (1 - Math.min(1, Math.abs(leadCard.b.z - 2.2) / 6)) : 0);
        if (leadCard) { gl.uniform4f(clouds.u("uGlowRect"), leadCard.b.x, leadCard.b.y, leadCard.w / 2, leadCard.w * 0.3125); gl.uniform1f(clouds.u("uGlowZ"), leadCard.b.z); gl.uniform1f(clouds.u("uLayer"), leadCard.layer); }
        // the full stop glows a little, and so do the screens that pass low
        const lamps: { p: number[]; c: number[] }[] = [];
        if (world.dot.mode !== "wait" && s.crowd < 0.5) lamps.push({ p: [world.dot.b.x, world.dot.b.y, world.dot.b.z, 0.34 + world.dot.hot * 0.4 + s.beat * 1.7], c: [1, 0.24, 0.1] });
        if (s.flock > 0.05) for (const c of [...world.cards].filter((k) => !k.lead && k.b.z > -14).sort((x, y) => y.b.z - x.b.z).slice(0, small ? 1 : 3)) lamps.push({ p: [c.b.x, Math.min(c.b.y, 2.0), c.b.z, 0.8], c: tint[c.layer] });
        gl.uniform1i(clouds.u("uLamps"), lamps.length); gl.uniform1f(clouds.u("uBeat"), s.beat); if (lamps.length) { const p = lamps.flatMap((l) => l.p), c = lamps.flatMap((l) => l.c); while (p.length < 16) p.push(0); while (c.length < 12) c.push(0); gl.uniform4fv(clouds.u("uLamp"), p); gl.uniform3fv(clouds.u("uLampC"), c); }
        gl.uniform1i(clouds.u("uSteps"), 72); gl.uniform1f(clouds.u("uUnder"), s.under ?? 0); gl.uniform1f(clouds.u("uBot"), s.bot ?? -1.9); gl.uniform3fv(clouds.u("uBolt"), s.bolt ?? [0, 0, 0]);
        gl.drawArrays(gl.TRIANGLES, 0, 3); if (fresh > 0) fresh--;

        gl.bindFramebuffer(gl.FRAMEBUFFER, sceneF); gl.viewport(0, 0, W, H); common(behind, s);
        bind(3, a.t[1]); gl.uniform1i(behind.u("uV1"), 3); bind(4, a.t[2]); gl.uniform1i(behind.u("uV2"), 4);
        gl.uniform1f(behind.u("uCity"), s.city ?? 0); gl.uniform2fv(behind.u("uSq"), s.sq ?? [0, 0]); bind(9, nameT); gl.uniform1i(behind.u("uName"), 9);
        { const w = s.wall, wide = w ? Math.min(w[4], 17 * nameR) : 1, high = wide / nameR, cell = Math.min(0.92, high / 13); gl.uniform4f(behind.u("uWall"), wide, w ? w[3] : 0, w ? 4.4 + (17 - high) * 0.55 : 0, high); gl.uniform4f(behind.u("uLit2"), w ? w[0] : 0, w ? w[1] : 0, w ? w[2] : 0, cell); } gl.uniform3fv(behind.u("uBolt"), s.bolt ?? [0, 0, 0]); gl.uniform1f(behind.u("uStars"), s.light.stars); gl.uniform1f(behind.u("uDisc"), s.light.disc); gl.uniform1f(behind.u("uTime"), still ? 0 : clock); gl.uniform1f(behind.u("uPx"), 2 / (s.fov * H));
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        // the things, far to near
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const cards = world.cards.filter((c) => c.b.z > -44).sort((x, y) => x.b.z - y.b.z), dotZ = world.dot.b.z; let dotDone = s.crowd > 0.4;
        if (!dotDone && s.word >= 0 && dotZ < s.z - 0.6) { drawDot(s); dotDone = true; }
        if (cards.length && loaded) {
          solid(card, s, false); gl.bindVertexArray(sheet.v); bind(8, stack, gl.TEXTURE_2D_ARRAY); gl.uniform1i(card.u("uShots"), 8); gl.uniform1f(card.u("uRatio"), 1.6);
          for (const c of cards) {
            const k = c.b; gl.uniform3f(card.u("uPos"), k.x, k.y, k.z); gl.uniformMatrix3fv(card.u("uRot"), false, euler(k.rx, k.ry, k.rz)); gl.uniform2f(card.u("uSize"), c.w, c.w * 0.625);
            gl.uniform2f(card.u("uBend"), c.bx, c.by); gl.uniform1f(card.u("uFlutter"), c.lead ? 0.012 : 0.05 + Math.min(0.07, Math.abs(k.vx) * 0.012)); gl.uniform1f(card.u("uPhase"), world.time * (c.lead ? 1.4 : 3.2) + c.layer);
            const tp = c.tap; gl.uniform4f(card.u("uTap"), tp?.u ?? 0, tp?.v ?? 0, tp ? tp.t * 1.7 : 0, tp ? 0.075 * Math.exp(-tp.t * 2.1) : 0);
            gl.uniform1f(card.u("uLayer"), c.layer); gl.uniform1f(card.u("uAlpha"), Math.min(1, (k.z + 44) / 14)); gl.drawArrays(gl.TRIANGLES, 0, sheet.n);
          }
        }
        drawWords(s, false); if (!dotDone) drawDot(s); gl.disable(gl.BLEND);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(final.p); gl.bindVertexArray(full.v);
      bind(0, noise); gl.uniform1i(final.u("uNoise"), 0); bind(2, sceneT); gl.uniform1i(final.u("uScene"), 2); bind(3, (need ? a : b).t[0]); gl.uniform1i(final.u("uV0"), 3); bind(6, mask.t); gl.uniform1i(final.u("uMask"), 6); bind(7, site); gl.uniform1i(final.u("uSite"), 7);
      gl.uniform1f(final.u("uT"), wind); gl.uniform1f(final.u("uAspect"), W / H); gl.uniform1f(final.u("uCrowd"), s.crowd); gl.uniform1f(final.u("uClear"), s.open > 0.995 ? 1 : 0); gl.uniform1f(final.u("uCz"), s.cz);
      gl.uniform1f(final.u("uTime"), still ? 0 : clock); gl.uniform1f(final.u("uGrain"), s.speed < 0.02 ? 0 : 1); gl.uniform1f(final.u("uPx"), 2 / (s.fov * H)); gl.uniform1f(final.u("uRush"), rush); gl.uniform1f(final.u("uDim"), s.dim);
      gl.uniform1f(final.u("uRain"), s.rain ?? 0); gl.uniform1f(final.u("uBeat"), s.beat); gl.uniform1f(final.u("uBoltF"), s.bolt?.[2] ?? 0); gl.uniform4fv(final.u("uIris"), s.iris ?? [0, 0, 0, 0]); gl.uniform4fv(final.u("uVeil"), s.veil ?? [0, 0, 0, 0]);
      gl.uniform2f(final.u("uLook"), look[0], look[1]); gl.uniform3fv(final.u("uSunCol"), s.light.sunCol);
      const rings = shocks.map((k) => [(k.nx * 2 - 1) * (W / H), 1 - k.ny * 2, k.t * 1.7, k.nx || k.ny ? k.k * Math.exp(-k.t * 2.4) : 0]); while (rings.length < 3) rings.push([0, 0, 0, 0]); gl.uniform4fv(final.u("uRing"), rings.flat());
      { const d = world.dot, q = toScreen(d.b.x, d.b.y, d.b.z); gl.uniform4f(final.u("uDot"), (q.x * 2 - 1) * (W / H), 1 - q.y * 2, Math.max(0.01, d.side * q.k), d.mode === "wait" || s.crowd > 0.4 ? 0 : 1); }
      gl.uniform4f(final.u("uPtr"), hand.on ? (hand.nx) * (W / H) : 9, hand.ny, Math.max(-3, Math.min(3, hand.vx * 0.12)), Math.max(-3, Math.min(3, hand.vy * 0.12)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (s.crowd > 0.4) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); drawDot(s); gl.disable(gl.BLEND); }
      gl.bindVertexArray(null);
      if (!shown) { shown = true; canvas.style.opacity = "1"; }
    },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); canvas.remove(); },
  };
}
export type Sky = NonNullable<ReturnType<typeof createSky>>;
