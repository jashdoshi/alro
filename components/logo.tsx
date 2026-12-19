import { LOGO_D, LOGO_VIEWBOX, SYMBOL_PATHS, SYMBOL_VIEWBOX } from "@/lib/logo-paths";

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={LOGO_VIEWBOX} role="img" aria-label="Alro">
      <path d={LOGO_D} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/** The two leaves. The scene's stand-in before WebGL is up, and its only form without it. */
export function Leaves({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={SYMBOL_VIEWBOX} aria-hidden="true">
      {SYMBOL_PATHS.map((d) => (
        <path key={d.slice(0, 24)} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}

/** The two leaves cut into horizontal bands that slip sideways now and then. */
export function Stripes({ className, id }: { className?: string; id: string }) {
  const bands = 7;
  const h = 320 / bands;
  return (
    <svg className={className} viewBox={SYMBOL_VIEWBOX} aria-hidden="true">
      <defs>
        {Array.from({ length: bands }, (_, i) => (
          <clipPath key={i} id={`${id}-b${i}`}>
            <rect x="40" y={125 + h * i + 6} width="480" height={h - 12} />
          </clipPath>
        ))}
      </defs>
      {Array.from({ length: bands }, (_, i) => (
        <g key={i} className="band" style={{ "--i": i } as React.CSSProperties} clipPath={`url(#${id}-b${i})`}>
          {SYMBOL_PATHS.map((d) => (
            <path key={d.slice(0, 24)} d={d} fill="currentColor" />
          ))}
        </g>
      ))}
    </svg>
  );
}
