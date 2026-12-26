"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { pushes } from "./push";

/* Scrolling with some weight to it: a hard fling is eased down to a brisk one, the page takes a moment to get going, and it comes to rest where there is something to look at.
   rests: the page has marked such places with data-rest. A push that would run over one stops there, and the next push goes on from it; and when the wheel stops just short of one,
   the glide that is already under way is steered to it.
   film: the home page. The wheel is handed to the film, which decides what a push means (components/film/pace.ts); on a phone the browser's own snapping does that, so nothing here runs.
   Off under reduced motion. */
const MOST = 90; // pixels one turn of the wheel may ask for before it is held back
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function SmoothScroll({ film = false, rests = false }: { film?: boolean; rests?: boolean }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement, touch = matchMedia("(pointer: coarse)").matches;
    if (rests) root.dataset.rests = ""; const done = () => { delete root.dataset.rests; };
    if (touch && (film || rests)) return done;
    const w = window as unknown as { __lenis?: Lenis; __push?: (dy: number, now: number) => boolean }; const read = pushes(); let timer = 0, way = 0, began = 0, caught = -1, when = 0, spots: number[] = [];
    const lenis = new Lenis({
      autoRaf: true, lerp: 0.085, wheelMultiplier: 0.85, anchors: film ? false : { offset: 0 }, stopInertiaOnNavigate: true,
      virtualScroll: (d) => {
        const e = d.event; if (e.type !== "wheel" || e.ctrlKey) return true;
        if (film && w.__push && Math.abs(d.deltaY) > Math.abs(d.deltaX) && w.__push(d.deltaY, e.timeStamp)) { if (e.cancelable) e.preventDefault(); return false; }
        const a = Math.abs(d.deltaY); if (a > MOST) d.deltaY = Math.sign(d.deltaY) * (MOST + (a - MOST) * 0.3);
        if (!rests || !a || Math.abs(d.deltaX) > a) return true;
        const now = e.timeStamp, g = read(d.deltaY, now), from = lenis.targetScroll, to = from + d.deltaY; way = g.d;
        if (g.fresh) spots = [...document.querySelectorAll<HTMLElement>("[data-rest]")].map((r) => r.getBoundingClientRect().top + scrollY);
        if (!timer) began = from; clearTimeout(timer); timer = window.setTimeout(() => requestAnimationFrame(() => { timer = window.setTimeout(land, 0); }), 110);
        const stop = g.id === caught && !(g.steady && now - when > 600), spot = stop ? NaN : spots.filter((y) => (y - from) * way > 2 && (to - y) * way >= 0).sort((p, q) => (p - q) * way)[0];
        if (!stop && spot === undefined) return true;
        if (!stop) { caught = g.id; when = now; lenis.scrollTo(spot, { programmatic: false, lerp: 0.075 }); } if (e.cancelable) e.preventDefault(); return false;
      },
    });
    const land = () => {
      timer = 0; const to = lenis.targetScroll, H = innerHeight, back = (to - began) * way > H * 0.4 ? -H * 0.13 : 2; let best = NaN, near = 1e9; // a small push never springs back
      spots.forEach((y) => { const off = (y - to) * way, d = Math.abs(off); if (off > back && off < H * 0.32 && d < near) { near = d; best = y; } });
      if (near < 2 || Number.isNaN(best)) return;
      lenis.scrollTo(best, Math.abs(to - lenis.animatedScroll) > 60 ? { programmatic: false, lerp: 0.07 } : { programmatic: false, duration: 0.5 + near / H * 1.4, easing: io });
    };
    w.__lenis = lenis; // others on the page glide with it rather than jump
    return () => { clearTimeout(timer); lenis.destroy(); delete w.__lenis; done(); };
  }, [film, rests]);
  return null;
}
