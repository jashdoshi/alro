import type { ReactNode } from "react";
import { Heading } from "@/components/ui/reveal";

export const LegalPlaceholder = ({ children }: { children: ReactNode }) => <p className="t-label muted border border-dashed border-grey2 p-4">{children}</p>;

export function LegalPage({ label, title, lead, updated, sections }: { label: string; title: string; lead: string; updated: string; sections: { id: string; title: string; body: ReactNode }[] }) {
  return (
    <>
      <section className="pb-24 pt-16 md:pt-24" aria-labelledby="legal-h">
        <div className="wrap">
          <p className="t-label muted mb-8">{label}</p>
          <div className="grid12 gap-y-6">
            <Heading as="h1" id="legal-h" immediate className="t-h1 col-span-4 md:col-span-9">
              {title}
            </Heading>
            <p className="t-body col-span-4 muted md:col-span-6">{lead}</p>
            <p className="t-label muted col-span-4 md:col-span-3 md:col-start-10 md:text-right">Last updated: {updated}</p>
          </div>
          <div className="mt-20">
            {sections.map((s, k) => (
              <article key={s.id} id={s.id} className="grid12 gap-y-4 border-t border-grey2 py-10">
                <h2 className="t-label col-span-4 md:col-span-3">
                  {String(k + 1).padStart(2, "0")} — {s.title}
                </h2>
                <div className="col-span-4 grid max-w-[62ch] gap-4 text-[17px] leading-[1.65] md:col-span-6 md:col-start-5 [&_li]:border-t [&_li]:border-grey2 [&_li]:py-2">{s.body}</div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
