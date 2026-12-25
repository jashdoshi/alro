"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { track } from "@/components/measure";
import { NAMES, site } from "@/content/site";
import { Wordmark } from "@/components/p/marks";
import { createSky, type Shot, type Sky } from "./engine";
import { at, clamp, DAYS, MADE, type Where } from "./timeline";
import { wind } from "./wind";
import type { Hand, Home } from "./world";
import css from "./sky.module.css";

// first screens first: those are the ones that land
export const WORK = ["coachivaa", "araaha", "dheer", "peakform"].map((slug) => site.projects.find((p) => p.slug === slug)!);
export const SHOTS: Shot[] = [...WORK.map((w, i) => ({ src: w.shots[0], owner: i })), ...WORK.flatMap((w, i) => w.shots.slice(1).map((src) => ({ src, owner: i })))];

/** Only what the site can show. Each one says where to see it. */
export const SERVICES: { name: string; see: string; slug?: string }[] = [
  { name: "Launch sites", see: "We built Coachivaa\u2019s.", slug: "coachivaa" },
  { name: "Online stores", see: "We\u2019re building Araaha\u2019s.", slug: "araaha" },
  { name: "Portfolios", see: "Dheer\u2019s is the size of a wall.", slug: "dheer" },
  { name: "Rebrands", see: "Peakform, a concept.", slug: "peakform" },
  { name: "Launch films", see: "Coachivaa\u2019s plays as you arrive.", slug: "coachivaa" },
  { name: "3D worlds", see: "You\u2019re in one." },
];

/** What happens after launch. We promise the visit and the numbers, never a result. */
export const REVIEWS = [
  "We sit down with you and the heatmap. Where people stop, and where they leave.",
  "Two months of real visitors. What\u2019s working, what isn\u2019t, and what to change first.",
  "By now it isn\u2019t about taste anymore. You can see what your site does for you.",
];

/** The words that stand in the sky. Each has a wide setting and a tall one, in the order of P in timeline.ts. */
const WORDS = [
  ["Make something", "worth stopping for."], ["Make", "something", "worth", "stopping for."],
  ["Then we make", "the world see it."], ["Then we make", "the world", "see it."],
  ["Distinctive", "by design."], ["Distinctive", "by design."],
  ["Made with", "people in mind."], ["Made with", "people", "in mind."],
  ["We make more", "than digital things."], ["We make", "more than", "digital", "things."],
  ["Technology", "with a pulse."], ["Technology", "with a", "pulse."],
  ...SERVICES.map((s) => [`${s.name}.`]),
  ["Day 30."], ["Day 60."], ["Day 90."],
];

export const STAGES = [
  { h: "Listen", p: "We learn the business, the people it serves and what sets it apart. Most of the work is deciding what to say." },
  { h: "Shape", p: "Structure, words and a visual direction, shown early as a real page you can scroll, not a mood board." },
  { h: "Build", p: "Design and development side by side, so the motion and the detail survive all the way to the live site." },
  { h: "Launch", p: "We ship, watch how people use it and keep refining. The site keeps working long after we hand it over." },
];

/** Shown while the page is between a and b of its section (0 to 1). */
function Cap({ a, b, i, className = "", children }: { a: number; b: number; i?: number; className?: string; children: React.ReactNode }) {
  return <div className={`${css.cap} ${className}`} data-a={a} data-b={b} data-i={i ?? 0}>{children}</div>;
}
/** Words that come up one after another. */
export function Say({ children, stop = false }: { children: string; stop?: boolean }) {
  const words = children.split(" ");
  return <>{words.map((w, i) => <span key={i}><span className={css.wd} style={{ "--i": i } as React.CSSProperties}>{w}{stop && i === words.length - 1 ? <Stop /> : null}</span>{i < words.length - 1 ? " " : ""}</span>)}</>;
}
/** Where a full stop belongs. The real one is out in the sky, and flies here. */
export const Stop = () => <><i className={css.stop} data-stop aria-hidden="true" /><span className={css.w}>.</span></>;

export function SkyPage() {
  const root = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<boolean | null>(null);
  const [sound, setSound] = useState(false);
  const blow = useRef<ReturnType<typeof wind> | null>(null);
  const burst = useRef<() => void>(() => {});

  useEffect(() => {
    const el = root.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let sky: Sky | null = null, raf = 0, dead = false;
    const canvas = document.createElement("canvas"); canvas.className = css.canvas; canvas.setAttribute("aria-hidden", "true");
    const off: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => { addEventListener(k, f, o); off.push(() => removeEventListener(k, f, o)); };
    const go = (top: number) => { const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis; if (l) l.scrollTo(top, { duration: 1.1 }); else scrollTo({ top, behavior: "smooth" }); };

    const start = async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--f-serif").trim() || "sans-serif";
      try { await Promise.race([document.fonts.load(`500 100px ${family}`, "Make something"), new Promise((r) => setTimeout(r, 2500))]); } catch {}
      if (dead) return;
      el.prepend(canvas);
      sky = createSky(canvas, WORDS, SHOTS, family, still);
      if (!sky) { canvas.remove(); setLive(false); return; }
      setLive(true);
      const S = sky, world = S.world;

      const secs = [...el.querySelectorAll<HTMLElement>("[data-sky]")];
      const caps = [...el.querySelectorAll<HTMLElement>("[data-a]")].map((c) => ({ c, sec: c.closest<HTMLElement>("[data-sky]")!, a: +c.dataset.a!, b: +c.dataset.b!, i: +c.dataset.i!, on: false }));
      const stops = [...el.querySelectorAll<HTMLElement>("[data-stop]")].map((x, i) => ({ x, i, cap: caps.find((c) => c.c.contains(x)) }));
      const stages = [...el.querySelectorAll<HTMLElement>("[data-stage]")];
      const pulls = [...el.querySelectorAll<HTMLElement>("[data-pull]")].map((x) => ({ x, dx: 0, dy: 0 }));
      let tops: { id: string; top: number; h: number }[] = [];
      const measure = () => { tops = secs.map((s) => ({ id: s.dataset.sky!, top: s.offsetTop, h: s.offsetHeight })); };
      measure(); const ro = new ResizeObserver(measure); ro.observe(el); off.push(() => ro.disconnect());
      // arriving from another page at /#work: the sections only have their real heights now, so go there again
      if (location.hash.length > 1) setTimeout(() => { const t = document.getElementById(location.hash.slice(1)), l = (window as unknown as { __lenis?: { resize: () => void; scrollTo: (y: number, o?: object) => void } }).__lenis; if (!t || dead) return; measure(); const top = t.getBoundingClientRect().top + scrollY; if (l) { l.resize(); l.scrollTo(top, { immediate: true, force: true }); } else scrollTo(0, top); }, 120);

      const where = (y: number): Where => {
        let k = 0; while (k < tops.length - 1 && y >= tops[k + 1].top) k++;
        const s = tops[k], t = clamp((y - s.top) / (k === tops.length - 1 ? Math.max(1, s.h - innerHeight * 0.4) : s.h));
        if (s.id === "made") return { id: s.id, t, i: clamp(Math.floor(((t - MADE.from) / (0.985 - MADE.from)) * MADE.n), 0, MADE.n - 1) };
        if (s.id !== "work") return { id: s.id, t, i: 0 };
        const n = WORK.length, f = Math.min(n - 1e-4, t * n); return { id: "work", t: f % 1, i: Math.floor(f) };
      };
      const project = (i: number) => { const s = tops.find((x) => x.id === "work")!; go(s.top + (s.h / WORK.length) * (clamp(i, 0, WORK.length - 1) + 0.45)); };

      const service = (i: number) => { const s = tops.find((x) => x.id === "made")!; go(s.top + s.h * (MADE.from + ((i + 0.5) / MADE.n) * (0.985 - MADE.from))); };
      const names = [...el.querySelectorAll<HTMLElement>("[data-made]")]; names.forEach((x, i) => x.addEventListener("click", () => service(i)));
      const sees = [...el.querySelectorAll<HTMLElement>("[data-see]")], reached = new Set<string>();
      let shownAt = -1, ramp = 0, pulse = 0.4;

      let y = scrollY, prev = performance.now(), intro = 0, clock = 0, vel = 0, look: [number, number] = [0, 0], openBy = 0, opening = false, wiping = false, wid = innerWidth, now_: Where = where(y);
      // the hand
      const p = { x: 0.5, y: 0.5, lx: 0.5, ly: 0.5, vx: 0, vy: 0, on: false, down: false, touch: false, side: false, sx: 0, sy: 0, st: 0, held: false, drag: 0, card: false };
      const hand: Hand = { on: false, nx: 0, ny: 0, vx: 0, vy: 0, speed: 0, at: (z) => S.onZ(p.x, p.y, z) };
      const busy = (e: Event) => !!(e.target as HTMLElement)?.closest?.("a,button,input,select,label");
      const over = () => world.over(p.x, p.y, S.toScreen, innerWidth, innerHeight);
      const put = (e: PointerEvent) => { p.x = e.clientX / innerWidth; p.y = e.clientY / innerHeight; };
      const strike = (e: Event) => {
        if (busy(e)) return;
        if (now_.id === "work") { if (S.tap(p.x, p.y)) { S.press(p.x, p.y, 0.35); return; } const i = S.pick(p.x, p.y); if (i >= 0) { S.press(p.x, p.y, 0.5); project(i); return; } }
        S.press(p.x, p.y, 1); blow.current?.thump();
      };
      on("pointermove", (e) => {
        put(e); p.touch = e.pointerType === "touch";
        if (p.touch && !p.held) { if (!p.down) return; if (!p.side) { const dx = Math.abs(e.clientX - p.sx), dy = Math.abs(e.clientY - p.sy); if (dx < 8 || dy > dx) return; p.side = true; p.lx = p.x; p.ly = p.y; } }
        p.on = true; if (p.down) p.drag = (e.clientX - p.sx) / innerWidth;
        if (!still && !p.held) S.stroke(p.x, p.y, wiping);
      }, { passive: true });
      on("pointerdown", (e) => {
        put(e); p.lx = p.x; p.ly = p.y; p.down = true; p.side = false; p.sx = e.clientX; p.sy = e.clientY; p.st = performance.now(); p.touch = e.pointerType === "touch"; p.drag = 0; S.lift();
        if (still || busy(e)) return;
        if (over()) { p.held = true; p.on = true; world.grab(); el.dataset.held = ""; return; }
        p.card = now_.id === "work"; if (!p.touch) strike(e); if (wiping) S.stroke(p.x, p.y, true);
      }, { passive: true });
      const up = (e: PointerEvent) => {
        if (p.held) { p.held = false; delete el.dataset.held; track("threw the full stop"); world.letGo(hand.vx, hand.vy); }
        else if (p.down && p.card && Math.abs(p.drag) > 0.09 && (!p.touch || p.side)) project(now_.i + (p.drag < 0 ? 1 : -1));
        else if (p.touch && p.down && e.type === "pointerup" && performance.now() - p.st < 350 && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 10 && !still) strike(e);
        p.down = false; p.side = false; p.card = false; p.drag = 0; if (p.touch) p.on = false;
      };
      on("pointerup", up); on("pointercancel", up);
      const leave = () => { p.on = false; }; document.documentElement.addEventListener("pointerleave", leave); off.push(() => document.documentElement.removeEventListener("pointerleave", leave));
      // on a phone, holding the full stop must not scroll the page
      const hold = (e: TouchEvent) => { if (p.held) e.preventDefault(); else if (e.type === "touchstart" && !still && !busy(e)) { const t = e.touches[0]; const px = p.x, py = p.y; p.x = t.clientX / innerWidth; p.y = t.clientY / innerHeight; if (over()) e.preventDefault(); else { p.x = px; p.y = py; } } };
      for (const k of ["touchstart", "touchmove"] as const) { addEventListener(k, hold, { passive: false }); off.push(() => removeEventListener(k, hold)); }
      el.querySelector("[data-clear]")?.addEventListener("click", () => { opening = true; S.press(0.5, 0.5, 1.2); });
      burst.current = () => { S.press(p.x, p.y, 1.3); };
      let rz = 0;
      on("resize", () => { if (innerWidth === wid && matchMedia("(pointer: coarse)").matches) return; wid = innerWidth; clearTimeout(rz); rz = window.setTimeout(() => { S.size(); measure(); }, 120); });

      const param = new URLSearchParams(location.search).get("q");
      if (param) { S.quality(+param, 1.5); (window as unknown as { __sky: unknown }).__sky = { sky: S, p, hand, where: () => now_, tick: (n: number, ms = 16.7) => { if (!manual) manual = prev; for (let i = 0; i < n; i++) { manual += ms; frame(manual); } }, play: () => { manual = 0; prev = performance.now(); } }; }
      let slow = 0, seen = 0;

      let manual = 0; // for testing: time stepped by hand instead of by the screen
      const loop = (now: number) => { raf = requestAnimationFrame(loop); if (!manual) frame(now); };
      const frame = (now: number) => {
        const raw = Math.max(0.001, (now - prev) / 1000), dt = Math.min(raw, 0.05); prev = now;
        if (document.hidden) return;
        clock += dt; intro += dt;
        // settle on a size this machine can hold
        if (!param && ++seen > 50 && raw < 0.2) { slow = slow * 0.95 + (raw > 0.024 ? 0.05 : 0); if (slow > 0.72 && S.q > 0.22) { S.quality(S.q - 0.07, S.q < 0.38 ? 1 : 1.25); slow = 0; seen = 0; } }

        const was = y; y += (scrollY - y) * (still ? 1 : 1 - Math.exp(-raw * 10));
        const jump = Math.abs(scrollY - y) > innerHeight * 6; if (jump) y = scrollY;
        const dy = jump ? 0 : (y - was) / innerHeight; vel += ((still ? 0 : dy / raw) - vel) * Math.min(1, raw * 10);
        const w = where(y + 2); now_ = w; if (!reached.has(w.id)) { reached.add(w.id); track(`reached ${w.id}`); }

        // how the hand is moving, in the sky's own units
        const A = innerWidth / innerHeight, k = Math.min(1, raw * 22), clip = (v: number) => clamp(v, -42, 42);
        p.vx += (clip(((p.x - p.lx) * 2 * A * 5) / raw) - p.vx) * k; p.vy += (clip((-(p.y - p.ly) * 2 * 5) / raw) - p.vy) * k; p.lx = p.x; p.ly = p.y;
        hand.on = p.on && !still && !p.held; hand.nx = still ? 0 : look[0]; hand.ny = still ? 0 : look[1]; hand.vx = p.vx; hand.vy = p.vy; hand.speed = Math.hypot(p.vx, p.vy);
        const want: [number, number] = p.on ? [p.x * 2 - 1, 1 - p.y * 2] : [0, 0], e = 1 - Math.exp(-raw * 4.5);
        look = [look[0] + (want[0] - look[0]) * e, look[1] + (want[1] - look[1]) * e];

        wiping = w.id === "crowd" && w.t > 0.06;
        if (w.id !== "crowd" && w.id !== "there") { if (openBy || opening || S.travelled) { openBy = 0; opening = false; S.resetWipe(); } }
        if (w.id === "crowd" && w.t < 0.3 && opening) { opening = false; openBy = 0; S.resetWipe(); }
        if (w.id === "crowd" && S.travelled > 3.6) { if (!opening) track("wiped it clear"); opening = true; }
        if (opening) openBy = Math.min(1, openBy + raw / 1.9);

        const s = at(w, A, openBy * openBy * (3 - 2 * openBy), still ? 9 : intro);
        if (w.id === "made" || w.id === "after") { // each one leaps out letter by letter, however fast the page goes by
          if (s.word !== shownAt) { shownAt = s.word; ramp = 0; } ramp += dt / 0.5; s.up = still ? s.up : Math.min(s.up, ramp);
          if (w.id === "made") { names.forEach((x, i) => x.toggleAttribute("data-on", s.word >= 0 && i === w.i)); sees.forEach((x, i) => x.toggleAttribute("data-on", s.word >= 0 && i === w.i)); }
        } else shownAt = -1;
        if (still) s.speed = 0;
        else {
          s.cz -= clock * 1.1;
          if (s.orbit > 0) { // walk round the word
            const yaw = (look[0] * 0.72 + Math.sin(clock * 0.45) * 0.10) * s.orbit, r = 8, pit = look[1] * 1.3 * s.orbit;
            s.cam = [Math.sin(yaw) * r, 2.7 + pit, 2 + Math.cos(yaw) * r]; s.look = [0, 1.75, 2 * s.orbit];
          } else s.cam = [s.cam[0] + look[0] * 0.95, s.cam[1] + look[1] * 0.42, s.cam[2]];
          s.cam[1] += Math.sin(clock * 0.7) * 0.05; s.fov *= 1 - Math.min(0.09, Math.abs(vel) * 0.03);
          if (p.card && Math.abs(p.drag) > 0.01 && s.leadUp) s.side += p.drag * 26;
        }
        if (s.heart > 0 && !still) { // lub, dub, rest. In time, not in scroll: it beats whether you move or not
          const was_ = pulse; pulse = (pulse + dt) % 1.5; const d = world.dot.b, at_ = (q: number) => (was_ < q && pulse >= q) || (q === 0 && pulse < was_);
          if (at_(0)) { world.press(d.x, 0.4, d.z, 0.26 * s.heart); blow.current?.thump(0.8 * s.heart); }
          if (at_(0.3)) { world.press(d.x, 0.4, d.z, 0.15 * s.heart); blow.current?.thump(0.45 * s.heart); }
          s.beat = s.heart * (Math.exp(-pulse * 5) * Math.min(1, pulse * 22) + (pulse > 0.3 ? 0.65 * Math.exp(-(pulse - 0.3) * 4.2) * Math.min(1, (pulse - 0.3) * 22) : 0));
        }
        S.aim(s, still ? 0 : -look[0] * 0.022 - clamp(p.vx * 0.0006, -0.02, 0.02));

        // where the full stop belongs right now
        let home: Home = null;
        if (s.roll >= 0) home = { x: Math.sin(s.roll * 9) * 0.12, y: 0.30, z: 8.4 - s.roll * 7.6, side: 0.34, key: "road" };
        else if (s.word >= 0 && s.crowd < 0.45 && world.words[s.word].stopUp) home = S.place(s).stop;
        else for (const x of stops) {
          if (x.cap ? !x.cap.on : w.id !== "close" && !(w.id === "after" && w.t > 0.8)) continue;
          const r = x.x.getBoundingClientRect(); if (!r.width || r.top > innerHeight + 40 || r.bottom < -40) continue;
          const z = s.cam[2] - 6, a = S.onZ((r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight, z), m = S.toScreen(a.x, a.y, z).k;
          home = { x: a.x, y: a.y, z, side: r.height / innerHeight / m, key: "d" + x.i }; break;
        }
        S.move(s, dt, still ? 0 : dy * 6.5, home, clamp(vel * -0.16, -0.6, 0.6), hand);
        S.draw(s, dt, look, { ...hand, nx: p.x * 2 - 1, ny: 1 - p.y * 2 }, still || s.crowd > 0.3 ? 0 : clamp(Math.abs(vel) * 0.018 - 0.006, 0, 0.055));

        const inside = s.crowd > 0.3 && s.open < 0.5;
        if (intro > 0.5 && !el.dataset.run) el.dataset.run = "";
        el.toggleAttribute("data-close", w.id === "close");
        el.dataset.tone = s.crowd > 0.3 || w.id === "there" || w.id === "design" || w.id === "after" || w.id === "close" || (w.id === "how" && w.t > 0.43) ? "ink" : "light";
        const early = w.id === "hero" && !still && intro < 1.5;
        for (const c of caps) { const v = !early && c.sec.dataset.sky === w.id && (w.id !== "work" || c.i === w.i) && w.t >= c.a && w.t <= c.b && !(w.id === "crowd" && s.open > 0.12); if (v !== c.on) { c.on = v; c.c.toggleAttribute("data-on", v); } }
        if (w.id === "how") { const n = clamp(Math.floor((w.t - 0.10) / 0.145), 0, 3); stages.forEach((x, i) => x.toggleAttribute("data-on", i <= n)); }
        // buttons lean towards the hand
        if (!p.touch && !still) for (const b of pulls) { const r = b.x.getBoundingClientRect(), cx = r.left + r.width / 2 - b.dx, cy = r.top + r.height / 2 - b.dy, dx = p.x * innerWidth - cx, d2 = p.y * innerHeight - cy, near = p.on && Math.abs(dx) < r.width / 2 + 60 && Math.abs(d2) < r.height / 2 + 50; b.dx += ((near ? dx * 0.28 : 0) - b.dx) * Math.min(1, raw * 9); b.dy += ((near ? d2 * 0.36 : 0) - b.dy) * Math.min(1, raw * 9); b.x.style.translate = `${b.dx.toFixed(1)}px ${b.dy.toFixed(1)}px`; }
        const cur = p.held ? "grabbing" : over() ? "grab" : w.id === "work" && S.pick(p.x, p.y) >= 0 ? "pointer" : ""; if (el.style.cursor !== cur) el.style.cursor = cur;
        blow.current?.set(inside ? 1 : 0, s.speed + Math.abs(vel) * 3);
      };
      raf = requestAnimationFrame(loop);
    };
    start();
    return () => { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); sky?.dispose(); canvas.remove(); };
  }, []);

  useEffect(() => () => blow.current?.stop(), []);
  const toggle = () => { if (!blow.current) blow.current = wind(); blow.current.play(!sound); setSound(!sound); };

  const [copied, setCopied] = useState(false);
  const copy = async () => {
    burst.current(); track("copied the email");
    try { await navigator.clipboard.writeText(site.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { const t = document.getElementById("mail"); if (t) getSelection()?.selectAllChildren(t); }
  };
  const tall = (h: number) => ({ "--h": h }) as React.CSSProperties;

  return (
    <div ref={root} className={css.root} data-live={live === null ? undefined : live ? "yes" : "no"} data-tone="light">
      <header className={css.nav}>
        <a href="#top" className={css.mark} aria-label="Alro, back to the top"><Wordmark /></a>
        <nav aria-label="Main" className={css.links}>
          <a href="#services">Services</a>
          <a href="#work">Work</a>
          <a href="#how">How we think</a>
          <button type="button" onClick={toggle} aria-pressed={sound}>Sound: {sound ? "on" : "off"}</button>
          <a href="#contact" className={css.pill} data-pull>Let’s talk</a>
        </nav>
      </header>

      <main>
        <section data-sky="hero" id="top" className={css.s} style={tall(150)}>
          <h1 className={css.w}>Make something worth stopping for.</h1>
          <Cap a={0} b={0.40} className={css.hero}>
            <div className={css.lead}>
              <p className={css.eye}><Say>Digital experiences for founders with a launch coming up.</Say></p>
              <p><Say>We design and build websites and digital products that capture attention, spark curiosity and give ambitious ideas a presence of their own.</Say></p>
            </div>
            <p className={css.hint}><Say>Press the sky. Throw the full stop.</Say></p>
            <div className={css.acts}><a href="#contact" className={css.btn} data-pull>Let’s talk</a><a href="#work" className={css.under}>See the work</a></div>
          </Cap>
        </section>

        <section data-sky="crowd" className={css.s} style={tall(300)} aria-label="First, we find what makes you different">
          <Cap a={0.10} b={0.95} className={css.big}><h2><Say stop>First, we find what makes you different</Say></h2></Cap>
          <Cap a={0.40} b={0.95} className={css.low}>
            <button type="button" data-clear data-pull className={css.btn}>Clear it for me</button>
            <p className={css.hint}><Say>Or wipe it away yourself.</Say></p>
          </Cap>
        </section>

        <section data-sky="there" className={css.s} style={tall(140)}>
          <h2 className={css.w}>Then we make the world see it.</h2>
          <Cap a={0} b={0.62} className={css.low}><p><Say>Bring the idea. We’ll take it from there.</Say></p></Cap>
        </section>
        <section data-sky="design" className={css.s} style={tall(180)}>
          <h2 className={css.w}>Distinctive by design.</h2>
          <Cap a={0.36} b={0.84} className={css.low}><p><Say>Nothing is there by accident. Every interaction, transition and visual decision has a purpose. Beautiful is good. Beautiful with intention is better.</Say></p></Cap>
        </section>
        <section data-sky="people" className={css.s} style={tall(200)}>
          <h2 className={css.w}>Made with people in mind.</h2>
          <Cap a={0.26} b={0.88} className={css.low}><p><Say>Behind every screen is someone experiencing it. We care about what they see, what they feel and what they remember long after they’ve left.</Say></p></Cap>
        </section>
        <section data-sky="more" className={css.s} style={tall(220)}>
          <h2 className={css.w}>We make more than digital things.</h2>
          <Cap a={0.44} b={0.92} className={css.low}><p><Say>We bring strategy, design and technology together to create experiences that mean something, work beautifully and leave something behind.</Say></p></Cap>
        </section>
        <section data-sky="made" className={css.s} style={tall(280)} aria-labelledby="h-made">
          <span id="services" className={css.anchor} style={{ top: "24svh" }} />
          <Cap a={0.02} b={MADE.from - 0.01} className={css.open}>
            <h2 id="h-made"><Say stop>From the first thought to the final pixel</Say></h2>
            <p><Say>We partner with ambitious teams to shape ideas into digital experiences. From distinctive websites and launch experiences to fully fledged digital products, we take things from concept to creation.</Say></p>
          </Cap>
          <Cap a={MADE.from} b={0.985} className={css.low}>
            <div className={css.sees}>{SERVICES.map((s) => <p key={s.name} data-see>{s.see}{s.slug ? <> <Link href={`/work/${s.slug}`}>Have a look</Link></> : null}</p>)}</div>
            <ul className={css.made} aria-label="What we make">{SERVICES.map((s) => <li key={s.name}><button type="button" data-made>{s.name}</button></li>)}</ul>
          </Cap>
        </section>

        <section data-sky="pulse" className={css.s} style={tall(190)}>
          <h2 className={css.w}>Technology with a pulse.</h2>
          <Cap a={0.22} b={0.90} className={css.low}><p><Say>The internet doesn’t have to feel mechanical. We bring movement, interaction and a little unexpectedness into the experience, making every detail feel considered, not programmed.</Say></p></Cap>
        </section>

        <section data-sky="wall" className={css.s} style={tall(120)}>
          <span id="work" className={css.anchor} style={{ top: "35svh" }} />
          <Cap a={0.12} b={0.86} className={css.open}>
            <h2><Say stop>A little of what we’ve been up to</Say></h2>
            <p><Say>A collection of ideas brought to life, problems turned into possibilities and things we’re pretty happy to have made.</Say></p>
          </Cap>
        </section>
        <section data-sky="work" className={css.s} style={tall(WORK.length * 135)} aria-label="Our work">
          {WORK.map((w, i) => (
            <Cap key={w.slug} a={0.20} b={0.90} i={i} className={i % 2 ? css.workR : css.workL}>
              <h3><Say stop>{w.name}</Say>{w.tag ? <small>{w.tag}</small> : null}</h3>
              <p><Say>{`${w.kind}.${w.result ? ` ${w.result}` : ""}`}</Say></p>
              {w.quote ? <blockquote className={css.said}><p><Say>{`\u201c${w.quote.text}\u201d`}</Say></p><footer>{w.quote.by}</footer></blockquote> : null}
              <Link href={`/work/${w.slug}`} className={css.under}>See the project</Link>
            </Cap>
          ))}
        </section>

        <section data-sky="how" className={css.s} style={tall(270)} aria-labelledby="h-how">
          <span id="how" className={css.anchor} />
          <Cap a={0.04} b={0.92} className={css.weeks}>
            <h2 id="h-how"><Say stop>How we think</Say></h2>
            <ol>{STAGES.map((x) => <li key={x.h} data-stage><b>{x.h}</b><span>{x.p}</span></li>)}</ol>
          </Cap>
        </section>

        <section data-sky="after" className={css.s} style={tall(345)} aria-labelledby="h-after">
          <Cap a={0.03} b={0.22} className={css.open}>
            <h2 id="h-after"><Say stop>Beautiful isn’t the finish line</Say></h2>
            <p><Say>Most studios hand over a good-looking site and move on. Yours comes with analytics and heatmaps from day one, and we come back three times to see what it does.</Say></p>
          </Cap>
          {REVIEWS.map((x, i) => <Cap key={x} a={DAYS[i][0]} b={DAYS[i][1]} className={css.low}><h3 className={css.w}>{`Day ${(i + 1) * 30}`}</h3><p><Say>{x}</Say></p></Cap>)}
        </section>

        <section data-sky="close" id="contact" className={css.close} aria-labelledby="h-contact">
          <div>
            <h2 id="h-contact">Have something in&nbsp;mind? <span>Let’s make it happen<Stop /></span></h2>
            <div className={css.mailrow}>
              <a className={css.btn} href={site.booking} target="_blank" rel="noopener" onClick={() => track("book a call")} data-pull>Book a call</a>
              <a id="mail" className={css.mail} href={`mailto:${site.email}?subject=A%20project%20for%20Alro`} onClick={() => track("email")}>{site.email}</a>
              <button type="button" className={css.copy} onClick={copy} aria-live="polite">{copied ? "Copied" : "Copy"}</button>
            </div>
          </div>
          <div className={css.cols}>
            <div>
              <h3>Not ready to talk?</h3>
              <p>Send us your site. We’ll record a free teardown, three to five minutes: what stops people, what loses them, and one idea.</p>
              <a href={`mailto:${site.email}?subject=${encodeURIComponent("A teardown of our site")}&body=${encodeURIComponent("Our site: \nWhat\u2019s coming up: ")}`} onClick={() => track("teardown")}>Send your site</a>
            </div>
            <div>
              <h3>We’re probably a fit if</h3>
              <ul>
                <li>you’ve got a launch or a relaunch coming up</li>
                <li>you treat your brand like your brainchild</li>
                <li>you care how it feels as much as what it does</li>
              </ul>
            </div>
            <div>
              <h3>Two of us. No account managers.</h3>
              <p>The people on your call are the people building your site.</p>
              {NAMES ? <p>{site.founders.map((f, i) => <span key={f.name}>{i ? " and " : ""}<a href={f.href} target="_blank" rel="noopener">{f.name}</a></span>)}</p> : null}
            </div>
          </div>
          <footer className={css.foot}><span>&copy; 2026 Alro. {site.city}.</span><span><Link href="/privacy">Privacy</Link><a href="#top">Back to the top</a></span></footer>
        </section>
      </main>
    </div>
  );
}
