"use client";

import { useEffect, useRef } from "react";

/* One clock for every scene on a page. Each scene is told how far it has come in (e), how far through it we are (p),
   and how far it has gone out (x), all from 0 to 1, and gets them as --e, --p and --x to move things with. */

export type Beat = { p: number; e: number; x: number; t: number; dt: number; seen: boolean; el: HTMLElement };
type Entry = { el: HTMLElement; cb?: (b: Beat) => void; top: number; h: number; last: string; seen: boolean };
const all = new Set<Entry>(); let raf = 0, prev = 0, ro: ResizeObserver | null = null;
const c01 = (v: number) => Math.min(1, Math.max(0, v));
const measure = () => all.forEach((s) => { let y = 0; for (let n: HTMLElement | null = s.el; n; n = n.offsetParent as HTMLElement | null) y += n.offsetTop; s.top = y; s.h = s.el.offsetHeight; });
const loop = (now: number) => {
  raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; const y = scrollY, H = innerHeight;
  all.forEach((s) => {
    const e = c01((y + H - s.top) / H), p = c01((y - s.top) / Math.max(1, s.h - H)), x = c01((y + H - s.top - s.h) / H), seen = y + H > s.top - H * 0.5 && y < s.top + s.h + H * 0.5;
    const key = `${p.toFixed(4)}|${e.toFixed(4)}|${x.toFixed(4)}`; if (key !== s.last) { s.last = key; const q = s.el.style; q.setProperty("--p", p.toFixed(4)); q.setProperty("--e", e.toFixed(4)); q.setProperty("--x", x.toFixed(4)); }
    if (s.cb && (seen || s.seen)) s.cb({ p, e, x, t: now / 1000, dt, seen, el: s.el }); s.seen = seen;
  });
};

/** A scene. The callback runs every frame while it is anywhere near the screen. */
export function useScene<T extends HTMLElement>(cb?: (b: Beat) => void) {
  const ref = useRef<T>(null), fn = useRef(cb); fn.current = cb;
  useEffect(() => {
    const el = ref.current; if (!el) return; const entry: Entry = { el, cb: (b) => fn.current?.(b), top: 0, h: 1, last: "", seen: false }; all.add(entry);
    ro ??= new ResizeObserver(measure); ro.observe(document.body); measure(); if (!raf) { prev = performance.now(); raf = requestAnimationFrame(loop); }
    return () => { all.delete(entry); if (!all.size) { cancelAnimationFrame(raf); raf = 0; ro?.disconnect(); ro = null; } };
  }, []);
  return ref;
}
/** 0 before a, 1 after b, smooth between. */
export const seg = (f: number, a: number, b: number) => { const t = c01((f - a) / (b - a)); return t * t * (3 - 2 * t); };
/** in between a and b, out between c and d */
export const bell = (f: number, a: number, b: number, c: number, d: number) => seg(f, a, b) * (1 - seg(f, c, d));
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
