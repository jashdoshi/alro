"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { createSky, type Shot, type Sky, type SkyState } from "@/components/sky/engine";
import { clamp, sun } from "@/components/sky/timeline";
import type { Hand, Home } from "@/components/sky/world";
import { LIGHT } from "@/components/sky/timeline";
import sky from "@/components/sky/sky.module.css";

/* The sky behind every page that isn't the film. A page says what it wants to see for how far it has been scrolled;
   this runs it, and lets the hand play with it. */

export type Look = SkyState & { ink?: boolean; hand?: number; pf: number; cut?: number };
export type Now = { T: boolean; aspect: number; y: number; h: number; t: number; away: number; stop: (s: SkyState) => Home; lead: (s: SkyState) => [number, number, number, number]; box: (id: string) => { top: number; h: number } };
export const blank = (T: boolean): Look => ({
  cam: [0, 2.75, 10], look: [0, 1.9, 0], fov: T ? 1.3 : 1.6, pf: T ? 1.3 : 1.6, light: LIGHT.dawn, sun: sun(0.052, 0.07), mark: [0, -9, 4.2, -4], fold: 0, word: -1, up: 0, base: 0, z: 2, wide: 11, tall: 0.5,
  speed: 1, road: 0, swell: 1.6, crowd: 0, open: 0, cz: 0, orbit: 0, flock: 0, lead: 0, leadUp: 0, side: 1, roll: -1, dim: 0, heart: 0, beat: 0, hand: 1, ink: false, cut: 0,
});

export function useStage(view: (n: Now) => Look, o: { words?: string[][]; shots?: Shot[]; name?: string }) {
  const root = useRef<HTMLDivElement>(null), see = useRef(view), rename = useRef<((n: string) => void) | null>(null), router = useRouter(), leave = useRef<(href: string, wait?: number) => void>(() => {});
  see.current = view;
  useEffect(() => {
    const el = root.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches, canvas = document.createElement("canvas"); canvas.className = sky.canvas; canvas.setAttribute("aria-hidden", "true");
    let S: Sky | null = null, raf = 0, dead = false, away = -1; const off: (() => void)[] = [];
    leave.current = (href, wait = 0) => { if (away >= 0) return; if (still || !S) { router.push(href); return; } away = 0; if (wait === 0) el.dataset.leaving = ""; else setTimeout(() => { el.dataset.leaving = ""; }, wait - 260); setTimeout(() => router.push(href), wait || 300); };
    void (async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--f-serif").trim() || "sans-serif", sentences = o.words ?? [["."]];
      try { await Promise.race([document.fonts.load(`500 100px ${family}`, "Alro"), new Promise((r) => setTimeout(r, 2500))]); } catch {}
      if (dead) return; el.prepend(canvas); const made = createSky(canvas, sentences, o.shots ?? [{ src: "/deck/dheer-1.jpg", owner: 0 }], family, still); S = made;
      if (!made) { canvas.remove(); el.dataset.live = "no"; return; }
      el.dataset.live = "yes"; if (o.name) made.rename(sentences, o.name); rename.current = (n) => made.rename(sentences, n);
      const p = { x: 0.5, y: 0.5, lx: 0.5, ly: 0.5, vx: 0, vy: 0, on: false, held: false }, hand: Hand = { on: false, nx: 0, ny: 0, vx: 0, vy: 0, speed: 0, at: (z) => made.onZ(p.x, p.y, z) };
      const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void) => { addEventListener(k, f, { passive: true }); off.push(() => removeEventListener(k, f)); };
      const put = (e: PointerEvent) => { p.x = e.clientX / innerWidth; p.y = e.clientY / innerHeight; };
      on("pointermove", (e) => { if (e.pointerType === "touch") return; put(e); p.on = true; if (!still && !p.held) made.stroke(p.x, p.y, false); });
      on("pointerdown", (e) => { put(e); if (still || (e.target as HTMLElement).closest?.("a,button,input,select,textarea,label")) return; if (e.pointerType !== "touch" && made.world.over(p.x, p.y, made.toScreen, innerWidth, innerHeight)) { p.held = true; made.world.grab(); } else if (!made.tap(p.x, p.y)) made.press(p.x, p.y, 0.8); });
      const up = () => { if (p.held) { p.held = false; made.world.letGo(hand.vx, hand.vy); } }; on("pointerup", up); on("pointercancel", up);
      let wid = innerWidth, rz = 0; on("resize", () => { if (innerWidth === wid && matchMedia("(pointer: coarse)").matches) return; wid = innerWidth; clearTimeout(rz); rz = window.setTimeout(() => made.size(), 120); });
      const param = new URLSearchParams(location.search).get("q"); let manual = 0, prev = performance.now(), t = still ? 9 : 0, y = scrollY, look: [number, number] = [0, 0], cut = -1, slow = 0, seen = 0;
      if (param) { made.quality(+param, 1.5); (window as unknown as { __stage: unknown }).__stage = { sky: made, tick: (n: number) => { if (!manual) manual = prev; for (let i = 0; i < n; i++) { manual += 16.7; frame(manual); } } }; }
      const box = (id: string) => { const b = el.querySelector<HTMLElement>(`[data-at=${id}]`); return b ? { top: b.offsetTop, h: b.offsetHeight } : { top: 0, h: 1 }; };
      const loop = (now: number) => { raf = requestAnimationFrame(loop); if (!manual) frame(now); };
      const frame = (now: number) => {
        const raw = Math.max(0.001, (now - prev) / 1000), dt = Math.min(raw, 0.05); prev = now; if (document.hidden && !manual) return; t += dt; if (away >= 0) away += dt;
        if (!param && ++seen > 50 && raw < 0.2) { slow = slow * 0.95 + (raw > 0.024 ? 0.05 : 0); if (slow > 0.72 && made.q > 0.22) { made.quality(made.q - 0.07, made.q < 0.38 ? 1 : 1.25); slow = 0; seen = 0; } }
        const was = y; y += (scrollY - y) * (still ? 1 : 1 - Math.exp(-raw * 9)); const vel = still ? 0 : (y - was) / innerHeight / raw;
        const A = innerWidth / innerHeight, k = Math.min(1, raw * 22), clip = (v: number) => clamp(v, -42, 42);
        p.vx += (clip(((p.x - p.lx) * 10 * A) / raw) - p.vx) * k; p.vy += (clip((-(p.y - p.ly) * 10) / raw) - p.vy) * k; p.lx = p.x; p.ly = p.y;
        const e = 1 - Math.exp(-raw * 4.5); look = [look[0] + ((p.on ? p.x * 2 - 1 : 0) - look[0]) * e, look[1] + ((p.on ? 1 - p.y * 2 : 0) - look[1]) * e];
        Object.assign(hand, { on: p.on && !still && !p.held, nx: still ? 0 : look[0], ny: still ? 0 : look[1], vx: p.vx, vy: p.vy, speed: Math.hypot(p.vx, p.vy) });
        const s = see.current({ T: A < 0.85, aspect: A, y, h: innerHeight, t, away: Math.max(0, away), stop: (q) => made.place(q).stop, lead: made.leadAt, box }), h = s.hand ?? 1;
        if (still) s.speed = 0; else s.cam = [s.cam[0] + look[0] * 0.9 * h, s.cam[1] + look[1] * 0.4 * h + Math.sin(t * 0.7) * 0.05 * h, s.cam[2]];
        const c = cut >= 0 && s.cut !== cut; cut = s.cut ?? 0; if (c) { made.cut(); s.hold = true; }
        made.aim(s, still ? 0 : -look[0] * 0.02 * h); const w = s.word >= 0 ? made.world.words[s.word] : null;
        made.move(s, dt, still ? 0 : clamp(vel, -3, 3) * dt * 5, w && s.up > 0.9 && (w.stopUp || c) ? made.place(s).stop : { x: 0, y: -40, z: -30, side: 0.1, key: "~off" }, clamp(vel * -0.12, -0.5, 0.5), hand);
        made.draw(s, dt, look, { ...hand, nx: p.x * 2 - 1, ny: 1 - p.y * 2 }, still || c ? 0 : clamp(Math.abs(vel) * 0.016 - 0.006, 0, 0.045));
        el.dataset.tone = s.ink ? "ink" : "light"; if (!el.dataset.run) el.dataset.run = "";
      };
      raf = requestAnimationFrame(loop);
    })();
    return () => { dead = true; rename.current = null; cancelAnimationFrame(raf); off.forEach((f) => f()); S?.dispose(); canvas.remove(); };
    // the words and pictures of a page don't change while it is open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { root, rename, leave };
}
