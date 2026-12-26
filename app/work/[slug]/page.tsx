import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site, project } from "@/content/site";
import { Case } from "@/components/film/case";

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
  // the same order as the film
  const order = ["coachivaa", "araaha", "dheer", "peakform", "jash", "sumedh"].map((s) => project(s)).filter((p) => p !== undefined), next = order[(order.indexOf(pr) + 1) % order.length];

  return <Case pr={pr} next={next} />;
}
