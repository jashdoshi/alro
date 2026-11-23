import type { CSSProperties } from "react";
import Link from "next/link";
import { confirmed, cta, site } from "@/content/site";
import { Console } from "./console";

/** Headline over the product at full size. The frame fills the rest of the first screen. */
export function Hero() {
  const live = confirmed(site.sources).map((s) => s.name);
  // the short list under the demo; the FAQ carries the full one
  const shown = ["Slack", "Microsoft Teams", "Discord", "WhatsApp", "Gmail", "Outlook", "Zoom", "Google Meet", "Google Drive", "Notion", "Jira", "HubSpot"].filter((n) => live.includes(n));
  const count = live.length >= 30 ? `${Math.floor(live.length / 10) * 10}+ tools` : `${live.length} tools`;
  return (
    <section className="cx-hero" aria-labelledby="h1">
      <div className="wrap">
        <div className="cx-copy">
          <div className="hero-in">
            <p className="h-eyebrow">Private AI company brain for agencies and client-service teams</p>
            <h1 id="h1">{site.headlines[0]}</h1>
          </div>
          <div className="hero-in" style={{ "--d": "120ms" } as CSSProperties}>
            <p className="lead">Teams of 10–50 lose about a fifth of their week hunting for information. {site.product} gives it back: instant answers, a source for every one, installed on your servers.</p>
            <div className="cx-acts">
              <Link href="/audit" className="btn" data-cta>
                {cta.primary} <span aria-hidden="true">→</span>
              </Link>
              <a href="#product" className="btn btn-sec">
                {cta.secondary}
              </a>
            </div>
          </div>
        </div>
        <Console />
        {live.length > 0 && (
          <div className="h-tools hero-in" style={{ "--d": "300ms" } as CSSProperties}>
            <p>Plugs into {count} your team already uses:</p>
            <ul>
              {shown.map((n) => (
                <li key={n}>{n.replace("Microsoft ", "")}</li>
              ))}
              <li className="more">and more</li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
