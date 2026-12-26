"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { track } from "@/components/measure";
import { NAMES, site } from "@/content/site";
import { createSky, type Sky, type V3 } from "@/components/sky/engine";
import { SERVICES, SHOTS, STAGES, Say, Stop, WORK } from "@/components/sky/sky";
import { clamp } from "@/components/sky/timeline";
import type { Hand, Home } from "@/components/sky/world";
import { Nav } from "./nav";
import { first as given, tidy, useName } from "./name";
import { REEL, at, words, move, shot, type Env, type Frame, type ShotId } from "./reel";
import { score } from "./score";
import sky from "@/components/sky/sky.module.css";
import css from "./film.module.css";

/* The home page as a film: one day, from dawn to dawn, with the visitor's own name in it. Scrolling chooses the shot; the camera then goes there by itself, at its own pace,
   and the page never stops scrolling while it does. The shots are in reel.ts, the sound is in score.ts. */

const LAST = REEL.length - 1, FAR = 3.6;
/** which chord plays under each shot */
const ACT: Record<ShotId, number> = { open: 0, crowd: 1, see: 2, people: 2, dusk: 3, pulse: 4, heart: 4, wall: 5, work0: 5, work1: 5, work2: 5, work3: 5, services: 5, how: 6, after: 6, window: 3, lights: 7, last: 7, credits: 7 };
const lenis = () => (window as unknown as { __lenis?: { resize: () => void; scrollTo: (y: number, o?: object) => void } }).__lenis;

/** One shot's stretch of the page. The words on screen in it are fixed; only this length scrolls. */
function Shot({ id, name, label, children }: { id: ShotId; name?: string; label?: string; children: React.ReactNode }) {
  return <section data-shot={id} className={`${sky.s} ${css.shot}`} style={{ "--h": REEL[at(id)].len * 100 } as React.CSSProperties} aria-label={label}>{name ? <span id={name} className={css.anchor} /> : null}{children}</section>;
}
/** Shown while its shot is on screen, between a and b of it. */
function Cap({ a = 0, b = 1, className = "", children }: { a?: number; b?: number; className?: string; children: React.ReactNode }) {
  return <div className={`${sky.cap} ${className}`} data-a={a} data-b={b}>{children}</div>;
}

/** The one thing we ask. Whatever they type is standing in the sky a moment later. */
function Ask({ name, set, label }: { name: string; set: (n: string) => void; label: string }) {
  return (
    <form className={css.ask} onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
      <label>{label}<input value={name} onChange={(e) => set(tidy(e.target.value))} onBlur={() => { if (name) track("typed a name"); }} placeholder="Type its name" maxLength={16} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" /></label>
    </form>
  );
}

/** Save what is on the screen, with our address in the corner. */
function picture(from: HTMLCanvasElement) {
  const c = document.createElement("canvas"); c.width = from.width; c.height = from.height; const x = c.getContext("2d"); if (!x) return; x.drawImage(from, 0, 0);
  const px = Math.round(Math.min(c.width, c.height) * 0.026); x.font = `500 ${px}px ${getComputedStyle(document.body).fontFamily}`; x.fillStyle = "rgba(255,255,255,0.85)"; x.textAlign = "right"; x.fillText("alro.one", c.width - px * 1.6, c.height - px * 1.5);
  c.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "stopping for you.jpg"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, "image/jpeg", 0.93);
}

export function Film() {
  const root = useRef<HTMLDivElement>(null), [live, setLive] = useState<boolean | null>(null), [sound, setSound] = useState(false);
  const play = useRef<ReturnType<typeof score> | null>(null), burst = useRef<() => void>(() => {});
  const [name, setName] = useName(), called = name.replace(/[\s.]+$/, ""), rename = useRef<((n: string) => void) | null>(null), snap = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = root.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let S: Sky | null = null, raf = 0, dead = false;
    const canvas = document.createElement("canvas"); canvas.className = sky.canvas; canvas.setAttribute("aria-hidden", "true");
    const off: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => { addEventListener(k, f, o); off.push(() => removeEventListener(k, f, o)); };
    const go = (top: number) => { const l = lenis(); if (l) l.scrollTo(top, { duration: 1.0 }); else scrollTo({ top, behavior: still ? "auto" : "smooth" }); };

    const roll = async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--f-serif").trim() || "sans-serif";
      try { await Promise.race([document.fonts.load(`500 100px ${family}`, "Make something"), new Promise((r) => setTimeout(r, 2500))]); } catch {}
      if (dead) return;
      el.prepend(canvas); const made = createSky(canvas, words(), SHOTS, family, still); S = made;
      if (!made) { canvas.remove(); setLive(false); return; }
      setLive(true);
      const e3 = made, world = e3.world;
      let now_name = ""; rename.current = (n) => { if (n !== now_name) { now_name = n; e3.rename(words(n), n); } }; rename.current(given());

      const secs = REEL.map((r) => el.querySelector<HTMLElement>(`[data-shot=${r.id}]`)!), home = (c: Element) => secs.indexOf(c.closest<HTMLElement>("[data-shot]")!);
      const caps = [...el.querySelectorAll<HTMLElement>("[data-a]")].map((c) => ({ c, k: home(c), a: +c.dataset.a!, b: +c.dataset.b!, on: false })), read = REEL.map((_, i) => Math.min(0.9, caps.filter((c) => c.k === i).reduce((n, c) => n + c.c.textContent!.split(/\s+/).length, 0) * 0.04)); // how long a shot is held at least, so its words can be read
      const stops = [...el.querySelectorAll<HTMLElement>("[data-stop]")].map((x, i) => ({ x, i, cap: caps.find((c) => c.c.contains(x))! }));
      const stages = [...el.querySelectorAll<HTMLElement>("[data-stage]")], pulls = [...el.querySelectorAll<HTMLElement>("[data-pull]")].map((x) => ({ x, dx: 0, dy: 0 }));
      let tops: number[] = [], long: number[] = [];
      const measure = () => { tops = secs.map((s, i) => s.offsetTop - (i === LAST ? innerHeight * 0.62 : 0)); long = secs.map((s, i) => Math.max(1, i === LAST ? s.offsetHeight : i === LAST - 1 ? tops[LAST] - tops[i] : s.offsetHeight)); };
      measure(); const ro = new ResizeObserver(measure); ro.observe(el); off.push(() => ro.disconnect());
      if (location.hash.length > 1) setTimeout(() => { const t = document.getElementById(location.hash.slice(1)); if (!t || dead) return; measure(); const top = t.getBoundingClientRect().top + scrollY, l = lenis(); if (l) { l.resize(); l.scrollTo(top, { immediate: true, force: true }); } else scrollTo(0, top); }, 120);

      // ---- the playhead: k is the shot on screen, f how far the move from k to k + 1 has got
      let want = 0; const pick = () => { const y = scrollY + 2; let k = 0; while (k < LAST && y >= tops[k + 1] - (want > k ? innerHeight * 0.05 : 0)) k++; return k; };
      const inside = (k: number) => clamp((scrollY - tops[k]) / long[k]);
      want = pick(); let k = want, f = 0, u = inside(k), ends: [number, number] = [1, 0], age = 0, lift = 0, leap = false, cutWas = -1, blank = false;
      let openBy = 0, opening = false, through = false; const shutIt = () => { openBy = 0; opening = false; e3.resetWipe(); };
      const depart = (dir: number) => { if (dir > 0) ends = [u, 0]; else { k--; f = 1; ends = [1, u]; if (REEL[k].id === "crowd") shutIt(); } };
      const advance = (raw: number) => {
        want = pick(); if (openBy >= 1 && k === at("crowd") && f === 0) through = true; // you cleared it yourself: the film goes on
        if (want !== at("crowd")) through = false; else if (through) want = at("see");
        const rate = Math.abs(scrollY - yWas) / innerHeight / raw;
        if (still) { if (want !== k) { k = want; f = 0; age = 0; blank = true; } u = inside(k); return; }
        if (!leap && age > 0.8 && Math.abs(want - k - f) > FAR) leap = true; // too far to fly: a wash of cloud, and we are there
        if (leap) { lift += raw / 0.24; if (lift >= 1 && (rate < 0.7 || lift > 1.0)) { k = want; f = 0; u = inside(k); age = 0; blank = true; leap = false; } return; }
        lift = Math.min(1, Math.max(0, lift - raw / 0.45));
        if (f === 0 && want === k) { u += (inside(k) - u) * (1 - Math.exp(-raw * 4)); return; }
        if (f === 0) { if (age < read[k]) { u += (inside(k) - u) * (1 - Math.exp(-raw * 4)); return; } depart(want > k ? 1 : -1); }
        const dir = want > k ? 1 : -1; f += (dir * raw * (1 + 1.1 * Math.max(0, Math.abs(want - k - f) - 1)) * (dir < 0 ? 1.2 : 1)) / REEL[k].out;
        if (f >= 1) { k++; f = 0; u = ends[1]; age = 0; } else if (f <= 0) { f = 0; u = ends[0]; age = 0; }
      };

      const intro0 = want === 0 ? 0 : 9; let intro = still ? 9 : intro0, prev = performance.now(), clock = 0, look: [number, number] = [0, 0], wiping = false, wid = innerWidth, yWas = scrollY, pulse = 0.4, landed = false, was: V3 = [0, 2, 10], fast = 0, now_: Frame | null = null;
      const bolt = { x: 0, z: -20, t: 9, next: 2.2, k: 0 }, reached = new Set<number>();
      // the hand
      const p = { x: 0.5, y: 0.5, lx: 0.5, ly: 0.5, vx: 0, vy: 0, on: false, down: false, touch: false, side: false, sx: 0, sy: 0, st: 0, held: false, drag: 0, card: false };
      const hand: Hand = { on: false, nx: 0, ny: 0, vx: 0, vy: 0, speed: 0, at: (z) => e3.onZ(p.x, p.y, z) };
      const busy = (e: Event) => !!(e.target as HTMLElement)?.closest?.("a,button,input,select,label");
      const over = () => world.over(p.x, p.y, e3.toScreen, innerWidth, innerHeight);
      const put = (e: PointerEvent) => { p.x = e.clientX / innerWidth; p.y = e.clientY / innerHeight; };
      const first = at("work0"), project = (i: number) => { const j = first + clamp(i, 0, WORK.length - 1); go(tops[j] + long[j] * 0.25); };
      const working = () => k >= first && k < first + WORK.length && f === 0;
      const strike = (e: Event) => {
        if (busy(e)) return;
        if (working()) { if (e3.tap(p.x, p.y)) { e3.press(p.x, p.y, 0.35); return; } const i = e3.pick(p.x, p.y); if (i >= 0) { e3.press(p.x, p.y, 0.5); project(i); return; } }
        e3.press(p.x, p.y, 1); play.current?.thump();
      };
      on("pointermove", (e) => {
        put(e); p.touch = e.pointerType === "touch";
        if (p.touch && !p.held) { if (!p.down) return; if (!p.side) { const dx = Math.abs(e.clientX - p.sx), dy = Math.abs(e.clientY - p.sy); if (dx < 8 || dy > dx) return; p.side = true; p.lx = p.x; p.ly = p.y; } }
        p.on = true; if (p.down) p.drag = (e.clientX - p.sx) / innerWidth;
        if (!still && !p.held) e3.stroke(p.x, p.y, wiping);
      }, { passive: true });
      on("pointerdown", (e) => {
        put(e); p.lx = p.x; p.ly = p.y; p.down = true; p.side = false; p.sx = e.clientX; p.sy = e.clientY; p.st = performance.now(); p.touch = e.pointerType === "touch"; p.drag = 0; e3.lift();
        if (still || busy(e)) return;
        if (f === 0 && over()) { p.held = true; p.on = true; world.grab(); el.dataset.held = ""; return; }
        p.card = working(); if (!p.touch) strike(e); if (wiping) e3.stroke(p.x, p.y, true);
      }, { passive: true });
      const up = (e: PointerEvent) => {
        if (p.held) { p.held = false; delete el.dataset.held; track("threw the full stop"); world.letGo(hand.vx, hand.vy); }
        else if (p.down && p.card && Math.abs(p.drag) > 0.09 && (!p.touch || p.side)) project(k - first + (p.drag < 0 ? 1 : -1));
        else if (p.touch && p.down && e.type === "pointerup" && performance.now() - p.st < 350 && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 10 && !still) strike(e);
        p.down = false; p.side = false; p.card = false; p.drag = 0; if (p.touch) p.on = false;
      };
      on("pointerup", up); on("pointercancel", up);
      const leave = () => { p.on = false; }; document.documentElement.addEventListener("pointerleave", leave); off.push(() => document.documentElement.removeEventListener("pointerleave", leave));
      const hold = (e: TouchEvent) => { if (p.held) e.preventDefault(); else if (e.type === "touchstart" && !still && !busy(e) && f === 0) { const t = e.touches[0], px = p.x, py = p.y; p.x = t.clientX / innerWidth; p.y = t.clientY / innerHeight; if (over()) e.preventDefault(); else { p.x = px; p.y = py; } } };
      for (const n of ["touchstart", "touchmove"] as const) { addEventListener(n, hold, { passive: false }); off.push(() => removeEventListener(n, hold)); }
      el.querySelector("[data-clear]")?.addEventListener("click", () => { opening = true; e3.press(0.5, 0.5, 1.2); });
      burst.current = () => e3.press(p.x, p.y, 1.3);
      let rz = 0;
      on("resize", () => { if (innerWidth === wid && matchMedia("(pointer: coarse)").matches) return; wid = innerWidth; clearTimeout(rz); rz = window.setTimeout(() => { e3.size(); measure(); }, 120); });

      // ?q= is for looking closely: a fixed quality, and time stepped by hand
      const param = new URLSearchParams(location.search).get("q"); let manual = 0, pin: [number, number] | null = null;
      if (param) {
        e3.quality(+param, 1.5);
        const tick = (n: number, ms = 16.7) => { if (!manual) manual = prev; for (let i = 0; i < n; i++) { manual += ms; frame(manual); } };
        (window as unknown as { __film: unknown }).__film = { sky: e3, p, hand, tick, reel: REEL.map((r) => r.id), tops: () => tops, at: () => ({ k, id: REEL[k].id, f, u, want, ink: now_?.ink, dot: world.dot.mode, lift }), pin: (id: ShotId | null, v = 0) => { pin = id ? [at(id), v] : null; }, play: () => { manual = 0; pin = null; prev = performance.now(); } };
      }
      let shoot = false; snap.current = () => { shoot = true; };
      let slow = 0, seen = 0;
      const env = (): Env => ({ tall: innerWidth / innerHeight < 0.85, aspect: innerWidth / innerHeight, intro, clock, openBy: openBy * openBy * (3 - 2 * openBy), age, stop: (s) => e3.place(s).stop, lead: e3.leadAt, dot: world.dot.b, heart: pulse, letter: (s, ch, line) => { const L = world.words[s.word].layout, { base, em, z } = e3.place(s).at, l = L.letters.find((q) => q.ch === ch && q.line === line) ?? L.letters[0]; return { x: (l.x + l.w / 2 - L.width / 2) * em, y: base + (L.lines - 1 - l.line) * 0.9 * em + 0.35 * em, z }; } });

      const loop = (now: number) => { raf = requestAnimationFrame(loop); if (!manual) frame(now); };
      const frame = (now: number) => {
        const raw = Math.max(0.001, (now - prev) / 1000), dt = Math.min(raw, 0.05); prev = now; if (document.hidden && !manual) return;
        clock += dt; intro += dt; age += dt;
        if (!param && ++seen > 50 && raw < 0.2) { slow = slow * 0.95 + (raw > 0.024 ? 0.05 : 0); if (slow > 0.72 && e3.q > 0.22) { e3.quality(e3.q - 0.07, e3.q < 0.38 ? 1 : 1.25); slow = 0; seen = 0; } }

        blank = false; if (pin) { const [a, v] = pin; if (v < 1) { if (k !== a) ends = [1, 0]; k = a; f = v; u = v ? u : 0.5; } } else advance(dt);
        yWas = scrollY;
        const E = env(), x = f * f * (3 - 2 * f), s = f > 0 ? move(k, f, x, E, ends[0], ends[1]) : shot(k, u, E), id = REEL[k].id;
        if (!reached.has(k)) { reached.add(k); track(`reached ${id}`); }

        // how the hand is moving, in the sky's own units
        const A = innerWidth / innerHeight, kk = Math.min(1, raw * 22), clip = (v: number) => clamp(v, -42, 42);
        p.vx += (clip(((p.x - p.lx) * 2 * A * 5) / raw) - p.vx) * kk; p.vy += (clip((-(p.y - p.ly) * 2 * 5) / raw) - p.vy) * kk; p.lx = p.x; p.ly = p.y;
        hand.on = p.on && !still && !p.held && s.hand > 0.3 && !s.under; hand.nx = still ? 0 : look[0]; hand.ny = still ? 0 : look[1]; hand.vx = p.vx; hand.vy = p.vy; hand.speed = Math.hypot(p.vx, p.vy);
        const to: [number, number] = p.on ? [p.x * 2 - 1, 1 - p.y * 2] : [0, 0], ease = 1 - Math.exp(-raw * 4.5); look = [look[0] + (to[0] - look[0]) * ease, look[1] + (to[1] - look[1]) * ease];

        // the crowd: wiping it away
        wiping = id === "crowd"; if (id !== "crowd" && !(id === "open" && f > 0.6) && !(id === "see") && (openBy || opening || e3.travelled)) shutIt();
        if (wiping && e3.travelled > 3.4) { if (!opening) track("wiped it clear"); opening = true; }
        if (opening) openBy = Math.min(1, openBy + raw / 1.9);

        let bank = 0;
        if (still) s.speed = 0;
        else {
          s.cz -= clock * 1.1; const h = s.hand;
          if (s.orbit > 0) { const yaw = (look[0] * 0.62 + Math.sin(clock * 0.45) * 0.08) * s.orbit, c = Math.cos(yaw), n = Math.sin(yaw), dx = s.cam[0], dz = s.cam[2] - 2; s.cam = [dx * c + dz * n, s.cam[1] + look[1] * 1.1 * s.orbit, 2 - dx * n + dz * c]; }
          else s.cam = [s.cam[0] + look[0] * 0.95 * h, s.cam[1] + look[1] * 0.42 * h, s.cam[2]];
          s.cam = [s.cam[0], s.cam[1] + Math.sin(clock * 0.7) * 0.05 * h, s.cam[2]];
          if (s.shake) { const w = s.shake * 0.05; s.cam = [s.cam[0] + Math.sin(clock * 31) * w * 0.4, s.cam[1] + Math.sin(clock * 27 + 2) * w * 0.5, s.cam[2]]; bank += Math.sin(clock * 13) * w * 0.12; }
          if (p.card && Math.abs(p.drag) > 0.01 && s.leadUp) s.side += p.drag * 26;
        }

        // lub, dub, rest: it beats whether you move or not
        if (s.heart > 0 && !still) {
          const w = pulse; pulse = (pulse + dt) % 1.5; const d = world.dot.b, hit = (q: number) => (w < q && pulse >= q) || (q === 0 && pulse < w);
          if (hit(0)) { world.press(d.x, d.y, d.z, 0.24 * s.heart); play.current?.thump(s.heart); } if (hit(0.3)) { world.press(d.x, d.y, d.z, 0.14 * s.heart); play.current?.thump(0.55 * s.heart); }
          s.beat = Math.max(s.beat, s.heart * (Math.exp(-pulse * 5) * Math.min(1, pulse * 22) + (pulse > 0.3 ? 0.65 * Math.exp(-(pulse - 0.3) * 4.2) * Math.min(1, (pulse - 0.3) * 22) : 0)));
        }
        // lightning: seldom, far off, and never a hard flash
        if (s.under && !still) {
          bolt.t += dt; bolt.next -= dt; if (bolt.next < 0) { bolt.t = 0; bolt.next = 6 + Math.random() * 5; bolt.x = (Math.random() - 0.5) * 34; bolt.z = -12 - Math.random() * 20; bolt.k = 0.6 + Math.random() * 0.4; setTimeout(() => play.current?.thunder(0.8), 900); }
          s.bolt = [bolt.x, bolt.z, bolt.k * Math.min(1, bolt.t * 9) * Math.exp(-bolt.t * 2.6)];
        }

        // ---- a cut
        const cut = blank || (cutWas >= 0 && s.cut !== cutWas); cutWas = s.cut;
        if (cut) { e3.cut(); s.hold = true; if (!blank) play.current?.whoosh(id === "heart" ? 0.4 : 0.8); }
        const v: V3 = cut ? [0, 0, 0] : [(s.cam[0] - was[0]) / raw, (s.cam[1] - was[1]) / raw, (s.cam[2] - was[2]) / raw]; was = s.cam; fast += (Math.hypot(...v) - fast) * Math.min(1, raw * 7); bank += clamp(v[0] * -0.004, -0.05, 0.05) * (s.under ? 0.4 : 1);
        e3.aim(s, still ? 0 : -look[0] * 0.022 * s.hand + bank);
        if (lift > 0) { const c = s.light.hor, l = Math.min(1, lift); s.veil = [c[0], c[1], c[2], Math.max(s.veil?.[3] ?? 0, l * l * (3 - 2 * l))]; }

        // ---- the words on the glass
        const early = id === "open" && !still && intro < 2.3, begin = id === "heart" ? 0.5 : id === "crowd" || id === "open" ? 0.72 : id === "window" ? 0.62 : 0.58;
        for (const c of caps) { const v = !early && !leap && (f > 0 ? (c.k === k && f < 0.20 && ends[0] >= c.a && ends[0] <= c.b) || (c.k === k + 1 && f > begin && ends[1] >= c.a && ends[1] <= c.b) : c.k === k && u >= c.a && u <= c.b) && !(REEL[c.k].id === "crowd" && openBy > 0.1); if (v !== c.on) { c.on = v; c.c.toggleAttribute("data-on", v); } }
        if (id === "how") { const n = clamp(Math.floor((u + 0.10) / 0.19), 0, 3); stages.forEach((q, i) => q.toggleAttribute("data-on", i <= n)); }

        // ---- the full stop, which has somewhere to be in every shot
        const cap = stops.find((q) => q.cap.on), glass = (): Home => { if (!cap) return null; const r = cap.x.getBoundingClientRect(); if (!r.width) return null; const z = s.cam[2] - 6, a = e3.onZ((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight, z), m = e3.toScreen(a.x, a.y, z).k; return { x: a.x, y: a.y, z, side: r.height / innerHeight / m, key: "d" + cap.i }; };
        const stands = s.word >= 0 && s.up > 0.9 && s.crowd < 0.45 && (world.words[s.word].stopUp || s.heart > 0 || cut), belongs: Home = s.dot ?? (stands ? e3.place(s).stop : glass());
        if (s.iris && s.iris[3] > 0) { // it fills the screen from wherever it is, and closes on wherever it goes next
          const half = f < 0.46, d = world.dot, q = e3.toScreen(d.b.x, d.b.y, d.b.z), r = cap?.x.getBoundingClientRect(), g = !half && r ? { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, s: r.height / innerHeight } : { x: q.x, y: q.y, s: d.side * q.k };
          s.iris = [(g.x * 2 - 1) * A, 1 - g.y * 2, g.s + (Math.max(4.2, A * 2.6) - g.s) * s.iris[2], 1];
        }
        const mode = world.dot.mode;
        e3.move(s, dt, 0, belongs, clamp(v[1] * -0.03, -0.35, 0.35), hand);
        if (id === "last" && !landed && belongs && !s.dot && mode === "hop" && world.dot.mode === "home") { landed = true; play.current?.land(); } if (id !== "last") landed = false;
        e3.draw(s, dt, look, { ...hand, nx: p.x * 2 - 1, ny: 1 - p.y * 2 }, still || cut || s.crowd > 0.3 || s.under ? 0 : clamp(fast * 0.0022 - 0.01, 0, 0.045)); now_ = s; if (shoot) { shoot = false; picture(canvas); }

        if (clock > 0.25 && !el.dataset.run) el.dataset.run = "";
        el.dataset.tone = s.ink ? "ink" : "light"; el.toggleAttribute("data-close", id === "credits");
        if (!p.touch && !still) for (const b of pulls) { const r = b.x.getBoundingClientRect(), cx = r.left + r.width / 2 - b.dx, cy = r.top + r.height / 2 - b.dy, dx = p.x * innerWidth - cx, dy = p.y * innerHeight - cy, near = p.on && Math.abs(dx) < r.width / 2 + 60 && Math.abs(dy) < r.height / 2 + 50; b.dx += ((near ? dx * 0.28 : 0) - b.dx) * Math.min(1, raw * 9); b.dy += ((near ? dy * 0.36 : 0) - b.dy) * Math.min(1, raw * 9); b.x.style.translate = `${b.dx.toFixed(1)}px ${b.dy.toFixed(1)}px`; }
        const cur = p.held ? "grabbing" : f === 0 && over() ? "grab" : working() && e3.pick(p.x, p.y) >= 0 ? "pointer" : ""; if (el.style.cursor !== cur) el.style.cursor = cur;
        if (id === "window" && f > 0 && f < 0.96 && Math.random() < dt * 9) play.current?.tick(0.5 + f * 0.5);

        // silence, so that the last word can be heard
        const hush = (id === "lights" && f > 0.45) || (id === "last" && !landed && !reached.has(LAST));
        play.current?.mix({ wind: hush ? 0 : (s.under ? 0.35 : 0.8) + Math.min(0.5, fast * 0.02), cloud: s.cloud, rain: hush ? 0 : s.rain ?? 0, chord: ACT[REEL[f > 0.5 ? k + 1 : k].id] ?? 0, pad: hush ? 0 : s.under ? 0.5 : 0.8, fast: s.speed * 0.5 + fast * 0.4 });
      };
      raf = requestAnimationFrame(loop);
    };
    void roll();
    return () => { dead = true; cancelAnimationFrame(raf); off.forEach((x) => x()); S?.dispose(); canvas.remove(); };
  }, []);

  useEffect(() => { const t = setTimeout(() => rename.current?.(called), 160); return () => clearTimeout(t); }, [called]);
  useEffect(() => () => play.current?.stop(), []);
  const toggle = () => { if (!play.current) play.current = score(); play.current.play(!sound); setSound(!sound); track(sound ? "sound off" : "sound on"); };
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    burst.current(); track("copied the email");
    try { await navigator.clipboard.writeText(site.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { const t = document.getElementById("mail"); if (t) getSelection()?.selectAllChildren(t); }
  };
  const book = called ? `${site.booking}?notes=${encodeURIComponent(`We\u2019re making ${called}.`)}` : site.booking;
  const names = site.founders.map((x) => <a key={x.name} href={x.href} target="_blank" rel="noopener">{x.name}</a>);

  return (
    <div ref={root} className={`${sky.root} ${css.film}`} data-live={live === null ? undefined : live ? "yes" : "no"} data-tone="light">
      <Nav home sound={sound} onSound={toggle} />

      <main>
        <span id="top" className={css.top} />
        <Shot id="open">
          <h1 className={sky.w}>{`Make ${called || "something"} worth stopping for.`}</h1>
          <Cap className={`${sky.hero} ${css.hero}`}>
            <div className={sky.lead}>
              <p className={sky.eye}><Say>Digital experiences for founders with a launch coming up.</Say></p>
              <p><Say>We design and build websites and digital products that capture attention, spark curiosity and give ambitious ideas a presence of their own.</Say></p>
            </div>
            <Ask name={name} set={setName} label="What are you making?" />
            <div className={sky.acts}><a href={book} target="_blank" rel="noopener" onClick={() => track("book a call")} className={sky.btn} data-pull>Book a call</a><a href="#work" className={sky.under}>See the work</a></div>
          </Cap>
        </Shot>
        <Shot id="crowd">
          <Cap className={sky.big}><h2><Say stop>First, we find what makes you different</Say></h2></Cap>
          <Cap a={0.22} className={sky.low}><button type="button" data-clear data-pull className={sky.btn}>Clear it for me</button><p className={sky.hint}><Say>Or wipe it away yourself.</Say></p></Cap>
        </Shot>
        <Shot id="see">
          <h2 className={sky.w}>Then we make the world see it.</h2>
          <Cap className={sky.low}><p><Say>Bring the idea. We’ll take it from there.</Say></p></Cap>
        </Shot>
        <Shot id="people">
          <h2 className={sky.w}>Made with people in mind.</h2>
          <Cap className={sky.low}><p><Say>Behind every screen is someone experiencing it. We care about what they see, what they feel and what they remember long after they’ve left.</Say></p></Cap>
        </Shot>
        <Shot id="dusk">
          <h2 className={sky.w}>We make more than digital things.</h2>
          <Cap className={sky.low}><p><Say>We bring strategy, design and technology together to create experiences that mean something, work beautifully and leave something behind.</Say></p></Cap>
        </Shot>
        <Shot id="pulse">
          <h2 className={sky.w}>Technology with a pulse.</h2>
          <Cap className={sky.low}><p><Say>The internet doesn’t have to feel mechanical. We bring movement, interaction and a little unexpectedness into the experience, making every detail feel considered, not programmed.</Say></p></Cap>
        </Shot>
        <Shot id="heart">{null}</Shot>

        <Shot id="wall" name="work">
          <Cap className={sky.open}>
            <h2><Say stop>A little of what we’ve been up to</Say></h2>
            <p><Say>A collection of ideas brought to life, problems turned into possibilities and things we’re pretty happy to have made.</Say></p>
          </Cap>
        </Shot>
        {WORK.map((w, i) => (
          <Shot key={w.slug} id={`work${i}` as ShotId} label={w.name}>
            <Cap className={i % 2 ? sky.workR : sky.workL}>
              <h3><Say stop>{w.name}</Say>{w.tag ? <small>{w.tag}</small> : null}</h3>
              <p><Say>{`${w.kind}.${w.result ? ` ${w.result}` : ""}`}</Say></p>
              {w.quote ? <blockquote className={sky.said}><p><Say>{`\u201c${w.quote.text}\u201d`}</Say></p><footer>{w.quote.by}</footer></blockquote> : null}
              <Link href={`/work/${w.slug}`} className={sky.under}>See the project</Link>
            </Cap>
          </Shot>
        ))}
        <Shot id="services" name="services">
          <Cap className={css.services}>
            <div><h2><Say stop>From the first thought to the final pixel</Say></h2>
              <p><Say>We partner with ambitious teams to shape ideas into digital experiences. From distinctive websites and launch experiences to fully fledged digital products, we take things from concept to creation.</Say></p></div>
            <div>
              <ul>{SERVICES.map((s) => <li key={s.name}><b>{s.name}</b><span>{s.see}{s.slug ? <> <Link href={`/work/${s.slug}`}>Have a look</Link></> : null}</span></li>)}</ul>
              <p className={css.offer}>Not sure what yours needs? <Link href="/teardown">Get a free teardown</Link></p>
            </div>
          </Cap>
        </Shot>
        <Shot id="how" name="how">
          <Cap className={sky.weeks}>
            <h2><Say stop>How we think</Say></h2>
            <ol>{STAGES.map((x) => <li key={x.h} data-stage><b>{x.h}</b><span>{x.p}</span></li>)}</ol>
          </Cap>
        </Shot>
        <Shot id="after">
          <Cap className={css.after}>
            <h2><Say stop>Beautiful isn’t the finish line</Say></h2>
            <p><Say>Most studios hand over a good-looking site and move on. Yours comes with analytics and heatmaps from day one, and we come back three times to see what it does.</Say></p>
            <ol>
              <li><b>Day 30</b><span>We sit down with you and the heatmap. Where people stop, and where they leave.</span></li>
              <li><b>Day 60</b><span>Two months of real visitors. What’s working, what isn’t, and what to change first.</span></li>
              <li><b>Day 90</b><span>By now it isn’t about taste anymore. You can see what your site does for you.</span></li>
            </ol>
          </Cap>
        </Shot>
        <Shot id="window">
          <Cap className={css.over}>
            <h2><Say>Two of us. No account managers.</Say></h2>
            <p><Say>That’s our window. The people on your call are the people building your site.</Say></p>
          </Cap>
        </Shot>
        <Shot id="lights">
          <Cap className={css.over}>
            <h2>{called ? <Say>{`The whole city, stopping for ${called}.`}</Say> : <Say>Now put your name up there.</Say>}</h2>
          </Cap>
          <Cap className={css.beneath}>
            {called ? <div className={css.ways}><a className={sky.btn} href={book} target="_blank" rel="noopener" onClick={() => track("book a call")} data-pull>Book a call</a><button type="button" className={css.listen} onClick={() => { snap.current?.(); track("kept the picture"); }}>Keep this picture</button></div> : <Ask name={name} set={setName} label="What are you making?" />}
          </Cap>
        </Shot>

        <Shot id="last" name="contact">
          <h2 className={sky.w}>{`Let\u2019s make ${called || "it"} happen.`}</h2>
          <Cap className={css.last}>
            <p><Say>Thirty minutes on a call. We look at what you’re making and what it needs, then send you two ways to do it.</Say></p>
            <div className={css.ways}>
              <a className={sky.btn} href={book} target="_blank" rel="noopener" onClick={() => track("book a call")} data-pull>Book a call</a>
              <a id="mail" className={sky.under} href={`mailto:${site.email}?subject=A%20project%20for%20Alro`} onClick={() => track("email")}>{site.email}</a>
              <button type="button" className={`${sky.copy} ${sky.under}`} onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy"}</button>
            </div>
          </Cap>
        </Shot>

        <section data-shot="credits" className={css.credits} aria-label="Credits">
          <div className={sky.cols}>
            <div>
              <h3>Not ready to talk?</h3>
              <p>Send us your site. We’ll record a free teardown, three to five minutes: what stops people, what loses them, and one idea.</p>
              <Link href="/teardown">Get a free teardown</Link>
            </div>
            <div>
              <h3>We’re probably a fit if</h3>
              <ul>
                <li>you’ve got a launch or a relaunch coming up</li>
                <li>you treat your brand like your brainchild</li>
                <li>you care how it feels as much as what it does</li>
              </ul>
            </div>
            <div><h3>Two of us. No account managers.</h3><p>The people on your call are the people building your site.</p></div>
          </div>
          <dl className={css.roll}>
            <div><dt>Directed and built by</dt>{NAMES ? names.map((x) => <dd key={x.key}>{x}</dd>) : <dd>The two of us</dd>}</div>
            <div><dt>Starring</dt><dd>One full stop{called ? <>, and {called}</> : null}</dd></div>
            <div><dt>With</dt>{WORK.map((w) => <dd key={w.slug}><Link href={`/work/${w.slug}`}>{w.name}</Link>{w.tag === "Concept" ? <small> (a concept)</small> : null}</dd>)}</div>
            <div><dt>Footage used</dt><dd>None. Every cloud is drawn as you watch.</dd></div>
          </dl>
          <footer className={sky.foot}><span>&copy; 2026 Alro. {site.city}.</span><span><Link href="/privacy">Privacy</Link><a href="#top">Watch it again</a></span></footer>
        </section>
      </main>
    </div>
  );
}
