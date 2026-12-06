"use client";

import { useEffect } from "react";

/**
 * One driver for every scroll effect on /v4.
 * [data-reveal] gets .in once it enters the viewport.
 * [data-fx] gets --p: 0 as its top meets the bottom of the screen, 1 as its bottom leaves the top.
 * Sticky sections use [data-fx="pin"], where --p runs 0–1 across the pinned stretch only.
 * Pinned sections with data-steps="n" also get data-i (the current step) and data-live while pinned.
 */
export function ScrollFx() {
  useEffect(() => {
    const reveal = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          reveal.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));

    const fx = [...document.querySelectorAll<HTMLElement>("[data-fx]")];
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = innerHeight;
      for (const el of fx) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        const p = el.dataset.fx === "pin" ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
        const c = Math.min(1, Math.max(0, p));
        el.style.setProperty("--p", c.toFixed(4));
        const steps = Number(el.dataset.steps);
        if (!steps) continue;
        const i = String(Math.min(steps - 1, Math.floor(c * steps)));
        if (el.dataset.i !== i) {
          el.dataset.i = i;
          el.style.setProperty("--i", i);
        }
        el.toggleAttribute("data-live", p > 0 && p < 1);
      }
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      reveal.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
