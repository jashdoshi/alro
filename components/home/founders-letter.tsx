import { isProd, site } from "@/content/site";
import { FounderPair } from "./founders-photo";

/** A note from the two founders, beside their photos. Never shows a draft in production. */
export function FoundersLetter() {
  const { status, body, signed } = site.foundersLetter;
  if (status !== "published" && isProd) return null;
  const first = site.founders.map((f) => f.name.split(" ")[0]).join(" and ");
  return (
    <section className="h-sec" id="founders" aria-labelledby="h-founders">
      <div className="wrap h-split !items-stretch">
        <FounderPair className="relative min-h-[340px] grid-cols-2 gap-1 overflow-hidden rounded-[14px]" sizes="(min-width:900px) 21vw, 50vw" />
        <div className="h-card flex flex-col justify-center !p-8 md:!p-12">
          <h2 id="h-founders" className="meta">
            A note from {first}
          </h2>
          <div className="mt-6 grid gap-5">
            {body.map((p) => (
              <p key={p} className="text-[20px] leading-[1.45] tracking-[-0.01em] md:text-[23px]">
                {p}
              </p>
            ))}
          </div>
          <p className="mt-8 text-[15px] font-medium">{signed}</p>
          <p className="muted text-[14px]">Founders, alro</p>
        </div>
      </div>
    </section>
  );
}
