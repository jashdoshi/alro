import { LOGO_D, LOGO_VIEWBOX, SYMBOL_PATHS, SYMBOL_VIEWBOX } from "@/lib/logo-paths";

/** The alro wordmark: symbol plus letters, drawn in currentColor. */
export function Logo({ className = "", title = "alro" }: { className?: string; title?: string }) {
  return (
    <svg viewBox={LOGO_VIEWBOX} fill="currentColor" role="img" aria-label={title} className={className}>
      <path fillRule="evenodd" d={LOGO_D} />
    </svg>
  );
}

/** The alro symbol on its own. Decorative unless a title is given. */
export function Symbol({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg viewBox={SYMBOL_VIEWBOX} fill="currentColor" className={className} {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}>
      {SYMBOL_PATHS.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
