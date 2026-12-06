"use client";

import { useEffect, useRef, useState } from "react";
import type { Story } from "./story";
import { crinkle, wake } from "./paper-sound";

type Print = { id: string; chip: string; before: string; after: string };

/**
 * Pins the paper scene for the length of its section and feeds it scroll progress.
 * The scene loads once the page is idle; the words around it are server-rendered and come first.
 * Also owns the two controls that live on the paper: which business is printed on it, and sound.
 */
export function StoryStage({ prints, fan, pick }: { prints: Print[]; fan: string[]; pick: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const story = useRef<Story | null>(null);
  const sound = useRef(false);
  const [ready, setReady] = useState(false);
  const [pi, setPi] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const canvas = ref.current!;
    const section = canvas.closest("section")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    let last = 0;
    const progress = () => {
      const r = section.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    };
    const onScroll = () => {
      const p = progress();
      story.current?.setProgress(p);
      // the paper only rustles while it is being handled: unfolding and smoothing
      if (sound.current && p > 0.04 && p < 0.64) {
        const v = Math.min(1, Math.abs(p - last) * 60);
        for (let i = 0; i < Math.round(v * 4); i++) setTimeout(() => crinkle(v), i * 18);
      }
      last = p;
    };
    const io = new IntersectionObserver(([e]) => story.current?.setActive(e.isIntersecting));
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 120));
    idle(() =>
      import("./story")
        .then(({ createStory }) => {
          if (gone) return;
          story.current = createStory(canvas, { before: prints[0].before, after: prints[0].after, fan }, { reduced });
          story.current.setProgress(progress());
          io.observe(section);
          addEventListener("scroll", onScroll, { passive: true });
          setReady(true);
        })
        .catch(() => {}),
    );
    return () => {
      gone = true;
      io.disconnect();
      removeEventListener("scroll", onScroll);
      story.current?.dispose();
      story.current = null;
    };
  }, [prints, fan]);

  const choose = (i: number) => {
    setPi(i);
    story.current?.setPrint(prints[i].before, prints[i].after);
    if (sound.current) for (let k = 0; k < 6; k++) setTimeout(() => crinkle(0.8), k * 22);
  };

  const toggle = () => {
    const next = !on;
    if (next) wake();
    sound.current = next;
    setOn(next);
  };

  return (
    <>
      <canvas ref={ref} className={`st-canvas ${ready ? "is-ready" : ""}`} aria-hidden="true" />
      <div className="st-pick" role="radiogroup" aria-label={pick}>
        <span className="s-mono">{pick}</span>
        {prints.map((x, i) => (
          <button key={x.id} type="button" role="radio" aria-checked={i === pi} onClick={() => choose(i)}>
            {x.chip}
          </button>
        ))}
      </div>
      <button type="button" className={`st-sound ${on ? "is-on" : ""}`} aria-pressed={on} onClick={toggle}>
        <span className="st-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="s-mono">Sound {on ? "on" : "off"}</span>
      </button>
    </>
  );
}
