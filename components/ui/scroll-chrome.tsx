"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cta } from "@/content/site";

/** Reading-progress hairline, magnetic buttons on fine pointers, and a mobile-only call pill after the first screen. */
export function ScrollChrome() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState(false);
  const ctaSeen = useRef(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const y = scrollY;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      setPill(y > 80 && ctaSeen.current === 0);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    // the pill stays hidden while a primary button or the closing chapter is on screen
    const seen = new Set<Element>();
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      ctaSeen.current = seen.size;
      onScroll();
    });
    document.querySelectorAll("[data-cta],[data-no-pill]").forEach((el) => io.observe(el));
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cur: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".btn");
      if (cur && cur !== el) cur.style.translate = "";
      cur = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.translate = `${(dx * 10).toFixed(1)}px ${(dy * 8).toFixed(1)}px`;
    };
    const leave = () => {
      if (cur) cur.style.translate = "";
      cur = null;
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      <div className="progress" aria-hidden="true">
        <div ref={bar} />
      </div>
      {pathname !== "/audit" && (
        <Link href="/audit" className={`call-pill md:hidden ${pill ? "on" : ""}`} tabIndex={pill ? 0 : -1} aria-hidden={!pill}>
          {cta.primary}
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </>
  );
}
