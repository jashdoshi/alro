"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { track } from "@/components/measure";
import { NAMES, site } from "@/content/site";
import { createSky, type Sky, type V3 } from "@/components/sky/engine";
import { clamp } from "@/components/sky/timeline";
import type { Hand, Home } from "@/components/sky/world";
import { Nav } from "./nav";
import { SERVICES, SHOTS, STAGES, Say } from "./say";
import { N, WORLDS, Worlds, director } from "./worlds";
import { first as given, tidy, useName } from "./name";
import { REEL, at, inside as indoors, words, move, shot, type Env, type Frame, type ShotId } from "./reel";
import { glide, lenis, listen, pace } from "./pace";
import { score } from "./score";
import sky from "@/components/sky/sky.module.css";
import css from "./film.module.css";

/* The home page as a film: one day, from dawn to dawn, with the visitor's own name in it. One push of the wheel, one swipe or one press of an arrow key is one shot:
   the camera goes there by itself, stops, and holds until the words can be read. The shots are in reel.ts, what a push means is in pace.ts, the sound is in score.ts. */

const LAST = REEL.length - 1, FAR = 2.6;
/** which chord plays under each shot */
const CHORD: Partial<Record<ShotId, number>> = { open: 0, crowd: 1, see: 2, people: 2, dusk: 3, pulse: 4, heart: 4, how: 6, after: 6, window: 3, lights: 7, last: 7, credits: 7 }, ACT = (id: ShotId) => CHORD[id] ?? (id.startsWith("work") ? [4, 2, 3, 5, 4][+id.slice(4) % 5] : 5);

/** One shot's stretch of the page. The words on screen in it are fixed; only this length scrolls. */
function Shot({ id, name, label, children }: { id: ShotId; name?: string; label?: string; children: React.ReactNode }) {
  return <section data-shot={id} className={`${sky.s} ${css.shot}`} style={{ "--h": REEL[at(id)].len * 100 } as React.CSSProperties} aria-label={label}>{name ? <span id={name} className={css.anchor} /> : null}{id === "heart" ? null : <i className={css.rest} aria-hidden="true" />}{children}</section>;
}
/** Shown while its shot is on screen, between a and b of it. */
function Cap({ a = 0, b = 1, className = "", children }: { a?: number; b?: number; className?: string; children: React.ReactNode }) {
  return <div className={`${sky.cap} ${className}`} data-a={a} data-b={b}>{children}</div>;
}

/** The one thing we ask. Whatever they type is standing in the sky a moment later. */
function Ask({ name, set, label, onFocus, onDone }: { name: string; set: (n: string) => void; label: string; onFocus?: () => void; onDone?: () => void }) {
  return (
    <form className={css.ask} onSubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
      <label>{label}<input value={name} onChange={(e) => set(tidy(e.target.value))} onFocus={onFocus} onBlur={() => { if (name) track("typed a name"); onDone?.(); }} placeholder="Type its name" maxLength={16} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" /></label>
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
  const [name, setName] = useName(), called = name.replace(/[\s.]+$/, ""), rename = useRef<((n: string) => void) | null>(null), snap = useRef<(() => void) | null>(null), router = useRouter(), enter = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const el = root.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let S: Sky | null = null, raf = 0, dead = false;
    const canvas = document.createElement("canvas"); canvas.className = sky.canvas; canvas.setAttribute("aria-hidden", "true");
    const off: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => { addEventListener(k, f, o); off.push(() => removeEventListener(k, f, o)); };

    const roll = async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--f-serif").trim() || "sans-serif";
      try { await Promise.race([document.fonts.load(`500 100px ${family}`, "Make something"), new Promise((r) => setTimeout(r, 2500))]); } catch {}
      if (dead) return;
      el.prepend(canvas); const made = createSky(canvas, words(), SHOTS, family, still); S = made;
      if (!made) { canvas.remove(); setLive(false); return; }
      setLive(true);
      const e3 = made, world = e3.world, D = director(el, still); off.push(() => D.stop());
      let now_name = ""; rename.current = (n) => { if (n !== now_name) { now_name = n; e3.rename(words(n), n); } }; rename.current(given());

      const secs = REEL.map((r) => el.querySelector<HTMLElement>(`[data-shot=${r.id}]`)!), home = (c: Element) => secs.indexOf(c.closest<HTMLElement>("[data-shot]")!);
      const caps = [...el.querySelectorAll<HTMLElement>("[data-a]")].map((c) => ({ c, k: home(c), a: +c.dataset.a!, b: +c.dataset.b!, on: false })), dwell = REEL.map((q, i) => (q.id === "heart" ? 0.6 : q.id === "how" ? 2.3 : 0.45 + Math.min(0.65, caps.filter((c) => c.k === i).reduce((n, c) => n + c.c.textContent!.split(/\s+/).length, 0) * 0.016))); // how long a shot stands still at least, so its words can be read
      const stops = [...el.querySelectorAll<HTMLElement>("[data-stop]")].map((x, i) => ({ x, i, cap: caps.find((c) => c.c.contains(x))! }));
      const stages = [...el.querySelectorAll<HTMLElement>("[data-stage]")], pulls = [...el.querySelectorAll<HTMLElement>("[data-pull]")].map((x) => ({ x, dx: 0, dy: 0 }));
      // tops: where on the page each shot begins. rests: where the page comes to a stop for it (the same places the phone's own scroll snapping uses)
      let tops: number[] = [], rests: number[] = [];
      const marks = secs.map((s) => s.querySelector<HTMLElement>(`.${css.rest}`)), touch = matchMedia("(pointer: coarse)").matches && !still;
      const measure = () => { tops = secs.map((s, i) => s.offsetTop - (i === LAST ? innerHeight * 0.62 : 0)); rests = secs.map((s, i) => s.offsetTop + (marks[i]?.offsetTop ?? 0)); };
      measure(); const ro = new ResizeObserver(measure); ro.observe(el); off.push(() => ro.disconnect());
      if (location.hash.length > 1) setTimeout(() => { const t = document.getElementById(location.hash.slice(1)); if (!t || dead) return; measure(); const top = t.getBoundingClientRect().top + scrollY, l = lenis(); if (l) { l.resize(); l.scrollTo(top, { immediate: true, force: true }); } else scrollTo(0, top); }, 120);

      // ---- the playhead: k is the shot on screen, f how far the move from k to k + 1 has got
      const skip = at("heart"), crowd = at("crowd"); let want = 0;
      const pick = () => { const y = (touch ? scrollY : lenis()?.targetScroll ?? scrollY) + 2; let j = 0; while (j < LAST && y >= tops[j + 1] - (want > j ? innerHeight * 0.05 : 0)) j++; return j === skip ? (y < (tops[skip] + tops[skip + 1]) / 2 ? skip - 1 : skip + 1) : j; };
      // on a phone the keyboard pushes the page about: while somebody is typing, the shot stays where it is, and afterwards the page is put back
      const typing = () => touch && document.activeElement?.tagName === "INPUT"; let vw = innerWidth, vh = innerHeight;
      if (touch) on("focusout", () => { setTimeout(() => { if (!dead && !typing() && k < LAST) scrollTo({ top: rests[k], behavior: "instant" }); }, 260); });
      want = pick(); let k = want, f = 0, u = 0, ends: [number, number] = [1, 0], age = 0, speed = 1, lift = 0, leap = false, still_for = 0, cutWas = -1, blank = false;
      let openBy = 0, opening = false, through = false; const shutIt = () => { openBy = 0; opening = false; e3.resetWipe(); };
      const depart = (dir: number) => { speed = 0.45 * dir; if (dir > 0) ends = [u, 0]; else { k--; f = 1; ends = [1, u]; if (REEL[k].id === "crowd") shutIt(); } };
      const P = pace({
        last: LAST, rest: (j) => rests[j], now: () => ({ want, moving: f !== 0 || leap || want !== k, held: age < dwell[k], from: k + f }),
        go: (j) => { through = false; if (j === skip) j += j > want ? 1 : -1; const l = lenis(); if (l && Math.abs(j - want) > 1 && !(j === skip + 1 && want === skip - 1) && !(j === skip - 1 && want === skip + 1)) l.scrollTo(rests[j], { immediate: true, force: true }); else if (l) glide(rests[j]); else scrollTo({ top: rests[j], behavior: Math.abs(j - want) > 1 ? "instant" : "smooth" }); },
      });
      if (!still) { const root_ = document.documentElement; if (touch) { root_.dataset.film = ""; off.push(() => { delete root_.dataset.film; }); } off.push(listen(P, touch));
        // the bar's own links: straight there, behind a wash of cloud, not past everything in between
        const link = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href^="#"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; const id = a.hash.slice(1), t = id && document.getElementById(id), sec = t && t.closest("[data-shot]"); if (!t) return; e.preventDefault(); history.replaceState(history.state, "", id === "top" ? location.pathname + location.search : a.hash); P.go(sec ? home(sec) : 0); };
        el.addEventListener("click", link); off.push(() => el.removeEventListener("click", link)); }
      const advance = (raw: number) => {
        const was = want; if (!typing()) want = pick(); if (openBy >= 1 && k === crowd && f === 0) through = true; // you cleared it yourself: the film goes on
        if (want !== crowd) through = false; else if (through) want = crowd + 1;
        still_for = want === was ? still_for + raw : 0;
        if (still) { if (want !== k) { k = want; f = 0; age = 0; blank = true; } u = 0.5; return; }
        P.tick(raw);
        if (!leap && Math.abs(want - k - f) > FAR) leap = true; // too far to fly: a wash of cloud, and we are there
        if (leap) { lift = Math.min(1, lift + raw / 0.34); if (lift >= 1 && still_for > 0.12) { k = want; f = 0; u = 0; age = 0; blank = true; leap = false; } return; }
        lift = Math.max(0, lift - raw / 0.6);
        if (f === 0) {
          u += (1 - u) * (1 - Math.exp(-raw * 0.42 * Math.min(1, age / 0.9))); // the camera never quite stands still
          const behind = Math.abs(want - k); if (!behind || age < (touch || behind > 1 || k === skip ? dwell[k] * (behind > 1 && k !== skip ? 0.4 : 1) : 0)) return;
          depart(want > k ? 1 : -1);
        }
        // it gathers speed, it slows down, and if you change your mind half way it turns round without a jolt
        const dir = want > k ? 1 : -1, to = dir * (1 + 1.1 * Math.max(0, Math.abs(want - k - f) - 1)) * (dir < 0 ? 1.15 : 1) * (1 + 0.9 * P.hurry);
        speed += (to - speed) * (1 - Math.exp(-raw * 7)); f += (raw * speed) / REEL[k].out;
        if (f >= 1) { k++; f = 0; u = ends[1]; age = 0; } else if (f <= 0) { f = 0; u = ends[0]; age = 0; }
      };

      const intro0 = want === 0 ? 0 : 9; let intro = still ? 9 : intro0, prev = performance.now(), clock = 0, look: [number, number] = [0, 0], wiping = false, wid = innerWidth, pulse = 0.4, landed = false, was: V3 = [0, 2, 10], fast = 0, now_: Frame | null = null;
      const bolt = { x: 0, z: -20, t: 9, next: 2.2, k: 0 }, reached = new Set<number>();
      // the hand
      const p = { x: 0.5, y: 0.5, lx: 0.5, ly: 0.5, vx: 0, vy: 0, on: false, down: false, touch: false, side: false, sx: 0, sy: 0, st: 0, held: false, drag: 0, card: false };
      const hand: Hand = { on: false, nx: 0, ny: 0, vx: 0, vy: 0, speed: 0, at: (z) => e3.onZ(p.x, p.y, z) };
      const busy = (e: Event) => !!(e.target as HTMLElement)?.closest?.("a,button,input,select,label");
      const over = () => world.over(p.x, p.y, e3.toScreen, innerWidth, innerHeight);
      const put = (e: PointerEvent) => { p.x = e.clientX / innerWidth; p.y = e.clientY / innerHeight; };
      const first = at("work0"), project = (i: number) => { const j = first + clamp(i, 0, N - 1); P.go(j); };
      const working = () => k >= first && k < first + N && f === 0; let dark = false, bell = 0, washed = false; const wash = el.querySelector<HTMLElement>("[data-wash]")!;
      enter.current = (i) => { track(`opened ${WORLDS[i].slug}`); el.dataset.leaving = ""; D.enter(i, () => router.push(`/work/${WORLDS[i].slug}`)); };
      const strike = (e: Event) => {
        if (busy(e) || dark) return;
        e3.press(p.x, p.y, 1); play.current?.thump();
      };
      on("pointermove", (e) => {
        put(e); p.touch = e.pointerType === "touch";
        if (p.touch && !p.held) { if (!p.down) return; if (!p.side) { const dx = Math.abs(e.clientX - p.sx), dy = Math.abs(e.clientY - p.sy); if (dx < 8 || dy > dx) return; p.side = true; p.lx = p.x; p.ly = p.y; } }
        if (p.held) { const h = hand.at(world.dot.b.z); trail.push([h.x, h.y, performance.now()]); if (trail.length > 24) trail.shift(); }
        p.on = true; if (p.down) p.drag = (e.clientX - p.sx) / innerWidth;
        if (!still && !p.held && !dark) e3.stroke(p.x, p.y, wiping);
      }, { passive: true });
      on("pointerdown", (e) => {
        put(e); p.lx = p.x; p.ly = p.y; p.down = true; p.side = false; p.sx = e.clientX; p.sy = e.clientY; p.st = performance.now(); p.touch = e.pointerType === "touch"; p.drag = 0; e3.lift();
        if (still || busy(e)) return;
        if (f === 0 && !dark && over()) { p.held = true; p.on = true; trail.length = 0; world.grab(); el.dataset.held = ""; return; }
        p.card = working(); if (!p.touch) strike(e); if (wiping) e3.stroke(p.x, p.y, true);
      }, { passive: true });
      const trail: [number, number, number][] = []; // where the hand has been in the last tenth of a second, so a throw goes the way it was thrown
      const flick = (): [number, number] => { const t = performance.now(), q = trail.filter((x) => t - x[2] < 110); if (q.length < 2) return [0, 0]; const a = q[0], b = q[q.length - 1], dt = Math.max(0.016, (b[2] - a[2]) / 1000); return [(b[0] - a[0]) / dt, (b[1] - a[1]) / dt]; };
      const up = (e: PointerEvent) => {
        if (p.held) { p.held = false; delete el.dataset.held; track("threw the full stop"); world.letGo(...flick()); }
        else if (p.down && p.card && Math.abs(p.drag) > 0.09 && (!p.touch || p.side)) project(k - first + (p.drag < 0 ? 1 : -1));
        else if (p.touch && p.down && e.type === "pointerup" && performance.now() - p.st < 350 && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 10 && !still) strike(e);
        p.down = false; p.side = false; p.card = false; p.drag = 0; if (p.touch) p.on = false;
      };
      on("pointerup", up); on("pointercancel", up);
      const leave = () => { p.on = false; }; document.documentElement.addEventListener("pointerleave", leave); off.push(() => document.documentElement.removeEventListener("pointerleave", leave));
      const hold = (e: TouchEvent) => { if (p.held) e.preventDefault(); else if (e.type === "touchstart" && !still && !busy(e) && f === 0 && !dark) { const t = e.touches[0], px = p.x, py = p.y; p.x = t.clientX / innerWidth; p.y = t.clientY / innerHeight; if (over()) e.preventDefault(); else { p.x = px; p.y = py; } } };
      for (const n of ["touchstart", "touchmove"] as const) { addEventListener(n, hold, { passive: false }); off.push(() => removeEventListener(n, hold)); }
      el.querySelector("[data-clear]")?.addEventListener("click", () => { opening = true; e3.press(0.5, 0.5, 1.2); });
      burst.current = () => e3.press(p.x, p.y, 1.3);
      let rz = 0;
      on("resize", () => { if (innerWidth === wid && matchMedia("(pointer: coarse)").matches) return; wid = innerWidth; clearTimeout(rz); const keep = want; rz = window.setTimeout(() => { e3.size(); D.size(); measure(); const l = lenis(), y = rests[keep]; if (keep < LAST) { if (l) { l.resize(); l.scrollTo(y, { immediate: true, force: true }); } else if (touch) scrollTo({ top: y, behavior: "instant" }); } }, 120); });

      // ?q= is for looking closely: a fixed quality, and time stepped by hand
      const param = new URLSearchParams(location.search).get("q"); let manual = 0, pin: [number, number] | null = null;
      if (param) {
        e3.quality(+param, 1.5);
        const tick = (n: number, ms = 16.7) => { if (!manual) manual = prev; for (let i = 0; i < n; i++) { manual += ms; frame(manual); } };
        (window as unknown as { __film: unknown }).__film = { sky: e3, p, hand, tick, reel: REEL.map((r) => r.id), tops: () => tops, at: () => ({ k, id: REEL[k].id, f, u, want, ink: now_?.ink, dot: world.dot.mode, lift }), pin: (id: ShotId | null, v = 0) => { pin = id ? [at(id), v] : null; }, play: () => { manual = 0; pin = null; prev = performance.now(); } };
      }
      // the full stop at the end of the sentence before the work, where it stands on the glass
      const dotAt = el.querySelector<HTMLElement>("[data-shot=wall] [data-stop]")!, standing = () => { let x = 0, y = 0; for (let n: HTMLElement | null = dotAt; n && !n.hasAttribute("data-a"); n = n.offsetParent as HTMLElement | null) { x += n.offsetLeft; y += n.offsetTop; } const w = dotAt.offsetWidth; return { x: x + w / 2, y: y + w / 2, r: w / 2 }; };
      // the services: one is lit at a time, and plays what it is talking about
      const rows = [...el.querySelectorAll<HTMLElement>("[data-serv]")], peeks = [...el.querySelectorAll<HTMLVideoElement>("[data-peek]")]; let row = -1, over_ = -1, turned = 0, told = -1, painted = false;
      const prep = (i: number, on: boolean) => { const v = peeks[i]; if (!v) return; if (on && !v.src && !still && getComputedStyle(v).display !== "none") { v.preload = "auto"; v.src = v.dataset.peek!; } else if (!on && v.src) { v.pause(); v.removeAttribute("src"); v.load(); } };
      const offer = (n: number) => { if (n === row) return; row = n; turned = clock; rows.forEach((q, i) => q.toggleAttribute("data-lit", i === n)); if (n >= 0) { prep(n, true); prep((n + 1) % rows.length, true); } peeks.forEach((v, i) => { v.toggleAttribute("data-lit", i === n); if (i === n && v.src) void v.play().catch(() => {}); else if (n < 0) prep(i, false); else if (v.src) setTimeout(() => { if (row !== i) v.pause(); }, 420); }); };
      rows.forEach((q, i) => { q.addEventListener("pointerenter", () => { over_ = i; }); q.addEventListener("focusin", () => { over_ = i; }); q.parentElement!.addEventListener("pointerleave", () => { over_ = -1; turned = clock; }); q.addEventListener("focusout", () => { over_ = -1; turned = clock; }); });
      const colour = (j: number, s: Frame) => { const w = j - first; return w >= 0 && w < N ? WORLDS[w].story.theme.bg : w === N ? "#ff4b2b" : `rgb(${s.light.hor.map((q) => Math.round(255 * Math.pow(clamp(q), 1 / 2.2))).join(" ")})`; }; let under = -1; off.push(() => { document.documentElement.style.backgroundColor = ""; });
      let shoot = false; snap.current = () => { shoot = true; };
      let slow = 0, seen = 0, less = false, due = 0, tried = !!param || still;
      const env = (): Env => ({ tall: vw / vh < 0.85, aspect: vw / vh, intro, clock, openBy: openBy * openBy * (3 - 2 * openBy), age, stop: (s) => e3.place(s).stop, dot: world.dot.b, heart: pulse, letter: (s, ch, line) => { const L = world.words[s.word].layout, { base, em, z } = e3.place(s).at, l = L.letters.find((q) => q.ch === ch && q.line === line) ?? L.letters[0]; return { x: (l.x + l.w / 2 - L.width / 2) * em, y: base + (L.lines - 1 - l.line) * 0.9 * em + 0.35 * em, z }; } });

      const loop = (now: number) => { raf = requestAnimationFrame(loop); if (!manual) frame(now); };
      const frame = (now: number) => {
        const raw = Math.max(0.001, (now - prev) / 1000), dt = Math.min(raw, 0.05); prev = now; if (document.hidden && !manual) return;
        clock += dt; intro += dt; age += dt;
        if (!param && ++seen > 50 && raw < 0.2) { slow = slow * 0.95 + (raw > 0.021 ? 0.05 : 0); if (slow > 0.45 && e3.q > 0.22) { less = true; slow = 0; seen = 0; } }

        blank = dark; if (pin) { const [a, v] = pin; if (v < 1) { if (k !== a) ends = [1, 0]; k = a; f = v; u = v ? u : 0.5; } } else advance(dt);
        if (!typing()) { vw = innerWidth; vh = innerHeight; }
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
        const m = k >= first - 2 && k <= first + N ? k - first : -9, hidden = D.covers(m, f) && !shoot;
        const cut = blank || (cutWas >= 0 && s.cut !== cutWas); cutWas = s.cut;
        // a slower machine gets a softer sky, but only at a cut or behind something, never in front of you (or, at the latest, after four seconds)
        if (less && ((due += raw) > 4 || cut || hidden || leap)) { less = false; due = 0; e3.quality(e3.q - 0.07, e3.q < 0.38 ? 1 : 1.25); }
        // before anything is on show, one honest measurement: what does a frame cost here? The heaviest shots cost about a third more than the first one
        if (!tried && clock > 0.1 && !hidden && !cut) { tried = true; e3.cost(2); const ms = e3.cost(3) * 1.35; if (ms > 13) e3.quality(clamp(e3.q * Math.sqrt(13 / ms), 0.24, 0.42), ms > 24 ? 1 : 1.25); }
        if (cut) { e3.cut(); s.hold = true; if (!blank && !dark) play.current?.whoosh(id === "heart" ? 0.4 : 0.8); }
        const v: V3 = cut ? [0, 0, 0] : [(s.cam[0] - was[0]) / raw, (s.cam[1] - was[1]) / raw, (s.cam[2] - was[2]) / raw]; was = s.cam; fast += (Math.hypot(...v) - fast) * Math.min(1, raw * 7); bank += clamp(v[0] * -0.004, -0.05, 0.05) * (s.under ? 0.4 : 1);
        if (!hidden) e3.aim(s, still ? 0 : -look[0] * 0.022 * s.hand + bank);
        if (m > -9) {
          let moon = null; if (m === N && f > 0) { const d = s.sun, q = e3.toScreen(s.cam[0] + d[0] * 90, s.cam[1] + d[1] * 90, s.cam[2] + d[2] * 90); moon = { x: q.x * innerWidth, y: q.y * innerHeight, r: innerHeight * (innerWidth < innerHeight ? 0.022 : 0.034) }; }
          D.paint(m, f, m === -1 ? standing() : null, moon, look);
          if (f > 0.42 && f < 0.7 && m >= -1 && bell !== k) { bell = k; play.current?.whoosh(0.7); } if (f === 0) bell = 0;
        } else if (painted) D.paint(-9, 0, null, null, look);
        painted = m > -9; el.toggleAttribute("data-bleed", m >= -1 && m < N - 1 && f > 0.40 && f < 0.92);
        if (lift > 0 || washed) { // the wash of cloud lies over everything, the projects too, in the colour of where we are going
          if (!washed) { washed = true; wash.style.background = colour(want, want === k ? s : shot(want, 0, E)); }
          wash.style.opacity = (lift * lift * (3 - 2 * lift)).toFixed(3); if (lift <= 0) washed = false;
        }

        // ---- the words on the glass
        const early = id === "open" && !still && intro < 2.3, begin = id === "wall" ? 0.83 : indoors(id) ? (id === "services" ? 0.60 : k === first + N - 1 ? 0.80 : 0.86) : id === "heart" ? 0.5 : id === "crowd" || id === "open" ? 0.72 : id === "window" ? 0.62 : 0.58;
        for (const c of caps) { const v = !early && !leap && (f > 0 ? (c.k === k && f < (indoors(id) || id === "wall" ? 0.05 : 0.20) && ends[0] >= c.a && ends[0] <= c.b) || (c.k === k + 1 && f > begin && ends[1] >= c.a && ends[1] <= c.b) : c.k === k && u >= c.a && u <= c.b) && !(REEL[c.k].id === "crowd" && openBy > 0.1); if (v !== c.on) { c.on = v; c.c.toggleAttribute("data-on", v); } }
        { const n = id !== "how" ? -1 : still || (f > 0 && told < 0) ? 3 : f > 0 ? told : Math.max(told, Math.min(3, Math.floor((age - 0.1) / 0.55))); if (n !== told) { told = n; stages.forEach((q, i) => q.toggleAttribute("data-on", i <= n)); } }
        if (id === "services") { if (f === 0) offer(over_ >= 0 ? over_ : row < 0 ? 0 : clock - turned > 2.8 && !still ? (row + 1) % rows.length : row); else if (row < 0) offer(rows.length - 1); } else if (k === first + N - 1) { if (f > 0.5) offer(0); else { if (row >= 0) offer(-1); if (f === 0 && age > 0.8) prep(0, true); } } else if (row !== -1) offer(-1); // one at a time, by itself, or the one under your hand

        // ---- the full stop, which has somewhere to be in every shot
        const cap = stops.find((q) => q.cap.on), glass = (): Home => { if (!cap) return null; const r = cap.x.getBoundingClientRect(); if (!r.width) return null; const z = s.cam[2] - 6, a = e3.onZ((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight, z), m = e3.toScreen(a.x, a.y, z).k; return { x: a.x, y: a.y, z, side: r.height / innerHeight / m, key: "d" + cap.i }; };
        const stands = s.word >= 0 && s.up > 0.9 && s.crowd < 0.45 && (world.words[s.word].stopUp || s.heart > 0 || cut), belongs: Home = s.dot ?? (stands ? e3.place(s).stop : glass());
        if (s.iris && s.iris[3] > 0) { // it fills the screen from wherever it is, and closes on wherever it goes next
          const half = f < 0.46, d = world.dot, q = e3.toScreen(d.b.x, d.b.y, d.b.z), r = cap?.x.getBoundingClientRect(), g = !half && r ? { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, s: r.height / innerHeight } : { x: q.x, y: q.y, s: d.side * q.k };
          s.iris = [(g.x * 2 - 1) * A, 1 - g.y * 2, g.s + (Math.max(4.2, A * 2.6) - g.s) * s.iris[2], 1];
        }
        const mode = world.dot.mode; if (hidden !== dark) dark = hidden;
        if (!hidden) e3.move(s, dt, 0, belongs, clamp(v[1] * -0.03, -0.35, 0.35), hand);
        if (id === "last" && !landed && belongs && !s.dot && mode === "hop" && world.dot.mode === "home") { landed = true; play.current?.land(); } if (id !== "last") landed = false;
        if (!hidden) e3.draw(s, dt, look, { ...hand, nx: p.x * 2 - 1, ny: 1 - p.y * 2 }, still || cut || s.crowd > 0.3 || s.under ? 0 : clamp(fast * 0.0022 - 0.01, 0, 0.045)); now_ = s; if (shoot) { shoot = false; picture(canvas); }

        if (clock > 0.25 && !el.dataset.run) el.dataset.run = "";
        const room = f > 0.5 ? k + 1 : k, there = room - first; if (room !== under) { under = room; document.documentElement.style.backgroundColor = colour(room, s); } /* behind everything, for the moment a phone lets you pull past the edge */ el.dataset.tone = (there >= 0 && there < N ? WORLDS[there].story.theme.ink : there === N || s.ink) ? "ink" : "light"; el.toggleAttribute("data-close", id === "credits");
        if (!p.touch && !still) for (const b of pulls) { const r = b.x.getBoundingClientRect(), cx = r.left + r.width / 2 - b.dx, cy = r.top + r.height / 2 - b.dy, dx = p.x * innerWidth - cx, dy = p.y * innerHeight - cy, near = p.on && Math.abs(dx) < r.width / 2 + 60 && Math.abs(dy) < r.height / 2 + 50; b.dx += ((near ? dx * 0.28 : 0) - b.dx) * Math.min(1, raw * 9); b.dy += ((near ? dy * 0.36 : 0) - b.dy) * Math.min(1, raw * 9); b.x.style.translate = `${b.dx.toFixed(1)}px ${b.dy.toFixed(1)}px`; }
        const cur = p.held ? "grabbing" : f === 0 && !dark && over() ? "grab" : ""; if (el.style.cursor !== cur) el.style.cursor = cur;
        if (id === "window" && f > 0 && f < 0.96 && Math.random() < dt * 9) play.current?.tick(0.5 + f * 0.5);

        // silence, so that the last word can be heard
        const hush = (id === "lights" && f > 0.45) || (id === "last" && !landed && !reached.has(LAST));
        play.current?.mix({ wind: hush ? 0 : (s.under ? 0.35 : 0.8) + Math.min(0.5, fast * 0.02), cloud: s.cloud, rain: hush ? 0 : s.rain ?? 0, chord: ACT(REEL[f > 0.5 ? k + 1 : k].id), pad: hush ? 0 : s.under ? 0.5 : 0.8, fast: s.speed * 0.5 + fast * 0.4 });
      };
      raf = requestAnimationFrame(loop);
    };
    void roll();
    return () => { dead = true; cancelAnimationFrame(raf); off.forEach((x) => x()); S?.dispose(); canvas.remove(); };
  }, []);

  useEffect(() => { const t = setTimeout(() => rename.current?.(called), 160); return () => clearTimeout(t); }, [called]);
  useEffect(() => () => play.current?.stop(), []);
  const toggle = () => { if (!play.current) play.current = score(); play.current.play(!sound); setSound(!sound); track(sound ? "sound off" : "sound on"); };
  const [copied, setCopied] = useState(false), [typing, setTyping] = useState(false), lit = called && !typing; // the box stays until they have finished typing
  const copy = async () => {
    burst.current(); track("copied the email");
    try { await navigator.clipboard.writeText(site.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { const t = document.getElementById("mail"); if (t) getSelection()?.selectAllChildren(t); }
  };
  const book = called ? `${site.booking}?notes=${encodeURIComponent(`We\u2019re making ${called}.`)}` : site.booking;
  const names = site.founders.map((x) => <a key={x.name} href={x.href} target="_blank" rel="noopener">{x.name}</a>);

  return (
    <div ref={root} className={`${sky.root} ${css.film}`} data-live={live === null ? undefined : live ? "yes" : "no"} data-tone="light">
      <Nav home sound={sound} onSound={toggle} />

      <Worlds onEnter={(i) => enter.current(i)} />
      <i className={css.wash} data-wash aria-hidden="true" />
      <main>
        <span id="top" className={css.top} />
        <Shot id="open">
          <h1 className={sky.w}>{`Make ${called || "something"} worth stopping for.`}</h1>
          <Cap className={`${sky.hero} ${css.hero}`}>
            <div className={sky.lead}>
              <p className={sky.eye}><Say>For founders about to launch something.</Say></p>
              <p><Say>People decide in seconds whether you’re worth it. We design and build those seconds: websites, stores and launch films.</Say></p>
            </div>
            <Ask name={name} set={setName} label="What are you making?" />
            <div className={sky.acts}><a href={book} target="_blank" rel="noopener" onClick={() => track("book a call")} className={sky.btn} data-pull>Book a call</a><a href="#work" className={sky.under}>Watch the work</a></div>
          </Cap>
        </Shot>
        <Shot id="crowd">
          <Cap className={sky.big}><h2><Say stop>First, we find what makes you different</Say></h2></Cap>
          <Cap a={0.22} className={sky.low}><button type="button" data-clear data-pull className={sky.btn}>Clear them for me</button><p className={sky.hint}><Say>Everyone else, saying the same thing. Wipe them away.</Say></p></Cap>
        </Shot>
        <Shot id="see">
          <h2 className={sky.w}>Then we make the world see it.</h2>
          <Cap className={sky.low}><p><Say>One clear idea, said so well that other people start saying it for you.</Say></p></Cap>
        </Shot>
        <Shot id="people">
          <h2 className={sky.w}>Made with people in mind.</h2>
          <Cap className={sky.low}><p><Say>Somebody is on your site right now, thumb hovering over the back button. Every word, every frame and every second we make is for that person.</Say></p></Cap>
        </Shot>
        <Shot id="dusk">
          <h2 className={sky.w}>We make more than digital things.</h2>
          <Cap className={sky.low}><p><Say>We make goosebumps. The link that gets sent to a friend. The “wait, who built this?” And then the message in your inbox.</Say></p></Cap>
        </Shot>
        <Shot id="pulse">
          <h2 className={sky.w}>Technology with a pulse.</h2>
          <Cap className={sky.low}><p><Say>Buttons that push back. Pages that breathe. A storm you can press with your finger. When a site feels alive, people stay to see what it does next.</Say></p></Cap>
        </Shot>
        <Shot id="heart">{null}</Shot>

        <Shot id="wall" name="work">
          <Cap className={sky.open}>
            <h2><Say stop>A little of what we’ve been up to</Say></h2>
            <p><Say>Real people, real launches, each one a world of its own. Follow the full stop.</Say></p>
          </Cap>
        </Shot>
        {WORLDS.map((w, i) => (
          <Shot key={w.slug} id={`work${i}`} label={w.name}>
            <Cap className={`${css.work} ${i % 2 ? css.right : ""}`}>
              <h3><Say stop>{w.name}</Say></h3>
              <p className={css.kind}><Say>{`${w.kind}.${w.tag ? ` ${w.tag}.` : ""}`}</Say></p>
              <p className={css.hook}><Say>{w.hook}</Say></p>
              {w.quote ? <blockquote><p><Say>{`\u201c${w.quote.text}\u201d`}</Say></p><footer>{w.quote.by}</footer></blockquote> : w.result ? <p className={css.hook}><Say>{w.result}</Say></p> : null}
              <Link href={`/work/${w.slug}`} className={sky.btn} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); enter.current(i); }} data-pull>Step inside</Link>
            </Cap>
          </Shot>
        ))}
        <Shot id="services" name="services">
          <Cap className={css.services}>
            <div>
              <h2><Say stop>From the first thought to the final pixel</Say></h2>
              <p><Say>Positioning, words, design, motion and code, from the same two people. Nothing gets lost in the handover, because there isn’t one.</Say></p>
              <div className={css.peeks} aria-hidden="true">{SERVICES.map((s) => <video key={s.name} data-peek={`/films/${s.clip}.mp4`} poster={undefined} style={{ backgroundImage: `url(/films/${s.clip}.jpg)` }} muted loop playsInline preload="none" />)}</div>
            </div>
            <div>
              <ul>{SERVICES.map((s) => <li key={s.name} data-serv><b>{s.name}</b><span>{s.see}{s.slug ? <> <Link href={`/work/${s.slug}`}>See it</Link></> : null}</span></li>)}</ul>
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
            <p><Say>A site that wins compliments and loses customers is a poster. Yours ships with analytics and heatmaps switched on, and we come back three times to read them with you.</Say></p>
            <ol>
              <li><b>Day 30</b><span>We sit down with you and the heatmap. Where people stop, where they leave, and what they never saw.</span></li>
              <li><b>Day 60</b><span>Two months of real visitors. We find what’s costing you, and change that first.</span></li>
              <li><b>Day 90</b><span>No more opinions around the table. You can see what your site does for you.</span></li>
            </ol>
          </Cap>
        </Shot>
        <Shot id="window">
          <Cap className={css.over}>
            <h2><Say>Two of us. No account managers.</Say></h2>
            <p><Say>One light still on, and it’s ours. Whoever picks up your call is who builds your site.</Say></p>
          </Cap>
        </Shot>
        <Shot id="lights">
          <Cap className={css.over}>
            <h2>{lit ? <Say>{`The whole city, stopping for ${called}.`}</Say> : <Say>Now put your name up there.</Say>}</h2>
          </Cap>
          <Cap className={css.beneath}>
            {lit ? <div className={css.ways}><a className={sky.btn} href={book} target="_blank" rel="noopener" onClick={() => track("book a call")} data-pull>Book a call</a><button type="button" className={css.listen} onClick={() => { snap.current?.(); track("kept the picture"); }}>Keep this picture</button><button type="button" className={css.listen} onClick={() => { setTyping(true); requestAnimationFrame(() => document.querySelector<HTMLInputElement>("[data-shot=lights] input")?.select()); }}>Change the name</button></div> : <Ask name={name} set={setName} label="What are you making?" onFocus={() => setTyping(true)} onDone={() => setTyping(false)} />}
          </Cap>
        </Shot>

        <Shot id="last" name="contact">
          <h2 className={sky.w}>{`Let\u2019s make ${called || "it"} happen.`}</h2>
          <Cap className={css.last}>
            <p><Say>Give us thirty minutes. Tell us what you’re about to launch, and we’ll tell you what would make people stop. Then we send you two ways to do it.</Say></p>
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
              <p>Send us your site. We’ll record a free teardown, three to five minutes: what stops people, what loses them, and the one thing we’d change tonight.</p>
              <Link href="/teardown">Get a free teardown</Link>
            </div>
            <div>
              <h3>We’re probably a fit if</h3>
              <ul>
                <li>there’s a launch or a relaunch with a date on it</li>
                <li>you’d defend your brand like you’d defend your kid</li>
                <li>“it’s fine” makes you wince</li>
              </ul>
            </div>
            <div><h3>Two of us. No account managers.</h3><p>The people on your call are the people building your site. You’ll have our numbers, not a ticket.</p></div>
          </div>
          <dl className={css.roll}>
            <div><dt>Directed and built by</dt>{NAMES ? names.map((x) => <dd key={x.key}>{x}</dd>) : <dd>The two of us</dd>}</div>
            <div><dt>Starring</dt><dd>One full stop{called ? <>, and {called}</> : null}</dd></div>
            <div><dt>Footage used</dt><dd>Only from sites we made. The sky is drawn as you watch.</dd></div>
          </dl>
          <footer className={sky.foot}><span>&copy; 2026 Alro. {site.city}.</span><span><Link href="/privacy">Privacy</Link><a href="#top">Watch it again</a></span></footer>
        </section>
      </main>
    </div>
  );
}
