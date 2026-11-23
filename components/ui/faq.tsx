"use client";

import { useId, useState } from "react";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return (
    <ul className="h-faq border-b border-grey2">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <li key={it.q} className="border-t border-grey2">
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`${id}-${i}`} onClick={() => setOpen(on ? null : i)}>
                {it.q}
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </button>
            </h3>
            <div id={`${id}-${i}`} hidden={!on} role="region" aria-label={it.q}>
              <p className="muted max-w-[62ch] pb-6">{it.a}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
