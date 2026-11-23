import type { Metadata } from "next";
import { AuditForm } from "@/components/audit-form";
import { AuditSteps } from "@/components/home/audit-steps";
import { TextLink } from "@/components/ui/bits";
import { Heading } from "@/components/ui/reveal";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Book a free knowledge audit",
  description: "Twenty minutes. See where your team loses the most time, and what it would look like on your own tools.",
  alternates: { canonical: "/audit" },
};

export default function AuditPage() {
  return (
    <section className="pb-24 pt-12 md:pt-20" aria-labelledby="audit-h">
      <div className="wrap">
        <p className="t-label muted mb-8">The free knowledge audit</p>
        <Heading as="h1" id="audit-h" immediate className="t-h1">
          Let’s find where your knowledge leaks.
        </Heading>
        <p className="t-body mt-6 max-w-[52ch]">Free, 20 minutes, and you keep the map either way.</p>
        <p className="t-small muted mt-2">20-minute video call. You get a written map afterwards.</p>
        <div className="mt-16 md:mt-20">
          <AuditSteps />
        </div>
        <div className="grid12 mt-20 gap-y-12 md:mt-28">
          <div className="col-span-4 md:col-span-12 lg:col-span-8">
            <h2 className="t-h3 mb-8">Tell us where to call</h2>
            <AuditForm connected={!!site.auditFormEndpoint} />
          </div>
          <aside className="col-span-4 md:col-span-12 lg:col-span-3 lg:col-start-10">
            <p className="t-label muted mb-3">Prefer to write?</p>
            <a href={`mailto:${site.email}`} className="tlink-inline">
              {site.email}
            </a>
            {site.bookingUrl && (
              <p className="mt-6">
                <a className="tlink" href={site.bookingUrl} target="_blank" rel="noreferrer">
                  Pick a time <span className="arr" aria-hidden="true">↗</span>
                </a>
              </p>
            )}
            <p className="t-small muted mt-8">
              Wondering what happens to your data? <TextLink href="/security">Read how we handle it</TextLink>
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
