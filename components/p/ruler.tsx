"use client";

import { useEffect, useRef } from "react";
import { box, layoutVersion } from "@/components/p/layout";

const PITCH = 11, REST = 10, FULL = 20, LEAST = 88, RAMP = 55;

/** 1 inside `least` of the middle, easing to 0 over `ramp` beyond it. */
const swell = (d: number, least: number, ramp: number) => {
  const x = Math.min(Math.max((Math.abs(d) - least) / ramp, 0), 1);
  return 1 - x * x * (3 - 2 * x);
};

function draw(cv: HTMLCanvasElement, w: number, h: number, middle: number | null, least: number, side: "left" | "right", colour: string, grown = 1) {
  const dpr = devicePixelRatio || 1;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
  }
  const x = cv.getContext("2d")!;
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, w, h);
  x.fillStyle = colour;
  const count = Math.floor(h / PITCH);
  const first = (h - (count - 1) * PITCH) / 2;
  for (let i = 0; i < count; i++) {
    const y = Math.round((first + i * PITCH) * dpr) / dpr;
    const s = middle === null ? 0 : swell(y + 0.5 - middle, least, RAMP);
    const len = (w * grown * (REST + (FULL - REST) * s)) / FULL;
    x.fillRect(side === "left" ? 0 : w - len, y, len, 1);
  }
}

/** The page's own scrollbar: ticks down the right edge that swell where you are; it shows while you move and can be dragged. */
export function ScrollRuler() {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const el = root.current!, c = cv.current!;
    let shownAt = 0, hover = false, drag: number | null = null, raf = 0, mid = 0, drawn = -1, ver = -1;
    let cw = 0, ch = 0, colour = "";
    const doc = document.documentElement;
    const sizes = () => {
      if (ver === layoutVersion()) return;
      ver = layoutVersion();
      cw = el.clientWidth;
      ch = el.clientHeight;
      colour = getComputedStyle(el).color;
      drawn = -1;
    };
    const geo = () => {
      sizes();
      const h = ch, view = innerHeight, limit = box(document.body).height - view;
      const len = Math.max(40, (view / (limit + view)) * h);
      const middle = len / 2 + (scrollY / Math.max(limit, 1)) * (h - len);
      return { h, len, middle, limit };
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const g = geo();
      mid += (g.middle - mid) * 0.25;
      const on = hover || drag !== null || performance.now() - shownAt < 900;
      if (el.classList.contains("is-on") !== on) el.classList.toggle("is-on", on);
      // drawn only when it is showing and has moved
      if (!on && drawn !== -1) return;
      if (Math.abs(mid - drawn) < 0.05) return;
      drawn = mid;
      draw(c, cw, g.h, mid, g.len / 2, "right", colour);
    };
    const onScroll = () => (shownAt = performance.now());
    const move = (e: PointerEvent) => {
      if (drag === null) return;
      const g = geo();
      const y = e.clientY - el.getBoundingClientRect().top - drag;
      scrollTo({ top: ((y - g.len / 2) / Math.max(g.h - g.len, 1)) * g.limit, behavior: "instant" as ScrollBehavior });
    };
    const up = () => {
      drag = null;
      doc.classList.remove("ruler-grabbing");
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      const g = geo();
      const y = e.clientY - el.getBoundingClientRect().top;
      drag = Math.abs(y - g.middle) <= g.len / 2 ? y - g.middle : 0;
      doc.classList.add("ruler-grabbing");
      move(e);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerenter", () => (hover = true));
    el.addEventListener("pointerleave", () => (hover = false));
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("scroll", onScroll, { passive: true });
    doc.classList.add("has-ruler");
    tick();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("scroll", onScroll);
      doc.classList.remove("has-ruler");
    };
  }, []);

  return (
    <div ref={root} className="scroll-ruler" aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}

/** A ruler beside a list: the ticks swell beside the row that is on. */
export function AppRuler({ target }: { target: string }) {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = root.current!, c = cv.current!;
    let raf = 0, mid: number | null = null, ver = -1, cw = 0, ch = 0, colour = "", drawn = -1;
    const rel = new Map<string, number>();
    const sec = el.closest<HTMLElement>("[data-step]");
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!sec) return;
      const sb = box(sec);
      if (sb.top + sb.height < scrollY || sb.top > scrollY + innerHeight) return;
      if (ver !== layoutVersion()) {
        // where each row sits against the ruler, measured once per layout (both move together)
        ver = layoutVersion();
        const r = el.getBoundingClientRect();
        cw = el.clientWidth;
        ch = el.clientHeight;
        colour = getComputedStyle(el).color;
        rel.clear();
        sec.querySelectorAll<HTMLElement>(`${target}[data-i]`).forEach((row) => {
          const rr = row.getBoundingClientRect();
          rel.set(row.dataset.i!, rr.top + rr.height / 2 - r.top);
        });
        drawn = -1;
      }
      const want = rel.get(sec.dataset.step ?? "");
      if (want !== undefined) mid = mid === null ? want : mid + (want - mid) * 0.15;
      if (mid !== null && Math.abs(mid - drawn) < 0.05) return;
      drawn = mid ?? 0;
      draw(c, cw, ch, mid, LEAST * 0.35, "left", colour);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return (
    <div ref={root} className="app-ruler" aria-hidden="true">
      <canvas ref={cv} />
    </div>
  );
}
