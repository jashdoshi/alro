"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Home hero: a live mini demo of both halves of alro. On the left, a small
 * website for a furniture studio (what customers see). On the right, that
 * studio's Company Brain answering questions about it (what the team asks).
 * Each answer lights up the part of the site it's about. Cycles on its own
 * until someone picks a question. Sample data, labelled as such.
 */

type Spot = "stock" | "enquire" | "launch";

const convo: { q: string; a: string; src: string[]; spot: Spot }[] = [
  {
    q: "Which pieces are back in stock?",
    a: "The oak bench and the lounge chair, restocked on Tuesday.",
    src: ["Inventory sheet", "Supplier email"],
    spot: "stock",
  },
  {
    q: "What are visitors asking us about?",
    a: "Mostly delivery times. Most enquiries this month mention them.",
    src: ["Enquiry form", "Inbox"],
    spot: "enquire",
  },
  {
    q: "When does the new collection go live?",
    a: "Thursday. The page is drafted; the photos arrive on Monday.",
    src: ["Launch plan", "Call notes"],
    spot: "launch",
  },
];

const pieces = [
  { name: "Oak bench", art: "bench", back: true },
  { name: "Lounge chair", art: "chair", back: true },
  { name: "Side table", art: "table", back: false },
] as const;

export function HeroDemo() {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(0);
  const [ans, setAns] = useState<number | null>(null); // the answer on screen
  const [last, setLast] = useState(0); // what stays visible while it fades out
  const [auto, setAuto] = useState(true);
  const reduce = useRef(false);

  useEffect(() => {
    reduce.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // type the question, pause, answer; then move on while nobody has clicked
  useEffect(() => {
    const q = convo[i].q;
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    later(() => {
      setAns(null);
      setTyped(reduce.current ? q.length : 0);
    }, 0);
    if (!reduce.current) for (let n = 1; n <= q.length; n++) later(() => setTyped(n), 260 + n * 26);
    const typedAt = reduce.current ? 0 : 260 + q.length * 26;
    later(() => {
      setAns(i);
      setLast(i);
    }, typedAt + 650);
    if (auto && !reduce.current) later(() => setI((k) => (k + 1) % convo.length), typedAt + 5200);
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [i, auto]);

  const c = convo[i];
  const a = convo[ans ?? last];
  const lit = (s: Spot) => ans !== null && a.spot === s;

  return (
    <div className="hero-demo relative mx-auto w-full max-w-[720px]">
      <div className="grid overflow-hidden rounded-[1.25rem] border border-ink/10 bg-white shadow-[0_40px_80px_-40px_rgb(var(--shadow-rgb)/0.35)] sm:grid-cols-[1.25fr_1fr]">
        {/* ── the website ── */}
        <div className="relative border-b border-ink/10 sm:border-b-0 sm:border-r" aria-label="Sample website for a furniture studio">
          <div className="flex items-center gap-1.5 border-b border-ink/[0.07] px-3.5 py-2.5">
            <i className="h-2 w-2 rounded-full bg-ink/15" />
            <i className="h-2 w-2 rounded-full bg-ink/15" />
            <i className="h-2 w-2 rounded-full bg-ink/15" />
            <span className="ml-2 truncate rounded-full bg-ink/[0.05] px-2.5 py-0.5 text-[10px] text-copy/45">northfield.studio</span>
          </div>
          <div className="grid gap-3 p-4">
            <div className="flex items-center justify-between text-[10px] text-copy/50">
              <span className="font-serif text-[13px] text-copy">Northfield</span>
              <span className="flex gap-3">
                <span>Collection</span>
                <span className="hidden sm:inline">Studio</span>
                <span className={`hd-spot rounded-full px-2 py-0.5 ${lit("enquire") ? "is-lit" : ""}`}>Enquire</span>
              </span>
            </div>
            <div className={`hd-spot relative grid grid-cols-[1.2fr_1fr] items-end gap-3 rounded-lg p-1 ${lit("launch") ? "is-lit" : ""}`}>
              <div className="grid gap-2 pb-1">
                <span className="text-[9px] text-copy/50">New collection · Thursday</span>
                <p className="font-serif text-[clamp(1.05rem,2vw,1.5rem)] leading-[1.02]">
                  Quietly <em>exceptional</em> work.
                </p>
                <span className="w-fit rounded-full border border-ink/25 px-2.5 py-1 text-[9px]">View collection</span>
              </div>
              <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-black">
                <Image src="/images/alro-web-craft.png" alt="" fill sizes="160px" className="object-cover" priority />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {pieces.map((p) => (
                <div key={p.name} className={`hd-spot grid gap-1 rounded-lg p-1 ${p.back && lit("stock") ? "is-lit" : ""}`}>
                  <div className="plate grid aspect-[4/3] place-items-center rounded-md text-copy">
                    <Furniture kind={p.art} />
                  </div>
                  <span className="text-[10px] leading-tight">{p.name}</span>
                  <span className="text-[9px] leading-tight text-copy/50">{p.back && lit("stock") ? "Back in stock" : p.back ? "Restocking" : "In stock"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── the team's Company Brain ── */}
        <div className="flex min-h-[19rem] flex-col bg-paper/60">
          <div className="flex items-center justify-between border-b border-ink/[0.07] px-4 py-2.5 text-[11px]">
            <span className="flex items-center gap-2 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-ink" />
              Company Brain
            </span>
            <span className="text-copy/40">Sample data</span>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4" aria-live="polite">
            <p className="ml-auto min-h-[2.4em] w-fit max-w-[95%] rounded-2xl rounded-br-sm bg-ink/[0.06] px-3 py-2 text-[12.5px] leading-snug">
              {c.q.slice(0, typed)}
              {typed < c.q.length && <span className="hd-caret" />}
            </p>
            <div className={`flex gap-2.5 transition-opacity duration-500 ${ans !== null ? "opacity-100" : "opacity-0"}`}>
              <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-ink font-serif text-[11px] italic text-paper">a.</span>
              <div className="grid gap-2">
                <p className="font-serif text-[clamp(0.95rem,1.4vw,1.1rem)] leading-snug">{a.a}</p>
                <div className="flex flex-wrap gap-1.5">
                  {a.src.map((s) => (
                    <span key={s} className="rounded-full border border-ink/15 px-2 py-0.5 text-[10px] text-copy/60">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-auto grid gap-1.5 pt-2" role="group" aria-label="Ask about the studio">
              {convo.map((x, k) => (
                <button
                  key={x.q}
                  type="button"
                  aria-pressed={k === i}
                  onClick={() => {
                    setAuto(false);
                    setI(k);
                  }}
                  className={`rounded-xl border px-3 py-2 text-left text-[11.5px] leading-snug transition-colors duration-300 ${
                    k === i ? "border-ink bg-ink text-paper" : "border-ink/12 bg-white text-copy/70 hover:border-ink/40"
                  }`}
                >
                  {x.q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-3 flex justify-between text-[12px] text-copy/50">
        <span>What customers see</span>
        <span>What the team asks</span>
      </div>
    </div>
  );
}

/** Small line drawings of the studio's pieces, in the illustration style. */
function Furniture({ kind }: { kind: "bench" | "chair" | "table" }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, vectorEffect: "non-scaling-stroke" as const };
  return (
    <svg viewBox="0 0 60 40" className="w-[70%]" aria-hidden="true">
      {kind === "bench" && (
        <>
          <rect x="8" y="16" width="44" height="5" rx="1" {...p} fill="var(--accent)" />
          <path d="M12 21v12M48 21v12M12 28h36" {...p} />
        </>
      )}
      {kind === "chair" && (
        <>
          <path d="M18 6c0-1 1-2 2-2h18c1 0 2 1 2 2v14H18z" {...p} fill="var(--white)" />
          <rect x="14" y="20" width="30" height="6" rx="2" {...p} fill="var(--accent)" />
          <path d="M17 26l-2 9M41 26l2 9" {...p} />
        </>
      )}
      {kind === "table" && (
        <>
          <ellipse cx="30" cy="13" rx="16" ry="4" {...p} fill="var(--white)" />
          <path d="M30 17v15M22 35h16" {...p} />
        </>
      )}
    </svg>
  );
}
