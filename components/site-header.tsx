"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cta, nav, site } from "@/content/site";
import { Clock } from "./ui/clock";
import { Logo } from "./ui/logo";
import { ThemeToggle } from "./ui/theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [rule, setRule] = useState(false);
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (v: boolean | ((o: boolean) => boolean)) => setOpenAt((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));
  const last = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setRule(y > 24);
      if (Math.abs(y - last.current) > 6) {
        setHidden(y > last.current && y > 200);
        last.current = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      <header className={`site-header ${hidden && !open ? "is-hidden" : ""} ${rule ? "has-rule" : ""}`}>
        <div className="wrap flex h-full items-center justify-between gap-6">
          <div className="flex items-center gap-8">
            <Link href="/" aria-label="alro, home" className="flex-none">
              <Logo className="h-[20px] w-auto" />
            </Link>
            <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="navlink" aria-current={pathname === n.href ? "page" : undefined}>
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/audit" className="btn btn-sm hidden md:inline-flex">
              {cta.nav}
            </Link>
            <button type="button" className="navlink -mr-2 min-h-11 lg:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-[55] flex flex-col overflow-auto bg-ground px-4 pb-8 pt-[88px]">
          <nav aria-label="Mobile" className="flex flex-col">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="border-t border-grey2 py-4 text-[40px] font-medium leading-none tracking-[-0.035em]" onClick={() => setOpen(false)}>
                {n.label}
              </Link>
            ))}
            <Link href="/audit" className="border-y border-grey2 py-4 text-[40px] font-medium leading-none tracking-[-0.035em]" onClick={() => setOpen(false)}>
              {cta.nav}
            </Link>
          </nav>
          <div className="mt-auto grid gap-4 pt-10">
            <p className="t-label muted">
              {site.city} · <Clock />
            </p>
            <a href={`mailto:${site.email}`} className="text-[18px]">
              {site.email}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
