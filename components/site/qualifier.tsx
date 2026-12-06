"use client";

import { useState } from "react";
import { sendProject } from "@/app/(site)/actions";

type Step = { id: string; q: string; type: string; options?: string[]; extra?: { id: string; placeholder: string } };
type Copy = { steps: Step[]; done: string; book: string };

/**
 * One question per screen. Chips advance on tap; the last screen takes name and contact.
 * At the end the answers are posted (if an endpoint is set) and passed to Cal.com as notes,
 * so nothing is lost even with no backend.
 */
export function Qualifier({ copy, bookingUrl }: { copy: Copy; bookingUrl: string }) {
  const [i, setI] = useState(0);
  const [a, setA] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const steps = copy.steps;
  const step = steps[i];
  const set = (k: string, v: string) => setA((p) => ({ ...p, [k]: v }));
  const next = () => setI((n) => Math.min(steps.length - 1, n + 1));

  const booking = () => {
    const notes = steps
      .filter((s) => s.type !== "contact")
      .map((s) => `${s.q} ${[a[s.id], s.extra && a[s.extra.id]].filter(Boolean).join(" — ")}`)
      .join("\n");
    const u = new URL(bookingUrl);
    if (a.name) u.searchParams.set("name", a.name);
    if (a.email) u.searchParams.set("email", a.email);
    u.searchParams.set("notes", notes);
    return u.toString();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDone(true);
    await sendProject(a).catch(() => {});
  };

  if (done) {
    return (
      <div className="q-done">
        <p className="q-q">{copy.done}</p>
        <a className="s-btn" href={booking()} target="_blank" rel="noreferrer">
          {copy.book} <span aria-hidden="true">↗</span>
        </a>
      </div>
    );
  }

  const multi = (a[step.id] ?? "").split(" · ").filter(Boolean);
  return (
    <div className="q">
      <div className="q-progress s-mono" aria-hidden="true">
        <span>
          {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
        </span>
        <span className="q-bar">
          <i style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
        </span>
      </div>

      <form key={step.id} className="q-step" onSubmit={step.type === "contact" ? submit : (e) => (e.preventDefault(), next())}>
        <h2 className="q-q" id={`q-${step.id}`}>
          {step.q}
        </h2>

        {step.type === "chips" && (
          <div className="q-chips" role="radiogroup" aria-labelledby={`q-${step.id}`}>
            {step.options!.map((o) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={a[step.id] === o}
                className="q-chip"
                onClick={() => {
                  set(step.id, o);
                  if (!step.extra) setTimeout(next, 180);
                }}
              >
                {o}
              </button>
            ))}
          </div>
        )}

        {step.type === "multi" && (
          <div className="q-chips" role="group" aria-labelledby={`q-${step.id}`}>
            {step.options!.map((o) => (
              <button key={o} type="button" aria-pressed={multi.includes(o)} className="q-chip" onClick={() => set(step.id, (multi.includes(o) ? multi.filter((m) => m !== o) : [...multi, o]).join(" · "))}>
                {o}
              </button>
            ))}
          </div>
        )}

        {step.extra && <input className="q-input" placeholder={step.extra.placeholder} value={a[step.extra.id] ?? ""} onChange={(e) => set(step.extra!.id, e.target.value)} aria-label={step.extra.placeholder} />}

        {step.type === "contact" && (
          <div className="q-fields">
            <input className="q-input" required placeholder="Your name" autoComplete="name" value={a.name ?? ""} onChange={(e) => set("name", e.target.value)} aria-label="Your name" />
            <input className="q-input" required type="email" placeholder="Email" autoComplete="email" value={a.email ?? ""} onChange={(e) => set("email", e.target.value)} aria-label="Email" />
            <input className="q-input" type="tel" placeholder="WhatsApp number (optional)" autoComplete="tel" value={a.phone ?? ""} onChange={(e) => set("phone", e.target.value)} aria-label="WhatsApp number" />
            <input className="td-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" onChange={(e) => set("company_url", e.target.value)} />
          </div>
        )}

        <div className="q-nav">
          {i > 0 && (
            <button type="button" className="s-btn s-btn-ghost" onClick={() => setI(i - 1)}>
              ← Back
            </button>
          )}
          {(step.type !== "chips" || step.extra) && (
            <button type="submit" className="s-btn" disabled={step.type !== "contact" && !a[step.id]}>
              {step.type === "contact" ? "Continue to booking" : "Next"} <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
