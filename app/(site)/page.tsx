import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { demoShot, frame, web } from "@/content/web";
import { PageIn } from "@/components/site/page-in";
import { StoryStage } from "@/components/site/story-stage";
import { Compare } from "@/components/site/compare";
import { Roll } from "@/components/site/roll";
import { Close } from "@/components/site/close";

export const metadata = { alternates: { canonical: "/" } };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "alro",
  url: "https://alro.one",
  email: site.email,
  areaServed: "Worldwide",
  address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: "IN" },
  description: web.story.h1,
};

const prints = web.demos.map((d) => ({ id: d.id, chip: d.chip, before: demoShot(d.id, "before"), after: demoShot(d.id, "after") }));
const fan = web.story.fan.map(([slug, f]) => frame(slug, f));

export default function Home() {
  return (
    <PageIn>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* the story: one sheet of paper, crumpled to flat */}
      <section className="st" data-fx="pin" aria-labelledby="st-h1">
        <div className="st-pin">
          <StoryStage prints={prints} fan={fan} pick={web.story.pick} />
          {web.story.beats.map((b) => (
            <p key={b.text} className="st-beat" style={{ "--a": b.from, "--b": b.to } as React.CSSProperties}>
              {b.text}
            </p>
          ))}
          <div className="st-end">
            <h1 id="st-h1" className="st-h1">
              {web.story.h1}
            </h1>
            <Link href={web.cta.href} className="s-btn" transitionTypes={["page"]}>
              <Roll text={web.cta.label} /> <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="st-hint s-mono" aria-hidden="true">
            Scroll
          </p>
        </div>
      </section>

      {/* the work, as a slow horizontal reel */}
      <section className="rl" data-fx="pin" aria-label="Selected work">
        <div className="rl-pin">
          <div className="rl-track">
            {web.reel.map((w) => (
              <Link key={w.slug} href={`/work#${w.slug}`} className="rl-item" transitionTypes={["page"]}>
                <span className="rl-pic">
                  <Image src={frame(w.slug, w.f)} alt={`${w.name}: ${w.kind.toLowerCase()} website`} width={1440} height={900} sizes="70vw" />
                </span>
                <span className="rl-cap">
                  <b>{w.name}</b>
                  <span className="s-mono s-dim">{w.kind}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* try it */}
      <section className="try" aria-label="Before and after">
        <Compare demos={web.demos} copy={web.compare} cta={web.cta.href} />
      </section>

      {/* close */}
      <Close />
    </PageIn>
  );
}
