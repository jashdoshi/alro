import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site, project } from "@/content/site";
import { Nav, Footer } from "@/components/p/chrome";
import { Ready } from "@/components/p/ready";

export function generateStaticParams() {
  return site.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const pr = project((await params).slug);
  return pr ? { title: `${pr.name}, by Alro`, description: pr.summary, alternates: { canonical: `/work/${pr.slug}` }, openGraph: { title: `${pr.name}, by Alro`, description: pr.summary, images: [{ url: pr.shots[0], width: 1280, height: 800 }] } } : {};
}

export default async function Work({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pr = project(slug);
  if (!pr) notFound();
  const i = site.projects.indexOf(pr);
  const next = site.projects[(i + 1) % site.projects.length];

  return (
    <>
      <Ready />
      <Nav home={false} />
      <main className="case">
        <Link href="/#work" className="case-back">← All work</Link>
        <h1 className="case-h">{pr.name}{pr.tag ? <small>{pr.tag}</small> : null}</h1>
        <div className="case-meta">
          <div><p>For</p><p>{pr.kind}</p></div>
          <div><p>We did</p><p>{pr.services.join(", ")}</p></div>
          <div><p>About</p><p>{pr.summary}</p></div>
          <div>
            <p>Live</p>
            {pr.href ? (
              <a href={pr.href} target="_blank" rel="noreferrer">Visit the site ↗</a>
            ) : (
              <a href={`mailto:${site.email}?subject=${encodeURIComponent(`About ${pr.name}`)}`}>{pr.tag === "Concept" ? "A concept, not a live site" : "Ask us about it →"}</a>
            )}
          </div>
        </div>
        {pr.quote || pr.result ? (
          <div className="case-said">
            {pr.quote ? <blockquote>&ldquo;{pr.quote.text}&rdquo;<footer>{pr.quote.by}</footer></blockquote> : null}
            {pr.result ? <p>{pr.result}</p> : null}
          </div>
        ) : null}
        <div className="case-shots">
          {pr.shots.map((s, k) => (
            <Image key={s} src={s} alt={k === 0 ? pr.alt : `${pr.name}, screen ${k + 1}`} width={1280} height={800} sizes="100vw" priority={k === 0} />
          ))}
        </div>
        <Link href={`/work/${next.slug}`} className="case-next">
          <span>Next project</span>
          <b>{next.name}</b>
        </Link>
      </main>
      <Footer />
    </>
  );
}
