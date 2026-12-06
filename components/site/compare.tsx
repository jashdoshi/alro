"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Demo } from "@/content/web";
import { AfterSite, BeforeSite } from "./fake-site";

type Copy = { before: string; after: string; caption: string; cta: string; tryOn: string; label: string };

/**
 * Half the site they have, half the site they deserve. Drag the handle (or anywhere on the
 * picture) to move the line; arrow keys work through the hidden range input.
 * When it first scrolls into view the handle nudges itself once to show that it moves.
 */
export function Compare({ demos, copy, cta }: { demos: Demo[]; copy: Copy; cta: string }) {
  const [di, setDi] = useState(0);
  const [x, setX] = useState(50);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const nudged = useRef(false);

  const at = (clientX: number) => {
    const r = stage.current!.getBoundingClientRect();
    setX(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  useEffect(() => {
    const el = stage.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || nudged.current) return;
        nudged.current = true;
        io.disconnect();
        // 50 → 68 → 34 → 50, eased, so people see it is a slider before they touch it
        const keys = [50, 68, 34, 50];
        const start = performance.now();
        const step = (now: number) => {
          if (drag.current) return;
          const t = Math.min(1, (now - start) / 1800);
          const seg = Math.min(keys.length - 2, Math.floor(t * (keys.length - 1)));
          const k = t * (keys.length - 1) - seg;
          const e2 = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
          setX(keys[seg] + (keys[seg + 1] - keys[seg]) * e2);
          if (t < 1) requestAnimationFrame(step);
        };
        setTimeout(() => requestAnimationFrame(step), 300);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const d = demos[di];
  return (
    <div className="cp">
      <div className="fx-bar">
        <span className="s-mono s-dim">{copy.tryOn}</span>
        <div className="fx-chips" role="radiogroup" aria-label={copy.tryOn}>
          {demos.map((m, i) => (
            <button key={m.id} type="button" role="radio" aria-checked={i === di} className="fx-chip" onClick={() => setDi(i)}>
              {m.chip}
            </button>
          ))}
        </div>
      </div>

      <div className="fx-window">
        <div className="fx-chrome" aria-hidden="true">
          <i />
          <i />
          <i />
          <span className="fx-url">
            <span className="fx-lock" />
            {d.url}
          </span>
        </div>
        <div
          ref={stage}
          className="cp-stage"
          style={{ "--x": `${x}%` } as React.CSSProperties}
          onPointerDown={(e) => {
            drag.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            at(e.clientX);
          }}
          onPointerMove={(e) => drag.current && at(e.clientX)}
          onPointerUp={() => (drag.current = false)}
          onPointerCancel={() => (drag.current = false)}
        >
          <BeforeSite d={d} />
          <div className="cp-after">
            <AfterSite d={d} />
          </div>
          <span className="cp-tag cp-tag-l s-mono">{copy.before}</span>
          <span className="cp-tag cp-tag-r s-mono">{copy.after}</span>
          <span className="cp-line" aria-hidden="true">
            <span className="cp-knob">
              <svg viewBox="0 0 24 24">
                <path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </span>
          <input className="cp-range" type="range" min={0} max={100} step={1} value={Math.round(x)} onChange={(e) => setX(Number(e.target.value))} aria-label={copy.label} />
        </div>
      </div>

      <div className="fx-actions">
        <p className="cp-cap">{copy.caption}</p>
        <Link href={cta} className="s-btn" transitionTypes={["page"]}>
          {copy.cta} <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
