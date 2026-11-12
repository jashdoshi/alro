import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, SectionHead } from "@/components/flow/bits";
import { PageHero } from "@/components/flow/page-hero";
import { Illo, type IlloName } from "@/components/illustrations/illo";
import { labKind } from "@/components/work/lab-kind";
import { WorkIndex } from "@/components/work/work-index";
import { routes } from "@/lib/routes";
import { work, workKinds, type WorkKind } from "@/lib/work";

export const metadata: Metadata = {
  title: "Work",
  description:
    "From the lab: the founders’ earlier work, independent experiments and working AI prototypes, each labelled with what it is and what it does and doesn’t show.",
};

/* Two kinds of proof, never mixed up. Kinds and their labels come from lib/work. */
const evidence: { illo: IlloName; title: string; body: string; kinds: WorkKind[] }[] = [
  {
    illo: "craft",
    title: "Craft evidence",
    body: "Sites, interfaces and technical work, with who did what. Judge the thinking and the finish.",
    kinds: ["product", "portfolio", "experiment"],
  },
  {
    illo: "lab",
    title: "Capability evidence",
    body: "Working prototypes on sample data. What we can build, not results a client has had.",
    kinds: ["demonstration"],
  },
];

export default function WorkPage() {
  const items = work.map((w) => ({
    slug: w.slug,
    title: w.title,
    label: w.label,
    practice: w.practice,
    year: w.year,
    media: labKind(w),
    externalHref: w.externalLink?.href !== "#" ? w.externalLink?.href : undefined,
  }));

  return (
    <>
      <PageHero
        size="md"
        eyebrow="Work"
        top="Less talk."
        bottom={
          <>
            <em>More things</em> we’ve actually made.
          </>
        }
        lead="We’re a new studio, so we won’t borrow proof. Every piece says exactly what it is."
        actions={
          <Link href="#labels" className="line-link">
            How we label things
            <Arrow />
          </Link>
        }
      />

      {/* ═════════ index ═════════ */}
      <section className="section !pt-[clamp(1rem,3vw,2rem)]">
        <div className="wrap">
          <WorkIndex items={items} />
        </div>
      </section>

      {/* ═════════ how we label things ═════════ */}
      <section id="labels" className="section scroll-mt-24 bg-mist/55">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)]">
          <SectionHead
            eyebrow="How we label things"
            title={
              <>
                Two kinds of proof. <em>Never</em> mixed up.
              </>
            }
          />
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-2" data-reveal-group>
            {evidence.map((e) => (
              <div key={e.title} className="icard">
                <Illo name={e.illo} />
                <h3>{e.title}</h3>
                <p>{e.body}</p>
                <div className="chips">
                  {e.kinds.map((k) => (
                    <span key={k} className="chip">
                      {workKinds[k].title}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-4 md:flex-row md:items-baseline md:justify-between" data-reveal="fade">
            <p className="tiny max-w-[36rem]">Every label appears in the index above and again at the top of each piece.</p>
            <Link href={routes.contact} className="line-link w-fit">
              Ask us about any piece
              <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
