import { Fade } from "@/components/ui/reveal";

/** What the free knowledge audit gives you. Shared by the closing section and /audit. */
export function AuditSteps() {
  const steps = [
    { h: "Where your team loses the most time", p: "" },
    { h: "What to hand over to Alro first", p: "" },
    { h: "What it would look like on your own tools", p: "You keep the map either way." },
  ];
  return (
    <ol className="grid gap-px overflow-hidden rounded-[4px] border border-grey2 bg-grey2 md:grid-cols-3">
      {steps.map((s, i) => (
        <Fade as="li" key={s.h} delay={i * 120} className="bg-ground p-6 md:p-8">
          <span className="serif block text-[72px] leading-none tracking-[-0.03em] md:text-[104px]">{i + 1}</span>
          <p className="serif mt-8 text-[24px] leading-tight md:text-[28px]">{s.h}</p>
          {s.p && <p className="t-small muted mt-3">{s.p}</p>}
        </Fade>
      ))}
    </ol>
  );
}
