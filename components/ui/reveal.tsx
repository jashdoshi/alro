"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";

const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Splits plain text into visual lines and wraps each in a mask. */
function splitLines(el: HTMLElement, text: string) {
  el.textContent = "";
  const words = text.split(/\s+/).filter(Boolean).map((w) => {
    const s = document.createElement("span");
    s.textContent = w + " ";
    s.style.display = "inline-block";
    el.appendChild(s);
    return s;
  });
  const lines: string[][] = [];
  let top = -1;
  for (const w of words) {
    if (w.offsetTop !== top) {
      top = w.offsetTop;
      lines.push([]);
    }
    lines[lines.length - 1].push(w.textContent!.trim());
  }
  el.textContent = "";
  lines.forEach((ws, i) => {
    const line = document.createElement("span");
    line.className = "rl-line";
    line.style.setProperty("--i", String(i));
    const inner = document.createElement("span");
    inner.textContent = ws.join(" ");
    line.appendChild(inner);
    el.appendChild(line);
  });
}

/**
 * Heading that reveals once, line by line (masked rise, 500ms, 60ms stagger).
 * Takes plain text so the line split is safe. Without motion it is just text.
 */
export function Heading({
  as = "h2",
  className = "",
  children,
  id,
  immediate = false,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  children: string;
  id?: string;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (immediate) return; // above the fold: CSS-only rise, never waits for JS
    if (!el || reduce()) {
      el?.classList.add("rl-on");
      return;
    }
    let width = 0;
    const safety = window.setTimeout(() => el.classList.add("rl-on"), 600);
    const run = () => {
      clearTimeout(safety);
      width = el.clientWidth;
      splitLines(el, children);
      el.classList.add("rl-on");
    };
    document.fonts.ready.then(() => {
      run();
      const fire = () => requestAnimationFrame(() => el.classList.add("rl-in"));
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            fire();
            io.disconnect();
          }
        },
        { rootMargin: "0px 0px -8% 0px" },
      );
      io.observe(el);
    });
    let t: number;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width || !el.classList.contains("rl-in")) return;
      clearTimeout(t);
      t = window.setTimeout(() => {
        splitLines(el, children);
        el.querySelectorAll<HTMLElement>(".rl-line > span").forEach((s) => (s.style.transition = "none"));
        el.classList.add("rl-in");
        width = el.clientWidth;
      }, 150);
    });
    ro.observe(el);
    return () => {
      clearTimeout(safety);
      ro.disconnect();
    };
  }, [children, immediate]);
  const Tag = as as ElementType;
  return (
    <Tag ref={ref} className={`${immediate ? "rise-intro" : "rl"} ${className}`} id={id}>
      {children}
    </Tag>
  );
}

/** Body text and blocks simply fade in once. */
export function Fade({ children, className = "", delay = 0, as = "div", intro = false }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "li" | "section"; intro?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || intro) return;
    if (reduce()) return void el.classList.add("fade-in");
    const show = () => el.classList.add("fade-in");
    if (el.getBoundingClientRect().top < innerHeight) show();
    const safety = window.setTimeout(() => el.getBoundingClientRect().top < innerHeight && show(), 600);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          show();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => {
      clearTimeout(safety);
      io.disconnect();
    };
  }, [intro]);
  const Tag = as as ElementType;
  return (
    <Tag ref={ref} className={`${intro ? "intro" : "fade"} ${className}`} style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      {children}
    </Tag>
  );
}

/** Adds a class once the element scrolls into view (timeline line, diagram strokes). */
export function InView({ children, className = "", inClass, as = "div", style }: { children: ReactNode; className?: string; inClass: string; as?: "div" | "ul"; style?: React.CSSProperties }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce()) return void el.classList.add(inClass);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add(inClass);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inClass]);
  const Tag = as as ElementType;
  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}
