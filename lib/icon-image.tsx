import { ImageResponse } from "next/og";
import { SYMBOL_PATHS, SYMBOL_VIEWBOX } from "@/lib/logo-paths";

/** The alro symbol in cream on brown, as a PNG at any square size. */
export function iconImage(px: number, radius: number) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#200e01", borderRadius: radius }}>
        <svg width={px * 0.68} height={px * 0.5} viewBox={SYMBOL_VIEWBOX} fill="#ede7c7">
          {SYMBOL_PATHS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </svg>
      </div>
    ),
    { width: px, height: px },
  );
}
