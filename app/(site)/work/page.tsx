import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { frame, web } from "@/content/web";
import { PageIn } from "@/components/site/page-in";
import { Tilt } from "@/components/site/tilt";
import { Roll } from "@/components/site/roll";
import { Close } from "@/components/site/close";

export const metadata: Metadata = {
  title: "Work",
  description: "Websites alro has built for designers, products and people who were better than their old website.",
  alternates: { canonical: "/work" },
};

// the rhythm down the page: wide, then inset right, inset left, and round again
const lay = ["is-wide", "is-right", "is-left"];

export default function WorkPage() {
  return (
    <PageIn>
      <header className="ph">
        <p className="s-mono s-dim">{web.work.kicker}</p>
        <h1 className="ph-title">{web.work.title}</h1>
      </header>

      <div className="pls">
        {web.work.items.map((w, i) => {
          const ext = w.href && !w.href.startsWith("/");
          return (
            <article key={w.slug} id={w.slug} className={`pl ${lay[i % 3]}`} style={{ "--c": w.color } as React.CSSProperties} aria-labelledby={`pl-${w.slug}`} data-reveal>
              <Tilt className="pl-sheet">
                {Array.from({ length: w.frames }, (_, f) => (
                  <Image key={f} src={frame(w.slug, f)} alt={f ? "" : `${w.name}: ${w.kind.toLowerCase()} website`} width={1440} height={900} sizes="(max-width: 900px) 100vw, 80vw" className={f ? "pl-flip" : ""} style={{ "--f": f } as React.CSSProperties} />
                ))}
                <span className="pl-gloss" aria-hidden="true" />
              </Tilt>
              <div className="pl-cap">
                <h2 id={`pl-${w.slug}`} className="pl-name">
                  {w.name}
                </h2>
                <p className="s-mono s-dim">
                  {w.kind} · {w.year}
                </p>
                <p className="pl-line">{w.line}</p>
                {w.outcome && <p className="pl-out">{w.outcome}</p>}
                {w.href && (
                  <Link href={w.href} className="pl-go" target={ext ? "_blank" : undefined} rel={ext ? "noreferrer" : undefined}>
                    <Roll text={ext ? "Visit site" : "Open it"} /> <span aria-hidden="true">{ext ? "↗" : "→"}</span>
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <Close />
    </PageIn>
  );
}
