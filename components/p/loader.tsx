"use client";

import { useEffect, useState } from "react";
import { Wordmark } from "@/components/p/marks";
import { setSound, onSound, soundOn, whoosh, tick, scrollSpeed, pauseForHidden } from "@/components/p/sound";

/**
 * Lilac, the mark and one line, then the choice: come in with sound or without. The choice
 * opens the scene from the middle, a white blot spreading until the room shows through.
 */
export function Loader() {
  const [state, setState] = useState<"wait" | "gate" | "open" | "gone">("wait");

  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const el = performance.now() - t0;
      const load = Number(getComputedStyle(document.documentElement).getPropertyValue("--load") || 0);
      // no gate: once the first frame is in, straight into the sky, sound off (the bar has its toggle)
      if ((load >= 0.6 && el > 700) || el > 3500) {
        enter(false);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  function enter(withSound: boolean) {
    setSound(withSound);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setState("open");
    document.documentElement.classList.add("entered");
    setTimeout(() => document.documentElement.classList.add("ready"), still ? 0 : 500);
    setTimeout(() => setState("gone"), still ? 50 : 1900);
  }

  if (state === "gone") return null;
  return (
    <div className={`loader is-${state}`}>
      <div className="loader-box">
        <Wordmark className="loader-mark" />
        <p className="loader-tag">Digital experiences for what&rsquo;s next.</p>
      </div>
      <div className="gate" hidden aria-hidden="true">
        <button type="button" className="gate-on" onClick={() => enter(true)} tabIndex={state === "gate" ? 0 : -1}>
          <SpeakerIcon on /> Enter with audio
        </button>
        <button type="button" className="gate-off" onClick={() => enter(false)} tabIndex={state === "gate" ? 0 : -1}>
          <SpeakerIcon /> Enter without audio
        </button>
      </div>
    </div>
  );
}

function SpeakerIcon({ on = false }: { on?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8v4h3l4 3V5L6 8H3z" />
      {on ? <path d="M13 7.5a3.5 3.5 0 0 1 0 5M15.5 5a7 7 0 0 1 0 10" /> : <path d="M13.5 8l4 4M17.5 8l-4 4" />}
    </svg>
  );
}

/** Bars that dance while the score plays; a press turns it off or on. Also wires the page's own sounds. */
export function SoundToggle() {
  const [v, setV] = useState(false);
  useEffect(() => {
    setV(soundOn());
    const off = onSound(setV);
    // a tick under links and buttons, a whoosh when the scene turns, the filter opening with speed
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest("a, button");
      if (t && !t.contains(e.relatedTarget as Node)) tick();
    };
    const turn = () => whoosh();
    let y = scrollY, t = performance.now();
    const onScroll = () => {
      const now = performance.now();
      scrollSpeed(((scrollY - y) / Math.max(now - t, 8)) * 1000);
      y = scrollY;
      t = now;
    };
    const vis = () => pauseForHidden(document.hidden);
    document.addEventListener("pointerover", over);
    addEventListener("alro:turn", turn);
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", vis);
    return () => {
      off();
      document.removeEventListener("pointerover", over);
      removeEventListener("alro:turn", turn);
      removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);
  return (
    <button type="button" className={`sound${v ? " is-on" : ""}`} aria-pressed={v} aria-label={v ? "Turn sound off" : "Turn sound on"} onClick={() => setSound(!v)}>
      <i /><i /><i /><i />
    </button>
  );
}
