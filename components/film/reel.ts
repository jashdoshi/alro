import type { Light, SkyState, V3 } from "@/components/sky/engine";
import { L, LIGHT, blend, clamp, smooth, sun } from "@/components/sky/timeline";
import type { Body, Home } from "@/components/sky/world";

/* The shot list. Where the scroll picks a shot, the film plays the move to it by itself: shot() is what the
   camera sees once it has settled, move() is how it gets from one shot to the next. Both are pure, so the film
   runs the same backwards. */

/** The sentences, with the visitor's own name in them once they have told us. Each has a wide setting and a tall one. */
export const words = (name = "") => [
  [`Make ${name || "something"}`, "worth stopping for."], ["Make", name || "something", "worth", "stopping for."],
  ["Then we make", "the world see it."], ["Then we make", "the world", "see it."],
  ["Made with", "people in mind."], ["Made with", "people", "in mind."],
  ["We make more", "than digital things."], ["We make", "more than", "digital", "things."],
  ["Technology", "with a pulse."], ["Technology", "with a", "pulse."],
  ["Let\u2019s make", `${name || "it"} happen.`], name ? ["Let\u2019s make", name, "happen."] : ["Let\u2019s make", "it happen."],
];
const W = { hero: 0, see: 2, people: 4, more: 6, pulse: 8, last: 10 };

/** each shot: how much scroll it holds, in screens, and how long the move out of it plays, in seconds */
export const REEL = [
  { id: "open", len: 0.45, out: 2.3 },
  { id: "crowd", len: 0.9, out: 1.7 },
  { id: "see", len: 0.6, out: 1.9 },
  { id: "people", len: 0.65, out: 2.7 },
  { id: "dusk", len: 0.65, out: 2.9 },
  { id: "pulse", len: 0.75, out: 1.5 },
  { id: "heart", len: 0.35, out: 1.5 },
  { id: "wall", len: 0.5, out: 1.6 },
  { id: "work0", len: 0.7, out: 1.7 },
  { id: "work1", len: 0.7, out: 1.7 },
  { id: "work2", len: 0.7, out: 1.7 },
  { id: "work3", len: 0.7, out: 1.7 },
  { id: "services", len: 0.8, out: 1.7 },
  { id: "how", len: 1.2, out: 1.6 },
  { id: "after", len: 0.9, out: 2.9 },
  { id: "window", len: 0.7, out: 3.0 },
  { id: "lights", len: 1.0, out: 3.4 },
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
  { light: L([0.020, 0.012, 0.016], [0.34, 0.045, 0.035], [0.80, 0.12, 0.06], [0.30, 0.10, 0.10], [0.035, 0.018, 0.025], 0.2, 0), ink: false, el: 0.12 }, // a gym with one red light
  { light: L([0.030, 0.045, 0.14], [0.42, 0.26, 0.42], [0.85, 0.52, 0.30], [0.40, 0.34, 0.52], [0.05, 0.06, 0.16], 0.7, 1), ink: false, el: 0.09 }, // Marine Drive, painted
];
/** the hours after midnight */
export const HOURS = {
  deep: L([0.008, 0.030, 0.055], [0.045, 0.21, 0.24], [0.10, 0.30, 0.32], [0.13, 0.27, 0.32], [0.015, 0.045, 0.070], 1, 0),
  moon: L([0.022, 0.030, 0.085], [0.17, 0.20, 0.36], [0.46, 0.52, 0.72], [0.34, 0.39, 0.57], [0.040, 0.055, 0.125], 0.8, 1),
  blue: L([0.030, 0.085, 0.24], [0.30, 0.40, 0.62], [0.18, 0.20, 0.32], [0.38, 0.47, 0.67], [0.085, 0.125, 0.245], 0.4, 0),
};
const DUSK: Light = L([0.045, 0.075, 0.20], [0.93, 0.58, 0.42], [0.42, 0.12, 0.05], [0.66, 0.48, 0.48], [0.10, 0.12, 0.24], 0.2, 0);
export const STORM: Light = L([0.012, 0.014, 0.028], [0.185, 0.118, 0.092], [0.05, 0.05, 0.07], [0.10, 0.10, 0.14], [0.030, 0.030, 0.045], 0, 0);

export type Frame = SkyState & { cut: number; ink: boolean; hand: number; dot: Home; cloud: number; pf: number; shake: number };
export type Env = {
  tall: boolean; aspect: number; intro: number; clock: number; openBy: number; age: number;
  stop: (s: SkyState) => Home; lead: (s: SkyState) => [number, number, number, number];
  letter: (s: SkyState, ch: string, line: number) => { x: number; y: number; z: number }; dot: Body; heart: number;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const bend = (a: V3, c: V3, b: V3, t: number): V3 => mix3(mix3(a, c, t), mix3(c, b, t), t);
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const io = (t: number) => t * t * (3 - 2 * t);
const DOOR = sun(0, 0.075); // the sun in the middle of the o
const OFF = { x: 0, y: -40, z: -30, side: 0.1, key: "~off" }; // the full stop is the sun just now, or a window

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
  if (id === "people") {
    s.light = LIGHT.gold; s.sun = sun(-0.42, 0.13); s.orbit = 1; s.dim = 1;
    s.cam = T ? [0.7 - u * 0.7, 2.3, 10.5 - u * 0.2] : [1.7 - u * 1.2, 2.3, 9.6 - u * 0.7]; s.look = [T ? 0 : -0.1, 1.85, 0]; say(W.people + T, -0.10, 11.8);
    return s;
  }
  if (id === "dusk") { // the sun has turned into the full stop
    s.light = DUSK; s.sun = sun(0, 0.078 - u * 0.075); s.sq = [0.15, 1]; s.cut = 1; s.dim = 0.75; s.speed = 1.6; s.dot = OFF; s.hand = 0.6;
    s.cam = [v * 0.5, 1.9, 9.6 - u * 0.5]; s.look = [0, T ? 2.9 : 3.0, 0]; say(W.more + T, T ? 4.1 : 4.15, T ? 11 : 11.6, 0.5, 0);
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
  s.cut = 6;
  if (id === "services") { s.light = HOURS.deep; s.sun = sun(-0.7, 0.35); s.flock = 0.80; s.z = 2.2; s.cam = [0, 4.4 - u * 0.5, 12]; s.look = [0, 4.1, 0]; s.side = -1; s.lead = 3; s.dim = 0.6; return s; }
  if (id === "how") { // nothing moves but the moon
    s.light = HOURS.moon; s.sun = sun(T ? 0.1 : 0.55, mix(-0.05, T ? 0.34 : 0.27, smooth(0, 0.95, u))); s.cam = [0, 2.75, 10]; s.look = [0, 2.0, 0]; s.speed = 0.7; s.dim = 0.4;
    return s;
  }
  if (id === "after") { s.light = HOURS.blue; s.sun = sun(0.5, 0.24); s.cam = [-2 + u * 1.6, 4.4, 11]; s.look = [0, 2.6, 0]; s.speed = 1.4 + 5 * Math.sin(Math.PI * u); s.dim = 0.5; return s; }
  if (id === "window" || id === "lights") { // the whole city is dark but for us, and then it isn't
    const on = id === "lights"; s.cut = 7; s.light = STORM; s.sun = sun(0.4, 0.3); s.under = 1; s.city = 1; s.bot = -3.9; s.rain = on ? 0.65 : 0.5; s.speed = 1.2; s.mark = [0, -60, 4, -4]; s.dot = OFF; s.hand = 0.5;
    s.wall = [on ? 1 : 0, on ? 0.35 : 1, 1, 66, 132 * Math.min(0.60, Math.atan(e.aspect / (T ? 1.15 : 1.45)) * 0.76)];
    s.cam = [v * 1.6, -16.5, on ? -37.5 - u * 2.5 : -41 - u * 2]; s.look = [v * 0.6, T ? -12.5 : on ? -12.4 : -11.4, -110]; s.fov = T ? 1.15 : 1.45;
    return s;
  }
  s.cut = 8;
  // the last line stands where the first one stood
  s.mark = T ? [0, 3.3, 3.7, -4] : [0, 3.25, 4.3, -4]; say(W.last + T, T ? 0.5 : 0.15, 9.2, 0.5, 3.4); s.dim = T ? 1.15 : 1;
  s.cam = [0, 2.55, T ? 10.9 : 10 - u * 0.6]; s.look = [0, T ? 0.55 : 1.75, 0];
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
  if (a.wall && b.wall) s.wall = a.wall.map((q, i) => mix(q, b.wall![i], x)) as Frame["wall"];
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
  if (id === "see") return between(a, b, x, T ? [3.4, 0.7, 6.5] : [7.2, 0.6, 5.4]); // down to the cloud, round, and up again

  if (id === "people") { // through the o, and out the other side somewhere else
    const o = e.letter(a, "o", 1), C = 0.60;
    if (f < C) {
      const g = f / C, s = { ...a } as Frame, near: V3 = [o.x, o.y - 0.03, o.z + 1.7], p = io(clamp(g / 0.62)), t = clamp((g - 0.62) / 0.38); s.orbit = 1 - smooth(0, 0.3, g); s.hand = s.orbit;
      s.cam = mix3(mix3(a.cam, near, p), [o.x, o.y - 0.02, o.z - 0.35], t * t); s.look = mix3(a.look, [o.x, o.y + 0.05, o.z - 7], smooth(0.05, 0.6, g)); s.fov = mix(a.fov, 1.5, p);
      s.light = blend(a.light, b.light, g); s.light.disc = 1 - smooth(0.10, 0.34, g); s.sq = [0.15 * smooth(0.12, 0.62, g), smooth(0.12, 0.62, g)]; s.sun = unit(mix3(a.sun, DOOR, smooth(0.05, 0.62, g))); s.dim = 1 - p; s.speed = mix(1, 6, g);
      return s;
    }
    const g = io((f - C) / (1 - C)), s = { ...b } as Frame; s.cam = mix3([0, 1.75, T ? 12.4 : 10.6], b.cam, g); s.look = mix3([0, 1.95, -2], b.look, g); s.fov = mix(1.5, b.fov, g); s.up = g > 0.05 ? smooth(0.05, 0.6, g) : 0; s.dim = b.dim * g; s.sun = unit(mix3(DOOR, b.sun, g));
    return s;
  }
  if (id === "dusk") { // it goes down into the cloud, and so do we
    const C = 0.50, wash: V3 = [0.30, 0.15, 0.15];
    if (f < C) {
      const g = f / C, s = { ...a } as Frame, d = Math.pow(clamp((g - 0.25) / 0.75), 2); s.sun = unit(mix3(a.sun, sun(0, -0.22), io(clamp(g / 0.85)))); s.up = g < 0.18 ? 1 : 0; s.speed = mix(a.speed, 9, g);
      s.cam = [a.cam[0] * (1 - g), a.cam[1] - d * 4.2, a.cam[2] - io(g) * 6]; s.look = [0, a.look[1] - smooth(0.2, 0.95, g) * 7.5, a.look[2] - io(g) * 6]; s.hand = 0.3 * (1 - g); s.dim = a.dim * (1 - g); s.veil = [...wash, smooth(0.72, 0.98, g)]; s.cloud = smooth(0.55, 1, g); s.shake = g;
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
  if (id === "after") { // down through the cloud again: the city has gone dark
    const C = 0.46;
    if (f < C) { const g = f / C, d = Math.pow(g, 2), s = { ...a } as Frame; s.cam = [a.cam[0] * (1 - g), a.cam[1] - d * 6.4, a.cam[2] - io(g) * 4]; s.look = [0, a.look[1] - io(g) * 6.5, -io(g) * 4]; s.speed = 8 * g + a.speed; s.hand = 1 - g; s.veil = [0.055, 0.075, 0.135, smooth(0.70, 0.98, g)]; s.cloud = smooth(0.5, 1, g); s.shake = g; return s; }
    const g = (f - C) / (1 - C), s = { ...b } as Frame, p = 1 - Math.pow(1 - g, 3); s.cam = mix3([0, -7.5, -24], b.cam, p); s.look = mix3([0, -26, -96], b.look, p); s.veil = [0.012, 0.013, 0.022, 1 - smooth(0.04, 0.5, g)]; s.cloud = 1 - smooth(0, 0.4, g); s.wall = [0, 1, smooth(0.45, 0.95, g), b.wall![3], b.wall![4]];
    return s;
  }
  if (id === "window") { const s = between(a, b, io(clamp((f - 0.1) / 0.9))); s.wall = [smooth(0.12, 0.96, f), mix(1, 0.35, smooth(0.5, 1, f)), 1, a.wall![3], a.wall![4]]; return s; } // one, then a few, then all of them
  if (id === "lights") { // up through the cloud into the morning
    const C = 0.36;
    if (f < C) { const g = f / C, d = g * g, s = { ...a } as Frame; s.cam = [a.cam[0], a.cam[1] + d * 13, a.cam[2]]; s.look = [a.look[0], a.look[1] + io(g) * 46, a.look[2]]; s.veil = [0.62, 0.47, 0.42, smooth(0.62, 0.98, g)]; s.hand = 1 - g; s.cloud = smooth(0.5, 1, g); return s; }
    const g = (f - C) / (1 - C), s = { ...b } as Frame, far: V3 = T ? [2.0, 5.0, 21] : [7.5, 4.4, 18.5]; s.cam = bend([0, 0.3, 15], far, b.cam, io(g)); s.look = mix3([0, 3.4, -2], b.look, io(g)); s.up = g > 0.22 ? smooth(0.22, 0.75, g) : 0; s.veil = [0.80, 0.66, 0.56, 1 - smooth(0.0, 0.34, g)]; s.cloud = 1 - smooth(0, 0.4, g); s.speed = 1 + 3 * (1 - g); s.dim = b.dim * g;
    s.dot = g > 0.12 ? { x: 7.4, y: 0.32, z: -9 + f * 8, side: 0.2, key: "~late" } : OFF; s.run = 9;
    return s;
  }
  if (id === "last") { const s = between(a, b, x); s.dot = null; return s; }
  return between(a, b, x);
}
