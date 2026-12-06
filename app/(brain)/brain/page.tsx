import type { Metadata } from "next";
import { Cost } from "@/components/home/cost";
import { FoundersLetter } from "@/components/home/founders-letter";
import { Hero } from "@/components/home/hero";
import { Fit, Problem, Timeline, Trust } from "@/components/home/sections";
import { ClosingCta } from "@/components/ui/closing-cta";
import { Faq } from "@/components/ui/faq";
import { confirmed, site } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: "Alro Brain: Private AI Knowledge Base for Teams, Installed on Your Servers" },
  description: "Teams of 10–50 lose about a fifth of their week hunting for information. Alro Brain gives it back: instant answers, a source for every one, installed on your servers.",
  alternates: { canonical: "/brain" },
};

/** FAQ answers that depend on config are filled in here, never hard-coded. */
function faqItems() {
  return site.faq
    .filter((f) => f.published && f.a)
    .map((f) => {
      if (f.a === "sources") {
        const names = confirmed(site.sources).map((s) => (s.name === "WhatsApp" ? "WhatsApp exports" : s.name));
        if (!names.length) return { q: f.q, a: "We’ll confirm the list of supported apps on the audit call." };
        const n = names.length >= 30 ? `${Math.floor(names.length / 10) * 10}+, including ` : "";
        return { q: f.q, a: `${n}${names.slice(0, -1).join(", ")} and ${names.at(-1)}.` };
      }
      return { q: f.q, a: f.a };
    });
}

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://alro.one";

/** Organization, SoftwareApplication and FAQPage, from the same content the page renders. */
function jsonLd(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${base}/#org`, name: "alro", url: base, logo: `${base}/icon.svg`, email: site.email, address: { "@type": "PostalAddress", addressLocality: site.city, addressCountry: "IN" } },
      {
        "@type": "SoftwareApplication",
        name: site.product,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Self-hosted",
        description: metadata.description,
        publisher: { "@id": `${base}/#org` },
        url: base,
      },
      { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
}

export default function Home() {
  const faq = faqItems();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(faq)).replace(/</g, "\\u003c") }} />
      <Hero />
      <Problem />
      <Cost />
      <Trust />
      <Timeline />
      <Fit />
      <FoundersLetter />

      <section className="h-sec" id="faq" aria-labelledby="h-faq">
        <div className="wrap">
          <div className="h-faq-wrap">
            <div>
              <h2 id="h-faq" className="t-h2">
                Before you book
              </h2>
            </div>
            <Faq items={faq} />
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
