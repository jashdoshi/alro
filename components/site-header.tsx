"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { email, routes } from "@/lib/routes";
import { BookCall } from "./book-call";
import { Arrow, Swap } from "./flow/bits";
import { Logo } from "./flow/logo";
import { ThemeToggle } from "./flow/theme-toggle";

const links = [
  { href: routes.work, label: "Work" },
  { href: routes.services, label: "Services" },
  { href: routes.about, label: "About" },
];

/** Floating surface pill: wordmark, three light links with a sliding pill, one black button. */
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);
  // the motion engine intercepts link clicks for page transitions; close on its signal
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener("flow:navigate", close);
    return () => window.removeEventListener("flow:navigate", close);
  }, []);

  return (
    <>
      <header id="siteHeader" className="fixed inset-x-0 top-[calc(16px+env(safe-area-inset-top,0px))] z-50 px-4">
        <nav className="surface mx-auto flex max-w-[46rem] items-center justify-between gap-4 rounded-full py-2.5 pl-6 pr-3" aria-label="Primary">
          <Link href={routes.home} className="block text-copy no-underline" aria-label="alro. home">
            <Logo className="h-[22px] w-auto" />
          </Link>
          <div className="relative hidden items-center gap-7 text-[14px] font-medium text-copy/75 md:flex" data-nav-pill>
            {links.map((l) => (
              <Link key={l.label} href={l.href} className="relative z-[1] no-underline">
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <BookCall from="header" className="btn liquid sm hidden md:inline-flex">
              <Swap>Book a call</Swap>
              <Arrow />
            </BookCall>
            <button
              type="button"
              className="grid h-10 w-10 flex-none place-items-center rounded-full border border-ink/15 text-copy transition-colors duration-300 hover:border-ink/40 md:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobileMenu"
              onClick={() => setOpen(true)}
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
                <path d="M5 9h14M5 15h14" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {/* compact mobile menu */}
      <div
        id="mobileMenu"
        className={`on-dark fixed inset-0 z-[60] flex flex-col px-6 pb-8 pt-6 transition-[opacity,transform] duration-500 md:hidden ${open ? "opacity-100" : "pointer-events-none -translate-y-3 opacity-0"}`}
        aria-hidden={!open}
        data-cursor-invert
      >
        <div className="flex items-center justify-between">
          <Logo className="h-[22px] w-auto text-mist" />
          <button
            type="button"
            className="grid h-10 w-10 flex-none place-items-center rounded-full border border-mist/30 text-mist transition-colors duration-300 hover:border-mist/60"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden="true">
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </button>
        </div>
        <nav className="mt-14 grid gap-2" aria-label="Mobile">
          {[{ href: routes.home, label: "Home" }, ...links, { href: routes.contact, label: "Let’s talk" }].map((l) => (
            <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="font-serif text-[2.6rem] leading-tight text-mist no-underline">
              {l.label}
            </Link>
          ))}
        </nav>
        <a href={`mailto:${email}`} className="mt-auto text-[14px] text-mist/70">
          {email}
        </a>
      </div>
    </>
  );
}
