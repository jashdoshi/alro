import type { Metadata } from "next";
import { site } from "@/content/site";
import { web } from "@/content/web";
import { PageIn } from "@/components/site/page-in";
import { Qualifier } from "@/components/site/qualifier";

export const metadata: Metadata = {
  title: "Start a project",
  description: "Five quick questions about your business, then pick a time for a 20-minute call.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PageIn>
      <section className="cn">
        <div className="cn-side">
          <p className="s-mono s-dim">Start a project</p>
          <h1 className="ph-title">{web.qualifier.title}</h1>
          <p className="cn-sub">{web.qualifier.sub}</p>
          <p className="cn-alt">
            <span className="s-mono s-dim">Rather write?</span>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        </div>
        {/* the questions sit on a single sheet of paper in the room */}
        <div className="cn-sheet">
          <Qualifier copy={web.qualifier} bookingUrl={site.bookingUrl} />
        </div>
      </section>
    </PageIn>
  );
}
