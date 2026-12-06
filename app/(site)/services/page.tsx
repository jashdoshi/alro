import type { Metadata } from "next";
import Image from "next/image";
import { demoShot, web } from "@/content/web";
import { PageIn } from "@/components/site/page-in";
import { Tilt } from "@/components/site/tilt";
import { Teardown } from "@/components/site/teardown";
import { Close } from "@/components/site/close";

export const metadata: Metadata = {
  title: "Services",
  description: "New websites, redesigns and care after launch. What each one includes, how long it takes, and how a project runs.",
  alternates: { canonical: "/services" },
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: web.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

/** one picture per service, made from the invented businesses */
function Visual({ slug }: { slug: string }) {
  if (slug === "redesign")
    return (
      <Tilt className="sv-sheet sv-split">
        <Image src={demoShot("ca", "before")} alt="" width={2048} height={1281} sizes="(max-width: 900px) 100vw, 50vw" />
        <Image src={demoShot("ca", "after")} alt="" width={2048} height={1281} sizes="(max-width: 900px) 100vw, 50vw" className="sv-split-after" />
        <span className="sv-split-line" aria-hidden="true" />
      </Tilt>
    );
  if (slug === "care")
    return (
      <Tilt className="sv-sheet">
        <Image src={demoShot("clinic", "after")} alt="" width={2048} height={1281} sizes="(max-width: 900px) 100vw, 50vw" />
        <span className="sv-mark" style={{ left: "6%", top: "64%", width: "33%", height: "12%" }} aria-hidden="true" />
        <span className="sv-mark" style={{ left: "60%", top: "14%", width: "36%", height: "78%" }} aria-hidden="true" />
      </Tilt>
    );
  return (
    <Tilt className="sv-sheet">
      <Image src={demoShot("cafe", "after")} alt="" width={2048} height={1281} sizes="(max-width: 900px) 100vw, 50vw" />
    </Tilt>
  );
}

export default function ServicesPage() {
  return (
    <PageIn>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <header className="ph">
        <p className="s-mono s-dim">{web.services.kicker}</p>
        <h1 className="ph-title">{web.services.title}</h1>
      </header>

      <div className="svs">
        {web.services.items.map((s, i) => (
          <article key={s.slug} id={s.slug} className={`sv ${i % 2 ? "is-flip" : ""}`} aria-labelledby={`sv-${s.slug}`} data-reveal>
            <Visual slug={s.slug} />
            <div className="sv-text">
              <p className="s-mono s-dim">{String(i + 1).padStart(2, "0")}</p>
              <h2 id={`sv-${s.slug}`} className="sv-name">
                {s.name}
              </h2>
              <p className="sv-line">{s.line}</p>
              <ul className="sv-list">
                {s.includes.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className="s-mono s-dim">{s.time}</p>
            </div>
          </article>
        ))}
      </div>

      <section className="s-sec" aria-labelledby="proc-title">
        <h2 id="proc-title" className="s-mono s-dim sv-k">
          {web.process.kicker}
        </h2>
        <ol className="pr">
          {web.process.steps.map((s, i) => (
            <li key={s.n} data-reveal style={{ "--i": i } as React.CSSProperties}>
              <span className="s-mono s-dim">{s.n}</span>
              <h3>{s.name}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="td" aria-labelledby="td-title">
        <div className="td-copy" data-reveal>
          <p className="s-mono td-k">{web.teardown.kicker}</p>
          <h2 id="td-title" className="s-h2">
            {web.teardown.title}
          </h2>
          <p className="td-body">{web.teardown.body}</p>
        </div>
        <div data-reveal>
          <Teardown copy={web.teardown} />
        </div>
      </section>

      <section className="s-sec" aria-labelledby="faq-title">
        <h2 id="faq-title" className="s-mono s-dim sv-k">
          Questions
        </h2>
        <div className="fq">
          {web.faq.map((f) => (
            <details key={f.q} data-reveal>
              <summary>
                {f.q}
                <span className="fq-ico" aria-hidden="true" />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <Close />
    </PageIn>
  );
}
