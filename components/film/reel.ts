import type { Light, SkyState, V3 } from "@/components/sky/engine";
import { L, LIGHT, blend, clamp, smooth, sun } from "@/components/sky/timeline";
import type { Body, Home } from "@/components/sky/world";

/* The shot list. Where the scroll picks a shot, the film plays the move to it by itself: shot() is what the
   camera sees once it has settled, move() is how it gets from one shot to the next. Both are pure, so the film
   runs the same backwards. */

export const WORDS = [
  ["Make something", "worth stopping for."], ["Make", "something", "worth", "stopping for."],
  ["Then we make", "the world see it."], ["Then we make", "the world", "see it."],
  ["Distinctive", "by design."], ["Distinctive", "by design."],
  ["Made with", "people in mind."], ["Made with", "people", "in mind."],
  ["We make more", "than digital things."], ["We make", "more than", "digital", "things."],
  ["Technology", "with a pulse."], ["Technology", "with a", "pulse."],
  ["Day 30."], ["Day 60."], ["Day 90."],
  ["Let\u2019s make", "it happen."], ["Let\u2019s make", "it happen."],
];
const W = { hero: 0, see: 2, design: 4, people: 6, more: 8, pulse: 10, d30: 12, last: 15 };

/** each shot: how much scroll it holds, in screens, and how long the move out of it plays, in seconds */
export const REEL = [
  { id: "open", len: 0.4, out: 2.3 },
  { id: "crowd", len: 0.9, out: 1.7 },
  { id: "see", len: 0.6, out: 1.9 },
  { id: "design", len: 0.65, out: 1.8 },
  { id: "people", len: 0.65, out: 2.5 },
  { id: "road", len: 0.7, out: 3.0 },
  { id: "pulse", len: 0.75, out: 1.5 },
  { id: "heart", len: 0.4, out: 1.5 },
  { id: "wall", len: 0.6, out: 1.6 },
  { id: "work0", len: 0.7, out: 1.7 },
  { id: "work1", len: 0.7, out: 1.7 },
  { id: "work2", len: 0.7, out: 1.7 },
  { id: "work3", len: 0.7, out: 1.7 },
  { id: "services", len: 0.8, out: 1.8 },
  { id: "how", len: 1.3, out: 1.6 },
  { id: "after", len: 0.6, out: 1.6 },
  { id: "day30", len: 0.5, out: 1.4 },
  { id: "day60", len: 0.5, out: 1.4 },
  { id: "day90", len: 0.5, out: 3.2 },
  { id: "last", len: 1.6, out: 2.2 },
  { id: "credits", len: 0, out: 0 },
] as const;
export type ShotId = (typeof REEL)[number]["id"];
export const at = (id: ShotId) => REEL.findIndex((r) => r.id === id);

/** each client's own weather */
export const PLACES: { light: Light; ink: boolean; el: number }[] = [
  { light: L([0.010, 0.045, 0.19], [0.10, 0.27, 0.66], [0.30, 0.46, 0.92], [0.27, 0.42, 0.78], [0.025, 0.06, 0.17], 0.35, 0), ink: false, el: 0.5 }, // floodlights on a court
  { light: L([0.55, 0.36, 0.20], [1.0, 0.86, 0.64], [1.0, 0.60, 0.24], [1.0, 0.91, 0.78], [0.55, 0.40, 0.29]), ink: true, el: 0.22 }, // a jeweller's window
  { light: L([0.74, 0.75, 0.77], [0.97, 0.95, 0.91], [0.42, 0.36, 0.28], [0.99, 0.98, 0.96], [0.64, 0.64, 0.66], 0, 0), ink: true, el: 0.7 }, // plaster and paper
  { light: L([0.020, 0.075, 0.070], [0.24, 0.40, 0.29], [0.42, 0.44, 0.22], [0.32, 0.43, 0.35], [0.035, 0.08, 0.075], 0.1, 0), ink: false, el: 0.35 }, // early, among trees
];
const STORM: Light = L([0.012, 0.014, 0.028], [0.215, 0.128, 0.080], [0.05, 0.05, 0.07], [0.10, 0.10, 0.14], [0.030, 0.030, 0.045], 0, 0);

export type Frame = SkyState & { cut: number; ink: boolean; hand: number; dot: Home; cloud: number; pf: number; shake: number };
export type Env = {
  tall: boolean; intro: number; clock: number; openBy: number; age: number;
  stop: (s: SkyState) => Home; lead: (s: SkyState) => [number, number, number, number];
  letter: (s: SkyState, ch: string, line: number) => { x: number; y: number; z: number }; dot: Body; heart: number;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const bend = (a: V3, c: V3, b: V3, t: number): V3 => mix3(mix3(a, c, t), mix3(c, b, t), t);
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const io = (t: number) => t * t * (3 - 2 * t);
const D: V3[] = [[2.7, 1.15, 7.8], [-2.9, 4.2, 8.8], [0.4, 0.95, 8.0]];
export const ROAD = (clock: number): V3 => [Math.sin(clock * 0.8) * 0.22, 0.30, 3.9];
const DOOR = sun(0, 0.13); // the sun in the middle of the o

/** The settled shot. u runs 0 to 1 through its stretch of scroll: enough to feel the camera breathe. */
export function shot(k: number, u: number, e: Env): Frame {
  const id = REEL[k].id, T = e.tall ? 1 : 0, F = T ? 1.3 : 1.6, v = u - 0.5;
  const s: Frame = {
    cam: [0, 2.75, 10], look: [0, 1.9, 0], fov: F, pf: F, light: LIGHT.dawn, sun: sun(0.052, 0.07), mark: [0, -9, 4.2, -4], fold: 0,
    word: -1, up: 0, base: 0, z: 2, wide: 11, tall: 0.5, speed: 1, road: 0, swell: 1.6, crowd: 0, open: 0, cz: 0, orbit: 0, flock: 0, lead: 0, leadUp: 0, side: 1, roll: -1,
    dim: 0, heart: 0, beat: 0, under: 0, city: 0, rain: 0, bot: -1.9, iris: [0, 0, 0, 0], veil: [0, 0, 0, 0], drop: false, run: 0, hold: false,
    cut: 0, ink: false, hand: 1, dot: null, cloud: 0, shake: 0,
  };
  const say = (w: number, base: number, wide: number, tallest = 0.5, z = 2) => { s.word = w; s.up = 1; s.base = base; s.wide = wide; s.tall = tallest; s.z = z; };
  const far: V3 = T ? [2.4, 5.6, 25] : [9.5, 5.0, 21], farLook: V3 = T ? [0, 2.2, -2] : [0.5, 1.9, -2];

  if (id === "open") {
    const p = 1 - Math.pow(1 - clamp(e.intro / 4.2), 3);
    s.cam = mix3(far, [0, 2.55 + v * -0.5, 10 - u * (T ? 0.1 : 0.9)], p); s.look = mix3(farLook, [0, T ? 0.05 : 1.82, 0], p);
    s.mark = T ? [0, 3.1, 3.7, -4] : [0, 3.25, 4.3, -4]; s.fold = u * 0.35;
    say(W.hero + T, T ? -0.25 : -0.10, 11.4, 0.5, 3.4); s.up = smooth(0.8, 2.4, e.intro);
    s.dim = smooth(2.4, 3.4, e.intro) * (T ? 1.15 : 1); s.speed = 1 + 3 * (1 - p);
    return s;
  }
  if (id === "crowd" || id === "see") {
    const here = id === "see";
    s.light = LIGHT.noon; s.sun = sun(2.35, 0.62); s.cam = [v * 0.7, 2.7, 10.4 - (here ? u * 0.8 : 0)]; s.look = [v * 0.3, 2.1, 0]; s.ink = true;
    const out = here ? 1 : e.openBy; s.crowd = here ? 0 : 1; s.open = here ? 0 : e.openBy; s.cz = -u * 16;
    s.mark = [0, out > 0.12 ? (T ? 4.2 : 3.7) : -9, T ? 3.7 : 4.3, -4]; say(W.see + T, 0, 9.6, 0.5, 3.6); s.up = out > 0.3 ? 1 : 0; s.cloud = here ? 0 : 1;
    return s;
  }
  if (id === "design") {
    s.light = LIGHT.noon; s.sun = sun(2.2, 0.75); s.ink = true; s.speed = 0.7; s.shake = 0;
    s.cam = T ? [-1.0 + v * 0.5, 0.95, 9.6] : [-3.0 + v * 1.3, 0.85 + v * 0.2, 7.0]; s.look = T ? [0, 2.7, 0] : [0.55, 2.75, 0]; s.fov = T ? 1.12 : 1.16;
    say(W.design + T, T ? 1.5 : 0.75, 10.6);
    return s;
  }
  if (id === "people") {
    s.light = LIGHT.gold; s.sun = sun(-0.42, 0.13); s.orbit = 1; s.dim = 1;
    s.cam = T ? [0.7 - u * 0.7, 2.3, 10.5 - u * 0.2] : [1.7 - u * 1.2, 2.3, 9.6 - u * 0.7]; s.look = [T ? 0 : -0.1, 1.85, 0]; say(W.people + T, -0.10, 11.8);
    return s;
  }
  if (id === "road") {
    const d = ROAD(e.clock); s.light = blend(LIGHT.gold, LIGHT.dusk, 0.5); s.sun = sun(0, T ? 0.13 : 0.25); s.cut = 1; s.road = 1; s.dim = 0.7; s.speed = 6.5; s.run = 13; s.hand = 0.35;
    s.cam = [d[0] * 0.5 + v * 0.3, 1.30, (T ? 9.7 : 7.6) - u * (T ? 0.2 : 0.4)]; s.look = [d[0] * 0.25, 1.62, 0]; s.fov = T ? 1.2 : 1.35;
    say(W.more + T, T ? 0.9 : 1.05, T ? 14 : 12.2, 0.5, 0); s.dot = { x: d[0], y: d[1], z: d[2], side: 0.36, key: "~road" };
    return s;
  }
  if (id === "pulse" || id === "heart") {
    s.light = STORM; s.sun = sun(0.4, 0.3); s.cut = 2; s.under = 1; s.city = 1; s.bot = -3.9; s.rain = 1; s.speed = 1.6; s.mark = [0, -60, 4, -4]; s.drop = true; s.heart = 1;
    s.cam = [v * 0.9, -7.0, 10.4 - u * 0.5]; s.look = [0, T ? -6.9 : -7.0, 0]; say(W.pulse + T, T ? -7.6 : -8.0, 9.8);
    if (id === "heart") { const b = e.stop(s) ?? { x: 0, y: -7, z: 2.1, side: 0.3, key: "" }, m = b.side / 0.31; s.cam = [b.x - 1.15 * m, b.y + 0.05 * m, b.z + (1.75 - u * 0.35) * m]; s.look = [b.x - 0.34 * m, b.y + 0.24 * m, b.z]; s.fov = T ? 0.95 : 1.4; s.hand = 0.12; }
    return s;
  }
  if (id === "wall") {
    s.light = LIGHT.night; s.sun = sun(-0.55, 0.42); s.speed = 0.9; s.flock = 1; s.z = 2.2; s.cut = 3; s.cam = [-0.9 + v * 2.4, 3.1 + u * 0.5, 10.6 - u]; s.look = [-0.25, 2.5, 0];
    return s;
  }
  if (id.startsWith("work")) {
    const i = +id[4], p = PLACES[i]; s.light = p.light; s.ink = p.ink; s.sun = sun(i % 2 ? -0.5 : 0.55, p.el); s.speed = 0.8; s.flock = 1; s.z = 2.2; s.cut = 3 + i; s.side = i % 2 ? -1 : 1; s.lead = i; s.leadUp = 1; s.dim = p.ink ? 0 : 0.5;
    s.cam = [s.side * (T ? 0.1 - u * 0.2 : -1.35 + u * 1.5), 2.75, 10 - u * 0.5]; s.look = [s.side * (T ? 0 : -1.5), 2.25, 0];
    return s;
  }
  if (id === "services") {
    s.light = LIGHT.before; s.sun = sun(0.4, -0.1); s.cut = 6; s.flock = 0.72; s.z = 2.2; s.cam = [0, 4.6 - u * 0.5, 12]; s.look = [0, 4.2, 0]; s.side = -1; s.lead = 3; s.dim = 1.2;
    return s;
  }
  s.cut = 6;
  if (id === "how") {
    // nothing moves but the sun
    const h = smooth(0.10, 0.80, u), m = smooth(0.80, 1, u);
    s.light = m > 0 ? blend(LIGHT.dawn, LIGHT.morning, m) : blend(LIGHT.before, LIGHT.dawn, h); s.sun = sun(T ? 0.1 : 0.55, mix(-0.09, 0.11, smooth(0, 0.85, u)) + m * 0.06); s.cam = [0, 2.75, 10]; s.look = [0, 2.0, 0]; s.speed = 0.7; s.ink = u > 0.5;
    return s;
  }
  if (id === "after") { s.light = LIGHT.morning; s.sun = sun(T ? 0.1 : 0.5, 0.24); s.cam = [-2 + u * 1.2, 4.4, 11]; s.look = [0, 2.6, 0]; s.ink = true; return s; }
  if (id.startsWith("day")) {
    const i = +id.slice(3) / 30 - 1, c = D[i]; s.light = LIGHT.noon; s.sun = sun(2.2, 0.8); s.ink = true; s.speed = 1.4; s.cam = T ? [c[0] * 0.35, c[1] + 0.6, c[2] + 1] : [c[0] * (1 - u * 0.5), c[1], c[2]]; s.look = T ? [0, 1.9, 0] : [0, i === 1 ? 1.5 : 2.3, 0]; s.fov = T ? 1.25 : 1.4;
    say(W.d30 + i, T ? 0.6 : i === 1 ? 0.2 : 0.55, 9.6, T ? 0.3 : 0.36);
    return s;
  }
  // the last line stands where the first one stood
  s.mark = T ? [0, 3.3, 3.7, -4] : [0, 3.25, 4.3, -4]; say(W.last + T, T ? 0.5 : 0.15, 9.2, 0.5, 3.4); s.dim = T ? 1.15 : 1;
  s.cam = [0, 2.55, 10 - u * 0.6]; s.look = [0, T ? 0.55 : 1.75, 0];
  // it takes its time getting there
  if (e.age < 0.75) { const p = clamp(e.age / 0.75); s.dot = { x: 7.4 - p * 1.2, y: 0.32, z: -1 + p * 3, side: 0.2, key: "~late" }; s.run = 9; }
  if (id === "credits") { s.light = LIGHT.night; s.sun = sun(0.3, 0.9); s.word = -1; s.up = 0; s.mark = [0, -9, 4, -4]; s.cam = [0, 3.4, 10]; s.look = [0, 9.5, 0]; s.speed = 0.6; s.dim = 0; s.dot = null; s.run = 0; }
  return s;
}

/** from one frame to another without a cut */
function between(a: Frame, b: Frame, x: number, via?: V3): Frame {
  const s = { ...(x < 0.5 ? a : b) } as Frame, n = (k: "fov" | "road" | "speed" | "swell" | "fold" | "dim" | "flock" | "rain" | "heart" | "hand" | "orbit" | "run") => { (s as Record<string, unknown>)[k] = mix(a[k] ?? 0, b[k] ?? 0, x); };
  for (const k of ["fov", "road", "speed", "swell", "fold", "dim", "flock", "rain", "heart", "hand", "orbit", "run"] as const) n(k);
  s.cam = via ? bend(a.cam, via, b.cam, x) : mix3(a.cam, b.cam, x); s.look = mix3(a.look, b.look, x); s.light = blend(a.light, b.light, x); s.sun = unit(mix3(a.sun, b.sun, x));
  if (a.word !== b.word) { const first = x < 0.36, w = first ? a : b; for (const k of ["word", "base", "z", "wide", "tall", "drop"] as const) (s as Record<string, unknown>)[k] = w[k]; s.up = first ? (x < 0.10 ? a.up : 0) : b.up * smooth(0.40, 0.72, x); }
  s.dot = x < 0.5 ? a.dot : b.dot; s.leadUp = x < 0.25 ? a.leadUp : x > 0.55 ? b.leadUp : 0;
  return s;
}

/** The move out of shot k. f is raw (0 to 1), x is the same thing eased; ua and ub are where in the two shots it starts and ends. */
export function move(k: number, f: number, x: number, e: Env, ua = 1, ub = 0): Frame {
  const id = REEL[k].id, a = shot(k, ua, e), b = shot(k + 1, ub, e), T = e.tall;

  if (id === "open") { // it drops off the end of its own sentence, and we go after it
    const d = e.stop(a) ?? { x: 5, y: 0.2, z: 3.5, side: 0.2, key: "" }, s = { ...a } as Frame;
    const h = clamp(f / 0.22), q = Math.max(0, f - 0.22) / 0.5, y = d.y + 3.4 * h * (1 - h) - (q > 0 ? q * q * 13 + q * 1.5 : 0);
    s.dot = f < 0.8 ? { x: d.x + (f > 0.05 ? f * 0.5 : 0), y, z: d.z + 0.9 * h + q * 0.6, side: d.side, key: "~fall" } : null; s.run = 5;
    const g = smooth(0.10, 0.62, f); s.cam = bend(a.cam, [d.x * 0.7, 3.4, d.z + 6], [d.x * 0.92, 0.35, d.z + 2.6], g); s.look = mix3(a.look, [d.x, -2.4, d.z - 0.6], smooth(0.05, 0.50, f));
    s.up = f < 0.42 ? 1 : 0; s.fold = mix(a.fold, 1, x); s.speed = 1 + 6 * g; s.dim = a.dim * (1 - g); s.hand = 1 - g; s.ink = f > 0.62;
    s.crowd = smooth(0.46, 0.68, f) * 0.5 + smooth(0.70, 0.96, f) * 0.5; s.cz = 24 * (1 - smooth(0.6, 1, f)); s.cloud = smooth(0.4, 0.7, f);
    return s;
  }
  if (id === "crowd") { const o = Math.max(e.openBy, x), s = { ...b, cam: mix3(a.cam, b.cam, x), look: mix3(a.look, b.look, x) } as Frame; s.crowd = 1; s.open = o; s.cz = a.cz; s.up = o > 0.3 ? 1 : 0; s.mark = [b.mark[0], o > 0.12 ? b.mark[1] : -9, b.mark[2], b.mark[3]]; s.cloud = 1 - x; return s; }
  if (id === "see") return between(a, b, x, T ? [-3, 0.5, 5.5] : [-6.6, 0.4, 5.0]); // down, round, and up at it
  if (id === "design") return between(a, b, x, T ? [2.5, 1.2, 8] : [2.5, 0.8, 11.5]);

  if (id === "people") { // through the o, and out the other side somewhere else
    const o = e.letter(a, "o", 1), C = 0.60;
    if (f < C) {
      const g = f / C, s = { ...a } as Frame, near: V3 = [o.x, o.y - 0.03, o.z + 1.7], p = io(clamp(g / 0.62)), t = clamp((g - 0.62) / 0.38); s.orbit = 1 - smooth(0, 0.3, g); s.hand = s.orbit;
      s.cam = mix3(mix3(a.cam, near, p), [o.x, o.y - 0.02, o.z - 0.35], t * t); s.look = mix3(a.look, [o.x, o.y + 0.05, o.z - 7], smooth(0.05, 0.6, g)); s.fov = mix(a.fov, 1.5, p);
      s.light = blend(a.light, b.light, g); s.sun = unit(mix3(a.sun, DOOR, smooth(0.05, 0.75, g))); s.dim = 1 - p; s.speed = mix(1, 6, g);
      return s;
    }
    const g = io((f - C) / (1 - C)), s = { ...b } as Frame; s.cam = mix3([0, 1.75, T ? 12.4 : 10.6], b.cam, g); s.look = mix3([0, 1.95, -2], b.look, g); s.fov = mix(1.5, b.fov, g); s.up = g > 0.05 ? smooth(0.05, 0.6, g) : 0; s.dim = b.dim * g; s.sun = unit(mix3(DOOR, b.sun, g));
    s.dot = b.dot && { ...b.dot, z: b.dot.z + (1 - g) * 3.2, y: b.dot.y + (1 - g) * 0.5 };
    return s;
  }
  if (id === "road") { // off the edge, down through the cloud, out into the rain
    const C = 0.50, d = ROAD(e.clock), wash: V3 = [0.33, 0.23, 0.24];
    if (f < C) {
      const g = f / C, s = { ...a } as Frame, r = smooth(0, 0.55, g), q = Math.max(0, g - 0.34) / 0.66;
      s.dot = { x: d[0] * (1 - g), y: 0.3 + r * 0.25 - q * q * 9, z: 3.9 - r * 4.5 - q * 2, side: 0.36, key: "~road" }; s.run = 22;
      s.cam = [d[0] * 0.5 * (1 - g), 1.30 - smooth(0.05, 0.45, g) * 0.35 - Math.pow(clamp((g - 0.45) / 0.55), 2) * 3.4, a.cam[2] - smooth(0.05, 1, g) * (a.cam[2] - 0.4)]; s.look = [0, mix(1.62, -5, smooth(0.32, 0.92, g)), s.cam[2] - 6.5];
      s.up = g < 0.30 ? 1 : 0; s.speed = 8; s.hand = 0.2; s.dim = a.dim * (1 - g); s.veil = [...wash, smooth(0.74, 0.98, g)]; s.cloud = smooth(0.6, 1, g); s.shake = g;
      return s;
    }
    const g = (f - C) / (1 - C), s = { ...b } as Frame, p = 1 - Math.pow(1 - g, 3); s.cam = mix3([0, -3.2, 14.5], b.cam, p); s.look = mix3([0, -11, 2], b.look, p); s.up = g > 0.30 ? 1 : 0; s.veil = [0.10, 0.085, 0.10, 1 - smooth(0.02, 0.34, g)]; s.cloud = 1 - smooth(0, 0.3, g); s.heart = smooth(0.8, 1, g); s.shake = 1 - g;
    const h = e.stop(b); s.dot = g < 0.62 && h ? { ...h, x: h.x, y: h.y + 9 * Math.pow(1 - g / 0.62, 2), key: "~fall" } : null; s.run = 4;
    return s;
  }
  if (id === "pulse") { const s = between(a, b, x); s.up = 1; s.leadUp = 0; s.heart = 1; return s; }
  if (id === "heart") { // one beat, until it is all there is
    const C = 0.46, s = { ...(f < C ? a : b) } as Frame; s.iris = [0, 0, f < C ? Math.pow(f / C, 2.6) : Math.pow(1 - (f - C) / (1 - C), 2.4), f > 0.02 && f < 0.985 ? 1 : 0];
    if (f < C) { s.heart = 0; s.beat = 1; s.cam = mix3(a.cam, a.look, (f / C) * 0.25); } else { const g = io((f - C) / (1 - C)); s.cam = mix3([b.cam[0] - 1, 5.5, 13.5], b.cam, g); }
    return s;
  }
  if (id === "wall") return between(a, b, x);
  if (id.startsWith("work") && id !== "work3") { // into the screen, and out of the next one
    const C = 0.48, first = f < C, w = first ? a : b, l = e.lead(w), s = { ...w } as Frame, close: V3 = [l[0], l[1] + 0.05, l[2] + (T ? 1.15 : 2.1)], g = first ? Math.pow(f / C, 2.2) : 1 - Math.pow(1 - (f - C) / (1 - C), 3);
    s.cam = first ? mix3(a.cam, close, g) : mix3(close, b.cam, g); s.look = first ? mix3(a.look, [l[0], l[1], l[2] - 3], Math.min(1, g * 1.6)) : mix3([l[0], l[1], l[2] - 3], b.look, g); s.hand = first ? 1 - g : g;
    return s;
  }
  if (id === "work3") return between(a, b, x, [0, 6.5, 13]);
  if (id === "day30" || id === "day60" || id === "after") { const s = between(a, b, x, id === "day30" ? [0, 5.6, 11.5] : id === "day60" ? [-3.5, 0.8, 11] : [3, 1, 12]); s.speed = 1.4 + 11 * Math.sin(Math.PI * clamp(f)); return s; } // a month goes by
  if (id === "day90") { // back to where it started, one morning later, and no sound at all
    const far: V3 = T ? [2.4, 5.6, 25] : [9.5, 5.0, 21], s = between(a, b, x), m = 0.55;
    s.cam = f < m ? mix3(a.cam, far, io(f / m)) : mix3(far, b.cam, io((f - m) / (1 - m))); s.look = mix3(a.look, b.look, io(clamp(f / m))); s.light = blend(a.light, b.light, io(clamp(f / 0.6))); s.sun = unit(mix3(a.sun, b.sun, io(clamp(f / 0.6)))); s.ink = f < 0.4;
    s.dot = f > 0.3 ? { x: 7.4, y: 0.32, z: -9 + f * 8, side: 0.2, key: "~late" } : null; s.run = 9;
    return s;
  }
  if (id === "last") { const s = between(a, b, x); s.dot = null; return s; }
  return between(a, b, x);
}
