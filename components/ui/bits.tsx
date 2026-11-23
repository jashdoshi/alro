import Link from "next/link";
import type { ReactNode } from "react";
import { cta } from "@/content/site";

export const Arrow = () => (
  <span className="arr" aria-hidden="true">
    →
  </span>
);

/** The one primary action. `data-cta` lets the mobile pill hide while a button is already on screen. */
export function Cta({ href = "/audit", children = cta.primary, className = "" }: { href?: string; children?: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`btn ${className}`} data-cta>
      {children}
      <Arrow />
    </Link>
  );
}

export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={`tlink ${className}`}>
      {children}
      <Arrow />
    </Link>
  );
}

/** Chapter label: small numeral and name. */
export function Chapter({ n, label, id }: { n: string; label: string; id?: string }) {
  return (
    <div className="chapter-rule" id={id}>
      <span className="t-label muted" aria-hidden="true">
        {n}
      </span>
      <h2 className="t-label font-medium">{label}</h2>
    </div>
  );
}

/** Big quiet numeral behind an ink chapter. */
export function Numeral({ n }: { n: string }) {
  return (
    <span className="numeral" aria-hidden="true">
      {n}
    </span>
  );
}

/** Provenance chip: where a thing came from. Monochrome glyph, no brand marks. */
export function Source({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`source-chip ${className}`}>
      <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
        <path d="M2 2.5h8v6H5.5L3 10.5v-2H2z" fill="none" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
      </svg>
      {children}
    </span>
  );
}
