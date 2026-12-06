"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { site } from "@/content/site";
import type { GlaceScene } from "./scene";

/* Each beat shows between two scroll points [from, to] (0–1 of the whole page). */
type Beat = { at: [number, number]; pos: string; children: React.ReactNode };

const BEATS: Beat[] = [
  {
    at: [0, 0.07],
    pos: "g-hero",
    children: (
      <>
        <p className="g-kicker">Introducing</p>
        <h1 className="g-mega">GLACÉ</h1>
        <p className="g-sub">Cooling, reimagined.</p>
      </>
    ),
  },
  {
    at: [0.07, 0.15],
    pos: "g-split",
    children: (
      <>
        <h2 className="g-big">
          Frozen.
          <br />
          With intent.
        </h2>
        <p className="g-para">
          Glacé is 18 grams of precision-frozen H₂O, developed over a decade of tray technology.<sup>*</sup>
          <span className="g-foot">*It&rsquo;s from a tray.</span>
        </p>
      </>
    ),
  },
  {
    at: [0.15, 0.24],
    pos: "g-specs",
    children: (
      <>
        <h2 className="g-title">Engineered to the millimetre.</h2>
        <dl className="g-spec-list">
          <div className="g-spec s1">
            <dt>25.0 mm</dt>
            <dd>Edge length</dd>
          </div>
          <div className="g-spec s2">
            <dt>0.0 °C</dt>
            <dd>Operating temperature</dd>
          </div>
          <div className="g-spec s3">
            <dt>1.31</dt>
            <dd>Refractive index</dd>
          </div>
          <div className="g-spec s4">
            <dt>Crisp</dt>
            <dd>Edges (for now)</dd>
          </div>
        </dl>
      </>
    ),
  },
  {
    at: [0.24, 0.32],
    pos: "g-center-top",
    children: (
      <>
        <h2 className="g-big">Every unit is a limited edition.</h2>
        <p className="g-sub">No two Glacé are alike. No Glacé lasts.</p>
      </>
    ),
  },
  {
    at: [0.32, 0.41],
    pos: "g-left",
    children: (
      <>
        <p className="g-kicker">Battery life</p>
        <h2 className="g-big">About 20 minutes.</h2>
        <p className="g-small">Room temperature may vary. The outcome won&rsquo;t.</p>
      </>
    ),
  },
  {
    at: [0.41, 0.5],
    pos: "g-right",
    children: (
      <>
        <h2 className="g-big">Ships a new version every second.</h2>
        <p className="g-small">Each one slightly smaller. Like most updates.</p>
      </>
    ),
  },
  {
    at: [0.5, 0.59],
    pos: "g-left",
    children: (
      <>
        <h2 className="g-big">Sustainably sourced.</h2>
        <p className="g-small">Locally frozen in your freezer, just behind the peas.</p>
      </>
    ),
  },
  {
    at: [0.59, 0.68],
    pos: "g-center-top",
    children: (
      <>
        <h2 className="g-big">Zero waste.</h2>
        <p className="g-sub g-late">Eventually, zero everything.</p>
      </>
    ),
  },
  {
    at: [0.68, 0.77],
    pos: "g-right",
    children: (
      <>
        <p className="g-kicker">Pairs with</p>
        <h2 className="g-big">
          Whisky.
          <br />
          Lemonade.
          <br />
          Bad decisions at 2am.
        </h2>
      </>
    ),
  },
  {
    at: [0.77, 0.86],
    pos: "g-left",
    children: (
      <>
        <h2 className="g-big">Now with liquid design.</h2>
        <p className="g-small">We didn&rsquo;t add it. It just happened.</p>
      </>
    ),
  },
  {
    at: [0.86, 0.92],
    pos: "g-center",
    children: (
      <>
        <p className="g-kicker">Glacé · 2026–2026</p>
        <h2 className="g-big">Thank you for your support.</h2>
      </>
    ),
  },
];

const NAV: [string, number][] = [
  ["Overview", 0.08],
  ["Specs", 0.19],
  ["Sustainability", 0.54],
];

function elapsed(ms: number) {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return `${s} seconds`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m} min${r ? ` ${r} s` : ""}`;
}

export function Glace() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hud = useRef<HTMLSpanElement>(null);
  const clockEl = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [spent, setSpent] = useState("");
  const [toast, setToast] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const beats = [...el.querySelectorAll<HTMLElement>("[data-at]")].map((n) => {
      const [a, b] = n.dataset.at!.split(",").map(Number);
      return { n, a, b, late: n.querySelector<HTMLElement>(".g-late") };
    });
    const reveal = el.querySelector<HTMLElement>(".g-reveal")!;
    const start = performance.now();
    let scene: GlaceScene | null = null;
    let disposed = false;
    let raf = 0;
    let done = false;
    let p = 0;

    import("./scene")
      .then(({ createScene }) => {
        if (disposed) return;
        scene = createScene(canvas.current!, { reduced });
        scene.set(p);
        setReady(true);
      })
      .catch(() => setFailed(true));

    const progress = () => {
      const r = el.getBoundingClientRect();
      const max = r.height - innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, -r.top / max)) : 0;
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = progress();
      p += (t - p) * (reduced ? 1 : 0.14);
      scene?.set(t);

      for (const { n, a, b, late } of beats) {
        const fade = 0.018;
        const o = Math.min(1, Math.max(0, (p - a) / fade), Math.max(0, (b - p) / fade));
        // the first beat is on screen before any scrolling
        const op = a === 0 ? Math.min(1, Math.max(0, (b - p) / fade)) : o;
        n.style.opacity = op.toFixed(3);
        n.style.transform = `translate3d(0, ${((1 - op) * (p < a + fade ? 24 : -24)).toFixed(1)}px, 0)`;
        n.style.visibility = op > 0.001 ? "visible" : "hidden";
        if (late) late.style.opacity = Math.min(1, Math.max(0, (p - (a + (b - a) * 0.45)) / fade)).toFixed(3);
      }

      const ro = Math.min(1, Math.max(0, (p - 0.915) / 0.04));
      reveal.style.opacity = ro.toFixed(3);
      reveal.style.visibility = ro > 0.001 ? "visible" : "hidden";

      const melt = Math.min(1, Math.max(0, (p - 0.3) / 0.56));
      const left = p > 0.93 ? 0 : Math.round((1 - melt) * 100);
      if (hud.current) hud.current.textContent = `${left}%`;
      const ms = performance.now() - start;
      if (!done && clockEl.current) {
        const s = Math.floor(ms / 1000);
        clockEl.current.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      }
      if (!done && t > 0.92) {
        done = true;
        setSpent(elapsed(ms));
        setRevealed(true);
      }
    };
    raf = requestAnimationFrame(tick);

    const move = (e: PointerEvent) => scene?.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    addEventListener("pointermove", move, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      scene?.dispose();
    };
  }, []);

  const jump = (to: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + to * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };

  return (
    <div ref={root} className={`glace ${ready ? "is-ready" : ""}`}>
      <div className="g-stage">
        <canvas ref={canvas} className="g-canvas" aria-hidden="true" />
        {failed && <p className="g-fallback">Your browser couldn&rsquo;t render the ice. It may have melted already.</p>}

        <header className="g-bar">
          <span className="g-word">GLACÉ</span>
          <nav aria-label="Glacé">
            {NAV.map(([label, to]) => (
              <button key={label} type="button" onClick={() => jump(to)}>
                {label}
              </button>
            ))}
            <button type="button" className="g-buy" onClick={() => setToast(true)} onBlur={() => setToast(false)}>
              Pre-order
            </button>
          </nav>
          <p className={`g-toast ${toast ? "on" : ""}`} role="status">
            {toast ? "Sold out. Every unit melted." : ""}
          </p>
        </header>

        {BEATS.map((b, i) => (
          <section key={i} data-at={b.at.join(",")} className={`g-beat ${b.pos}`}>
            {b.children}
          </section>
        ))}

        <div className="g-hud" aria-hidden="true">
          <span>
            Unit 0001 · Remaining <span ref={hud}>100%</span>
          </span>
          <span>
            Time on page <span ref={clockEl}>00:00</span>
          </span>
        </div>
        <p className="g-scroll" data-at="0,0.05" aria-hidden="true">
          Scroll to continue. Quickly.
        </p>

        <section className="g-reveal" aria-live="polite">
          <div className="g-reveal-in">
            <p className="g-reveal-kicker">{revealed ? `You just spent ${spent} caring about frozen water.` : " "}</p>
            <h2 className="g-reveal-head">
              If we can make an ice cube look like a launch, imagine what we&rsquo;d do with your business.
            </h2>
            <p className="g-reveal-sub">
              Best in town or still finding your feet, we build websites that make people stop scrolling and start calling.
            </p>
            <div className="g-reveal-cta">
              {site.bookingUrl && (
                <a className="g-btn" href={site.bookingUrl} target="_blank" rel="noreferrer" data-cta>
                  Book a call
                </a>
              )}
              <Link className="g-btn g-btn-ghost" href="/work">
                See our work
              </Link>
            </div>
            <p className="g-sign">
              Glacé isn&rsquo;t real. <Logo className="g-logo" /> is.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
