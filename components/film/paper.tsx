"use client";

import { SmoothScroll } from "@/components/smooth-scroll";
import { smooth, sun } from "@/components/sky/timeline";
import sky from "@/components/sky/sky.module.css";
import css from "./pages.module.css";
import { Foot } from "./foot";
import { Nav } from "./nav";
import { HOURS } from "./reel";
import { blank, useStage } from "./stage";

/** A page to read: one word on the horizon at the blue hour, then the words over a quiet sky. */
export function Paper({ title, children }: { title: string; children: React.ReactNode }) {
  const { root } = useStage((n) => {
    const s = blank(n.T), a = smooth(0, 0.8, n.y / n.h); s.light = HOURS.blue; s.sun = sun(0.5, 0.24); s.word = 0; s.up = n.y / n.h < 0.45 ? smooth(0.1, 1, n.t) : 0; s.base = 0.3; s.wide = 9.6; s.tall = 0.4; s.speed = 0.6; s.dim = 0.6;
    s.cam = [0, 2.75 + a * 1.6, 10]; s.look = [0, 1.9 + a * 5.2, 0]; return s;
  }, { words: [[`${title}.`]] });
  return (
    <div ref={root} className={`${sky.root} ${css.page} ${css.blue}`} data-tone="light">
      <SmoothScroll /><Nav />
      <main><section className={css.arrive}><h1 className={sky.w}>{title}</h1></section><div className={css.read}>{children}</div></main>
      <Foot />
    </div>
  );
}
