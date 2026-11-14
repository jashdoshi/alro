"use client";

import { track } from "@vercel/analytics";
import Link from "next/link";
import type { ReactNode } from "react";
import { bookCall, bookIsExternal } from "@/lib/routes";

/** The site's primary CTA. Opens the booking page (or /contact until one is set) and records the click. */
export function BookCall({ className, children, from, ...rest }: { className?: string; children: ReactNode; from: string } & Record<`data-${string}`, string | boolean>) {
  const props = {
    className,
    onClick: () => track("book_call", { from }),
    ...rest,
  };
  return bookIsExternal ? (
    <a href={bookCall} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  ) : (
    <Link href={bookCall} {...props}>
      {children}
    </Link>
  );
}
