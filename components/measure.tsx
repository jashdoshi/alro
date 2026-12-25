"use client";

import { useEffect } from "react";

type W = Window & { clarity?: ((...a: unknown[]) => void) & { q?: unknown[] }; va?: (...a: unknown[]) => void; vaq?: unknown[] };

/** Note something a visitor did, by name. Goes nowhere unless Clarity is running. */
export const track = (what: string) => { if (typeof window !== "undefined") (window as W).clarity?.("event", what); };

/**
 * What we measure, and how little of the visitor it needs.
 * Clarity: scroll depth, clicks, heatmaps and the events above. Runs when NEXT_PUBLIC_CLARITY_ID is set, always
 * without cookies, and never for a browser that asks not to be tracked.
 * Vercel: page views, no cookies. Runs only where Vercel hosts the site.
 */
export function Measure({ clarity, vercel }: { clarity?: string; vercel: boolean }) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    const w = window as W, n = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (n.globalPrivacyControl || n.doNotTrack === "1") return;
    const add = (src: string) => { const s = document.createElement("script"); s.async = true; s.src = src; document.head.append(s); };
    if (vercel) { w.va = w.va ?? ((...a) => { (w.vaq = w.vaq ?? []).push(a); }); add("/_vercel/insights/script.js"); }
    if (clarity && !w.clarity) {
      // the queue Clarity's own snippet makes: it wants the raw arguments
      const c: NonNullable<W["clarity"]> = function () { (c.q = c.q ?? []).push(arguments); };
      w.clarity = c;
      c("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
      add(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`);
    }
  }, [clarity, vercel]);
  return null;
}
