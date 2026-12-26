"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { track } from "@/components/measure";
import { Wordmark } from "@/components/p/marks";
import { site } from "@/content/site";
import sky from "@/components/sky/sky.module.css";
import css from "./film.module.css";

const LINKS = [["Work", "work"], ["Services", "services"], ["How we think", "how"]] as const;

/** The same bar on every page. On a phone the links are behind one button. */
export function Nav({ home = false, sound, onSound }: { home?: boolean; sound?: boolean; onSound?: () => void }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLElement>(null), to = (id: string) => (home ? `#${id}` : `/#${id}`);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }, out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("keydown", key); addEventListener("pointerdown", out); return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", out); };
  }, [open]);
  // out of the way while a page is being read, back as soon as you turn round
  useEffect(() => {
    if (home) return; let was = scrollY; const el = box.current!;
    const on = () => { const y = scrollY; if (Math.abs(y - was) < 6) return; el.toggleAttribute("data-away", y > was && y > innerHeight * 1.1 && y < document.documentElement.scrollHeight - innerHeight * 1.4); was = y; };
    addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on);
  }, [home]);
  return (
    <header ref={box} className={`${sky.nav} ${css.nav}`} data-open={open || undefined}>
      {home ? <a href="#top" className={sky.mark} aria-label="Alro, back to the top"><Wordmark /></a> : <Link href="/" className={sky.mark} aria-label="Alro, home"><Wordmark /></Link>}
      <nav aria-label="Main" className={`${sky.links} ${css.links}`}>
        <div id="menu" className={css.menu}>
          {LINKS.map(([name, id]) => home ? <a key={id} href={to(id)} onClick={() => setOpen(false)}>{name}</a> : <Link key={id} href={to(id)}>{name}</Link>)}
          <Link href="/teardown">Free teardown</Link>
          {onSound ? <button type="button" onClick={onSound} aria-pressed={sound}>Sound: {sound ? "on" : "off"}</button> : null}
        </div>
        <a href={site.booking} target="_blank" rel="noopener" className={sky.pill} onClick={() => track("book a call")} data-pull>Book a call</a>
        <button type="button" className={css.more} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      </nav>
    </header>
  );
}
