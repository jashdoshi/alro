import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_D, LOGO_VIEWBOX } from "@/lib/logo-paths";

export const ogSiteSize = { width: 1200, height: 630 };

/** The websites site's share card: the off-white room, the headline, and one smoothed-out sheet of paper. */
export async function ogSiteImage(headline: string) {
  const [medium, sheet] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/GeneralSans-Medium.ttf")),
    readFile(join(process.cwd(), "public/images/work/ba-clinic-after.jpg")),
  ]);
  const src = `data:image/jpeg;base64,${sheet.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "radial-gradient(120% 90% at 30% 20%, #f8f7f4, #ece9e3)", color: "#0c0c0c", fontFamily: "General Sans", padding: 72, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
          <svg width="128" height="36" viewBox={LOGO_VIEWBOX} fill="#0c0c0c">
            <path fillRule="evenodd" d={LOGO_D} />
          </svg>
          <div style={{ fontSize: 60, lineHeight: 1.02, letterSpacing: -2.4, fontWeight: 500 }}>{headline}</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img>, next/image can't run here */}
        <img src={src} alt="" width={560} height={350} style={{ position: "absolute", right: -40, top: 150, borderRadius: 10, transform: "rotate(-4deg)", boxShadow: "0 40px 80px -30px rgba(0,0,0,0.45)" }} />
      </div>
    ),
    { ...ogSiteSize, fonts: [{ name: "General Sans", data: medium, weight: 500 }] },
  );
}
