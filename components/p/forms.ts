import * as THREE from "three";

/** Where every card sits in each formation the sections ask for. Units: the stage is about 6.3 tall at z = 0. */

const TAU = Math.PI * 2;
export const W = 0.75;

export type Out = { p: THREE.Vector3; q: THREE.Quaternion; s: number };
export type Ctx = { i: number; n: number; t: number; p: number; k: number; aspect: number };

export const rnd = (i: number, j: number) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const e = new THREE.Euler();

/** Where each card stands in the curved wall's row: set by the page, so a project's screens sit together. */
let arcSlots: number[] = [];
export const setArcSlots = (slots: number[]) => {
  arcSlots = slots;
};

function put(o: Out, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number, group?: THREE.Quaternion, cx = 0, cy = 0, cz = 0) {
  e.set(rx, ry, rz, "YXZ");
  o.q.setFromEuler(e);
  o.p.set(x, y, z);
  if (group) {
    o.p.applyQuaternion(group);
    o.q.premultiply(group);
  }
  o.p.x += cx;
  o.p.y += cy;
  o.p.z += cz;
  o.s = s;
}

const gTilt = new THREE.Quaternion();
// the wall leans back and turns, rows climbing to the right
const gWall = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.62, 0.12, 0.52, "XYZ"));

/** right-hand anchor for the work list, pulled in on narrow screens */
const side = (c: Ctx) => (c.aspect < 0.9 ? 0 : Math.min(2.3, 1.15 * c.aspect));
const sideY = (c: Ctx) => (c.aspect < 0.9 ? -1.3 : -0.05);

export const FORMS: Record<string, (o: Out, c: Ctx) => void> = {
  // out of sight, far down the middle of the lake: where they burst from into the drum
  enter(o, { i }) {
    put(o, (rnd(i, 1) - 0.5) * 0.6, 0.6 + (rnd(i, 2) - 0.5) * 0.5, -30, rnd(i, 3) * TAU, rnd(i, 4) * TAU, 0, 0.3);
  },
  hero(o, { i, t, aspect }) {
    const a = rnd(i, 1) * TAU + t * 0.05 * (0.5 + rnd(i, 2));
    // a loose ring round the middle, the hole kept clear for the words
    const r = 1.9 + rnd(i, 3) * 2.5;
    const z = (rnd(i, 5) - 0.6) * 6 + Math.sin(t * 0.25 + i) * 0.8;
    // mostly face on, tipped and turning slowly, the odd one caught edge on
    const tip = rnd(i, 11) < 0.15 ? 1.4 : 0.75;
    put(o, Math.cos(a) * r * Math.max(1, aspect * 0.8), Math.sin(a) * r * 0.72, z,
      (rnd(i, 6) - 0.5) * tip + Math.sin(t * 0.3 + i) * 0.25, (rnd(i, 8) - 0.5) * tip + Math.sin(t * 0.23 + i * 2) * 0.3, rnd(i, 10) * TAU + t * (rnd(i, 7) - 0.5) * 0.3, 1.15);
  },
  drum(o, { i, n, t, p, aspect }) {
    // a book stood on its spine and fanned all the way round: every card a page, edge out
    const a = (i / n) * TAU + p * TAU * 0.7 + t * 0.06;
    const s = aspect < 0.9 ? 1.6 : 2.5;
    const r = 0.06 + (W * s) / 2;
    gTilt.setFromEuler(e.set(0.3, 0, 0));
    put(o, Math.sin(a) * r, 0, Math.cos(a) * r, 0, a - Math.PI / 2, 0, s, gTilt, 0, -0.1, 0);
  },
  wall(o, { i, p, aspect }) {
    // big cards, close together, filling the left half to its edge
    const cols = 7;
    const col = i % cols, row = Math.floor(i / cols);
    const s = aspect < 0.9 ? 1.3 : 1.75;
    const u = (col - 3) * W * s * 1.1 + p * 0.8, w = (row - 2.6) * s * 1.1;
    put(o, u, w, 0, 0, 0, 0, s, gWall, aspect < 0.9 ? 0 : -1.85, aspect < 0.9 ? 0.4 : 0, 0);
  },
  carousel(o, c) {
    const a = (c.i / c.n) * TAU + c.t * 0.28;
    gTilt.setFromEuler(e.set(0.42, 0, -0.08));
    put(o, Math.sin(a) * 1.45, 0, Math.cos(a) * 1.45, 0, a, 0, 0.62, gTilt, side(c), sideY(c), 0);
  },
  ring(o, c) {
    const outer = c.i < 26;
    const j = outer ? c.i : c.i - 26, m = outer ? 26 : c.n - 26;
    const a = (j / m) * TAU + c.t * (outer ? 0.12 : -0.16);
    const R = outer ? 1.6 : 0.98;
    put(o, Math.cos(a) * R, Math.sin(a) * R, 0, 0, 0, a - Math.PI / 2, outer ? 0.52 : 0.42, undefined, side(c), sideY(c), 0);
  },
  big(o, c) {
    const front = Math.floor(c.t / 1.6);
    const j = (((c.i - front) % c.n) + c.n) % c.n;
    const vis = j < 4;
    put(o, j * 0.07, -j * 0.05, -j * 0.18, 0, -0.05, 0, vis ? 3.0 : 0.001, undefined, side(c), sideY(c), vis ? 0 : -2);
  },
  roll(o, c) {
    const vis = c.i < 8;
    const a = (c.i / 8) * TAU + c.t * 0.45;
    put(o, 0, Math.sin(a) * 1.32, Math.cos(a) * 1.32, -a, 0, 0, vis ? 1.22 : 0.001, undefined, side(c), sideY(c), vis ? 0 : -3);
  },
  field(o, c) {
    const near = c.i < 6;
    const x = near ? (rnd(c.i, 1) - 0.5) * 1.1 : (rnd(c.i, 1) - 0.5) * 4;
    const y = near ? (rnd(c.i, 2) - 0.5) * 1.3 : (rnd(c.i, 2) - 0.5) * 4.8;
    const z = near ? 0.4 + c.i * 0.05 : (rnd(c.i, 3) - 0.5) * 3 + Math.sin(c.t * 0.5 + c.i) * 0.25;
    put(o, x, y, z, (rnd(c.i, 4) - 0.5) * 0.4, (rnd(c.i, 5) - 0.5) * 0.4, (rnd(c.i, 6) - 0.5) * 0.5, near ? 0.62 : 0.2 + rnd(c.i, 7) * 0.16, undefined, side(c), sideY(c), 0);
  },
  reveal(o, c) {
    const cyc = (c.t / 2.4) % 1;
    const vis = c.i < 2;
    const lift = c.i === 1 ? (cyc < 0.5 ? -3.2 + cyc * 6.4 : 0) : 0;
    put(o, 0, lift, c.i === 1 ? 0.05 : 0, 0, 0, 0, vis ? 3.1 : 0.001, undefined, side(c), sideY(c), vis ? 0 : -3);
  },
  trail(o, c) {
    const u = c.i / c.n;
    const ph = u * TAU + c.t * 0.5;
    put(o, Math.sin(ph) * 1.7, Math.sin(ph * 2) * 1.25, Math.cos(ph) * 1.1, 0, Math.sin(ph) * 0.4, Math.cos(ph * 2) * 0.35, 0.42, undefined, side(c), sideY(c), 0);
  },
  // a vortex: every card on a helix running down a tunnel, drifting towards you as you scroll and as
  // time passes; set round the ring by the golden angle so they never line up, and shrunk to nothing
  // at both ends of the trip so the loop back to the far end is never seen
  spiral(o, { i, n, t, p, aspect }) {
    // each card's own place down the tunnel, so they scatter through it rather than lining up into spokes
    const d = (((rnd(i, 9) + t * 0.018 + p * 0.85) % 1) + 1) % 1;
    const a = rnd(i, 1) * TAU + d * 4.2 + t * 0.12;
    const r = (aspect < 0.9 ? 1.7 : 2.7) * (0.85 + rnd(i, 2) * 0.3);
    const z = 6 - d * 44;
    const fade = Math.min(1, d / 0.05) * Math.min(1, (1 - d) / 0.12);
    put(o, Math.cos(a) * r, Math.sin(a) * r * 0.92, z, (rnd(i, 3) - 0.5) * 0.5, (rnd(i, 4) - 0.5) * 0.5, a + Math.PI / 2 + (rnd(i, 5) - 0.5) * 0.6, 0.62 * fade);
  },
  // the work on the inside of a curved wall, its centre just behind the camera: the card in the
  // middle sits furthest away and the ones either side curve in towards you; the scroll slides the
  // row along. Past the edges of the view the cards wait out of sight.
  arc(o, { i, n, p, aspect }) {
    // in project order, start to end, no wrap: each project's screens pass once and the row ends
    const slot = arcSlots[i] ?? i;
    const off = p * (n - 1);
    const rel = slot - off;
    // a hard curve: its centre well behind the camera, so the cards at the edges swing in big and close
    const step = aspect < 0.9 ? 0.24 : 0.16;
    const th = rel * step;
    const R = 13.5;
    const s = aspect < 0.9 ? 2.0 : 2.4;
    const seen = Math.abs(th) < 0.92;
    put(o, R * Math.sin(th), -0.1, 15 - R * Math.cos(th), 0, -th, 0, seen ? s : 0.001, undefined, 0, 0, seen ? 0 : -6);
  },
  stack(o, { i, p, aspect }) {
    const vis = i < 12;
    const x = (aspect < 0.9 ? 1.2 : 2.4) - p * (aspect < 0.9 ? 2.4 : 4.8);
    put(o, x + i * 0.05, i * 0.02, i * 0.03, 0, -0.35, (i - 6) * 0.055, vis ? 1.7 : 0.001, undefined, 0, 0, vis ? 0 : -3);
  },
  hide(o, { i }) {
    put(o, (rnd(i, 1) - 0.5) * 9, 6 + rnd(i, 2) * 3, (rnd(i, 3) - 0.5) * 4, rnd(i, 4) * TAU, rnd(i, 5) * TAU, 0, 0.6);
  },
  cta(o, { i, t, aspect }) {
    const a = rnd(i, 1) * TAU + t * 0.04;
    const r = 3.0 + rnd(i, 3) * 2.6;
    put(o, Math.cos(a) * r * Math.max(1, aspect * 0.75), Math.sin(a) * r * 0.7, (rnd(i, 5) - 0.5) * 6,
      rnd(i, 6) * TAU + t * 0.2 * (rnd(i, 7) - 0.5), rnd(i, 8) * TAU + t * 0.25 * (rnd(i, 9) - 0.5), rnd(i, 10) * TAU, 0.85);
  },
};

export const LIST = ["carousel", "ring", "big", "roll", "field", "reveal", "trail"];

