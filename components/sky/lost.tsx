"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { createSky, type Sky } from "./engine";
import { at } from "./timeline";
import type { Hand } from "./world";
import css from "./sky.module.css";

/** The 404. The same sky at night with one word in it; the letters and the full stop can still be pushed about. */
export function Lost() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = document.createElement("canvas"); canvas.className = css.canvas; canvas.setAttribute("aria-hidden", "true");
    let sky: Sky | null = null, raf = 0, dead = false; const off: (() => void)[] = [];
    const start = async () => {
      const family = getComputedStyle(document.documentElement).getPropertyValue("--f-serif").trim() || "sans-serif";
      try { await Promise.race([document.fonts.load(`500 100px ${family}`, "Lost."), new Promise((r) => setTimeout(r, 2500))]); } catch {}
      if (dead) return;
      el.prepend(canvas); sky = createSky(canvas, [["Lost."]], [{ src: "/deck/dheer-1.jpg", owner: 0 }], family, still);
      if (!sky) { canvas.remove(); return; }
      el.dataset.live = "yes";
      const S = sky, p = { x: 0.5, y: 0.5, lx: 0.5, ly: 0.5, vx: 0, vy: 0, on: false, held: false };
      const hand: Hand = { on: false, nx: 0, ny: 0, vx: 0, vy: 0, speed: 0, at: (z) => S.onZ(p.x, p.y, z) };
      const on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void) => { addEventListener(k, f, { passive: true }); off.push(() => removeEventListener(k, f)); };
      const put = (e: PointerEvent) => { p.x = e.clientX / innerWidth; p.y = e.clientY / innerHeight; };
      on("pointermove", (e) => { put(e); p.on = true; if (!still && !p.held) S.stroke(p.x, p.y, false); });
      on("pointerdown", (e) => { put(e); if (still || (e.target as HTMLElement).closest?.("a")) return; if (S.world.over(p.x, p.y, S.toScreen, innerWidth, innerHeight)) { p.held = true; S.world.grab(); } else S.press(p.x, p.y, 1); });
      const up = () => { if (p.held) { p.held = false; S.world.letGo(hand.vx, hand.vy); } }; on("pointerup", up); on("pointercancel", up);
      on("resize", () => S.size());
      let prev = performance.now(), t = 0, look: [number, number] = [0, 0];
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame); const raw = Math.max(0.001, (now - prev) / 1000), dt = Math.min(raw, 0.05); prev = now; if (document.hidden) return; t += dt;
        const A = innerWidth / innerHeight, k = Math.min(1, raw * 22), clip = (v: number) => Math.min(42, Math.max(-42, v));
        p.vx += (clip(((p.x - p.lx) * 10 * A) / raw) - p.vx) * k; p.vy += (clip((-(p.y - p.ly) * 10) / raw) - p.vy) * k; p.lx = p.x; p.ly = p.y;
        const e = 1 - Math.exp(-raw * 4.5); look = [look[0] + ((p.on ? p.x * 2 - 1 : 0) - look[0]) * e, look[1] + ((p.on ? 1 - p.y * 2 : 0) - look[1]) * e];
        Object.assign(hand, { on: p.on && !still && !p.held, nx: still ? 0 : look[0], ny: still ? 0 : look[1], vx: p.vx, vy: p.vy, speed: Math.hypot(p.vx, p.vy) });
        const s = at({ id: "lost", t: 0, i: 0 }, A, 0, still ? 9 : t); if (still) s.speed = 0; else s.cam = [look[0] * 0.95, s.cam[1] + look[1] * 0.42, s.cam[2]];
        S.aim(s, still ? 0 : -look[0] * 0.022);
        S.move(s, dt, 0, S.world.words[0].stopUp ? S.place(s).stop : null, 0, hand);
        S.draw(s, dt, look, { ...hand, nx: p.x * 2 - 1, ny: 1 - p.y * 2 }, 0);
      };
      raf = requestAnimationFrame(frame);
    };
    start();
    return () => { dead = true; cancelAnimationFrame(raf); off.forEach((f) => f()); sky?.dispose(); canvas.remove(); };
  }, []);
  return (
    <div ref={root} className={css.root} data-tone="light">
      <main className={css.lost}>
        <h1 className={css.w}>Lost.</h1>
        <p>This page drifted off. <Link href="/">Back to the start</Link></p>
      </main>
    </div>
  );
}
