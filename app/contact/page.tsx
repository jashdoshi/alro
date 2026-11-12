import type { Metadata } from "next";
import { ContactFormV3, type Topic } from "@/components/contact/contact-form-v3";
import { PageHero } from "@/components/flow/page-hero";
import { Illo, type IlloName } from "@/components/illustrations/illo";
import { email } from "@/lib/routes";

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us what you’re working on. Websites, Company Brain, or not sure yet: every message is read by the founders, and every reply is personal.",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const topics: Topic[] = ["websites", "company-brain", "not-sure"];

const next: { t: string; c: string; illo: IlloName }[] = [
  { t: "We read your note.", c: "The founders, personally. No ticket number.", illo: "letter" },
  { t: "A short call.", c: "If it looks like a fit: your goals, tools and constraints.", illo: "call" },
  { t: "A written proposal.", c: "What, why, what it costs. Nothing starts until you agree.", illo: "proposal" },
];

export default async function ContactPage({ searchParams }: Props) {
  const raw = (await searchParams).topic;
  const value = Array.isArray(raw) ? raw[0] : raw;
  const topic = topics.find((t) => t === value);

  return (
    <>
      <PageHero
        eyebrow="Have something in mind?"
        top="Something you want"
        bottom={
          <>
            to make <em>better?</em>
          </>
        }
        lead="Tell us what you’re working on."
      />

      <section className="section !pt-[clamp(1rem,3vw,2rem)]">
        <div className="wrap grid gap-[clamp(3.5rem,7vw,6rem)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)]">
          <div className="min-w-0" data-reveal="fade">
            {/* key: the footer's topic links can change ?topic= without leaving the page */}
            <ContactFormV3 key={topic ?? "none"} initialTopic={topic} />
          </div>

          <aside className="grid content-start gap-10 lg:sticky lg:top-32 lg:self-start" aria-labelledby="next-heading">
            <div className="grid gap-4">
              <span className="eyebrow">What happens next</span>
              <h2 id="next-heading" className="font-serif text-[clamp(1.75rem,3vw,2.4rem)] leading-tight">
                Simple, <em>on purpose.</em>
              </h2>
            </div>
            <ol className="m-0 grid list-none gap-0 border-t border-ink/12 p-0" data-reveal-group>
              {next.map((s, k) => (
                <li key={s.t} className="grid grid-cols-[7.5rem_1fr] items-center gap-5 border-b border-ink/12 py-5">
                  <Illo name={s.illo} className="!rounded-xl" />
                  <div className="grid gap-1">
                    <span className="tiny">{String(k + 1).padStart(2, "0")}</span>
                    <h3 className="text-[1.35rem] leading-snug">{s.t}</h3>
                    <p className="body">{s.c}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="grid gap-3">
              <span className="tiny">Prefer email?</span>
              <a href={`mailto:${email}`} className="line-link w-fit">
                {email}
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
