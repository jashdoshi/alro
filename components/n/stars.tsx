"use client";

import { useEffect, useRef } from "react";
import { box } from "@/components/p/layout";

const clamp = (x: number) => Math.min(Math.max(x, 0), 1);

/**
 * The night sky every dark room sits on: stars in 3D, drifting towards you with perspective, each
 * twinkling at its own rate, leaning away from the pointer. Scrolling quickens the flight, and the
 * faster it goes the more each star streaks, so a hard scroll reads as a jump to light speed and a
 * still page as deep space. It draws nothing while a light room or the first room covers the screen.
 */
export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const x = cv.getContext("2d", { alpha: false })!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const N = innerWidth < 760 ? 420 : 900;
    // each star: where it is across (-1..1, wider than the screen), how far away (0..1), how it twinkles
    const sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N), ph = new Float32Array(N), sp = new Float32Array(N), big = new Float32Array(N);
    const px = new Float32Array(N), py = new Float32Array(N);
    const seed = (i: number) => {
      sx[i] = (Math.random() * 2 - 1) * 1.6;
      sy[i] = (Math.random() * 2 - 1) * 1.6;
      ph[i] = Math.random() * 6.28;
      sp[i] = 0.6 + Math.random() * 2.2;
      big[i] = Math.random() < 0.08 ? 1.8 : 1;
    };
    for (let i = 0; i < N; i++) {
      seed(i);
      sz[i] = Math.random();
      px[i] = py[i] = NaN;
    }
    let W = 0, H = 0, dpr = 1, raf = 0, prev = 0, lastY = scrollY, warp = 0, mx = 0, my = 0, lx = 0, ly = 0;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = innerWidth;
      H = innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
    };
    size();
    addEventListener("resize", size);
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / W - 0.5;
      my = e.clientY / H - 0.5;
    };
    addEventListener("pointermove", onMove, { passive: true });
    const intro = document.querySelector<HTMLElement>(".intro");
    const days = Array.from(document.querySelectorAll<HTMLElement>("[data-day]"));

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 0.016;
      prev = now;
      const y = scrollY;
      // nothing to see while the first room or a light room fills the screen
      if (intro) {
        const b = box(intro);
        if (y < b.top + b.height - innerHeight * 2.4) return;
      }
      for (const d of days) {
        const b = box(d);
        if (y >= b.top && y + innerHeight <= b.top + b.height) return;
      }
      // the flight: a slow drift, quickened by the scroll
      const v = Math.abs(y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      warp += (clamp(v / 4000) - warp) * 0.08;
      const speed = still ? 0 : 0.05 + warp * 1.6;
      lx += (mx - lx) * 0.04;
      ly += (my - ly) * 0.04;
      const cx = W / 2 - lx * 40, cy = H / 2 - ly * 30;
      const f = Math.max(W, H) * 0.55;
      const t = now / 1000;

      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.fillStyle = "#050506";
      x.fillRect(0, 0, W, H);
      x.lineCap = "round";
      for (let i = 0; i < N; i++) {
        sz[i] -= speed * dt * 0.35;
        if (sz[i] <= 0.02) {
          seed(i);
          sz[i] = 1;
          px[i] = py[i] = NaN;
        }
        const z = sz[i];
        const X = cx + (sx[i] / z) * f * 0.5, Y = cy + (sy[i] / z) * f * 0.5;
        if (X < -40 || X > W + 40 || Y < -40 || Y > H + 40) {
          px[i] = py[i] = NaN;
          continue;
        }
        // nearer is bigger and brighter; far ones fade in from nothing so none pop into being
        const near = 1 - z;
        const tw = still ? 1 : 0.72 + 0.28 * Math.sin(t * sp[i] + ph[i]);
        const a = clamp(near * 1.6) * tw * clamp((1 - z) / 0.12);
        const r = (0.35 + near * 1.6) * big[i];
        if (!Number.isNaN(px[i]) && warp > 0.08) {
          // the streak: from where it was to where it is, longer and brighter the faster we go
          x.strokeStyle = `rgba(235, 238, 255, ${(a * Math.min(1, warp * 1.4)).toFixed(3)})`;
          x.lineWidth = r * 1.4;
          x.beginPath();
          x.moveTo(px[i], py[i]);
          x.lineTo(X, Y);
          x.stroke();
        }
        x.fillStyle = `rgba(240, 242, 255, ${a.toFixed(3)})`;
        x.beginPath();
        x.arc(X, Y, r, 0, Math.PI * 2);
        x.fill();
        px[i] = X;
        py[i] = Y;
      }
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className="stars" aria-hidden="true" />;
}
