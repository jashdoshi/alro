import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProject } from "@/content/site";

/** Case-study template. Only published projects render; none are published on alro.one. */
export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? { title: p.name, description: p.summary } : {};
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const img = p.images[0];
  return (
    <section className="pb-24 pt-12 md:pt-20">
      <div className="wrap">
        <p className="t-label muted mb-6">{p.type}</p>
        <h1 className="t-h1">{p.name}</h1>
        <p className="t-body mt-6">{p.summary}</p>
        {img && <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="100vw" className="mt-12 aspect-video w-full object-cover object-top" priority />}
      </div>
    </section>
  );
}
