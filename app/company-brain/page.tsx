import type { Metadata } from "next";
import Link from "next/link";
import { FaqList, type FaqItem } from "@/components/brain/faq-list";
import { Arrow, SectionHead, Swap } from "@/components/flow/bits";
import { PageHero } from "@/components/flow/page-hero";
import { BrainDemo } from "@/components/home/brain-demo";
import { Illo, type IlloName } from "@/components/illustrations/illo";
import { ciJobs, deployment, tracks } from "@/lib/content";
import { email, routes } from "@/lib/routes";

/*
 * /company-brain: a short visual overview. The problem, the demo, the three
 * jobs, how a pilot works, then the questions (integrations, data, hosting
 * and status live in the FAQ). Bracketed text is a placeholder the founders
 * still need to fill in. Keep it bracketed until then.
 * The closing CTA band lives in the layout footer.
 */

export const metadata: Metadata = {
  title: "Company Brain",
  description:
    "The answer is probably in there somewhere. Company Brain connects what your company already knows, with sources. A working prototype, offered as a scoped pilot.",
};

const pilotHref = `${routes.contact}?topic=company-brain`;

/** Enlarges a small text link's hit area to 44px without changing how it looks. */
const hit = "relative after:absolute after:-inset-x-1 after:-inset-y-3";

const frustrations: { t: string; illo: IlloName }[] = [
  { t: "The decision is in last Tuesday’s call notes. Somewhere.", illo: "lost" },
  { t: "The same update, retyped into three tools every week.", illo: "retype" },
  { t: "Onboarding means asking around.", illo: "askaround" },
  { t: "The latest version is called ‘final-v3’. Probably.", illo: "versions" },
];

const jobs: { label: string; illo: IlloName }[] = [
  { label: "Find", illo: "find" },
  { label: "Surface", illo: "surface" },
  { label: "Move", illo: "move" },
];

const pilotIllos: IlloName[] = ["discover", "pilot", "build", "care"];

const faqs: FaqItem[] = [
  {
    q: "Has it been deployed for a client?",
    a: "Not yet. It’s a working prototype, and we’re looking for the first teams to pilot it with. We’d rather say that than imply otherwise.",
  },
  {
    q: "Is Company Brain another chatbot?",
    a: "It can include a conversational assistant, but the value is in connecting the right company knowledge and workflows. The scope depends on what your team actually needs.",
  },
  {
    q: "Which tools can it connect to?",
    a: "We start with what you already use: documents, chat, email, a CRM and whatever tracks the work. Before committing, we check each tool’s integration options, permissions and limits, and only promise connectors we’ve built and tested. [List the connectors working in the prototype today.]",
  },
  {
    q: "Where does our data go?",
    a: `That’s agreed in discovery and written down before anything is connected: where it’s stored, which providers receive it, how permissions are enforced, how long it’s kept and how it’s deleted. It can run in a managed cloud, in your own cloud account, or on your own hardware. ${deployment.honesty}`,
  },
  {
    q: "Will it act on its own?",
    a: "It can raise notifications and trigger internal events. Anything that leaves your company, like an email, a booking or a change in another system, waits for a person to approve it.",
  },
  {
    q: "Is it a product or a custom build?",
    a: "Both, deliberately. The core is reusable; each deployment is configured for your tools, sources, permissions and branding. The proposal says what’s configured, what’s built for you and what’s licensed.",
  },
  {
    q: "Can we try it?",
    a: "We can walk you through the prototype on a call using sample data. A pilot then runs on your own sources, under an agreed scope.",
  },
  {
    q: "How much does a pilot cost, and will it save us money?",
    a: "It depends on the workflow, the sources and where it runs. You get a written proposal with scope, timeline and price first. There’s no blanket savings guarantee: the pilot is judged against criteria we agree up front.",
  },
];

export default function CompanyBrainPage() {
  return (
    <>
      <PageHero
        eyebrow="Company Brain"
        top="The answer is probably"
        bottom={<em>in there somewhere.</em>}
        lead="We connect what your company already knows, so your team stops looking for it. A working prototype, offered as a scoped pilot."
        actions={
          <>
            <Link href={pilotHref} className="btn liquid">
              <Swap>Explore a pilot</Swap>
              <Arrow />
            </Link>
            <Link href="#demo" className={`line-link ${hit}`}>
              See it work
              <Arrow />
            </Link>
          </>
        }
        aside={<HeroAssistant />}
      />

      {/* ═════════ THE PROBLEM ═════════ */}
      <section className="section">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)]">
          <SectionHead
            eyebrow="The problem"
            title={
              <>
                None of it is <em>dramatic.</em> It just adds up.
              </>
            }
          />
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4" data-reveal-group>
            {frustrations.map((f) => (
              <div key={f.t} className="icard">
                <Illo name={f.illo} />
                <h3>{f.t}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ DEMO ═════════ */}
      <section id="demo" className="section scroll-mt-24 bg-mist/55">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)]">
          <SectionHead
            eyebrow="See it work"
            title={
              <>
                Ask it something. <em>It shows its sources.</em>
              </>
            }
          />
          <div data-reveal="fade">
            <BrainDemo />
          </div>
          <p className="tiny" data-reveal="fade">
            Only the sources you choose to connect. Anything that leaves the company waits for a person.
          </p>
        </div>
      </section>

      {/* ═════════ THREE JOBS ═════════ */}
      <section className="section">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)]">
          <SectionHead
            eyebrow="What it does"
            title={
              <>
                Three jobs. <em>Done quietly.</em>
              </>
            }
          />
          <div className="grid gap-x-6 gap-y-14 md:grid-cols-3" data-reveal-group>
            {ciJobs.map((j, k) => (
              <div key={j.title} className="icard">
                <Illo name={jobs[k].illo} />
                <span className="tiny">{jobs[k].label}</span>
                <h3 className="!-mt-2">{j.title}</h3>
                <p className="font-serif !text-[1.1rem] italic !text-copy/75">“{j.example}”</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ HOW A PILOT WORKS ═════════ */}
      <section id="pilot" className="section scroll-mt-24 bg-mist/55">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)]">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHead
              eyebrow="How a pilot works"
              title={
                <>
                  Start small. Prove it. <em>Then build.</em>
                </>
              }
            />
            <p className="tiny max-w-[22rem] md:text-right" data-reveal="fade">
              Each stage is scoped and priced on its own. You can stop after any of them.
            </p>
          </div>
          <ol className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4" data-reveal-group>
            {tracks.systems.steps.map((s, k) => (
              <li key={s.title} className="icard">
                <Illo name={pilotIllos[k]} />
                <span className="tiny">{String(k + 1).padStart(2, "0")}</span>
                <h3 className="!-mt-2">{s.title.replace(/^Optional: (.)/, (_, c: string) => c.toUpperCase())}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═════════ FAQ ═════════ */}
      <section className="section">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHead
              eyebrow="Questions"
              title={
                <>
                  What teams <em>ask first.</em>
                </>
              }
            />
          </div>
          <div data-reveal="fade">
            <FaqList items={faqs} />
          </div>
        </div>
      </section>

      {/* ═════════ PILOT ENQUIRY ═════════ */}
      <section className="section !pt-0">
        <div className="wrap">
          <div className="panel surface grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end" data-reveal="fade">
            <div className="grid gap-5">
              <h2 className="h2 max-w-[20ch]">
                One workflow worth <em>fixing first?</em>
              </h2>
              <p className="lead">Tell us which one. We’ll say whether a pilot is worth doing, and if it isn’t, we’ll say that too.</p>
            </div>
            <div className="flex flex-col items-start gap-6 lg:items-end">
              <Link href={pilotHref} className="btn liquid">
                <Swap>Explore a pilot</Swap>
                <Arrow />
              </Link>
              <a href={`mailto:${email}`} className={`line-link ${hit}`}>
                {email}
                <Arrow />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ───────── hero aside: a compact, sourced-answer window. Illustrative only. ───────── */
function HeroAssistant() {
  return (
    <figure className="relative mx-auto w-full max-w-[560px]" aria-label="Illustration: a Company Brain assistant answering a question with its sources">
      <div className="window">
        <div className="window-bar">
          <i />
          <i />
          <i />
          <span className="ml-3 flex min-w-0 flex-1 items-center gap-2 text-[12px] font-medium text-copy/70">
            <span className="h-1.5 w-1.5 flex-none rounded-full bg-ink" />
            <span className="truncate">Company Brain</span>
          </span>
          <span className="hidden text-[11px] text-copy/45 sm:inline">Sample data</span>
        </div>
        <div className="grid gap-5 p-5 sm:p-6">
          <p className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-ink/[0.06] px-4 py-3 text-[14px] leading-snug">
            What did we agree with the supplier about the autumn reorder?
          </p>
          <div className="flex gap-3">
            <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-ink font-serif text-[13px] italic text-paper" aria-hidden="true">
              a.
            </span>
            <div className="grid min-w-0 gap-3">
              <p className="font-serif text-[clamp(1.05rem,1.8vw,1.3rem)] leading-snug">
                Reorder confirmed for early September at last season’s prices. Final quantities are still to be sent.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip">Email thread</span>
                <span className="chip">Call notes · Tue</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-ink/[0.02] px-4 py-3">
            <span className="flex items-center gap-2.5 text-[13px] text-copy/75">
              <span className="h-1.5 w-1.5 flex-none rounded-full bg-ink/40" />
              Sending final quantities has no owner yet
            </span>
            <span className="rounded-full border border-ink/20 px-3 py-1 text-[12px] text-copy/70">Needs a person</span>
          </div>
        </div>
      </div>
    </figure>
  );
}
