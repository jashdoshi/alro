"use client";

import { useEffect, useRef } from "react";
import { LOGO_D, LOGO_VIEWBOX } from "@/lib/logo-paths";

const TOTAL = 2500; // ms until the overlay lets go
const JUMP = 1500; // ms at which the warp reaches full speed

/** Tells the page the warp has cleared, so the hero and the product can play their entrance. */
function release() {
  document.documentElement.classList.add("pl-ended");
  window.dispatchEvent(new Event("alro:ready"));
}

/**
 * Opening animation, once per session: a starfield rushes toward you, jumps to
 * light speed, and the alro wordmark draws itself in the middle. Drawn in the
 * site theme's ink on its ground. Click or any key skips it. Reduced motion never sees it.
 */
export function Loader() {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const canvas = cv.current;
    if (!el || !canvas) return;
    let released = false;
    const done = () => {
      el.classList.add("pl-done");
      if (!released) {
        released = true;
        release();
      }
      try {
        sessionStorage.setItem("alro-pl", "1");
      } catch {}
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("pl-skip")) return done();

    const ctx = canvas.getContext("2d");
    if (!ctx) return done();
    let w = 0,
      h = 0,
      raf = 0;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener("resize", resize);

    // canvas needs raw channels: ink and ground for the current theme
    const dark = document.documentElement.dataset.theme === "dark";
    const bg = dark ? "10,10,10" : "255,255,255";
    const ink = dark ? "245,245,245" : "10,10,10";

    const DEPTH = 1000;
    const count = w < 640 ? 300 : 640;
    const stars = Array.from({ length: count }, () => {
      const a = Math.random() * Math.PI * 2;
      // keep the centre clear so the wordmark reads
      const r = 0.08 + Math.pow(Math.random(), 0.7) * 1.2;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: Math.random() * DEPTH };
    });

    const t0 = performance.now();
    let last = t0;
    const frame = (now: number) => {
      const t = now - t0;
      const dt = Math.min(48, now - last);
      last = now;
      const k = Math.min(1, t / JUMP);
      const speed = 0.8 + Math.pow(k, 3) * 52; // slow drift, then the jump
      const fade = t > JUMP ? Math.max(0, 1 - (t - JUMP) / (TOTAL - JUMP - 200)) : 1;
      const cx = w / 2,
        cy = h / 2,
        scale = Math.max(w, h) * 0.55;

      // motion-blur trail on the ground
      ctx.fillStyle = `rgba(${bg},0.34)`;
      ctx.fillRect(0, 0, w, h);
      // the tunnel: a faint glow that opens up as the speed builds
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * (0.25 + k * 0.45));
      glow.addColorStop(0, `rgba(${ink},${0.06 * k * fade})`);
      glow.addColorStop(0.55, `rgba(${ink},${0.03 * k * fade})`);
      glow.addColorStop(1, `rgba(${bg},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      ctx.lineCap = "round";
      for (const s of stars) {
        const pz = s.z;
        s.z -= speed * (dt / 16);
        if (s.z < 1) {
          s.z = DEPTH;
          continue;
        }
        const x1 = cx + (s.x / pz) * scale * 40,
          y1 = cy + (s.y / pz) * scale * 40;
        const x2 = cx + (s.x / s.z) * scale * 40,
          y2 = cy + (s.y / s.z) * scale * 40;
        const near = 1 - s.z / DEPTH;
        const a = (0.15 + near * 0.85) * fade;
        ctx.strokeStyle = `rgba(${ink},${a * 0.5})`;
        ctx.lineWidth = 0.6 + near * 1.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      if (t >= TOTAL) return done();
      raf = requestAnimationFrame(frame);
    };
    ctx.fillStyle = `rgb(${bg})`;
    ctx.fillRect(0, 0, w, h);
    raf = requestAnimationFrame(frame);

    const skip = () => {
      cancelAnimationFrame(raf);
      done();
    };
    el.addEventListener("click", skip);
    addEventListener("keydown", skip, { once: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("keydown", skip);
    };
  }, []);

  return (
    <div ref={root} className="pl" aria-hidden="true">
      <canvas ref={cv} />
      <svg viewBox={LOGO_VIEWBOX}>
        <path fillRule="evenodd" d={LOGO_D} pathLength={1} />
      </svg>
    </div>
  );
}
