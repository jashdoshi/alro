"use client";

import Image from "next/image";
import Link from "next/link";
import { SmoothScroll } from "@/components/smooth-scroll";
import { track } from "@/components/measure";
import { site, type Project } from "@/content/site";
import type { Light, V3 } from "@/components/sky/engine";
import { blend, smooth, sun } from "@/components/sky/timeline";
import sky from "@/components/sky/sky.module.css";
import css from "./pages.module.css";
import { Foot } from "./foot";
import { Nav } from "./nav";
import { PLACES } from "./reel";
import { blank, useStage } from "./stage";

const ORDER = ["coachivaa", "araaha", "dheer", "peakform", "jash", "sumedh"];
const place = (slug: string) => PLACES[Math.max(0, ORDER.indexOf(slug))];
const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const low = (l: Light, up: number): Light => { const m = (c: V3, v: number): V3 => { const q = v + (1 - v) * up; return [c[0] * q, c[1] * q, c[2] * q]; }; return { ...l, zen: m(l.zen, 0.60), hor: m(l.hor, 0.74), lit: m(l.lit, 0.72), shade: m(l.shade, 0.62) }; };

/** One project, in its own weather: its name on the horizon, its screen coming down, the story, then into the next one. */
export function Case({ pr, next }: { pr: Project; next: Project }) {
  const here = place(pr.slug), there = place(next.slug), parts = pr.name.split(" ");
  const { root, leave } = useStage((n) => {
    const s = blank(n.T), T = n.T, a = n.y / n.h, end = n.box("next"), g = smooth(-0.95, -0.15, (n.y - end.top) / n.h), land = smooth(0.35, 0.75, a), story = smooth(1.25, 1.9, a) * (1 - g);
    s.light = blend(here.ink ? low(here.light, land) : here.light, there.light, g); // in a white place the lights come up once its name has been read
    s.ink = g > 0.5 ? there.ink : here.ink; s.sun = sun(g > 0.5 ? -0.5 : 0.5, here.el + (there.el - here.el) * g); s.flock = 1 - story * 0.75; s.z = 2.2; s.speed = 0.9 + (1 - smooth(0, 1.6, n.t)) * 4;
    const first = g < 0.5; s.lead = first ? 0 : 1; s.leadUp = first ? (a > 0.42 && story < 0.6 ? 1 : 0) : 1; s.side = 1;
    s.word = T && parts.length > 1 ? 1 : 0; s.base = 0.1; s.wide = 10.6; s.z = 2.2; s.tall = 0.42; s.up = a < 0.36 && first ? smooth(0.2, 1.3, n.t) : 0; s.dim = s.ink ? 0 : 0.7;
    const arrive = 1 - Math.pow(1 - Math.min(1, n.t / 2.6), 3);
    s.cam = mix3(mix3([T ? 1 : 5, 4.6, T ? 17 : 16], [0, 2.6, 10], arrive), [T ? 0 : -0.7, 2.85, 9.7], land); s.look = mix3([0, T ? 1.7 : 1.9, 0], [T ? 0 : -1.5, 2.25, 0], land);
    s.cam[1] += story * 2.6; s.look[1] += story * 3.4; s.cam = mix3(s.cam, [T ? 0 : -0.7, 2.85, 9.7], g); s.look = mix3(s.look, [T ? 0 : -1.5, 2.25, 0], g);
    if (n.away > 0 && g > 0.5) { const l = n.lead(s), q = Math.pow(Math.min(1, n.away / 0.85), 2.2); s.cam = mix3(s.cam, [l[0], l[1] + 0.05, l[2] + 1.5], q); s.look = mix3(s.look, [l[0], l[1], l[2] - 3], Math.min(1, q * 1.6)); s.hand = 1 - q; }
    return s;
  }, { words: [[`${pr.name}.`], [parts[0], `${parts.slice(1).join(" ")}.`]], shots: [{ src: pr.shots[0], owner: 0 }, { src: next.shots[0], owner: 1, once: true }, ...pr.shots.slice(1).map((src) => ({ src, owner: 0 }))] });

  return (
    <div ref={root} className={`${sky.root} ${css.page}`} data-tone={here.ink ? "ink" : "light"}>
      <SmoothScroll /><Nav />
      <main>
        <section className={css.arrive}>
          <h1 className={sky.w}>{pr.name}</h1>
          <div className={css.under}><p>{pr.kind}{pr.tag ? `. ${pr.tag}.` : "."}</p>{pr.result ? <p>{pr.result}</p> : null}</div>
        </section>
        <section className={css.screen}><p>{pr.summary}</p>{pr.href ? <a className={sky.btn} href={pr.href} target="_blank" rel="noopener" onClick={() => track(`visit ${pr.slug}`)}>Visit the site</a> : null}</section>
        <section className={css.story} data-at="story">
          {pr.quote ? <blockquote><p>{`\u201c${pr.quote.text}\u201d`}</p><footer>{pr.quote.by}</footer></blockquote> : null}
          <div className={css.did}><h2>What we made</h2><ul>{pr.services.map((x) => <li key={x}>{x}</li>)}</ul></div>
          {pr.shots.map((src, k) => <figure key={src} data-odd={k % 2 ? "" : undefined}><Image src={src} alt={k === 0 ? pr.alt : `${pr.name}, screen ${k + 1}`} width={1280} height={800} sizes="(max-width: 800px) 100vw, 82vw" /></figure>)}
        </section>
        <section className={css.next} data-at="next">
          <a href={`/work/${next.slug}`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); leave.current(`/work/${next.slug}`, 860); }}><span>Next</span><b>{next.name}</b></a>
          <p>Or start yours. <a href={site.booking} target="_blank" rel="noopener" onClick={() => track("book a call")}>Book a call</a> or <Link href="/teardown">get a free teardown</Link>.</p>
        </section>
      </main>
      <Foot />
    </div>
  );
}
