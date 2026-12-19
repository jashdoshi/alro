"use client";

import { useState } from "react";

/** A band of cards turning on its own axis, drawn in CSS 3D. */
export function Ring({ cards, count = 18 }: { cards: string[]; count?: number }) {
  return (
    <div className="ring3d" aria-hidden="true">
      <div className="ring3d-spin">
        {Array.from({ length: count }, (_, i) => (
          <img decoding="async" key={i} src={cards[i % cards.length]} alt="" style={{ "--i": i, "--n": count } as React.CSSProperties} loading="lazy" />
        ))}
      </div>
    </div>
  );
}

const SCREENS = [
  { k: "Desktop", r: 1.6 },
  { k: "Laptop", r: 1.5 },
  { k: "Tablet", r: 0.75 },
  { k: "Phone", r: 0.5625 },
  { k: "Square", r: 1 },
];
const CHECKS = ["Search", "Speed", "Access", "Editing"];

/** The black screen changes shape with the pill you pick; the band keeps turning inside it. */
export function SendOut({ cards }: { cards: string[] }) {
  const [s, setS] = useState(4);
  const [on, setOn] = useState<Record<string, boolean>>({ Search: true, Speed: true, Access: true, Editing: true });
  return (
    <div className="send-grid">
      <div className="send-copy">
        <h2 className="h2">
          Build it once.
          <br />
          <span className="arr">→</span> Ship it everywhere
        </h2>
        <div className="pills" role="radiogroup" aria-label="Screen">
          {SCREENS.map((x, i) => (
            <button key={x.k} type="button" role="radio" aria-checked={s === i} className={s === i ? "on" : ""} onClick={() => setS(i)}>
              {x.k}
            </button>
          ))}
        </div>
        <div className="pills-row">
          <div className="pills" aria-label="Set up for launch">
            {CHECKS.map((c) => (
              <button key={c} type="button" aria-pressed={on[c]} className={on[c] ? "on" : ""} onClick={() => setOn((o) => ({ ...o, [c]: !o[c] }))}>
                {c}
              </button>
            ))}
          </div>
          <span className="pills-note">Yours to edit</span>
        </div>
        <div className="send-notes">
          <p>Built for where people find you: a search, a shared link, a phone at one in the morning.</p>
          <p>Handed over fast, responsive and yours to edit, with nothing locked behind us.</p>
        </div>
      </div>
      <div className="send-box-wrap">
        <div className="send-box" style={{ "--r": SCREENS[s].r } as React.CSSProperties}>
          <Ring cards={cards} count={20} />
        </div>
      </div>
    </div>
  );
}

/** How-it-runs swatches: they recolour the canvas behind the work in the panel. */
export function Swatches() {
  const [c, setC] = useState(3);
  const list = ["#3a3a3c", "#ece9e2", "#7b5cd6", "#d9534b"];
  return (
    <div className="swatches" role="radiogroup" aria-label="Background">
      {list.map((x, i) => (
        <button
          key={x}
          type="button"
          role="radio"
          aria-checked={c === i}
          aria-label={`Background ${i + 1}`}
          className={c === i ? "on" : ""}
          style={{ background: x }}
          onClick={() => {
            setC(i);
            document.documentElement.style.setProperty("--artboard", x);
          }}
        />
      ))}
    </div>
  );
}

/** Plan cards. Prices stay "On request" until the founders set them. */
export function Plans({ plans, email }: { plans: { tag: string; head: string; price: number | null; line: string; items: string[]; cta: string }[]; email: string }) {
  const [cur, setCur] = useState<"INR" | "USD">("INR");
  return (
    <>
      <div className="toggle" role="radiogroup" aria-label="Currency">
        {(["INR", "USD"] as const).map((x) => (
          <button key={x} type="button" role="radio" aria-checked={cur === x} className={cur === x ? "on" : ""} onClick={() => setCur(x)}>
            {x}
          </button>
        ))}
      </div>
      <div className="plans">
        {plans.map((p, i) => (
          <article key={p.tag} className={`plan${i === 2 ? " plan-hi" : ""}`}>
            <p className="plan-tag">{p.tag}</p>
            <h3>{p.head}</h3>
            <p className="plan-price">
              {p.price == null ? "On request" : <Digits value={p.price} prefix={cur === "INR" ? "₹" : "$"} />}
            </p>
            <p className="plan-line">{p.line}</p>
            <ul>
              {p.items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <a className={`btn${i === 2 ? " btn-dark" : " btn-ghost"}`} href={`mailto:${email}?subject=${encodeURIComponent(p.cta)}`}>
              {p.cta} <span aria-hidden="true">→</span>
            </a>
          </article>
        ))}
      </div>
    </>
  );
}

/** Each digit is a column of 0–9 that rolls to its value. */
function Digits({ value, prefix }: { value: number; prefix: string }) {
  const s = value.toLocaleString("en-IN");
  return (
    <span className="digits" aria-label={`${prefix}${s}`}>
      <span aria-hidden="true">{prefix}</span>
      {s.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className="digit" aria-hidden="true">
            <span style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>
              {"0123456789".split("").map((d) => (
                <i key={d}>{d}</i>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden="true">{ch}</span>
        ),
      )}
    </span>
  );
}
