import type { Light, SkyState, V3 } from "./engine";

/* What the sky does at every point of the scroll. One smoothed number in, one state out, so it runs
   the same forwards and backwards. */

export const L = (zen: V3, hor: V3, sunCol: V3, lit: V3, shade: V3, stars = 0, disc = 1): Light => ({ zen, hor, sunCol, lit, shade, stars, disc });
export const LIGHT = {
  dawn: L([0.13, 0.34, 0.58], [1.0, 0.80, 0.56], [1.0, 0.52, 0.20], [0.96, 0.88, 0.80], [0.30, 0.41, 0.54]),
  noon: L([0.02, 0.29, 0.63], [0.66, 0.86, 0.96], [0.58, 0.56, 0.49], [0.83, 0.91, 0.99], [0.30, 0.49, 0.68], 0, 0),
  gold: L([0.17, 0.36, 0.52], [1.0, 0.73, 0.38], [1.0, 0.52, 0.13], [0.99, 0.82, 0.60], [0.33, 0.37, 0.44]),
  dusk: L([0.05, 0.12, 0.25], [0.93, 0.40, 0.22], [0.90, 0.24, 0.09], [0.60, 0.42, 0.37], [0.10, 0.15, 0.24], 0.25),
  night: L([0.008, 0.016, 0.045], [0.045, 0.085, 0.165], [0.16, 0.21, 0.32], [0.13, 0.18, 0.29], [0.018, 0.03, 0.07], 1, 0),
  morning: L([0.30, 0.58, 0.82], [1.0, 0.94, 0.82], [0.80, 0.52, 0.27], [0.98, 0.97, 0.95], [0.60, 0.70, 0.80]),
  before: L([0.025, 0.065, 0.14], [0.62, 0.33, 0.20], [0.30, 0.11, 0.04], [0.22, 0.27, 0.35], [0.04, 0.075, 0.13], 0.55, 0),
};
type Key = keyof typeof LIGHT;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const blend = (a: Light, b: Light, t: number): Light => ({ zen: mix3(a.zen, b.zen, t), hor: mix3(a.hor, b.hor, t), sunCol: mix3(a.sunCol, b.sunCol, t), lit: mix3(a.lit, b.lit, t), shade: mix3(a.shade, b.shade, t), stars: mix(a.stars, b.stars, t), disc: mix(a.disc, b.disc, t) });
const between = (a: Key, b: Key, t: number) => blend(LIGHT[a], LIGHT[b], clamp(t));
/** azimuth from straight ahead (right is positive) and height above the horizon, in radians */
export const sun = (az: number, el: number): V3 => [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];

/** which words stand in the sky, by their place in WORDS (sky.tsx): wide screen first, then tall */
export const P = { hero: 0, see: 2, design: 4, people: 6, more: 8, pulse: 10, made: 12, day: 18 };
/** the services: a heading first, then one at a time */
export const MADE = { n: 6, from: 0.21 };
/** the three reviews after launch: when each one is on screen */
export const DAYS: [number, number][] = [[0.25, 0.385], [0.405, 0.54], [0.56, 0.69]];
export type Where = { id: string; t: number; i: number };

/** intro: seconds since the sky came on. openBy: how far the visitor has opened the cloud by hand. */
export function at(w: Where, aspect: number, openBy: number, intro: number): SkyState {
  const tall = aspect < 0.85, fov = tall ? 1.3 : 1.6;
  const s: SkyState = {
    cam: [0, 2.55, 10], look: [0, 1.95, 0], fov, light: LIGHT.dawn, sun: sun(0.052, 0.07),
    mark: [0, -9, 4.2, -4], fold: 0, word: -1, up: 0, base: 0, z: 2, wide: 11, tall: 0.5,
    speed: 1, road: 0, swell: 1.6, crowd: 0, open: 0, cz: 0, orbit: 0, flock: 0, lead: 0, leadUp: 0, side: 1, roll: -1, heart: 0, beat: 0, dim: 0,
  };
  const { id, t } = w, T = tall ? 1 : 0;
  const say = (word: number, up: number, base: number, wide: number, tallest: number, z: number) => { s.word = word; s.up = up; s.base = base; s.wide = wide; s.tall = tallest; s.z = z; };

  if (id === "lost") { // the 404: night, one word, and the full stop still there to throw
    s.light = LIGHT.night; s.sun = sun(-0.3, 0.42); s.cam = [0, 2.8, 10]; s.look = [0, 1.9, 0];
    say(0, smooth(0.3, 1.4, intro), 0.05, 9.5, 0.4, 2);
    return s;
  }
  if (id === "hero") {
    const down = smooth(0.38, 1, t);
    s.cam = [0, mix(2.55, 0.35, down), mix(10, 5.4, down)];
    s.look = [0, mix(tall ? 0.15 : 1.95, tall ? 0 : 0.5, down), 0];
    s.mark = tall ? [0, 3.1, 3.7, -4] : [0, 3.25, 4.3, -4];
    if (intro < 0.25) s.mark[1] = -9;
    s.fold = smooth(0.25, 0.8, t); // it shuts its wings as you go under
    s.sun = tall ? sun(0.050, 0.075) : sun(0.052, 0.070);
    say(P.hero + T, smooth(0.7, 2.1, intro), tall ? -0.25 : -0.10, 11.4, 0.5, 3.4);
    s.dim = smooth(0.4, 1.6, intro) * (1 - smooth(0.36, 0.55, t)) * (tall ? 1.15 : 1);
    s.crowd = smooth(0.55, 1, t) * 0.5; s.speed = 1 + 5 * (1 - smooth(0.2, 2.2, intro));
    return s;
  }
  if (id === "crowd") { s.crowd = mix(0.5, 1, smooth(0, 0.08, t)); s.cz = -t * 40; s.open = Math.max(smooth(0.80, 0.985, t), openBy); }
  if (id === "crowd" || id === "there") {
    const k = id === "there" ? t : 0, out = id === "there" ? 1 : s.open;
    s.light = LIGHT.noon; s.sun = sun(2.35, 0.62);
    s.cam = [mix(0, 0.8, k), 2.7, mix(10.6, 9.4, k)]; s.look = [mix(0, 0.35, k), 2.1, 0];
    s.mark = [0, out > 0.12 && k < 0.66 ? (tall ? 4.2 : 3.7) : -9, tall ? 3.7 : 4.3, -4];
    say(P.see + T, out > 0.3 ? 1 - smooth(0.62, 0.86, k) : 0, 0.0, 9.6, 0.5, 3.6);
    return s;
  }
  if (id === "design") {
    // everything races in, then holds dead still: nothing is there by accident
    s.light = LIGHT.noon; s.sun = sun(2.2, 0.75); s.cam = [0, 2.7, 10]; s.look = [0, 1.9, 0];
    say(P.design + T, smooth(0.02, 0.24, t) * (1 - smooth(0.82, 0.98, t)), -0.10, 10.6, 0.5, 2);
    s.speed = t < 0.36 ? mix(8, 11, clamp(t / 0.36)) : t < 0.82 ? 0 : mix(0, 1.5, (t - 0.82) / 0.18);
    return s;
  }
  if (id === "people") {
    // you walk round it, because it is made for whoever is looking
    const g = smooth(0, 0.35, t);
    s.light = between("noon", "gold", g); s.sun = sun(mix(2.2, -0.62, g), mix(0.75, 0.15, g)); s.cam = [0, 2.7, 10]; s.look = [0, 1.9, 0];
    say(P.people + T, smooth(0.08, 0.30, t) * (1 - smooth(0.84, 0.99, t)), -0.10, 11.8, 0.5, 2);
    s.orbit = smooth(0.12, 0.34, t) * (1 - smooth(0.84, 1, t)); s.dim = smooth(0.14, 0.28, t) * (1 - smooth(0.86, 0.96, t));
    return s;
  }
  if (id === "more") {
    const g = smooth(0, 0.3, t);
    s.light = between("gold", "dusk", g * 0.45); s.sun = sun(mix(-0.62, 0, g), mix(0.15, 0.115, g)); s.cam = [0, 3.1, 10]; s.look = [0, 1.5, 0];
    say(P.more + T, smooth(0.08, 0.30, t) * (1 - smooth(0.88, 0.99, t)), -0.1, 14, 0.5, 0);
    s.road = smooth(0.24, 0.50, t) * (1 - smooth(0.88, 1, t)); s.dim = 0.8 * smooth(0.34, 0.46, t) * (1 - smooth(0.90, 0.98, t));
    s.roll = t > 0.26 && t < 0.64 ? (t - 0.26) / 0.38 : -1; // the full stop goes down the road first, and leaves something behind
    return s;
  }
  if (id === "pulse") {
    // the dead of night, and the full stop is a heart: its light goes through the words and the sea at every beat
    s.light = LIGHT.night; s.sun = sun(mix(0.5, -0.4, t), 0.42); s.cam = [0, 2.8, 10]; s.look = [0, 1.9, 0]; s.speed = 1.1;
    say(P.pulse + T, smooth(0.04, 0.24, t) * (1 - smooth(0.88, 0.98, t)), -0.10, 11, 0.5, 2);
    s.heart = smooth(0.16, 0.30, t) * (1 - smooth(0.84, 0.94, t)); s.flock = t > 0.95 ? 1 : 0;
    return s;
  }
  if (id === "made") {
    // evening: what we do stands on the horizon, one thing at a time, while the stars come out
    const g = smooth(MADE.from, 0.9, t);
    s.light = between("dusk", "night", g); s.sun = sun(mix(0.42, 0.30, g), mix(0.05, -0.12, smooth(0, 0.6, t))); s.light.disc = 1 - smooth(0.2, 0.5, t);
    s.cam = [0, 2.8, 10]; s.look = [0, 1.9, 0]; s.speed = 1.4;
    if (t > MADE.from && t < 0.985) say(P.made + w.i, 1, tall ? 0.25 : 0.05, 11.2, tall ? 0.26 : 0.30, 2);
    return s;
  }
  if (id === "wall") { // the screens come out and circle
    s.light = LIGHT.night; s.sun = sun(-0.55, 0.42); s.speed = 0.9; s.flock = 1; s.z = 2.2;
    s.cam = [-0.9, 2.9, 10]; s.look = [-0.25, 2.2, 0];
    return s;
  }
  if (id === "work") {
    s.light = LIGHT.night; s.sun = sun(-0.55, 0.42); s.speed = 0.9; s.flock = 1;
    s.side = w.i % 2 ? -1 : 1; s.lead = w.i; s.leadUp = t > 0.10 && t < 0.90 ? 1 : 0;
    s.cam = [s.side * mix(-0.9, 0.9, t), 2.9, 10]; s.look = [s.side * mix(-0.25, 0.25, t), 2.2, 0]; s.z = 2.2;
    return s;
  }
  if (id === "how") {
    // the sun comes up on launch day
    const g = smooth(0, 0.24, t), h = smooth(0.26, 0.62, t), m = smooth(0.64, 1, t);
    s.light = m > 0 ? between("dawn", "morning", m) : h > 0 ? between("before", "dawn", h) : between("night", "before", g);
    s.sun = sun(tall ? 0.1 : 0.5 + m * 0.1, mix(-0.10, 0.10, smooth(0.16, 0.64, t)) + m * 0.09);
    s.cam = [0, 2.75, 10]; s.look = [0, 2.0, 0]; s.speed = 1.2; s.flock = t < 0.05 ? 1 : 0;
    s.mark = [tall ? 0 : 7.4 * Math.min(1.1, aspect / 1.6), -9, 3.1, -4];
    return s;
  }
  if (id === "after") {
    // most sites end at launch. Here the days keep going by, and the full stop is there on each one we come back
    const g = smooth(0.10, 0.24, t) * (1 - smooth(0.70, 0.86, t)), k = DAYS.findIndex(([a, b]) => t >= a && t <= b), between_ = t > DAYS[0][0] - 0.05 && t < DAYS[2][1] && k < 0;
    s.light = between("morning", "noon", g); s.light.disc = 1 - g; s.sun = sun(tall ? 0.1 : 0.6, mix(0.19, 0.95, g)); s.cam = [0, 2.75, 10]; s.look = [0, 2.0, 0];
    s.speed = between_ ? 11 : 1.4;
    if (k >= 0) say(P.day + k, 1, tall ? 0.15 : 0.05, 9.4, tall ? 0.3 : 0.34, 2);
    return s;
  }
  // the close: the same place as the start, later in the morning
  s.light = LIGHT.morning; s.sun = sun(tall ? 0.1 : 0.6, 0.19); s.cam = [0, 2.75, 10]; s.look = [0, 2.0, 0];
  s.mark = [tall ? 0 : 7.4 * Math.min(1.1, aspect / 1.6), tall ? -9 : 2.15, 3.1, -4];
  return s;
}
