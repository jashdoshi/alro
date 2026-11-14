import Image from "next/image";
import Link from "next/link";
import { BookCall } from "@/components/book-call";
import { Arrow, SectionHead, Swap } from "@/components/flow/bits";
import { BrainDemo } from "@/components/home/brain-demo";
import { BrainFlow } from "@/components/home/brain-flow";
import { Faq } from "@/components/home/faq";
import { HeroDemo } from "@/components/home/hero-demo";
import { LabMedia } from "@/components/home/lab-media";
import { TeardownForm } from "@/components/home/teardown-form";
import { Illo, type IlloName } from "@/components/illustrations/illo";
import { foundingPlaces, routes } from "@/lib/routes";
import { work } from "@/lib/work";

/* Copy: alro website skeleton (sections 02–09). Footer/CTA (10) lives in the layout. */

const services = [
  {
    n: "01",
    name: "Bespoke websites",
    line: "An introduction worth making.",
    body: "Your first meeting with a customer often happens without you in the room. We make sure your website makes that introduction count.",
    cta: "Explore websites",
    href: routes.websites,
  },
  {
    n: "02",
    name: "Company Brain",
    line: "The answer is probably in there somewhere.",
    body: "In a document, a spreadsheet, a call from last Tuesday. We connect what your company knows, so your team spends less time looking for it.",
    cta: "Explore Company Brain",
    href: routes.companyBrain,
  },
];

const pillars: { t: string; c: string; illo: IlloName }[] = [
  { t: "Connected knowledge", c: "What your team needs, without the scavenger hunt.", illo: "connected" },
  { t: "Answers with sources", c: "Grounded in your business, not plausible-sounding guesses.", illo: "cited" },
  { t: "Less busywork", c: "Less copying, chasing and updating between tools.", illo: "automate" },
];

const process: { t: string; c: string; illo: IlloName }[] = [
  { t: "Figure out the real problem.", c: "Your business, audience, tools and constraints. The right problem, not the most interesting one.", illo: "discover" },
  { t: "Make the plan make sense.", c: "What we’re building, why, what it costs and what success looks like. In writing.", illo: "plan" },
  { t: "Build. Test. Refine.", c: "Something real early, then feedback, then better, until it does its job.", illo: "build" },
  { t: "Launch isn’t the whole story.", c: "A proper handover, and support afterwards if you want it.", illo: "care" },
];

const philosophy: { t: string; c: string; illo: IlloName }[] = [
  { t: "Taste matters.", c: "Especially when everyone has access to the same tools.", illo: "taste" },
  { t: "It has to work.", c: "Beyond the demo and after the launch.", illo: "works" },
  { t: "Keep it useful.", c: "Complexity isn’t the same thing as value.", illo: "simple" },
];

const promises = [
  { t: "Fixed scope and price", c: "Agreed in writing before anything starts." },
  { t: "You own everything", c: "Code, files, accounts and decisions, handed over." },
  { t: "The founders do the work", c: "No account managers. You talk to the people building it." },
  { t: "Stop when you like", c: "Each stage is scoped on its own. No lock-in." },
];

const founders = [
  { name: "Sumedh", role: "Design and build", src: "/images/sumedh-kudav.jpg" },
  { name: "Jash", role: "AI and systems", src: "/images/jash-doshi.jpg" },
];

const labKinds = {
  "company-knowledge-assistant": "assistant",
  "promptly-app": "promptly-site",
  "founder-one-portfolio": "sumedh-portfolio",
  "founder-two-portfolio": "jash-portfolio",
} as const;

export default function Home() {
  return (
    <>
      {/* ═════════ 02 · HERO ═════════ */}
      <section data-hero-root className="relative overflow-x-clip pb-[clamp(2rem,5vh,3.5rem)] pt-[clamp(7.5rem,17vh,10rem)]">
        <div className="wrap relative">
          <h1 className="flex flex-col font-serif leading-[0.98] tracking-[-0.025em]">
            <span className="block w-fit text-[clamp(2.5rem,7.6vw,8.2rem)] will-change-transform md:whitespace-nowrap" data-hero="top">
              All brains.
            </span>
            <span className="block w-fit self-end text-right text-[clamp(2.5rem,7.6vw,8.2rem)] will-change-transform md:whitespace-nowrap" data-hero="bottom">
              Good{" "}
              <span className="relative inline-block italic">
                looks too.
                <svg data-hero="underline" className="pointer-events-none absolute -bottom-[0.1em] left-[-3%] h-[0.26em] w-[106%] overflow-visible" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 14 C 60 4, 140 2, 200 8 S 280 16, 296 6" stroke="var(--grey)" strokeWidth="3" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke" />
                </svg>
              </span>
            </span>
          </h1>

          <div className="mt-[clamp(2.5rem,6vh,4.5rem)] grid items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
            <div className="grid max-w-[30rem] gap-7">
              <p className="text-[1.125rem] font-light leading-[1.625] text-copy/70" data-hero="text">
                Your website brings the work in. Your Company Brain helps the team handle it. We build both, for D2C brands, studios, consultancies, agencies and startups.
              </p>
              <div className="flex flex-col items-start gap-6 sm:flex-row sm:flex-wrap sm:items-center">
                <BookCall from="hero" className="btn liquid" data-hero="cta">
                  <Swap>Book a 20-min call</Swap>
                  <Arrow />
                </BookCall>
                <Link href="#teardown" className="line-link" data-hero="cta">
                  Get a free site teardown
                  <Arrow />
                </Link>
              </div>
              <div className="flex items-center gap-4 pt-2" data-hero="hint">
                <span className="flex -space-x-2.5">
                  {founders.map((f) => (
                    <Image key={f.name} src={f.src} alt="" width={40} height={40} className="h-10 w-10 rounded-full border-2 border-paper object-cover" />
                  ))}
                </span>
                <span className="text-[14px] leading-snug text-copy/70">
                  You work directly with the founders,
                  <br />
                  Sumedh and Jash.
                </span>
              </div>
            </div>
            <div data-hero="aside">
              <HeroDemo />
            </div>
          </div>
        </div>
      </section>


      <div className="relative" data-flow-wrap>
        {/* scroll-drawn line behind the services */}
        <svg data-flow-line className="pointer-events-none absolute inset-0 z-0 hidden h-full w-full md:block" viewBox="0 0 1440 2400" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d="M1300 0 C 1420 300, 1100 520, 980 760 S 300 1000, 180 1300 S 420 1900, 760 2050 S 1240 2250, 1180 2400" stroke="var(--grey)" strokeOpacity=".35" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>

        {/* ═════════ 03 · SERVICES ═════════ */}
        <section id="services" className="section relative z-[1] scroll-mt-24">
          <div className="wrap">
            <SectionHead
              eyebrow="What we do"
              title={
                <>
                  How you show up. <em>How you work.</em> One team for both.
                </>
              }
              lead="A great site brings in enquiries your team then has to chase across inboxes, docs and tools. We fix both ends, together or one at a time."
            />
            <div className="mt-[clamp(2.5rem,5vw,4rem)] grid gap-6 lg:grid-cols-2">
              {services.map((s, k) => (
                <article key={s.n} className="panel surface flex flex-col gap-8" data-reveal="fade">
                  <div className="relative overflow-hidden rounded-2xl" data-clip>
                    {k === 0 ? <WebsiteCraft /> : <BrainFlow />}
                  </div>
                  <div className="relative grid gap-4">
                    <h3 className="h3">{s.name}</h3>
                    <p className="font-serif text-[1.35rem] italic leading-snug text-copy/80">{s.line}</p>
                    <p className="body max-w-[30rem]">{s.body}</p>
                  </div>
                  <div className="relative mt-auto">
                    <Link href={s.href} className="line-link">
                      {s.cta}
                      <Arrow />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ═════════ 05 · COMPANY BRAIN ═════════ */}
      <section id="brain" className="section relative overflow-hidden bg-mist/55">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)]">
          <SectionHead
            eyebrow="Company Brain"
            title={
              <>
                Your business knows a lot. <em>Finding it</em> shouldn’t be a full-time job.
              </>
            }
            lead="Ask a question, get an answer with its sources. Try one."
          />
          <div data-reveal="fade">
            <BrainDemo />
          </div>
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-3" data-reveal-group>
            {pillars.map((p) => (
              <div key={p.t} className="icard">
                <Illo name={p.illo} />
                <h3>{p.t}</h3>
                <p>{p.c}</p>
              </div>
            ))}
          </div>
          <div className="panel surface grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end" data-reveal="fade">
            <div className="grid gap-4">
              <span className="chip w-fit">{foundingPlaces} places open</span>
              <h3 className="h3">
                Become a <em>founding pilot partner.</em>
              </h3>
              <p className="body max-w-[34rem]">
                Company Brain is a working prototype. We’re piloting it with a few teams at a founding rate, in return for honest feedback and, if it works, a case study.
              </p>
            </div>
            <div className="flex flex-col items-start gap-5 lg:items-end">
              <Link href={`${routes.contact}?topic=company-brain`} className="btn liquid">
                <Swap>Apply for a place</Swap>
                <Arrow />
              </Link>
              <Link href={routes.companyBrain} className="line-link">
                Explore Company Brain
                <Arrow />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═════════ 06 · SELECTED WORK — from the lab ═════════ */}
      <section id="work" className="section scroll-mt-24">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHead
              eyebrow="Work"
              title={
                <>
                  Less talk. <em>More things</em> we’ve actually made.
                </>
              }
                          />
            <p className="tiny max-w-[22rem] md:text-right" data-reveal="fade">
              Each one labelled for what it is. No invented clients.
            </p>
          </div>
          <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-12 md:grid-cols-2 md:[&>*:nth-child(even)]:mt-24">
            {work.map((w) => {
              const externalHref = w.externalLink?.href !== "#" ? w.externalLink?.href : undefined;
              const WorkLink = externalHref ? "a" : Link;
              const href = externalHref ?? `/work/${w.slug}`;

              return (
                <WorkLink
                  key={w.slug}
                  href={href}
                  className="pcard grid gap-4 no-underline"
                  data-cursor-flower
                  {...(externalHref
                    ? { target: "_blank", rel: "noopener noreferrer", "aria-label": `${w.title} — opens the external site in a new tab` }
                    : {})}
                >
                  <div className="media" data-clip>
                    <LabMedia kind={labKinds[w.slug as keyof typeof labKinds] ?? "design"} />
                  </div>
                  <div className="flex items-start justify-between gap-6" data-reveal="fade">
                    <div className="grid gap-2">
                      <h3 className="text-[1.6rem] leading-tight">{w.title}</h3>
                      <span className="tiny">{w.label}</span>
                      <p className="body max-w-[34rem]">{w.summary}</p>
                    </div>
                    <span className="mt-1 grid h-11 w-11 flex-none place-items-center rounded-full border border-ink/15">
                      <Arrow className="h-4 w-4" />
                    </span>
                  </div>
                </WorkLink>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═════════ CLIENT + PROMISES ═════════ */}
      <section className="section bg-mist/55">
        <div className="wrap grid gap-[clamp(3rem,6vw,5rem)]">
          <figure className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end" data-reveal="fade">
            {/* TODO: replace with Promptly's real quote, name and role. Never ship the bracketed text. */}
            <blockquote className="font-serif text-[clamp(1.6rem,3.4vw,2.8rem)] leading-[1.12] tracking-[-0.01em]">
              “[Testimonial from Promptly: one or two sentences on what changed after working with alro.]”
            </blockquote>
            <figcaption className="flex items-center justify-between gap-6 border-t border-ink/12 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <span className="grid gap-1">
                <span className="text-[15px] font-medium">[Name]</span>
                <span className="tiny">[Role], Promptly</span>
              </span>
              <a href="https://www.trypromptlyapp.com" target="_blank" rel="noopener noreferrer" className="line-link">
                See the site
                <Arrow />
              </a>
            </figcaption>
          </figure>
          <ul className="grid gap-x-6 gap-y-8 border-t border-ink/12 pt-[clamp(2rem,4vw,3rem)] sm:grid-cols-2 lg:grid-cols-4" data-reveal-group>
            {promises.map((p) => (
              <li key={p.t} className="grid gap-2">
                <span className="flex items-center gap-2.5 text-[16px] font-medium">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9.5" />
                    <path d="M8 12.5l2.6 2.6L16 9.5" />
                  </svg>
                  {p.t}
                </span>
                <span className="body !text-[15px]">{p.c}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ═════════ 07 · PROCESS ═════════ */}
      <section className="section">
        <div className="wrap grid gap-[clamp(3rem,6vw,5rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHead
              eyebrow="Process"
              title={
                <>
                  We like a good idea. <em>We like a working one more.</em>
                </>
              }
              lead="We start with what you’re trying to achieve, not with which technology to throw at it."
            />
          </div>
          <ol className="relative" data-steps>
            <span className="absolute bottom-16 left-[1.625rem] top-2 w-px bg-ink/12" aria-hidden="true">
              <span className="block h-full w-full origin-top bg-ink" data-steps-fill />
            </span>
            {process.map((p, k) => (
              <li key={p.t} className={`step ${k === 0 ? "is-active" : ""}`} data-step>
                <span className="dot">{String(k + 1).padStart(2, "0")}</span>
                <div className="grid gap-5 pt-2.5 sm:grid-cols-[minmax(0,1fr)_11rem] sm:items-start sm:gap-8">
                  <div className="grid gap-3">
                    <h3 className="title text-[clamp(1.6rem,3vw,2.4rem)] leading-tight">{p.t}</h3>
                    <p className="copy body max-w-[28rem]">{p.c}</p>
                  </div>
                  <Illo name={p.illo} className="copy w-full max-w-[14rem]" />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ═════════ 08 · PHILOSOPHY ═════════ */}
      <section className="section bg-white/60">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)]">
          <span className="eyebrow" data-reveal="fade">
            Philosophy
          </span>
          <h2 className="manifesto max-w-[24ch]" data-scrub-words>
            Good technology should make things simpler. Not give you another thing to manage.
          </h2>
          <p className="quote max-w-[36rem]" data-reveal="fade">
            We don’t believe every problem needs an AI agent. Or another dashboard.
          </p>
          <div className="grid gap-x-6 gap-y-12 pt-4 md:grid-cols-3" data-reveal-group>
            {philosophy.map((p) => (
              <div key={p.t} className="icard">
                <Illo name={p.illo} />
                <h3>{p.t}</h3>
                <p>{p.c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════ FREE SITE TEARDOWN ═════════ */}
      <section id="teardown" className="section scroll-mt-24">
        <div className="wrap">
          <div className="panel surface grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center" data-reveal="fade">
            <div className="grid gap-5">
              <span className="eyebrow">Free site teardown</span>
              <h2 className="h2 max-w-[18ch]">
                Is your site costing you <em>enquiries?</em>
              </h2>
              <p className="lead max-w-[32rem]">
                Send us the address. Within two working days you get a five-minute video from a founder: what’s working, what’s getting in the way, and what we’d fix first. Yours to keep, whoever you hire.
              </p>
            </div>
            <div className="grid gap-6 lg:grid-cols-[1fr_9rem] lg:items-center">
              <TeardownForm />
              <Illo name="letter" className="hidden lg:block" />
            </div>
          </div>
        </div>
      </section>

      {/* ═════════ 09 · FAQ ═════════ */}
      <section className="section">
        <div className="wrap grid gap-[clamp(2.5rem,5vw,4rem)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)]">
          <SectionHead
            eyebrow="FAQ"
            title={
              <>
                Fair <em>questions.</em>
              </>
            }
          />
          <div data-reveal="fade">
            <Faq />
          </div>
        </div>
      </section>
    </>
  );
}

/* ───────── service-card visuals ───────── */

/** Websites: exceptional web craft — a type-led page in a browser frame. */
function WebsiteCraft() {
  return (
    <div className="plate aspect-[16/10] p-[6%]" data-clip-img>
      <div className="window h-full">
        <div className="window-bar">
          <i />
          <i />
          <i />
        </div>
        <div className="grid h-[calc(100%-31px)] grid-cols-[1.3fr_1fr] gap-4 p-4">
          <div className="flex flex-col justify-between">
            <p className="tiny !text-[8px]">Studio — since 2014</p>
            <p className="font-serif text-[clamp(1rem,2.2vw,1.6rem)] leading-[1.02]">
              Made for <em>people</em> who notice.
            </p>
            <div className="flex gap-1.5">
              <span className="h-5 w-16 rounded-full bg-ink" />
              <span className="h-5 w-12 rounded-full border border-ink/30" />
            </div>
          </div>
          <div className="relative overflow-hidden rounded-md">
            <Image src="/images/alro-web-craft.png" alt="" fill sizes="(min-width: 1024px) 220px, 38vw" className="object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
}
