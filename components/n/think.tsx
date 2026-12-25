"use client";

import { useEffect, useRef, useState } from "react";
import { box, layoutVersion } from "@/components/p/layout";

type Stage = { h: string; p: string };
type V = [number, number, number];

const clamp = (x: number) => Math.min(Math.max(x, 0), 1);
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const norm = (a: V): V => mul(a, 1 / Math.hypot(a[0], a[1], a[2]));
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * How we think, on a helix drawn as a network: two strands of black dots joined by thin lines, with
 * rungs and braces between them making a ladder of small squares and triangles, a few strays around
 * it. It runs diagonally in perspective, from far off at the top left to close and dense in the
 * bottom right corner, turning slowly on its own. The scroll turns it further and slides it along
 * its length, so new strand keeps arriving in the near corner; the words top left change stage by
 * stage. It tilts a touch towards the pointer, the nodes near the pointer darken and part, and a
 * press sends a pulse running down the strand.
 */
export function Think({ stages }: { stages: Stage[] }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const canvas = cv.current!;
    const x = canvas.getContext("2d")!;
    const section = canvas.closest<HTMLElement>("section")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = stages.length;
    let W = 0, H = 0, dpr = 1, ver = -1, raf = 0, prev = 0, shown = -1;
    let rot = 0, slide = 0, tiltX = 0, tiltY = 0, px = -1e4, py = -1e4;
    const pulses: number[] = [];

    // the axis: from far up and to the left down to close in the bottom right corner
    const P0: V = [-4.2, 3.0, -17], P1: V = [2.6, -2.3, -2.4];
    const L = Math.hypot(...sub(P1, P0));
    const dir = norm(sub(P1, P0));
    const u = norm(cross(dir, [0, 1, 0]));
    const v = norm(cross(u, dir));
    const R = 0.62, ds = 0.34, twist = 0.55;
    // a seeded random, so the strand is the same every visit
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const K = Math.ceil((L + 9) / ds);
    const jit: V[] = [], jitB: V[] = [];
    for (let k = 0; k < K; k++) {
      jit.push([(rnd() - 0.5) * 0.16, (rnd() - 0.5) * 0.16, (rnd() - 0.5) * 0.16]);
      jitB.push([(rnd() - 0.5) * 0.16, (rnd() - 0.5) * 0.16, (rnd() - 0.5) * 0.16]);
    }
    const strays: { s: number; a: number; r: number }[] = [];
    for (let i = 0; i < 70; i++) strays.push({ s: rnd() * (L + 9) - 4, a: rnd() * Math.PI * 2, r: R * (1.5 + rnd() * 2.2) });

    const size = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      dpr = Math.min(devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ver = layoutVersion();
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
    };
    const onLeave = () => (px = py = -1e4);
    const onDown = () => {
      if (!still) pulses.push(0);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (ver !== layoutVersion()) size();
      const sb = box(section);
      if (sb.top + sb.height < scrollY || sb.top > scrollY + innerHeight) {
        prev = now;
        return;
      }
      const dt = prev ? Math.min((now - prev) / 1000, 0.05) : 0.016;
      prev = now;

      const p = clamp(Number(section.style.getPropertyValue("--p") || 0));
      const k = Math.min(n - 1, Math.floor(p * n));
      if (k !== shown) {
        shown = k;
        setOn(k);
      }
      // turned by its own slow drift and by the scroll, and slid along its length by the scroll
      const wantRot = p * Math.PI * 1.5 + (still ? 0 : now / 1000) * 0.22;
      const wantSlide = p * 6;
      rot = still ? wantRot : rot + (wantRot - rot) * 0.1;
      slide = still ? wantSlide : slide + (wantSlide - slide) * 0.1;
      const tx = px > -1e3 ? (py / H - 0.5) * 0.12 : 0, ty = px > -1e3 ? (px / W - 0.5) * 0.16 : 0;
      tiltX += (tx - tiltX) * 0.05;
      tiltY += (ty - tiltY) * 0.05;
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i] += dt * 9;
        if (pulses[i] > L + 6) pulses.splice(i, 1);
      }

      // the world turned a little towards the pointer, about the middle of the axis
      const mid = mul(add(P0, P1), 0.5);
      const cX = Math.cos(tiltX), sX = Math.sin(tiltX), cY = Math.cos(tiltY), sY = Math.sin(tiltY);
      const f = H * 1.15, cx = W * 0.52, cy = H * 0.5;
      const project = (w: V) => {
        let [a, b, c] = sub(w, mid);
        [b, c] = [b * cX - c * sX, b * sX + c * cX];
        [a, c] = [a * cY + c * sY, -a * sY + c * cY];
        a += mid[0];
        b += mid[1];
        c += mid[2];
        if (c > -0.6) return null;
        const z = -c;
        return { x: cx + (a / z) * f, y: cy - (b / z) * f, z };
      };
      // a point on the helix: s along the axis (slid), round it by angle
      const at = (s: number, ang: number, r: number, j?: V): V => {
        const c = add(P0, mul(dir, s - 4));
        const base = add(add(c, mul(u, Math.cos(ang) * r)), mul(v, Math.sin(ang) * r));
        return j ? add(base, j) : base;
      };
      const step0 = Math.floor(slide / ds);

      type Pt = { x: number; y: number; z: number; s: number } | null;
      const A: Pt[] = [], B: Pt[] = [];
      for (let i = 0; i < K; i++) {
        const s = i * ds;
        const ang = (i + step0) * ds * twist * 2.4 + rot;
        const ja = jit[(i + step0) % K], jb = jitB[(i + step0) % K];
        // the strand slides along its length: whole steps by reindexing, the rest by moving the nodes
        const sf = s - (slide - step0 * ds);
        const pa = project(at(sf, ang, R, ja)), pb = project(at(sf, ang + Math.PI, R, jb));
        A.push(pa && { ...pa, s: sf });
        B.push(pb && { ...pb, s: sf });
      }

      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, W, H);
      // nearer is darker and heavier; far off it thins to nothing
      const ink = (z: number) => clamp((18 - z) / 15);
      const line = (a: Pt, b: Pt, w: number) => {
        if (!a || !b) return;
        const z = (a.z + b.z) / 2;
        const k2 = ink(z);
        if (k2 <= 0.01) return;
        x.strokeStyle = `rgba(16, 16, 18, ${(0.1 + k2 * 0.32) * w})`;
        x.lineWidth = 0.6 + (1 - Math.min(z, 16) / 16) * 0.9;
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(b.x, b.y);
        x.stroke();
      };
      for (let i = 0; i < K - 1; i++) {
        line(A[i], A[i + 1], 1);
        line(B[i], B[i + 1], 1);
        if (i % 2 === 0) line(A[i], B[i], 0.8);
        if (i % 2 === 0) line(A[i], B[i + 1], 0.45);
        if (i % 3 === 1) line(A[i], A[i + 2], 0.3);
      }
      // strays, each tied back to the nearest node of the strand
      const sp: Pt[] = strays.map((st) => {
        const span = L + 9;
        const ss = (((st.s - slide) % span) + span) % span;
        const q = project(at(ss, st.a + rot * 0.6, st.r));
        return q && { ...q, s: ss };
      });
      sp.forEach((q) => {
        if (!q) return;
        const i = Math.max(0, Math.min(K - 1, Math.round(q.s / ds)));
        // tied back only when the strand is close by on screen, so no thread cuts across the page
        for (const t of [A[i], B[i]]) {
          if (t && Math.hypot(t.x - q.x, t.y - q.y) < Math.max(60, 260 / q.z)) line(q, t, 0.5);
        }
      });

      // the dots, drawn last; near the pointer or a passing pulse they grow and darken, and part
      const dot = (q: Pt) => {
        if (!q) return;
        const k2 = ink(q.z);
        if (k2 <= 0.01) return;
        let r = 0.8 + (1 - Math.min(q.z, 16) / 16) * 3.2;
        let ox = 0, oy = 0, hot = 0;
        if (px > -1e3) {
          const dx = q.x - px, dy = q.y - py, d = Math.hypot(dx, dy);
          if (d < 120) {
            hot = 1 - d / 120;
            ox = (dx / (d || 1)) * hot * 12;
            oy = (dy / (d || 1)) * hot * 12;
          }
        }
        for (const pl of pulses) hot = Math.max(hot, 1 - Math.min(1, Math.abs(q.s - pl) / 0.9));
        r *= 1 + hot * 0.9;
        x.fillStyle = `rgba(10, 10, 12, ${Math.min(1, 0.25 + k2 * 0.75 + hot * 0.3)})`;
        x.beginPath();
        x.arc(q.x + ox, q.y + oy, r, 0, Math.PI * 2);
        x.fill();
      };
      A.forEach(dot);
      B.forEach(dot);
      sp.forEach(dot);
    };

    document.fonts.ready.then(size);
    size();
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [stages]);

  return (
    <>
      <canvas ref={cv} className="hx-net" aria-hidden="true" />
      <div className="hx-words">
        {stages.map((s, i) => (
          <div key={s.h} className={`hx-stage${i === on ? " is-on" : ""}`} aria-hidden={i !== on}>
            <p className="hx-label">How we think &middot; {i + 1} of {stages.length}</p>
            <h3 className="hx-h">{s.h}.</h3>
            <p className="hx-p">{s.p}</p>
          </div>
        ))}
      </div>
    </>
  );
}
