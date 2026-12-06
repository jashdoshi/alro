"use client";

import { useActionState } from "react";
import { sendAudit, type AuditState } from "@/app/(brain)/audit/actions";
import { site } from "@/content/site";

const sizes = ["1–9", "10–25", "26–50", "51–80", "80+"];
const wheres = ["Slack or Teams", "Email", "Docs and files", "Calls", "Other"];
const langs = ["English", "Hindi", "Marathi", "Other"];

/** Real labels and checkboxes. With no endpoint in config it opens a prefilled email instead. */
export function AuditForm({ connected }: { connected: boolean }) {
  const [state, action, pending] = useActionState<AuditState, FormData>(sendAudit, null);

  if (state?.ok)
    return (
      <div role="status" className="rounded-[4px] bg-grey3 p-8">
        <p className="serif text-[32px] leading-tight">Thank you. We’ll call you within one working day (IST).</p>
      </div>
    );

  const mailto = (e: React.FormEvent<HTMLFormElement>) => {
    if (connected) return;
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const line = (k: string, l: string) => `${l}: ${String(f.get(k) ?? "")}`;
    const body = [line("name", "Name"), line("business", "Business"), line("place", "City / country"), line("teamSize", "Team size"), `Conversations happen in: ${f.getAll("where").join(", ")}`, line("language", "Call language"), line("time", "Preferred time"), line("phone", "Phone"), line("email", "Email")].join("\n");
    location.href = `mailto:${site.email}?subject=${encodeURIComponent("Free knowledge audit")}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form action={action} onSubmit={mailto} className="grid gap-8" noValidate={false}>
      <div className="hidden" aria-hidden="true">
        <label>
          Company URL
          <input name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Field label="Your name" name="name" required autoComplete="name" />
        <Field label="Business name" name="business" required autoComplete="organization" />
        <Field label="City and country" name="place" autoComplete="address-level2" />
        <Field label="Phone" name="phone" type="tel" required autoComplete="tel" />
        <Field label="Email (optional)" name="email" type="email" autoComplete="email" />
        <Field label="Best time to call" name="time" placeholder="e.g. weekdays after 4 pm IST" />
      </div>
      <Choice legend="Team size" name="teamSize" type="radio" options={sizes} />
      <Choice legend="Where do your answers live today?" name="where" type="checkbox" options={wheres} />
      <Choice legend="Preferred call language" name="language" type="radio" options={langs} />
      {state?.error && (
        <p role="alert" className="t-small border-l-2 border-ink pl-4">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-6">
        <button type="submit" className="btn btn-lg" disabled={pending}>
          {pending ? "Sending…" : "Book a free knowledge audit"}
        </button>
        <p className="t-small muted">We reply within one working day (IST).</p>
      </div>
    </form>
  );
}

function Field({ label, name, type = "text", required, autoComplete, placeholder }: { label: string; name: string; type?: string; required?: boolean; autoComplete?: string; placeholder?: string }) {
  return (
    <label className="grid gap-1">
      <span className="t-label muted">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </span>
      <input className="field" name={name} type={type} required={required} autoComplete={autoComplete} placeholder={placeholder} />
    </label>
  );
}

function Choice({ legend, name, type, options }: { legend: string; name: string; type: "radio" | "checkbox"; options: string[] }) {
  return (
    <fieldset className="border-0 p-0">
      <legend className="t-label muted mb-3">{legend}</legend>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        {options.map((o) => (
          <label key={o} className="flex cursor-pointer items-center gap-3">
            <input type={type} name={name} value={o} className="check" />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
