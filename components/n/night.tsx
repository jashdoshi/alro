"use client";

import { useEffect, useRef, useState } from "react";
import { box, layoutVersion } from "@/components/p/layout";
import { SoundToggle } from "@/components/p/loader";
import { Wordmark } from "@/components/p/marks";
import { SlideToConfirm } from "@/components/lab/slide-to-confirm";
import { setArcSlots } from "@/components/p/forms";

type Lenisish = { scrollTo: (y: number, o?: { duration?: number }) => void };
const glide = (y: number) => {
  const l = (window as unknown as { __lenis?: Lenisish }).__lenis;
  if (l) l.scrollTo(y, { duration: 1.4 });
  else scrollTo({ top: y, behavior: "smooth" });
};
const clamp = (x: number) => Math.min(Math.max(x, 0), 1);

/**
 * What we do, on the horizon. The scroll sets one continuous position along the list, and every
 * service's size, colour and place are read off it each frame: the one at the position stands at
 * full height in the middle, its neighbours lie small along the line, and in between they grow and
 * shrink as they pass, so the line scrubs smoothly and can never jump. Each word carries its own
 * reflection, so the water travels with it. A press on any service glides the page to it.
 */
export function Horizon({ items, notes }: { items: string[]; notes?: string[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const ul = track.current!;
    const section = ul.closest<HTMLElement>("section")!;
    const intro = document.querySelector<HTMLElement>(".intro");
    const svcs = Array.from(ul.children) as HTMLElement[];
    const n = svcs.length;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let widths: number[] = [], bigPx = 100, ver = -1, raf = 0, pos = 0, shown = -1, lastOpen = "";
    // where the services begin: the moment the room above has gone, as a share of this section's scroll
    let p0 = 0;

    const size = () => {
      svcs.forEach((el) => (el.style.transform = "none"));
      section.style.setProperty("--big", "100px");
      const widest = Math.max(...svcs.map((el) => el.offsetWidth));
      bigPx = Math.round(Math.min(116, innerWidth * 0.075, (100 * innerWidth * 0.86) / widest));
      section.style.setProperty("--big", `${bigPx}px`);
      widths = svcs.map((el) => el.offsetWidth);
      const s = box(section);
      const introEnd = intro ? box(intro).top + box(intro).height - innerHeight : s.top;
      p0 = clamp((introEnd - s.top) / Math.max(s.height - innerHeight, 1));
      ver = layoutVersion();
    };

    const SNOW = [242, 242, 244], MIST = [138, 138, 144];
    const lay = (at: number) => {
      const small = 14 / bigPx;
      const gap = Math.max(28, innerWidth * 0.028);
      // how much each service stands: 1 at the position, 0 a whole step away, eased
      const up = svcs.map((_, i) => {
        const d = Math.max(0, 1 - Math.abs(i - at));
        return d * d * (3 - 2 * d);
      });
      const sc = up.map((u) => small + (1 - small) * u);
      const xs: number[] = [];
      let x = 0;
      for (let i = 0; i < n; i++) {
        xs.push(x);
        const g = gap * (1 + 0.5 * Math.max(up[i], up[i + 1] ?? 0));
        x += widths[i] * sc[i] + g;
      }
      // the position itself sits in the middle of the screen
      const i0 = Math.floor(at), i1 = Math.min(n - 1, i0 + 1), fr = at - i0;
      const c0 = xs[i0] + (widths[i0] * sc[i0]) / 2, c1 = xs[i1] + (widths[i1] * sc[i1]) / 2;
      const shift = innerWidth / 2 - (c0 + (c1 - c0) * fr);
      svcs.forEach((el, i) => {
        const u = up[i];
        el.style.transform = `translate3d(${(xs[i] + shift).toFixed(1)}px, ${(-6 * (1 - u)).toFixed(1)}px, 0) scale(${sc[i].toFixed(4)})`;
        const c = MIST.map((m, j) => Math.round(m + (SNOW[j] - m) * u));
        el.style.color = `rgb(${c.join(",")})`;
        el.style.setProperty("--wet", (u * 0.22).toFixed(3));
      });
      const k = Math.round(at);
      if (k !== shown) {
        shown = k;
        svcs.forEach((el, i) => el.setAttribute("aria-current", i === k ? "true" : "false"));
        setActive(k);
      }
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (ver !== layoutVersion()) size();
      const sb = box(section);
      if (sb.top + sb.height < scrollY || sb.top > scrollY + innerHeight) return;
      const p = Number(section.style.getPropertyValue("--p") || 0);
      const run = clamp((p - p0) / Math.max(1 - p0, 0.01));
      // the services take the first four fifths of the run; the last fifth the horizon opens into day
      const target = clamp(run / 0.8) * (n - 1);
      const o = clamp((run - 0.82) / 0.18);
      const open = o * o * (3 - 2 * o);
      const ov = open.toFixed(4);
      if (ov !== lastOpen) {
        lastOpen = ov;
        section.style.setProperty("--open", ov);
        section.classList.toggle("is-opening", open > 0.001);
      }
      // a little weight on top of the page's own smooth scroll, so it glides rather than tracks
      pos = still ? target : pos + (target - pos) * 0.16;
      if (Math.abs(target - pos) < 0.0005) pos = target;
      lay(pos);
      // arriving below the room (a reload, a link) the section is simply there
      if (intro && scrollY > box(intro).top + box(intro).height - innerHeight * 0.5 && !section.classList.contains("is-landed")) {
        section.style.setProperty("--land", "1");
        section.style.setProperty("--head", "1");
        section.style.setProperty("--line", "1");
        section.classList.add("is-landed");
      }
    };

    // a press on a service glides the page to the point where it stands
    const onPress = (e: MouseEvent) => {
      const li = (e.target as HTMLElement).closest("li");
      if (!li) return;
      const i = svcs.indexOf(li as HTMLElement);
      const s = box(section), run = s.height - innerHeight;
      glide(s.top + run * (p0 + (1 - p0) * 0.8 * (i / (n - 1))));
    };
    ul.addEventListener("click", onPress);

    document.fonts.ready.then(size);
    size();
    tick();
    return () => {
      cancelAnimationFrame(raf);
      ul.removeEventListener("click", onPress);
    };
  }, [items]);

  return (
    <>
      <ul className="hz-track" ref={track} aria-label="What we make">
        {items.map((s) => (
          <li key={s} className="hz-svc" data-t={s}>
            <button type="button" tabIndex={-1}>{s}</button>
          </li>
        ))}
      </ul>
      {notes ? (
        <div className="hz-notes" aria-live="polite">
          {notes.map((t, i) => (
            <p key={i} className={`hz-note${i === active ? " is-on" : ""}`} aria-hidden={i !== active}>{t}</p>
          ))}
        </div>
      ) : null}
      <span className="hz-count" aria-live="polite">
        {active + 1} of {items.length}
      </span>
    </>
  );
}

/** The bar after the room: hidden while the first room plays, then the mark and the way around. */
export function NightNav() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const intro = document.querySelector<HTMLElement>(".intro");
    const days = Array.from(document.querySelectorAll<HTMLElement>("[data-day]"));
    let raf = 0, on = false, day = false;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const end = intro ? box(intro).top + box(intro).height - innerHeight * 0.6 : 0;
      const show = scrollY > end;
      if (show !== on) {
        on = show;
        el.classList.toggle("is-on", show);
      }
      // over a white room, and as the horizon opens into one
      const opening = Number(document.getElementById("what")?.style.getPropertyValue("--open") || 0);
      let light = opening > 0.55;
      for (const d of days) {
        const b = box(d);
        if (scrollY + 40 >= b.top && scrollY + 40 < b.top + b.height) light = true;
      }
      if (light !== day) {
        day = light;
        el.classList.toggle("is-day", light);
      }
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <header className="nnav" ref={ref}>
      <a href="#top" className="nnav-mark" aria-label="Alro, back to the top">
        <Wordmark />
      </a>
      <nav className="nnav-links" aria-label="Main">
        <a href="#work">Work</a>
        <a href="#how">How it works</a>
        <a href="#contact">Contact</a>
      </nav>
      <div className="nnav-end">
        <SoundToggle />
        <a href="#contact" className="nnav-talk">Get a free teardown</a>
      </div>
    </header>
  );
}

/** The address, copied on a press; it stays selectable for anyone whose browser refuses the copy. */
export function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      const t = document.getElementById("n-mail");
      if (t) getSelection()?.selectAllChildren(t);
    }
  };
  return (
    <button type="button" className="n-copy" onClick={copy}>
      {done ? "Copied" : "Copy email"}
    </button>
  );
}

/**
 * The slide that lets the night in. The page will not scroll on past this room until the handle has
 * been taken all the way across (back up is always allowed); confirmed, the next page unfolds over
 * it from the left like a folded sheet opening, the page jumps to the cards behind it, and the sheet
 * lifts away to show them.
 */
export function BuiltGate() {
  const [phase, setPhase] = useState<"idle" | "unfold" | "lift">("idle");
  const live = useRef({ locked: false, armed: true, done: false });

  useEffect(() => {
    const sec = document.getElementById("built");
    if (!sec) return;
    const st = live.current;
    const lenis = () => (window as unknown as { __lenis?: { stop: () => void; start: () => void; scrollTo: (y: number, o?: object) => void } }).__lenis;
    let raf = 0, touchY = 0;
    const lock = (top: number) => {
      st.locked = true;
      st.armed = false;
      lenis()?.scrollTo(top, { immediate: true, force: true });
      window.scrollTo(0, top);
      lenis()?.stop();
    };
    const unlock = () => {
      st.locked = false;
      lenis()?.start();
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (st.done) return;
      const top = box(sec).top;
      // armed again once the visitor has gone back up above the room
      if (scrollY < top - 60) st.armed = true;
      if (!st.locked && st.armed && scrollY >= top - 2 && scrollY < top + innerHeight) lock(top);
    };
    // while held: nothing that scrolls down gets through, anything that scrolls up lets go
    const onWheel = (e: WheelEvent) => {
      if (!st.locked) return;
      if (e.deltaY > 0) e.preventDefault();
      else unlock();
    };
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0]?.clientY ?? 0);
    const onTouchMove = (e: TouchEvent) => {
      if (!st.locked) return;
      const dy = (e.touches[0]?.clientY ?? 0) - touchY;
      if ((e.target as HTMLElement).closest(".sld")) return;
      if (dy < 0) e.preventDefault();
      else unlock();
    };
    const onKey = (e: KeyboardEvent) => {
      if (!st.locked) return;
      if ([" ", "PageDown", "ArrowDown", "End"].includes(e.key)) e.preventDefault();
      if (["PageUp", "ArrowUp", "Home"].includes(e.key)) unlock();
    };
    addEventListener("wheel", onWheel, { passive: false, capture: true });
    addEventListener("touchstart", onTouchStart, { passive: true });
    addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
    addEventListener("keydown", onKey, { capture: true });
    tick();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("wheel", onWheel, { capture: true });
      removeEventListener("touchstart", onTouchStart);
      removeEventListener("touchmove", onTouchMove, { capture: true });
      removeEventListener("keydown", onKey, { capture: true });
      lenis()?.start();
    };
  }, []);

  // the sheet follows the hand: the left half opens over the first half of the slide, the right
  // half swings out over the second; let go early and it folds back with the handle
  const sheetA = useRef<HTMLElement>(null), sheetB = useRef<HTMLElement>(null), wrap = useRef<HTMLDivElement>(null);
  const shut = useRef(false);
  const fold = (f: number) => {
    if (shut.current) return;
    const ea = (v: number) => v * v * (3 - 2 * v);
    const a = ea(Math.min(Math.max(f / 0.55, 0), 1)), b = ea(Math.min(Math.max((f - 0.4) / 0.6, 0), 1));
    if (sheetA.current) sheetA.current.style.transform = `rotateY(${(92 * (1 - a)).toFixed(2)}deg)`;
    if (sheetB.current) sheetB.current.style.transform = `rotateY(${(178 * (1 - b)).toFixed(2)}deg)`;
    if (wrap.current) wrap.current.style.visibility = f > 0.002 ? "visible" : "hidden";
    wrap.current?.style.setProperty("--shade", (1 - Math.abs(f - 0.5) * 2).toFixed(3));
  };

  const go = () => {
    const st = live.current;
    st.done = true;
    shut.current = true;
    if (sheetA.current) sheetA.current.style.transform = "rotateY(0deg)";
    if (sheetB.current) sheetB.current.style.transform = "rotateY(0deg)";
    setPhase("unfold");
    // closed: the page is moved behind the sheet, and the sheet lifts away
    window.setTimeout(() => {
      const next = document.getElementById("cards");
      const l = (window as unknown as { __lenis?: { start: () => void; scrollTo: (y: number, o?: object) => void } }).__lenis;
      l?.start();
      st.locked = false;
      if (next) {
        const y = box(next).top;
        l?.scrollTo(y, { immediate: true, force: true });
        window.scrollTo(0, y);
      }
      setPhase("lift");
      window.setTimeout(() => {
        setPhase("idle");
        if (wrap.current) wrap.current.style.visibility = "hidden";
      }, 1100);
    }, 260);
  };

  return (
    <>
      <SlideToConfirm label="Slide to see it" width={300} onConfirm={go} onProgress={fold} />
      <div ref={wrap} className={`unfold is-${phase}`} aria-hidden="true">
        <i ref={sheetA} className="unfold-a" />
        <i ref={sheetB} className="unfold-b" />
      </div>
    </>
  );
}

type Shown = { slug: string; name: string; kind: string; href: string | null };

/**
 * The words under the curved wall: whichever project's screen is in the middle of the wall right now,
 * read off the same scroll the wall is drawn from, so the name changes as its cards come round.
 */
export function ArcCaption({ owners, projects }: { owners: string[]; projects: Shown[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const section = ref.current!.closest<HTMLElement>("section")!;
    const n = owners.length;
    // the wall's row, in project order: every card's place in it, and whose card sits in each place
    const order = projects.flatMap((x) => owners.map((o, i) => (o === x.slug ? i : -1)).filter((i) => i >= 0));
    const slots: number[] = new Array(n).fill(0);
    order.forEach((card, slot) => (slots[card] = slot));
    setArcSlots(slots);
    let raf = 0, last = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const p = Number(section.style.getPropertyValue("--p") || 0);
      const mid = Math.min(order.length - 1, Math.max(0, Math.round(p * (n - 1))));
      const j = Math.max(0, projects.findIndex((x) => x.slug === owners[order[mid]]));
      if (j !== last) {
        last = j;
        setAt(j);
      }
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [owners, projects]);
  const p = projects[at];
  return (
    <div className="arcw-cap" ref={ref}>
      <div className="arcw-names" aria-live="polite">
        {projects.map((x, i) => (
          <div key={x.slug} className={`arcw-name${i === at ? " is-on" : ""}`} aria-hidden={i !== at}>
            <h3>{x.name}</h3>
            <p>{x.kind}</p>
          </div>
        ))}
      </div>
      <div className="arcw-links">
        <a className="n-link" href={`/work/${p.slug}`}>See the project <span aria-hidden="true">↗</span></a>
        {p.href ? <a className="n-link n-link-dim" href={p.href} target="_blank" rel="noopener">Visit the site <span aria-hidden="true">↗</span></a> : null}
      </div>
      <ol className="arcw-dots" aria-hidden="true">
        {projects.map((x, i) => <li key={x.slug} className={i === at ? "is-on" : ""} />)}
      </ol>
    </div>
  );
}

/** The time in Mumbai, where the studio is, to the minute. */
export function MumbaiClock({ className }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
    const tick = () => setNow(f.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={className}>
      Mumbai <time suppressHydrationWarning>{now ?? "--:--"}</time>
    </span>
  );
}

/**
 * The teardown request: three fields. There is no server behind it yet, so sending opens the
 * visitor's own email with everything filled in, and says so plainly rather than claiming it was sent.
 */
export function TeardownForm({ email }: { email: string }) {
  const [opened, setOpened] = useState(false);
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = `Site or idea: ${d.get("site")}\nWhat's coming up: ${d.get("next")}\nReply to: ${d.get("from")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent("A teardown, please")}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };
  return (
    <form className="td" onSubmit={send}>
      <label className="td-f">
        <span>Your site or idea</span>
        <input name="site" required placeholder="yourbrand.com, or a line about the idea" />
      </label>
      <label className="td-f">
        <span>Your email</span>
        <input name="from" type="email" required placeholder="you@yourbrand.com" />
      </label>
      <label className="td-f">
        <span>What&rsquo;s coming up</span>
        <select name="next" defaultValue="A launch">
          <option>A launch</option>
          <option>A relaunch</option>
          <option>A rebrand</option>
          <option>Something else</option>
        </select>
      </label>
      <button type="submit" className="td-go">Get my teardown</button>
      {opened ? <p className="td-note" role="status">Your email app should have opened with this filled in. If it didn&rsquo;t, write to {email}.</p> : null}
    </form>
  );
}
