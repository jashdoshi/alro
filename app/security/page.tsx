import type { Metadata } from "next";
import { Cta, Source } from "@/components/ui/bits";
import { Fade, Heading } from "@/components/ui/reveal";
import { confirmed, dataClaimText, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Your data stays yours",
  description: "Where Alro Brain runs, who sees what, what needs your approval, and what we are still working on.",
  alternates: { canonical: "/security" },
};

export default function Security() {
  const sections = confirmed(site.securityPage).map((s) => ({ ...s, body: s.body === "claim" ? dataClaimText() : s.body }));
  const working = confirmed(site.stillWorking);
  return (
    <section className="pb-24 pt-12 md:pt-20" aria-labelledby="sec-h">
      <div className="wrap">
        <div className="mx-auto max-w-[880px]">
          <p className="t-label muted mb-8">Security</p>
          <Heading as="h1" id="sec-h" immediate className="t-h1">
            Your data stays yours.
          </Heading>
          <p className="t-body mt-6 max-w-[52ch]">{dataClaimText()}</p>
          <div className="mt-16 md:mt-24">
            {sections.map((s, i) => (
              <Fade as="section" key={s.title} className="grid gap-x-8 gap-y-3 border-t border-grey2 py-10 md:grid-cols-[56px_1fr]">
                <span className="t-label muted pt-2">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="serif text-[28px] leading-tight md:text-[34px]">{s.title}</h2>
                  <p className="t-body mt-3 max-w-[56ch]">{s.body}</p>
                </div>
              </Fade>
            ))}
            {working.length > 0 && (
              <Fade as="section" className="grid gap-x-8 gap-y-3 border-y border-grey2 py-10 md:grid-cols-[56px_1fr]">
                <span className="t-label muted pt-2">{String(sections.length + 1).padStart(2, "0")}</span>
                <div>
                  <h2 className="serif text-[28px] leading-tight md:text-[34px]">What we’re still working on</h2>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {working.map((w) => (
                      <li key={w.item}>
                        <Source>{w.item}</Source>
                      </li>
                    ))}
                  </ul>
                </div>
              </Fade>
            )}
          </div>
          <div className="mt-16">
            <Cta />
          </div>
        </div>
      </div>
    </section>
  );
}
