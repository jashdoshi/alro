import { SYMBOL_PATHS, LOGO_D, LOGO_VIEWBOX } from "@/lib/logo-paths";

/** The leaves on a black tile, the way the mark sits as an app icon. */
export function AppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="20 25 520 520" aria-hidden="true">
      <rect x="20" y="25" width="520" height="520" rx="120" fill="#1d1d1f" />
      {SYMBOL_PATHS.map((d) => (
        <path key={d.slice(0, 24)} d={d} fill="#f5f5f7" />
      ))}
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} role="img" aria-label="Alro">
      <path d={LOGO_D} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
