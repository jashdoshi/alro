/* Everything in the sky that has weight: the letters, the two leaves, the project screens and the
   full stop. Each one is on a spring. The hand pushes them, a press sends a wave through them, and
   they come home by themselves. No drawing in here, only where things are. */

export type V3 = [number, number, number];
export type Body = { x: number; y: number; z: number; vx: number; vy: number; vz: number; rx: number; ry: number; rz: number; wx: number; wy: number; wz: number };
const body = (x = 0, y = -9, z = 0): Body => ({ x, y, z, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0 });
export const rnd = (i: number, j = 0) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export type Letter = { ch: string; line: number; x: number; w: number };
export type Layout = { letters: Letter[]; width: number; lines: number; stop: { x: number; line: number; side: number } | null };
export type Place = { cx: number; base: number; em: number; z: number };
export type Word = { layout: Layout; b: Body[]; under: boolean[]; hit: number[]; at: Place; up: number; stopUp: boolean; drop: boolean };
export type Card = { b: Body; w: number; vw: number; bx: number; by: number; tap: { u: number; v: number; t: number } | null; layer: number; owner: number; lead: boolean };
export type Hand = { on: boolean; nx: number; ny: number; vx: number; vy: number; at: (z: number) => { x: number; y: number }; speed: number };
export type Home = { x: number; y: number; z: number; side: number; key: string } | null;
type Shock = { x: number; y: number; z: number; t: number; k: number; r: number; was: number; nx: number; ny: number; hit: Set<Body> };

const LEAD = 0.9; // line height, in ems
export const PIVOT: [number, number][] = [[-0.40, -0.02], [0.655, -0.225]];

// ---- small rotation maths, column major as WebGL wants it
export const euler = (rx: number, ry: number, rz: number): number[] => {
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  return [c * e + d * b * f, a * f, -d * e + c * b * f, -c * f + d * b * e, a * e, d * f + c * b * e, d * a, -b, c * a]; // yaw, then pitch, then roll
};
const mul = (a: number[], b: number[]) => { const o = new Array(9).fill(0); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o[c * 3 + r] += a[k * 3 + r] * b[c * 3 + k]; return o; };
const turn = (x: number, y: number, z: number): number[] => {
  const l = Math.hypot(x, y, z); if (l < 1e-6) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const c = Math.cos(l), s = Math.sin(l), t = 1 - c; x /= l; y /= l; z /= l;
  return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c];
};
const tidy = (m: number[]) => { // keep it a rotation after thousands of small turns
  let l = Math.hypot(m[0], m[1], m[2]); m[0] /= l; m[1] /= l; m[2] /= l;
  const d = m[0] * m[3] + m[1] * m[4] + m[2] * m[5]; m[3] -= d * m[0]; m[4] -= d * m[1]; m[5] -= d * m[2];
  l = Math.hypot(m[3], m[4], m[5]); m[3] /= l; m[4] /= l; m[5] /= l;
  m[6] = m[1] * m[5] - m[2] * m[4]; m[7] = m[2] * m[3] - m[0] * m[5]; m[8] = m[0] * m[4] - m[1] * m[3];
  return m;
};
/** the small turn that would set a block square again on whichever face is nearest */
const square = (m: number[]): V3 => {
  const near = (o: number, not = -1) => { let k = -1; for (let i = 0; i < 3; i++) if (i !== not && (k < 0 || Math.abs(m[o + i]) > Math.abs(m[o + k]))) k = i; return k; };
  const a = near(0), b = near(3, a), A: V3 = [0, 0, 0], B: V3 = [0, 0, 0];
  A[a] = Math.sign(m[a]) || 1; B[b] = Math.sign(m[3 + b]) || 1;
  const C: V3 = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
  const o: V3 = [0, 0, 0];
  [A, B, C].forEach((t, k) => { const p = [m[k * 3], m[k * 3 + 1], m[k * 3 + 2]]; o[0] += p[1] * t[2] - p[2] * t[1]; o[1] += p[2] * t[0] - p[0] * t[2]; o[2] += p[0] * t[1] - p[1] * t[0]; });
  return [o[0] / 2, o[1] / 2, o[2] / 2];
};

export function createWorld(words: Layout[], shots: { layer: number; owner: number; once?: boolean }[], small: boolean, still: boolean) {
  const W: Word[] = words.map((layout) => ({ layout, b: layout.letters.map((_, i) => ({ ...body(0, -9, 0), rx: -1.2, rz: (rnd(i, 3) - 0.5) * 1.4 })), under: layout.letters.map(() => true), hit: layout.letters.map(() => 0), at: { cx: 0, base: 0, em: 1, z: 2 }, up: 0, stopUp: false, drop: false }));
  const leaves = [body(0, -8, -4), body(0, -8, -4)];
  leaves[0].ry = -1.9; leaves[1].ry = 2.1;
  const wet = [true, true];
  const n = small ? 10 : 18, again = shots.some((s) => !s.once) ? shots.filter((s) => !s.once) : shots;
  const cards: Card[] = Array.from({ length: n }, (_, i) => { const s = i < shots.length ? shots[i] : again[i % again.length]; const b = body((rnd(i, 1) - 0.5) * 30, 16 + rnd(i, 2) * 10, -50 - rnd(i, 3) * 20); return { b, w: 1.4, vw: 0, bx: 0, by: 0, tap: null, layer: s.layer, owner: i < shots.length ? s.owner : -1, lead: false }; });
  // the first screen of each project is the one that lands
  const seen = new Set<number>();
  for (const c of cards) if (c.owner >= 0) { if (seen.has(c.owner)) c.owner = -1; else seen.add(c.owner); }

  const dot = { b: body(0.6, 13, 3), m: [1, 0, 0, 0, 1, 0, 0, 0, 1], w: [2, 1, 3] as V3, side: 0.16, mode: "wait" as "wait" | "home" | "hop" | "held" | "free", t: 0, T: 1, from: [0, 0, 0] as V3, H: 2, key: "", last: null as Home, hot: 0, bounces: 0 };
  const knocked = new Map<Body, number>(); // letters it has just hit, and when, so that one knock is one knock
  let shocks: Shock[] = [], t = 0, gust = { x: -99, z: 0, k: 0 }, nextGust = 3.2;
  const splashes: { x: number; z: number; k: number }[] = [];
  const splash = (x: number, z: number, k: number) => splashes.push({ x, z, k });

  const press = (x: number, y: number, z: number, k: number, nx = 0, ny = 0) => { shocks.push({ x, y, z, t: 0, k, r: 0, was: 0, nx, ny, hit: new Set() }); if (shocks.length > 6) shocks.shift(); };

  // a wave hits each thing once, or a letter that runs ahead of it is hit again and again and flies away
  /** one spring step for one number */
  const pull = (b: Body, k: "x" | "y" | "z" | "rx" | "ry" | "rz", v: "vx" | "vy" | "vz" | "wx" | "wy" | "wz", to: number, stiff: number, damp: number, dt: number) => { b[v] += ((to - b[k]) * stiff - b[v] * damp) * dt; b[k] += b[v] * dt; };
  const waves = (b: Body, i: number, spin: number, give = 1) => {
    for (const s of shocks) {
      const dx = b.x - s.x, dy = b.y - s.y, dz = (b.z - s.z) * 0.6, d = Math.hypot(dx, dy, dz) + 0.001;
      if (d <= s.r && !s.hit.has(b)) { s.hit.add(b); const m = s.k * 9.5 * Math.exp(-d * 0.21) * give; b.vx += (dx / d) * m; b.vy += (dy / d) * m * 0.7 + m * 0.35; b.vz += (dz / d) * m * 0.5 - m * 0.15; b.wx += (rnd(i, 7) - 0.5) * m * spin; b.wy += (dx / d) * m * spin * 0.7; b.wz += (rnd(i, 9) - 0.5) * m * spin * 0.6; }
    }
  };

  const where = (i: number, small_: boolean, far: number) => { // a flying screen's place in the ring right now
    const a = (i / n) * 6.283 + t * 0.17 + rnd(i, 11) * 0.5, rx = small_ ? 6.4 : 12.5;
    return { a, x: Math.cos(a) * rx, z: -8.5 + Math.sin(a) * 7.4 - far * 60, y: 4.7 + Math.sin(a * 2 + i * 1.3) * 1.5 + rnd(i, 12) * 2.2 - (small_ ? -0.6 : 0) + far * 6 };
  };
  let cutting = false;
  const rest = (b: Body) => { b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; };

  return {
    /** other words for the same places: a letter that was there already stays, a new one climbs out */
    reword(next: Layout[]) {
      next.forEach((layout, wi) => { const w = W[wi], old = w.layout.letters, b = w.b, used = new Set<number>(); if (old.length === layout.letters.length && old.every((l, i) => l.ch === layout.letters[i].ch && l.line === layout.letters[i].line)) { w.layout = layout; return; }
        const keep = layout.letters.map((l, i) => { const at = [i, ...old.keys()].find((j) => old[j] && !used.has(j) && old[j].ch === l.ch && old[j].line === l.line && Math.abs(j - i) <= Math.abs(old.length - layout.letters.length)); if (at === undefined) return -1; used.add(at); return at; });
        w.b = keep.map((j, i) => (j >= 0 ? b[j] : { ...body(0, w.at.base - layout.lines * w.at.em - 2, w.at.z), rx: -1.2, rz: (rnd(i, 3) - 0.5) * 1.4 })); w.under = keep.map((j) => (j >= 0 ? w.under[j] : true)); w.hit = keep.map((j) => (j >= 0 ? w.hit[j] : 0)); w.layout = layout; w.stopUp = false; });
    },
    /** the next step finds everything already where the new shot wants it */
    cut() { cutting = true; },
    words: W, leaves, cards, dot, splashes, press, splash,
    get shocks() { return shocks; },
    /** true if the hand is on the full stop */
    over(nx: number, ny: number, toScreen: (x: number, y: number, z: number) => { x: number; y: number; k: number }, w: number, h: number) {
      const p = toScreen(dot.b.x, dot.b.y, dot.b.z), r = Math.max(30, dot.side * p.k * h * 0.5 * 1.15);
      return dot.mode !== "wait" && Math.hypot((nx - p.x) * w, (ny - p.y) * h) < r;
    },
    grab() { dot.mode = "held"; dot.hot = 1; dot.b.vx = dot.b.vy = dot.b.vz = 0; },
    letGo(vx: number, vy: number) {
      if (dot.mode !== "held") return;
      const s = Math.hypot(vx, vy), c = Math.min(1, 15 / Math.max(s, 0.001));
      dot.mode = "free"; dot.bounces = 0; knocked.clear();
      if (s < 2) { dot.t = 9; return; } // put down, not thrown: it simply goes home
      dot.t = 0; dot.b.vx = vx * c; dot.b.vy = vy * c + 1.5; dot.b.vz = -Math.min(s, 15) * 0.36;
      dot.w = [-vy * 0.5 * c, vx * 0.5 * c, -vx * 0.35 * c];
    },
    step(dtAll: number, s: {
      word: number; up: number; at: Place; calm: number; mark: V3 & number[] | number[]; fold: number; lean: number; flock: number; lead: number; leadUp: number; leadAt: [number, number, number, number]; home: Home; roll: number; floor: number; clock: number; edge: number; drop?: boolean; run?: number; hold?: boolean;
    }, hand: Hand) {
      const steps = Math.max(1, Math.ceil(dtAll / 0.0125)), dt = dtAll / steps;
      if (cutting) {
        cutting = false; shocks = [];
        W.forEach((w, wi) => {
          const on = wi === s.word, set = !!(on && s.hold && s.up > 0.9); if (on) { w.at = s.at; w.drop = !!s.drop; }
          const { cx, base, em, z } = w.at, L = w.layout, away = w.drop ? base + 8 : base - L.lines * em - 1.6;
          w.up = set ? 1 : 0; w.stopUp = set;
          L.letters.forEach((l, i) => { const b = w.b[i]; rest(b); b.x = cx + (l.x + l.w / 2 - L.width / 2) * em; b.z = z; b.y = set ? base + (L.lines - 1 - l.line) * LEAD * em + 0.35 * em : away; b.rx = set ? 0 : -1.3; b.ry = b.rz = 0; w.under[i] = !set; w.hit[i] = 0; });
        });
        const [mx, my, ms, mz] = s.mark as number[]; leaves.forEach((b, i) => { rest(b); b.x = mx + PIVOT[i][0] * ms; b.z = mz; b.y = my > -6 ? my + PIVOT[i][1] * ms : my < -20 ? my : -9; b.rx = b.rz = 0; b.ry = 0; });
        cards.forEach((c, i) => { const b = c.b, lead = s.leadUp > 0.02 && c.owner === s.lead && c.owner >= 0; rest(b); c.vw = 0; if (lead) { [b.x, b.y, b.z, c.w] = s.leadAt; b.rx = b.ry = b.rz = 0; } else { const p = where(i, small, 1 - s.flock); b.x = p.x; b.y = p.y; b.z = p.z; b.ry = Math.cos(p.a) * -0.75; } });
        if (s.home && dot.mode !== "held") { const b = dot.b; rest(b); b.x = s.home.x; b.y = s.home.y; b.z = s.home.z; dot.side = s.home.side; dot.mode = "home"; dot.key = s.home.key; }
      }
      for (let q = 0; q < steps; q++) {
        t += dt * s.clock;
        for (const k of shocks) { k.was = k.r; k.t += dt; k.r = k.t * 10.5; }
        shocks = shocks.filter((k) => k.t < 2.4);
        // when nobody touches anything, the wind does
        if (!still && s.clock > 0.1) { nextGust -= dt; if (nextGust < 0) { gust = { x: -15, z: 1 + rnd(Math.floor(t), 4) * 4, k: 0.7 + rnd(Math.floor(t), 5) * 0.8 }; nextGust = 4.5 + rnd(Math.floor(t), 6) * 3; } }
        const g0 = gust.x; gust.x += dt * 13;

        // ---- letters
        W.forEach((w, wi) => {
          const on = wi === s.word; w.up = on ? s.up : 0; if (on) { w.at = s.at; w.drop = !!s.drop; }
          const { cx, base, em, z } = w.at, L = w.layout, m = L.letters.length, p = hand.at(z);
          let all = on;
          L.letters.forEach((l, i) => {
            const b = w.b[i], up = w.up > 0.05 + (0.7 * i) / Math.max(m, 1);
            if (!up) all = false;
            const hx = cx + (l.x + l.w / 2 - L.width / 2) * em, stand = base + (L.lines - 1 - l.line) * LEAD * em + 0.35 * em, away = w.drop ? base + 8 : base - L.lines * em - 1.6;
            if (!up && (w.drop ? b.y > away - 0.4 || Math.abs(b.y - away) > 14 : b.y < away + 0.4)) { b.x = hx; b.y = away; b.z = z; b.vx = b.vy = b.vz = 0; b.rx = -1.3; b.rz = (rnd(i, 3) - 0.5) * 1.6; b.ry = (rnd(i, 4) - 0.5); b.wx = b.wy = b.wz = 0; w.hit[i] = 0; if (!up) return; }
            const bob = s.clock < 0.1 ? 0 : Math.sin(t * 1.35 + i * 0.85) * 0.03 * em;
            pull(b, "x", "vx", hx, 58, 7, dt); pull(b, "z", "vz", z, 52, 7.5, dt);
            pull(b, "y", "vy", up ? stand + bob : away, up ? 46 : 26, up ? 5.4 : 5, dt);
            pull(b, "rx", "wx", up ? s.lean : -1.3, 40, 4.4, dt); pull(b, "ry", "wy", 0, 38, 4, dt); pull(b, "rz", "wz", up ? Math.sin(t * 0.9 + i) * 0.018 : 0, 40, 4.2, dt);
            if (hand.on) {
              const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) + 0.05, r = 0.55 * em + 0.35, f = Math.exp(-(d * d) / (r * r));
              const still_ = 0.22 + 0.78 * Math.min(1, hand.speed / 5); // a hand that rests lets the word be read
              b.vx += f * ((dx / d) * 30 * still_ + hand.vx * 4.2) * dt; b.vy += f * ((dy / d) * 24 * still_ + hand.vy * 4.2) * dt; b.vz -= f * (10 * still_ + hand.speed * 2.2) * dt;
              b.wy += f * hand.vx * 2.6 * dt; b.wx -= f * hand.vy * 2.2 * dt; b.wz -= f * hand.vx * Math.sign(dy) * 0.9 * dt;
              w.hit[i] = Math.max(w.hit[i] * (1 - 5 * dt), f);
            } else w.hit[i] *= 1 - 5 * dt;
            waves(b, i, 0.6);
            if (b.x > g0 && b.x <= gust.x) { b.vx += 1.7 * gust.k; b.wy += 2.6 * gust.k; b.vy += 0.6 * gust.k; }
            const under = b.y - 0.35 * em < base - 0.35;
            if (under !== w.under[i]) { if (!w.drop) splash(b.x, z, up ? 0.85 : 0.6); w.under[i] = under; }
          });
          w.stopUp = all && w.up > 0.8;
        });

        // ---- the leaves
        const [mx, my, ms, mz] = s.mark as number[], shown = my > -6, hp = hand.at(mz);
        leaves.forEach((b, i) => {
          const sg = i ? 1 : -1, tx = mx + PIVOT[i][0] * ms, ty = my + PIVOT[i][1] * ms;
          if (!shown && b.y < -7) { if (my < -20) b.y = my; b.x = tx; b.z = mz; b.vx = b.vy = b.vz = 0; b.ry = sg * 2.2; b.rx = -0.7; return; }
          pull(b, "x", "vx", tx + Math.sin(t * 0.5 + i) * 0.05, 15, 4.4, dt); pull(b, "z", "vz", mz, 15, 4.4, dt); pull(b, "y", "vy", shown ? ty + Math.sin(t * 0.8 + i * 1.9) * 0.07 : -9, shown ? 13 : 7, shown ? 3.5 : 3.4, dt);
          const sway = still ? 0 : Math.sin(t * 0.62 + i * 1.5) * 0.20 + Math.sin(t * 1.7 + i * 3) * 0.05;
          pull(b, "ry", "wy", sway + hand.nx * 0.34 + sg * s.fold * 1.35, 12, 1.9, dt);
          pull(b, "rx", "wx", (still ? 0 : Math.sin(t * 0.5 + i) * 0.06) - hand.ny * 0.14 + s.lean * 1.4, 13, 2.2, dt);
          pull(b, "rz", "wz", (still ? 0 : Math.sin(t * 0.7 + i * 2.2) * 0.035) - b.wy * 0.03, 14, 2.4, dt);
          if (hand.on) { const d = Math.hypot(b.x - hp.x, b.y - hp.y) / (ms * 0.62), f = Math.exp(-d * d); b.wy += f * hand.vx * 0.42 * dt * 4; b.wx -= f * hand.vy * 0.30 * dt * 4; b.vx += f * hand.vx * 0.5 * dt * 2; b.vy += f * hand.vy * 0.4 * dt * 2; }
          waves(b, i + 40, 0.34, 0.42);
          if (b.x > g0 && b.x <= gust.x) b.wy += 0.95 * gust.k;
          const w = b.y < my - ms * 0.5 && b.y < 1; if (w !== wet[i]) { wet[i] = w; for (let k = -1; k < 2; k++) splash(b.x + k * ms * 0.28, mz + 0.2, 1); }
        });

        // ---- the screens: a flock at night, one of them comes down to you
        cards.forEach((c, i) => {
          const b = c.b, lead = s.leadUp > 0.02 && c.owner === s.lead && c.owner >= 0; c.lead = lead;
          if (s.flock < 0.01 && b.z < -44 && !lead) return;
          let tw: number;
          if (lead) {
            const [lx, ly, lz, lw] = s.leadAt; tw = lw;
            pull(b, "x", "vx", lx + hand.nx * 0.18, 20, 6.4, dt); pull(b, "y", "vy", ly + Math.sin(t * 0.9) * 0.05, 20, 6.2, dt); pull(b, "z", "vz", lz, 17, 6.6, dt);
            pull(b, "ry", "wy", hand.nx * 0.30, 26, 5, dt); pull(b, "rx", "wx", -hand.ny * 0.20, 26, 5, dt); pull(b, "rz", "wz", 0, 26, 5, dt);
            waves(b, i, 0.12, 0.22);
          } else {
            const a = (i / n) * 6.283 + t * 0.17 + rnd(i, 11) * 0.5, rx = small ? 6.4 : 12.5, far = 1 - s.flock;
            const x = Math.cos(a) * rx, z = -8.5 + Math.sin(a) * 7.4 - far * 60, y = 4.7 + Math.sin(a * 2 + i * 1.3) * 1.5 + rnd(i, 12) * 2.2 - (small ? -0.6 : 0) + far * 6;
            tw = (small ? 1.7 : 2.5) + rnd(i, 13) * 0.9;
            const k = 5 + rnd(i, 14) * 4;
            pull(b, "x", "vx", x, k, 3, dt); pull(b, "y", "vy", y, k, 3, dt); pull(b, "z", "vz", z, k, 3, dt);
            pull(b, "ry", "wy", Math.cos(a) * -0.75 + b.vx * 0.05, 9, 3, dt); pull(b, "rx", "wx", -0.12 + b.vy * 0.06, 9, 3, dt); pull(b, "rz", "wz", clamp(-b.vx * 0.07, -0.6, 0.6) + Math.sin(t * 1.1 + i * 2) * 0.07, 9, 3, dt);
            if (hand.on) { const p = hand.at(b.z), dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) + 0.1, f = Math.exp(-(d * d) / 7); b.vx += f * ((dx / d) * 46 + hand.vx * 1.6) * dt; b.vy += f * ((dy / d) * 40 + hand.vy * 1.6) * dt; b.wz -= f * hand.vx * 0.5 * dt; }
            waves(b, i, 0.5, 1.2);
          }
          c.vw += ((tw - c.w) * (lead ? 20 : 14) - c.vw * (lead ? 7 : 6)) * dt; c.w += c.vw * dt;
          c.bx += (clamp(Math.abs(b.vx) * 0.055 + Math.abs(b.wy) * 0.05 + (lead ? 0 : 0.07), 0, 0.42) - c.bx) * dt * 7; c.by += (clamp(b.vy * -0.035, -0.3, 0.3) - c.by) * dt * 7;
          if (c.tap) { c.tap.t += dt; if (c.tap.t > 1.8) c.tap = null; }
        });

        // ---- the full stop
        const D = dot, b = D.b; D.t += dt; D.hot *= 1 - 3 * dt;
        const h = s.home ?? D.last; if (s.home) D.last = s.home;
        const hop = (T: number) => { D.mode = "hop"; D.t = 0; D.T = T; D.from = [b.x, b.y, b.z]; D.H = 0.7 + 0.14 * Math.hypot((h?.x ?? 0) - b.x, (h?.y ?? 0) - b.y); D.w = [(rnd(D.t + t, 1) - 0.5) * 9 - 7, (rnd(t, 2) - 0.5) * 7, ((h?.x ?? 0) - b.x) * -1.6]; };
        if (h) D.side += (h.side - D.side) * Math.min(1, dt * 6);
        let spin = true;
        if (D.mode === "wait") { if (s.home) { D.mode = "hop"; D.t = 0; D.T = 0.95; D.key = s.home.key; D.from = [s.home.x - 1.2, s.home.y + 9, s.home.z]; D.H = 0.4; b.x = D.from[0]; b.y = D.from[1]; b.z = D.from[2]; } }
        else if (D.mode === "held") { const p = hand.at(b.z); pull(b, "x", "vx", p.x, 900, 56, dt); pull(b, "y", "vy", p.y, 900, 56, dt); D.w = [D.w[0] * (1 - 3 * dt) - b.vy * dt * 3, D.w[1] * (1 - 3 * dt) + b.vx * dt * 3, D.w[2] * (1 - 3 * dt)]; }
        else if (D.mode === "free") {
          b.vy -= 21 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
          // it stays where you can see it: off the sides of the window, and off the mark, which rings
          const lim = Math.max(1, (10 - b.z) * s.edge - D.side); if (Math.abs(b.x) > lim) { b.x = Math.sign(b.x) * lim; b.vx *= -0.62; D.w[1] *= -1; D.hot = 1; }
          if (b.z < mz + 0.9 && b.vz < 0) { leaves.forEach((l, i) => { const ex = (b.x - l.x) / (ms * 0.42), ey = (b.y - l.y) / (ms * 0.62); if (shown && ex * ex + ey * ey < 1.1) { l.wy += clamp(b.vx * 0.12 + (i ? 1 : -1) * 2.6, -5, 5); l.wx -= 1.3; l.vz -= 2.5; D.hot = 1; press(b.x, b.y, b.z, 0.3); } }); b.z = mz + 0.9; b.vz *= -0.45; }
          const fl = s.floor + D.side * 0.5;
          if (b.y < fl && b.vy < 0) { b.y += Math.min(fl - b.y, 9 * dt + 0.02); /* let go of under the cloud, it floats up out of it */ b.vy *= -0.58; b.vx *= 0.8; b.vz *= 0.8; D.bounces++; splash(b.x, b.z, 1); if (Math.abs(b.vy) < 1.3) b.vy = 0; else if (D.bounces < 4) press(b.x, s.floor, b.z, 0.32); D.w = [b.vz * 0.9, D.w[1] * 0.6, -b.vx * 0.9]; }
          // it knocks into the letters: each knock pushes the letter once, and the block comes off it cleanly instead of rattling against it
          const w = W[s.word]; if (w && w.up > 0.3) w.layout.letters.forEach((l, i) => {
            const o = w.b[i], em = w.at.em, hw = l.w * em * 0.42 + D.side * 0.5, hh = 0.34 * em + D.side * 0.5, dx = b.x - o.x, dy = b.y - o.y, px = hw - Math.abs(dx), py = hh - Math.abs(dy);
            if (px <= 0 || py <= 0 || Math.abs(b.z - o.z) > 0.9) return;
            const side = px < py, n = Math.sign(side ? dx : dy) || 1, into = -(side ? b.vx : b.vy) * n;
            if (side) b.x += n * Math.min(px, 6 * dt); else b.y += n * Math.min(py, 6 * dt); // eased out of the letter, never jumped
            if (into <= 0) return;
            if (side) b.vx = n * into * 0.5; else b.vy = n * (into < 1.2 ? 0 : into * 0.5);
            if (D.t - (knocked.get(o) ?? -9) < 0.22 || into < 0.8) return; knocked.set(o, D.t);
            if (side) o.vx -= n * into * 0.6; else { o.vy -= n * into * 0.5; o.wz -= (dx / hw) * into * 0.5; } o.vz -= Math.min(3, into * 0.3); o.wy += b.vx * 0.3; w.hit[i] = 1; D.hot = 1;
          });
          if (D.t > 2.4 || b.y < s.floor - 6 || (D.t > 0.7 && Math.hypot(b.vx, b.vy) < 0.5)) hop(clamp(0.6 + Math.hypot((h?.x ?? 0) - b.x, (h?.y ?? 0) - b.y) * 0.05, 0.6, 1.05));
        } else if (h) {
          if (s.home && s.home.key[0] === "~") { D.key = s.home.key; if (D.mode === "hop") D.mode = "home"; } // carried by the shot: no hopping
          else if (s.home && D.mode === "home" && D.key[0] === "~" && s.home.key !== D.key && Math.hypot(h.x - b.x, h.y - b.y, h.z - b.z) < 0.9) { D.key = s.home.key; D.hot = 1; press(b.x, b.y, b.z, 0.3); } // the shot put it down where it belongs
          else if (s.home && s.home.key !== D.key) { D.key = s.home.key; hop(clamp(0.55 + Math.hypot(h.x - b.x, h.y - b.y) * 0.05, 0.55, 1.05)); }
          if (D.mode === "hop") {
            const u = Math.min(1, D.t / D.T), e = u * u * (3 - 2 * u), ox = b.x, oy = b.y;
            b.x = D.from[0] + (h.x - D.from[0]) * e; b.y = D.from[1] + (h.y - D.from[1]) * (D.H < 1 ? u * u : e) + 4 * D.H * u * (1 - u); b.z = D.from[2] + (h.z - D.from[2]) * e;
            b.vx = (b.x - ox) / dt; b.vy = (b.y - oy) / dt;
            if (u >= 1) { D.mode = "home"; b.vx *= 0.1; b.vy = -Math.min(5, Math.abs(b.vy)) * 0.8; b.vz = 0; press(b.x, b.y, b.z, D.H < 1 ? 0.75 : 0.26); if (b.y < 2.2) splash(b.x, b.z, 0.9); D.hot = 1; }
            else if (u > 0.6) spin = false;
          } else {
            const lift = s.home ? 0 : Math.max(0, 1.5 - h.y);
            if (D.key[0] === "~") { pull(b, "x", "vx", h.x, 420, 38, dt); pull(b, "y", "vy", h.y, 420, 38, dt); pull(b, "z", "vz", h.z, 420, 38, dt); }
            else { pull(b, "x", "vx", h.x, s.roll >= 0 ? 90 : 70, 10, dt); pull(b, "y", "vy", h.y + lift + (s.home && s.clock > 0.1 ? Math.sin(t * 1.35 + 5) * 0.012 : Math.sin(t * 1.6) * 0.09), 70, 7.5, dt); pull(b, "z", "vz", h.z, 60, 10, dt); }
            if (s.roll >= 0 || s.run) { D.w = [b.vz / Math.max(D.side, 0.1) * 1.3 - (s.run ?? 0), 0, 0]; } else spin = false;
            if (hand.on && s.roll < 0) { const p = hand.at(b.z), dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) + 0.02, f = Math.exp(-(d * d) / (D.side * D.side * 2.2 + 0.05)); b.vy += f * 14 * dt; D.w[2] -= f * hand.vx * 2 * dt; D.w[0] -= f * hand.vy * 2 * dt; D.hot = Math.max(D.hot, f); }
          }
        }
        if (!spin) { const e = square(D.m); for (let k = 0; k < 3; k++) D.w[k] += (e[k] * 150 - D.w[k] * 15) * dt; }
        D.m = tidy(mul(turn(D.w[0] * dt, D.w[1] * dt, D.w[2] * dt), D.m));
      }
    },
    get time() { return t; },
    get gust() { return gust; },
  };
}
export type World = ReturnType<typeof createWorld>;
