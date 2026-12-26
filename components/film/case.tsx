"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Rests } from "./rests";
import { SmoothScroll } from "@/components/smooth-scroll";
import { track } from "@/components/measure";
import { site, type Project } from "@/content/site";
import { stories, type Chapter, type Story } from "@/content/stories";
import sky from "@/components/sky/sky.module.css";
import css from "./case.module.css";
import { Foot } from "./foot";
import { Nav } from "./nav";
import { calm, seg, useScene } from "./scene";
import { SetPiece } from "./sets";
import { Loop, small } from "./worlds";

/* One project, told properly, in its own world: its colours, its typeface, its light. Nothing from anybody else's project
   is ever on this page. The next one is a name and a colour until you go there. */

const words = (s: string) => s.split(" ");

/** A headline that comes up a word at a time when it is reached. */
function Rise({ children, as: As = "h2", className = "" }: { children: string; as?: "h2" | "h3" | "p"; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { const el = ref.current!, o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.on = ""; o.disconnect(); } }, { rootMargin: "0px 0px -14% 0px" }); o.observe(el); return () => o.disconnect(); }, []);
  return <As ref={ref} className={`${css.rise} ${className}`}>{words(children).map((w, i) => <span key={i}><span style={{ "--i": i } as React.CSSProperties}>{w}</span>{" "}</span>)}</As>;
}

/** The whole screen is their site. Then you step back from it. */
function Opening({ pr, st }: { pr: Project; st: Story }) {
  const [src, setSrc] = useState<string>(), [from, setFrom] = useState(0);
  useEffect(() => { const own = !small() && st.open; setSrc(`/films/${own || pr.key + (small() ? "-m" : "")}`); try { const s = JSON.parse(sessionStorage.getItem("alro-film") ?? "null"); if (s?.slug === pr.slug && !own) setFrom(s.t); sessionStorage.removeItem("alro-film"); } catch {} }, [pr, st]);
  const ref = useScene<HTMLElement>(({ p, el }) => { el.style.setProperty("--q", seg(p, 0.06, 0.72).toFixed(4)); });
  return (
    <section ref={ref} className={css.open} data-ink={st.theme.ink ? "ink" : "light"}>
      <Rests at={[0.86]} />
      <div className={css.pin}>
        <div className={css.film} style={{ "--poster": `url(/films/${st.open ?? pr.key}.jpg)`, "--posterm": `url(/films/${pr.key}-m.jpg)` } as React.CSSProperties}>{src ? <Loop src={src} from={from} alt={pr.alt} eager /> : null}</div>
        <div className={css.title}><h1 className={css.face}>{pr.name.split(" ").slice(0, -1).map((w) => `${w} `)}<span className={css.keep}>{pr.name.split(" ").at(-1)}<i aria-hidden="true" /></span></h1>
          <dl>{st.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
      </div>
    </section>
  );
}

/** What we were handed. The words light up as fast as you read them. */
function Brief({ st }: { st: Story }) {
  const list = words(st.brief), box = useRef<HTMLParagraphElement>(null);
  const ref = useScene<HTMLElement>(({ p }) => { const n = list.length, at = seg(p, 0.02, 0.86) * 0.35 + 0.65 * Math.min(1, Math.max(0, (p - 0.02) / 0.84)); [...box.current!.children].forEach((c, i) => { (c as HTMLElement).style.opacity = String(Math.min(1, Math.max(0.16, 0.16 + (at * (n + 5) - i) * 0.21))); }); });
  return (
    <section ref={ref} className={css.brief} data-ink={st.theme.ink ? "ink" : "light"}>
      <Rests at={[0.93]} />
      <Rise className={`${css.line} ${css.face}`}>{st.line}</Rise>
      <div className={css.pin2}><p ref={box}>{list.map((w, i) => <span key={i}>{w} </span>)}</p></div>
    </section>
  );
}

const Film = ({ c }: { c: Chapter }) => <figure className={css.pic} style={{ aspectRatio: c.clip.ar ?? 1.6 }}><Loop src={c.clip.src} alt={c.clip.alt} /></figure>;

/** Panels that land on top of each other, each in its own colour. */
function Panel({ c, i, bg, fg }: { c: Chapter; i: number; bg: string; fg: string }) {
  const ref = useScene<HTMLDivElement>(), light = parseInt(bg.slice(1, 3), 16) * 0.3 + parseInt(bg.slice(3, 5), 16) * 0.6 + parseInt(bg.slice(5, 7), 16) * 0.1 > 140;
  return (
    <div ref={ref} className={css.panel} data-ink={light ? "ink" : "light"} data-odd={i % 2 ? "" : undefined} style={{ "--bg": bg, "--fg": fg } as React.CSSProperties}>
      <Rests at={[0]} />
      <article><div className={css.tell}><p className={css.label}>{c.label}</p><Rise className={css.face}>{c.h}</Rise><p className={css.body}>{c.p}</p></div><Film c={c} /></article>
    </div>
  );
}

/** The picture stays while the words go by, and changes when they do. */
function Stick({ st }: { st: Story }) {
  const [on, setOn] = useState(0), list = st.chapters;
  const ref = useScene<HTMLElement>(({ el }) => { const mid = innerHeight * 0.55; let k = 0; el.querySelectorAll<HTMLElement>("[data-chap]").forEach((c, i) => { if (c.getBoundingClientRect().top < mid) k = i; }); setOn(k); });
  return (
    <section ref={ref} className={css.stick} data-ink={st.theme.ink ? "ink" : "light"}>
      <div className={css.stage}><div>{list.map((c, i) => <div key={c.label} data-on={i === on || undefined} data-past={i < on || undefined}><Loop src={c.clip.src} alt={c.clip.alt} /></div>)}</div></div>
      <div className={css.read}>{list.map((c) => <article key={c.label} data-chap><i data-rest aria-hidden="true" /><div className={css.small}><Film c={c} /></div><p className={css.label}>{c.label}</p><Rise className={css.face}>{c.h}</Rise><p className={css.body}>{c.p}</p></article>)}</div>
    </section>
  );
}

/** A walk along the sea wall, one lamp at a time. */
function Walk({ st }: { st: Story }) {
  const lane = useRef<HTMLDivElement>(null), n = st.chapters.length, [at, setAt] = useState<number[]>([]);
  // it stops where a lamp has just come on, with its words beside it
  useEffect(() => { const fit = () => { const l = lane.current!, far = l.scrollWidth - innerWidth; setAt([...l.querySelectorAll<HTMLElement>("[data-lamp]")].map((a) => { let x = 0; for (let e: HTMLElement | null = a; e && e !== l; e = e.offsetParent as HTMLElement | null) x += e.offsetLeft; return Math.min(1, Math.max(0, (x + a.offsetWidth / 2 - innerWidth * (innerWidth < 800 ? 0.5 : 0.62)) / far)); })); }; fit(); addEventListener("resize", fit); return () => removeEventListener("resize", fit); }, []);
  const ref = useScene<HTMLElement>(({ p }) => {
    const l = lane.current!, far = l.scrollWidth - innerWidth; l.style.transform = `translate3d(${(-p * far).toFixed(1)}px,0,0)`;
    l.querySelectorAll<HTMLElement>("[data-lamp]").forEach((a) => { const r = a.getBoundingClientRect(), x = (r.left + r.width / 2) / innerWidth; a.style.setProperty("--lit", seg(1 - x, 0.02, 0.36).toFixed(3)); });
  });
  return (
    <section ref={ref} className={css.walk} style={{ height: `${n * 135 + 100}svh` }} data-ink="light">
      <Rests at={at} />
      <div className={css.pin}><div className={css.wall} aria-hidden="true" />
        <div ref={lane} className={css.lane}>{st.chapters.map((c) => <article key={c.label}><div className={css.window}><Loop src={c.clip.src} alt={c.clip.alt} /></div><div className={css.under} data-lamp><i className={css.post} aria-hidden="true" /><p className={css.label}>{c.label}</p><h2 className={css.face}>{c.h}</h2><p className={css.body}>{c.p}</p></div></article>)}</div>
      </div>
    </section>
  );
}

/** The colours and the letters it is made from. */
function Kit({ st }: { st: Story }) {
  const ref = useScene<HTMLElement>();
  return (
    <section ref={ref} className={css.kit} data-ink={st.theme.ink ? "ink" : "light"}>
      <p className={`${css.glyphs} ${css.face}`} aria-hidden="true"><span>{`${st.kit.glyphs}   `.repeat(4)}</span></p>
      <div className={css.kitcopy}><Rise className={css.face}>{st.kit.h}</Rise><p className={css.body}>{st.kit.p}</p></div>
      <ul className={css.bars}>{st.kit.colours.map(([name, hex], i) => { const v = parseInt(hex.slice(1), 16), lum = ((v >> 16) & 255) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11; return <li key={hex} style={{ background: hex, color: lum > 140 ? "#10131a" : "#fff", "--i": i } as React.CSSProperties}><b>{name}</b><span>{hex}</span></li>; })}</ul>
    </section>
  );
}

/** The same site in one hand. */
function Phone({ pr, st }: { pr: Project; st: Story }) {
  const ref = useScene<HTMLElement>();
  return (
    <section ref={ref} className={css.phone} data-ink="light">
      <div className={css.kitcopy}><Rise className={css.face}>{st.phone.h}</Rise><p className={css.body}>{st.phone.p}</p></div>
      <div className={css.device}><Loop src={`/films/${pr.key}-m`} alt={`${pr.name} on a phone`} tall /></div>
    </section>
  );
}

function Numbers({ list }: { list: [string, string][] }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!, o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); if (calm()) return; const t0 = performance.now(), bs = [...el.querySelectorAll("b")]; const step = (now: number) => { let more = false; bs.forEach((b, i) => { const m = list[i][0].match(/^(\d+)(.*)$/)!, p = Math.min(1, Math.max(0, (now - t0 - i * 140) / 1300)), e = 1 - Math.pow(1 - p, 4); if (p < 1) more = true; b.textContent = `${Math.round(+m[1] * e)}${p === 1 ? m[2] : ""}`; }); if (more) requestAnimationFrame(step); }; requestAnimationFrame(step); }, { threshold: 0.3 });
    o.observe(el); return () => o.disconnect();
  }, [list]);
  return <section ref={ref} className={css.numbers} data-ink="light"><ul>{list.map(([n, l]) => <li key={l}><b className={css.face}>{n}</b><span>{l}</span></li>)}</ul></section>;
}

/** What happened next, in their words where we have them. */
function Proof({ pr, st }: { pr: Project; st: Story }) {
  const ref = useScene<HTMLElement>();
  if (!pr.quote && !pr.result) return null;
  return (
    <section ref={ref} className={css.proof} data-ink={st.theme.ink ? "ink" : "light"}>
      {pr.quote ? <blockquote><Rise as="p" className={css.face}>{`\u201c${pr.quote.text}\u201d`}</Rise><footer>{pr.quote.by}</footer></blockquote> : <Rise as="p" className={css.face}>{pr.result!}</Rise>}
    </section>
  );
}

export function Case({ pr, next }: { pr: Project; next: Pick<Project, "slug" | "name"> }) {
  const st = stories[pr.slug], to = stories[next.slug].theme, root = useRef<HTMLDivElement>(null), wipe = useRef<HTMLDivElement>(null), router = useRouter(), t = st.theme;
  // the bar at the top takes its colour from whatever is under it
  useEffect(() => {
    const el = root.current!; let raf = 0; const secs = [...el.querySelectorAll<HTMLElement>("[data-ink]")];
    const on = () => { raf = 0; let ink = secs[0]?.dataset.ink; for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= 44 && r.bottom > 44) ink = s.dataset.ink; } el.dataset.tone = ink === "ink" ? "ink" : "light"; }, ask = () => { raf ||= requestAnimationFrame(on); };
    on(); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); return () => { cancelAnimationFrame(raf); removeEventListener("scroll", ask); removeEventListener("resize", ask); };
  }, []);
  useEffect(() => { const d = document.documentElement.style; d.backgroundColor = t.bg; return () => { d.backgroundColor = ""; }; }, [t.bg]); // what shows if the page is pulled past its edge
  const leave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); const href = `/work/${next.slug}`; if (calm()) { router.push(href); return; }
    const w = wipe.current!, d = e.currentTarget.querySelector("i")!.getBoundingClientRect(); w.style.setProperty("--x0", `${d.left + d.width / 2}px`); w.style.setProperty("--y0", `${d.top + d.height / 2}px`); w.dataset.go = ""; setTimeout(() => router.push(href), 640);
  };
  return (
    <div ref={root} className={`${sky.root} ${css.case}`} data-tone={t.ink ? "ink" : "light"} data-set={st.set} style={{ "--bg": t.bg, "--fg": t.fg, "--hot": t.hot, "--second": st.kit.colours[1][1], "--face": `"${t.face}"`, "--w": t.weight, "--track": t.track, "--fs": t.size, "--ts": t.title ?? t.size } as React.CSSProperties}>
      <SmoothScroll rests /><Nav />
      <main>
        <Opening pr={pr} st={st} />
        <Brief st={st} />
        <SetPiece pr={pr} st={st} />
        {st.told === "stick" ? <Stick st={st} /> : st.told === "walk" ? <Walk st={st} /> : <div className={css.stack}>{st.chapters.map((c, i) => <Panel key={c.label} c={c} i={i} {...st.panels![i % st.panels!.length]} />)}</div>}
        {st.numbers ? <Numbers list={st.numbers} /> : null}
        <Kit st={st} />
        <Phone pr={pr} st={st} />
        <Proof pr={pr} st={st} />
        <section className={css.end} data-ink="light">
          <i data-rest aria-hidden="true" />
          <div><Rise>{st.ask}</Rise><p>Thirty minutes with the two people who made this. Bring what you’re launching.</p>
            <div className={css.acts}><a className={sky.btn} href={site.booking} target="_blank" rel="noopener" onClick={() => track("book a call")}>Book a call</a><Link href="/teardown">Get a free teardown</Link>{pr.href ? <a href={pr.href} target="_blank" rel="noopener" onClick={() => track(`visit ${pr.slug}`)}>See the live site</a> : null}</div></div>
          <a className={css.next} href={`/work/${next.slug}`} onClick={leave}><span>Next</span><b>{next.name}<i aria-hidden="true" style={{ background: to.bg }} /></b></a>
          <Foot />
        </section>
      </main>
      <div ref={wipe} className={css.wipe} style={{ background: to.bg }} aria-hidden="true" />
    </div>
  );
}
