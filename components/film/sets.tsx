"use client";

import { useEffect, useRef } from "react";
import type { Project } from "@/content/site";
import type { Story } from "@/content/stories";
import { bell, calm, seg, useScene } from "./scene";
import { Rests } from "./rests";
import { stone } from "./stone";
import css from "./case.module.css";

/* One scene per project that could only belong to that project. */

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** the pointer, eased, from -1 to 1 across the screen; it drifts by itself on a phone */
function useHand() {
  const h = useRef({ x: 0, y: 0, tx: 0, ty: 0, on: false });
  useEffect(() => { const f = (e: PointerEvent) => { const v = h.current; v.tx = (e.clientX / innerWidth) * 2 - 1; v.ty = 1 - (e.clientY / innerHeight) * 2; v.on = true; }; addEventListener("pointermove", f, { passive: true }); return () => removeEventListener("pointermove", f); }, []);
  return h;
}
const line = (el: Element | null | undefined, v: number, y = 0) => { if (!el) return; const s = (el as HTMLElement).style; s.opacity = v.toFixed(3); s.transform = `translateY(${((1 - v) * y).toFixed(1)}px)`; s.visibility = v < 0.004 ? "hidden" : "visible"; };

/** Two hundred quotations come down on the desk. One of them is blue. */
export function Quotes({ st }: { st: Story }) {
  const canvas = useRef<HTMLCanvasElement>(null), lines = useRef<(HTMLElement | null)[]>([]), day = useRef<HTMLElement>(null), flood = useRef<HTMLDivElement>(null), art = useRef<{ paper: HTMLCanvasElement[]; slips: number[][] } | null>(null);
  const build = () => {
    const paper = [0, 1, 2, 3, 4, 5].map((v) => { const c = document.createElement("canvas"); c.width = 300; c.height = 400; const g = c.getContext("2d")!; g.fillStyle = ["#fbfaf7", "#f3f1ec", "#ffffff", "#efece5", "#f8f6f1", "#e9e6de"][v]; g.fillRect(0, 0, 300, 400);
      g.fillStyle = "#2b2d33"; g.font = `600 ${v % 2 ? 26 : 22}px Arial`; g.fillText(["Quotation", "Proposal", "QUOTE", "Estimate", "Quotation", "Scope of work"][v], 26, 54); g.fillStyle = "#c9c6be"; for (let i = 0; i < 9; i++) g.fillRect(26, 92 + i * 24, 120 + ((i * 53 + v * 41) % 120), 7); g.fillStyle = "#8d8a83"; g.fillRect(26, 322, 248, 2); g.fillRect(186 - v * 4, 342, 88 + v * 4, 16); return c; });
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    return { paper, slips: Array.from({ length: 210 }, (_, i) => [rnd() * 2 - 1, rnd() * 2 - 1, (rnd() - 0.5) * 1.9, i / 210, Math.floor(rnd() * 6), rnd(), (rnd() - 0.5) * 7]) };
  };
  const ref = useScene<HTMLElement>(({ p: scroll, e }) => {
    const p = scroll * 0.94 + e * 0.06; // the first ones are already in the air as it comes up
    const c = canvas.current; if (!c) return; art.current ??= build(); const { paper, slips } = art.current, q = Math.min(1.5, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; if (c.width !== Math.round(W * q)) { c.width = Math.round(W * q); c.height = Math.round(H * q); } const g = c.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); const w = Math.max(96, Math.min(W * 0.115, 170)), gone = seg(p, 0.46, 0.66);
    if (gone < 1) for (const [x, y, rot, i, v, z, spin] of slips) {
      const t = seg(p, i * 0.30, i * 0.30 + 0.09); if (t <= 0) continue; const k = gone * gone * (1.2 + z), dir = Math.atan2(y, x), px = W / 2 + x * W * 0.52 + Math.cos(dir) * k * W, py = H / 2 + y * H * 0.52 - (1 - t) * H * 1.1 + Math.sin(dir) * k * H, a = rot + (1 - t) * spin * 0.5 + k * spin * 0.6, s = (w / 300) * (1 + (1 - t) * 0.7 + k * 0.5);
      g.setTransform(Math.cos(a) * s * q, Math.sin(a) * s * q, -Math.sin(a) * s * q, Math.cos(a) * s * q, px * q, py * q); g.fillStyle = "rgba(0,0,0,0.13)"; g.fillRect(-144 + 10 * (2 - t), -194 + 16 * (2 - t), 300, 400); g.drawImage(paper[v], -150, -200);
    }
    const f = flood.current!, open = seg(p, 0.60, 0.76), card = seg(p, 0.36, 0.46); f.style.opacity = card > 0 ? "1" : "0"; const cw = mix(w * 1.15, W, open), ch = mix(w * 1.53, H, open); f.style.transform = `translate(-50%,-50%) rotate(${(mix(-9, 0, seg(p, 0.46, 0.62)) + (1 - card) * -40).toFixed(2)}deg) translateY(${((1 - card) * -H).toFixed(0)}px)`; f.style.width = `${cw}px`; f.style.height = `${ch}px`; f.style.borderRadius = `${mix(4, 0, open)}px`;
    line(lines.current[0], bell(p, 0.03, 0.10, 0.36, 0.42), 30); line(lines.current[1], bell(p, 0.47, 0.53, 0.60, 0.65), 30); const d = seg(p, 0.72, 0.78); line(lines.current[2], d, 40); if (day.current) day.current.textContent = String(Math.max(1, Math.min(10, Math.floor(1 + ((p - 0.76) / 0.18) * 9.99))));
  });
  return (
    <section ref={ref} className={`${css.set} ${css.quotes}`} data-ink="light">
      <Rests at={[0.32, 0.565, 0.98]} />
      <div className={css.pin}><canvas ref={canvas} aria-hidden="true" /><div ref={flood} className={css.flood} style={{ background: st.theme.bg }} aria-hidden="true" />
        <p ref={(e) => { lines.current[0] = e; }} className={`${css.said} ${css.tag}`}>{st.setLines[0]}</p><p ref={(e) => { lines.current[1] = e; }} className={`${css.said} ${css.tag} ${css.low}`}>{st.setLines[1]}</p>
        <p ref={(e) => { lines.current[2] = e; }} className={css.day}><span>{st.setLines[2]} </span><b ref={day}>10</b></p></div>
    </section>
  );
}

/** A loose stone, and the light in your hand. */
export function Stone({ st }: { st: Story }) {
  const canvas = useRef<HTMLCanvasElement>(null), gem = useRef<ReturnType<typeof stone> | undefined>(undefined), glow = useRef<HTMLDivElement>(null), lines = useRef<(HTMLElement | null)[]>([]), hand = useHand();
  useEffect(() => () => { gem.current?.end(); gem.current = undefined; }, []);
  const ref = useScene<HTMLElement>(({ p, e, t, dt, seen }) => {
    const h = hand.current, touch = !h.on || matchMedia("(hover: none)").matches, tx = touch ? Math.sin(t * 0.7) * 0.8 : h.tx, ty = touch ? Math.cos(t * 0.55) * 0.6 : h.ty; h.x += (tx - h.x) * (1 - Math.exp(-dt * 4)); h.y += (ty - h.y) * (1 - Math.exp(-dt * 4));
    if (!seen || !canvas.current) return; gem.current ??= stone(canvas.current); const still = calm(), turn = (p - 0.5) * 2.4 + (1 - e) * -1.2;
    gem.current?.draw(-h.y * 0.42 + turn * 0.25, h.x * 0.5 + turn, still ? 0 : Math.sin(t * 0.25) * 0.10 + turn * 0.12, h.x * 1.6, h.y * 1.4, 1.5);
    if (glow.current) glow.current.style.transform = `translate(${(-h.x * 26).toFixed(1)}vw,${(h.y * 18).toFixed(1)}vh)`;
    st.setLines.forEach((_, i) => line(lines.current[i], bell(p, i * 0.32 + 0.02, i * 0.32 + 0.09, i === 2 ? 2 : i * 0.32 + 0.27, i === 2 ? 3 : i * 0.32 + 0.33), 24));
  });
  return (
    <section ref={ref} className={`${css.set} ${css.stone}`} data-ink="ink">
      <Rests at={[0.18, 0.5, 0.86]} />
      <div className={css.pin}><div ref={glow} className={css.glow} aria-hidden="true" /><canvas ref={canvas} aria-hidden="true" />{st.setLines.map((l, i) => <p key={l} ref={(e) => { lines.current[i] = e; }} className={css.said}>{l}</p>)}</div>
    </section>
  );
}

/** A dark room with one lamp in it. The rest of the light is yours. */
export function Lamp({ st }: { st: Story }) {
  const lit = useRef<HTMLImageElement>(null), globe = useRef<HTMLDivElement>(null), lines = useRef<(HTMLElement | null)[]>([]), hand = useHand();
  const ref = useScene<HTMLElement>(({ p, e, dt, t }) => {
    const im = lit.current; if (!im) return; const W = im.clientWidth, H = im.clientHeight, ar = 2400 / 1863, s = Math.max(W / ar, H), px = W / H < 0.85 ? 0.392 : 0.5, py = 0.22, L = { x: W * px + (0.392 - px) * s * ar, y: H * py + (0.298 - py) * s }, on = seg(e, 0.55, 0.80) * (e < 0.98 ? 0.72 + 0.28 * Math.sin(t * 34) * Math.sin(t * 13) : 1), R = mix(H * 0.16, Math.hypot(W, H) * 1.15, Math.pow(seg(p, 0.22, 0.70), 1.7));
    const h = hand.current; h.x += (h.tx - h.x) * (1 - Math.exp(-dt * 6)); h.y += (h.ty - h.y) * (1 - Math.exp(-dt * 6)); const hx = ((h.x + 1) / 2) * W, hy = ((1 - h.y) / 2) * H, hr = h.on && !matchMedia("(hover: none)").matches ? H * 0.30 * seg(p, 0.02, 0.10) : 0;
    const m = `radial-gradient(circle ${(R * 1.5).toFixed(0)}px at ${L.x.toFixed(0)}px ${L.y.toFixed(0)}px, rgb(0 0 0 / ${on.toFixed(3)}) 12%, transparent 100%), radial-gradient(circle ${Math.max(1, hr).toFixed(0)}px at ${hx.toFixed(0)}px ${hy.toFixed(0)}px, rgb(0 0 0 / ${hr ? 0.62 : 0}) 0%, transparent 100%)`; im.style.maskImage = m; im.style.setProperty("-webkit-mask-image", m); im.style.scale = String(mix(1.10, 1, p));
    const g = globe.current!; g.style.opacity = (on * (1 - seg(p, 0.5, 0.8) * 0.6)).toFixed(3); g.style.left = `${L.x}px`; g.style.top = `${L.y}px`; g.style.width = `${H * 1.1}px`;
    line(lines.current[0], bell(p, 0.03, 0.10, 0.54, 0.60), 24); line(lines.current[1], bell(p, 0.22, 0.30, 0.54, 0.60), 24); line(lines.current[2], seg(p, 0.70, 0.78), 24);
  });
  return (
    <section ref={ref} className={`${css.set} ${css.lamp}`} data-ink="light">
      <Rests at={[0.4, 0.88]} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className={css.pin}><img ref={lit} src="/films/dheer-room.jpg" alt="A brick-walled kitchen at night, one round paper lamp over the table" /><div ref={globe} className={css.globe} aria-hidden="true" />
        <p className={css.said}><span ref={(e) => { lines.current[0] = e; }}>{st.setLines[0]}</span><span ref={(e) => { lines.current[1] = e; }}>{st.setLines[1]}</span></p><p ref={(e) => { lines.current[2] = e; }} className={css.said}>{st.setLines[2]}</p></div>
    </section>
  );
}

/** His own headings, one at a time, at the size he means them. */
export function Slam({ st }: { st: Story }) {
  const rows = useRef<(HTMLDivElement | null)[]>([]), n = st.setLines.length, tint = [["#050203", "#b7ab98"], ["#c9271a", "#050203"], ["#b7ab98", "#050203"], ["#050203", "#c9271a"]];
  useEffect(() => { const fit = () => rows.current.forEach((r) => { const s = r?.querySelector<HTMLElement>("span"); if (!r || !s) return; s.style.fontSize = "100px"; const tall = innerWidth < innerHeight, k = Math.min((innerWidth * (tall ? 0.90 : 0.93)) / s.scrollWidth, (innerHeight * 0.80) / s.offsetHeight); s.style.fontSize = `${100 * k}px`; }); fit(); void document.fonts.ready.then(fit); addEventListener("resize", fit); return () => removeEventListener("resize", fit); }, []);
  const ref = useScene<HTMLElement>(({ p }) => rows.current.forEach((r, i) => { if (!r) return; const a = i / n, f = (p - a) * n, inn = i === 0 ? 1 : seg(f, 0, 0.26), s = r.style; s.visibility = f < 0 && i > 0 ? "hidden" : f > 1.35 ? "hidden" : "visible"; s.clipPath = inn >= 1 ? "none" : `circle(${(inn * 120).toFixed(2)}% at 50% 50%)`; const t = r.firstElementChild as HTMLElement; t.style.transform = `scale(${(mix(2.2, 1, i === 0 ? seg(p, -0.1, 0.06) : seg(f, 0.02, 0.34)) + Math.max(0, f) * 0.05).toFixed(4)})`; }));
  return (
    <section ref={ref} className={`${css.set} ${css.slam}`} style={{ height: `${n * 95 + 60}svh` }} data-ink="light">
      <Rests at={st.setLines.map((_, i) => (i + 0.58) / n)} />
      <div className={css.pin}>{st.setLines.map((l, i) => <div key={l} ref={(e) => { rows.current[i] = e; }} className={css.row} style={{ background: tint[i % 4][0], color: tint[i % 4][1] }}><span data-long={l.length > 14 || undefined}>{l}</span></div>)}</div>
    </section>
  );
}

export function SetPiece({ pr, st }: { pr: Project; st: Story }) {
  void pr;
  if (st.set === "quotes") return <Quotes st={st} />;
  if (st.set === "stone") return <Stone st={st} />;
  if (st.set === "lamp") return <Lamp st={st} />;
  if (st.set === "slam") return <Slam st={st} />;
  return null;
}
