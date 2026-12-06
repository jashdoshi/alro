"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { Roll } from "@/components/site/roll";

type L = { href: string; label: string };

/** Logo, three links and the one button that matters. Collapses to a sheet on phones. */
export function SiteHeader({ nav, cta, home = "/" }: { nav: L[]; cta: L; home?: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(false);

  useEffect(() => {
    const on = () => setPast(scrollY > 40);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`s-head ${past ? "is-past" : ""} ${open ? "is-open" : ""}`}>
      <Link href={home} className="s-logo" aria-label="alro, home" transitionTypes={["page"]} onClick={() => setOpen(false)}>
        <Logo className="s-logo-mark" />
      </Link>
      <nav className="s-nav" aria-label="Main">
        {nav.map((l) => (
          <Link key={l.href} href={l.href} className="s-nav-link" aria-current={path === l.href ? "page" : undefined} transitionTypes={["page"]}>
            <Roll text={l.label} />
          </Link>
        ))}
      </nav>
      <Link href={cta.href} className="s-btn s-head-cta" transitionTypes={["page"]}>
        <Roll text={cta.label} />
        <span className="s-btn-arrow" aria-hidden="true">→</span>
      </Link>
      <button type="button" className="s-burger" aria-expanded={open} aria-controls="s-sheet" onClick={() => setOpen((o) => !o)}>
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        <i />
        <i />
      </button>
      <div id="s-sheet" className="s-sheet" inert={!open}>
        {[{ href: home, label: "Home" }, ...nav].map((l) => (
          <Link key={l.href} href={l.href} transitionTypes={["page"]} onClick={() => setOpen(false)}>
            {l.label}
          </Link>
        ))}
        <Link href={cta.href} className="s-btn" transitionTypes={["page"]} onClick={() => setOpen(false)}>
          {cta.label} →
        </Link>
      </div>
    </header>
  );
}
