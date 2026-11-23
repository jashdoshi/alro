import Link from "next/link";
import { nav, site, tagline } from "@/content/site";
import { Clock } from "./ui/clock";
import { Logo } from "./ui/logo";

export function SiteFooter() {
  return (
    <footer className="mt-32 border-t border-grey2 pb-8 pt-16">
      <div className="wrap">
        <div className="grid12 gap-y-12">
          <div className="col-span-4 md:col-span-4">
            <Logo className="h-7 w-auto" />
            <p className="t-small muted mt-6 max-w-[28ch]">{tagline}</p>
          </div>
          <div className="col-span-2 md:col-span-3 md:col-start-5">
            <p className="t-label muted mb-4">Alro Brain</p>
            <ul className="grid gap-1">
              {[...nav, { href: "/audit", label: "Audit" }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="tlink-inline">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="col-span-2 md:col-span-3">
            <p className="t-label muted mb-4">Contact</p>
            <ul className="grid gap-1">
              <li>
                <a href={`mailto:${site.email}`} className="tlink-inline">
                  {site.email}
                </a>
              </li>
              {site.bookingUrl && (
                <li>
                  <a href={site.bookingUrl} className="tlink-inline" target="_blank" rel="noreferrer">
                    Book a call
                  </a>
                </li>
              )}
              <li className="t-label muted pt-2">
                {site.city} · <Clock />
              </li>
            </ul>
          </div>
          <div className="col-span-4 md:col-span-2">
            <p className="t-label muted mb-4">Legal</p>
            <ul className="grid gap-1">
              <li>
                <Link href="/privacy" className="tlink-inline">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="tlink-inline">
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="t-label muted mt-16 flex items-center justify-between border-t border-grey2 pt-6">
          <span>© 2026 alro</span>
          <a href="#top" className="tlink-inline">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
