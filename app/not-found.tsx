import Link from "next/link";
import { Cta } from "@/components/ui/bits";

export default function NotFound() {
  return (
    <section className="flex min-h-[70svh] items-center pb-24 pt-12">
      <div className="wrap">
        <p className="t-label muted mb-6">404</p>
        <h1 className="t-display">This page isn’t in the Brain.</h1>
        <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Cta />
          <Link href="/" className="tlink">
            Back home <span className="arr" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
