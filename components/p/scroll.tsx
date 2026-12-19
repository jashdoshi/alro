"use client";

import { useEffect } from "react";
import { box } from "@/components/p/layout";

/**
 * Writes each pinned section's progress into --p (0 at pin, 1 at release) and, where a
 * section has data-steps, the current step into data-step. Also hides the nav on the way
 * down and brings it back on the way up.
 */
export function ScrollVars() {
  useEffect(() => {
    let raf = 0;
    let lastY = scrollY;
    const els = () => Array.from(document.querySelectorAll<HTMLElement>("[data-p]"));
    let list = els();
    const nav = document.querySelector<HTMLElement>(".nav");

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const vh = innerHeight;
      const sy = scrollY;
      for (const el of list) {
        const b = box(el);
        const r = { top: b.top - sy, bottom: b.top - sy + b.height, height: b.height };
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const p = el.dataset.p === "pass"
          ? Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1)
          : Math.min(Math.max(-r.top / Math.max(r.height - vh, 1), 0), 1);
        const ps = p.toFixed(4);
        if (el.style.getPropertyValue("--p") !== ps) el.style.setProperty("--p", ps);
        const n = Number(el.dataset.steps);
        if (n) {
          const s = String(Math.min(n - 1, Math.floor(p * n)));
          if (el.dataset.step !== s) el.dataset.step = s;
        }
      }
      const y = scrollY;
      // past the first screen the bar keeps out of the way unless you head back up
      if (nav) {
        // the intro has its own bar; the white one waits until the room has blown away
        const intro = document.querySelector<HTMLElement>(".intro");
        const isIntro = !!intro && y < box(intro).height - innerHeight * 0.5;
        if (nav.classList.contains("is-intro") !== isIntro) nav.classList.toggle("is-intro", isIntro);
        if (y < innerHeight * 0.4) nav.classList.remove("is-up");
        else if (y - lastY > 2) nav.classList.add("is-up");
        else if (lastY - y > 24) nav.classList.remove("is-up");
        if (Math.abs(y - lastY) > 2 && (y > lastY || lastY - y > 24)) lastY = y;
      }
    };
    tick();
    let gone = false;
    const warm = async () => {
      const imgs = Array.from(document.images);
      for (const im of imgs) {
        if (gone) return;
        im.loading = "eager";
        await new Promise((r) => ("requestIdleCallback" in window ? requestIdleCallback(r, { timeout: 400 }) : setTimeout(r, 30)));
        await im.decode().catch(() => {});
      }
    };
    const warmTimer = setTimeout(warm, 2500);
    const onResize = () => (list = els());
    addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      gone = true;
      clearTimeout(warmTimer);
      removeEventListener("resize", onResize);
    };
  }, []);
  return null;
}
