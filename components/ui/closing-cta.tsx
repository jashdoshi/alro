import Link from "next/link";
import { cta, site } from "@/content/site";

/** The dark close: what the free audit gives you, and the two ways in. The mobile pill stays hidden here. */
export function ClosingCta() {
  return (
    <section id="audit" className="h-sec" data-no-pill aria-labelledby="closing">
      <div className="wrap">
        <div className="h-close band">
          <h2 id="closing">Every week you wait, the same questions get asked again.</h2>
          <div className="h-close-side">
            <ul>
              {["Where your team bleeds the most hours", "What to hand over to Alro first", "A preview built on your actual tools"].map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/audit" className="btn btn-lg" data-cta>
                {cta.primary}
              </Link>
              {site.bookingUrl && (
                <a className="btn btn-lg btn-sec" href={site.bookingUrl} target="_blank" rel="noreferrer">
                  Pick a time
                </a>
              )}
            </div>
            <p className="text-[14px] font-medium">20-minute video call. You get a written map afterwards.</p>
            <p className="meta">
              Free. 20 minutes. Every rollout is run personally by our founders.{" "}
              <a href={`mailto:${site.email}`} className="tlink-inline">
                {site.email}
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
