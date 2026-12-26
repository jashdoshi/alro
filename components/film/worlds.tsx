"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";
import { stories } from "@/content/stories";
import { clamp } from "@/components/sky/timeline";
import css from "./worlds.module.css";

/* The work, as places you fall into. The full stop flies to something round in the next project (the sole of a shoe, a stone, a lamp,
   the moon, a portrait), opens onto it, and the camera pulls back until you see it was a website all along.
   Everything is worked out from how far the move has got, so it runs backwards just as well. */

export const WORLDS = site.projects.map((p) => ({ ...p, key: p.key, story: stories[p.slug] }));
export const N = WORLDS.length;

const seg = (f: number, a: number, b: number) => { const t = clamp((f - a) / (b - a)); return t * t * (3 - 2 * t); };
const out = (t: number) => 1 - Math.pow(1 - t, 3);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type Spot = { x: number; y: number; r: number };

/** Which films a small screen gets. */
export const small = () => typeof innerWidth !== "undefined" && innerWidth / innerHeight < 0.85;

export function Worlds({ onEnter }: { onEnter: (i: number) => void }) {
  return (
    <div className={css.worlds} data-worlds aria-hidden="true">
      {WORLDS.map((w, i) => (
        <div key={w.slug} className={css.world} data-world={w.slug} style={{ background: w.story.theme.bg }}>
          <div className={css.reel} data-reel onClick={() => onEnter(i)}><video muted loop playsInline preload="none" /></div>
        </div>
      ))}
      <div className={`${css.world} ${css.red}`} data-world="red" />
      <i className={css.dot} data-dot />
    </div>
  );
}

/** Runs the layer above. i counts the projects; i = N is the red room where the services are. */
export function director(root: HTMLElement, still: boolean) {
  const box = root.querySelector<HTMLElement>("[data-worlds]")!, els = [...box.querySelectorAll<HTMLElement>("[data-world]")], dot = box.querySelector<HTMLElement>("[data-dot]")!;
  const reels = els.slice(0, N).map((e) => e.querySelector<HTMLElement>("[data-reel]")!), films = reels.map((r) => r.querySelector("video")!);
  let T = small(), W = innerWidth, H = innerHeight, tx = 0, ty = 0; const shown = els.map(() => false), loaded = films.map(() => false), playing = films.map(() => false);
  const name = (i: number) => `/films/${WORLDS[i].key}${T ? "-m" : ""}`;
  const load = (i: number) => { if (i < 0 || i >= N || loaded[i]) return; loaded[i] = true; const v = films[i]; reels[i].style.backgroundImage = `url(${name(i)}.jpg)`; if (still) return; v.preload = "auto"; v.src = `${name(i)}.mp4`; };
  /** a film nobody is near gives its memory back */
  const drop = (i: number) => { if (!loaded[i]) return; loaded[i] = false; playing[i] = false; const v = films[i]; v.pause(); if (v.src) { v.removeAttribute("src"); v.load(); } };
  const size = () => { const was = T; T = small(); W = innerWidth; H = innerHeight; if (was !== T) films.forEach((v, i) => { loaded[i] = false; playing[i] = false; v.removeAttribute("src"); v.load(); }); };
  const run = (i: number, on: boolean, fresh = false) => { const v = films[i]; if (still || on === playing[i]) return; playing[i] = on; if (on) { if (fresh) try { v.currentTime = 0; } catch {} void v.play().catch(() => { playing[i] = false; }); } else v.pause(); };
  /** where a project's film hangs once the camera has pulled back */
  const frame = (i: number) => {
    const ar = T ? 390 / 844 : WORLDS[i].story.ar;
    if (T) { const h = Math.min(H * 0.50, W < 600 ? 460 : 640, Math.max(180, H - 372)), w = h * ar; return { w, h, x: (W - w) / 2, y: 74 }; }
    const w = Math.min(W * 0.55, H * 0.74 * ar), h = w / ar, y = (H - h) * 0.5 + 6; return { w, h, x: i % 2 ? 42 : W - w - 42, y: H < 540 ? H - h - 18 : y };
  };
  const cover = (r: { w: number; h: number }) => Math.max(W / r.w, H / r.h);
  const lens = (i: number): Spot => { const [x, y, r] = T ? WORLDS[i].story.lensM : WORLDS[i].story.lens, f = frame(i), s = cover(f); return { x: W / 2 + (x - 0.5) * f.w * s, y: H / 2 + (y - 0.5) * f.h * s, r: r * f.h * s }; };
  const show = (i: number, on: boolean) => { if (shown[i] !== on) { shown[i] = on; els[i].style.visibility = on ? "visible" : "hidden"; } };
  const hang = (i: number, full: number, shrink: number, tilt: boolean) => { // full: fills the screen, shrink: gone into the full stop
    const f = frame(i), S = cover(f), s = mix(1, S, full) * (1 - shrink), e = reels[i].style; e.left = `${f.x}px`; e.top = `${f.y}px`; e.width = `${f.w}px`; e.height = `${f.h}px`;
    const dx = (W / 2 - f.x - f.w / 2) * full, dy = (H / 2 - f.y - f.h / 2) * full, k = tilt ? (1 - full) * (1 - shrink) : 0;
    e.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) perspective(1400px) rotateY(${(tx * 6 * k).toFixed(2)}deg) rotateX(${(ty * 4 * k).toFixed(2)}deg) scale(${Math.max(0.0001, s).toFixed(4)})`; e.borderRadius = `${((T ? 22 : 14) * (1 - full)) / Math.max(1, s)}px`;
  };
  const iris = (i: number, p: number, at: Spot) => { const far = Math.hypot(Math.max(at.x, W - at.x), Math.max(at.y, H - at.y)) + 4; els[i].style.clipPath = p >= 1 ? "none" : `circle(${mix(at.r, far, p).toFixed(1)}px at ${at.x.toFixed(1)}px ${at.y.toFixed(1)}px)`; };
  const point = (a: Spot | null, round = 0, op = 1) => { const s = dot.style; if (!a || op <= 0.001) { s.opacity = "0"; return; } s.opacity = op.toFixed(3); s.width = s.height = `${(a.r * 2).toFixed(1)}px`; s.transform = `translate(${(a.x - a.r).toFixed(1)}px,${(a.y - a.r).toFixed(1)}px)`; s.borderRadius = `${(round * 50).toFixed(1)}%`; };
  const go = (a: Spot, b: Spot, t: number): Spot => { const x = mix(a.x, b.x, t), y = mix(a.y, b.y, t) - Math.sin(Math.PI * t) * H * 0.10; return { x, y, r: mix(a.r, b.r, t * t) }; };

  return {
    size, lens, frame,
    /** Is the sky completely hidden just now? m is the project the move starts from (-1: the wall of names), f how far it has got. */
    covers: (m: number, f: number) => (m === -1 ? f >= 0.70 : m >= 0 && m < N ? true : m === N ? f < 0.04 : false),
    /** the look of it: from is where our full stop stands on the glass, moon is where it goes at the end */
    paint(m: number, f: number, from: Spot | null, moon: Spot | null, look: [number, number]) {
      tx += (look[0] - tx) * 0.12; ty += (-look[1] - ty) * 0.12;
      const on = els.map(() => false), set = (i: number) => { on[i] = true; show(i, true); };
      let dotAt: Spot | null = null, round = 0, op = 0;
      if (m >= -2 && m < N) for (let j = m; j <= m + 2; j++) load(j);
      if (m === N) load(N - 1);
      for (let j = 0; j < N; j++) if (m < -2 ? true : Math.abs(j - m) > 2) drop(j);
      if (m === -1 && f > 0 && from) { // the wall: the full stop lets go of its sentence
        const L = N ? lens(0) : from, p = seg(f, 0.04, 0.40), q = seg(f, 0.38, 0.70); dotAt = go(from, L, p); round = p; op = 1 - seg(f, 0.40, 0.52);
        if (f > 0.38) { set(0); hang(0, 1 - seg(f, 0.62, 0.92), 0, true); iris(0, q, L); run(0, true, true); }
      } else if (m >= 0 && m < N) {
        const fr = frame(m), mid = { x: fr.x + fr.w / 2, y: fr.y + fr.h / 2, r: 11 };
        set(m); iris(m, 1, mid); els[m].style.zIndex = "1"; const gone = seg(f, 0, 0.24); hang(m, 0, gone, true); run(m, f < 0.24);
        if (f > 0) {
          const room = m === N - 1, L = room ? { x: mid.x, y: mid.y, r: T ? 26 : 40 } : lens(m + 1), p = seg(f, 0.18, 0.46), q = room ? seg(f, 0.45, 0.84) : seg(f, 0.44, 0.74);
          dotAt = f < 0.18 ? { ...mid, r: 11 * seg(f, 0.08, 0.18) } : go(mid, L, p); round = p; op = f < 0.08 ? 0 : room ? 1 - seg(f, 0.47, 0.52) : 1 - seg(f, 0.46, 0.57);
          if (q > 0) { set(m + 1); els[m + 1].style.zIndex = "2"; if (!room) { hang(m + 1, 1 - seg(f, 0.68, 0.94), 0, true); run(m + 1, true, true); } iris(m + 1, q, L); }
        }
      } else if (m === N) { // the red room closes to a disc, and the disc is the moon
        const M = moon ?? { x: W / 2, y: H * 0.3, r: 20 }, q = 1 - seg(f, 0.04, 0.56);
        if (f < 0.56) { set(N); iris(N, f <= 0.04 ? 1 : q, M); }
        else { dotAt = M; round = 1; op = 1 - seg(f, 0.56, 0.82); }
      }
      els.forEach((_, i) => { if (!on[i]) { show(i, false); if (i < N) run(i, false); } });
      point(dotAt, round, op);
      box.style.pointerEvents = "none"; reels.forEach((r, i) => { r.style.pointerEvents = m === i && f === 0 ? "auto" : "none"; });
    },
    /** before we go to a project's own page: its film comes back to the front and fills the screen */
    enter(i: number, done: () => void) {
      const v = films[i], t0 = performance.now(); try { sessionStorage.setItem("alro-film", JSON.stringify({ slug: WORLDS[i].slug, t: v.currentTime })); } catch {}
      if (still) { done(); return; }
      const step = (now: number) => { const p = clamp((now - t0) / 620); hang(i, out(p), 0, true); if (p < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step);
    },
    stop() { films.forEach((v) => v.pause()); },
  };
}

/** A silent, looping piece of a site. It loads when it is nearly in view and stops when it isn't. */
export function Loop({ src, alt, tall = false, className = "", eager = false, from }: { src: string; alt: string; tall?: boolean; className?: string; eager?: boolean; from?: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches, base = v.dataset.base!; let on = false; v.poster = `${base}.jpg`;
    const play = () => { if (on && !still) void v.play().catch(() => {}); };
    const near = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { if (v.src) { v.pause(); v.removeAttribute("src"); v.load(); } return; } if (!v.src && !still) { if (from) v.addEventListener("loadedmetadata", () => { v.currentTime = from % v.duration; }, { once: true }); v.preload = "auto"; v.src = `${base}.mp4`; play(); } }, { rootMargin: "120% 60%" }), here = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) play(); else v.pause(); }, { threshold: 0.01 });
    near.observe(v); here.observe(v); v.addEventListener("canplay", play); return () => { near.disconnect(); here.disconnect(); v.removeEventListener("canplay", play); v.pause(); };
  }, [src, from]);
  return <video ref={ref} key={src} data-base={src} poster={eager ? `${src}.jpg` : undefined} className={`${css.loop} ${className}`} data-tall={tall || undefined} muted loop playsInline preload="none" aria-label={alt} role="img" />;
}
