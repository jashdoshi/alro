import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_D, LOGO_VIEWBOX } from "@/lib/logo-paths";

export const ogSize = { width: 1200, height: 630 };

/** Monochrome 1200×630 card: wordmark, page headline, mono label. */
export async function ogImage({ label, headline, inside = false }: { label: string; headline: string; inside?: boolean }) {
  const [medium, mono] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/GeneralSans-Medium.ttf")),
    readFile(join(process.cwd(), "app/fonts/GeneralSans-Semibold.ttf")),
  ]);
  const bg = inside ? "#5b0202" : "#200e01";
  const fg = "#ede7c7";
  const sub = inside ? "#d9cdaa" : "#aba287";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: bg, color: fg, padding: 72, fontFamily: "General Sans" }}>
        <svg width="150" height="42" viewBox={LOGO_VIEWBOX} fill={fg}>
          <path fillRule="evenodd" d={LOGO_D} />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 22, letterSpacing: 2, textTransform: "uppercase", color: sub, fontFamily: "General Sans", fontWeight: 600 }}>{label}</div>
          <div style={{ fontSize: headline.length > 40 ? 72 : 92, lineHeight: 0.98, letterSpacing: -3, fontWeight: 500, maxWidth: 1000 }}>{headline}</div>
        </div>
        <div style={{ display: "flex", height: 1, background: "#8b0000" }} />
      </div>
    ),
    { ...ogSize, fonts: [{ name: "General Sans", data: medium, weight: 500 }, { name: "General Sans", data: mono, weight: 600 }] },
  );
}
