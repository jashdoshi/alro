"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/** Weighted scrolling, so the scene reads as one continuous move. Off under reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.075, wheelMultiplier: 0.9, anchors: { offset: 0 } });
    return () => lenis.destroy();
  }, []);
  return null;
}
