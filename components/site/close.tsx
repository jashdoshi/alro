import Link from "next/link";
import { web } from "@/content/web";
import { Roll } from "./roll";

/** The quiet ending on every page: two words and the one button. */
export function Close() {
  return (
    <section className="end">
      <p className="end-line">{web.close.line}</p>
      <Link href={web.cta.href} className="s-btn" transitionTypes={["page"]}>
        <Roll text={web.close.cta} /> <span aria-hidden="true">→</span>
      </Link>
    </section>
  );
}
