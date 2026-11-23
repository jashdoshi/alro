"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

/** Live Mumbai time. Renders a stable placeholder on the server. */
export function Clock({ suffix = " IST" }: { suffix?: string }) {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: site.timeZone });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return (
    <span suppressHydrationWarning className="font-mono" style={{ fontVariantNumeric: "tabular-nums" }}>
      {t ? t + suffix : "--:--" + suffix}
    </span>
  );
}
