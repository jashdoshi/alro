"use client";

import { useActionState, useEffect } from "react";
import { sendTeardown, type LeadState } from "@/app/(site)/actions";

type Copy = { fields: { url: string; contact: string }; cta: string; done: string };

/** Website + contact, nothing else. Without a form endpoint it opens a prefilled email instead. */
export function Teardown({ copy }: { copy: Copy }) {
  const [state, act, pending] = useActionState<LeadState, FormData>(sendTeardown, null);

  useEffect(() => {
    if (state?.fallback) location.href = state.fallback;
  }, [state]);

  if (state?.ok) {
    return (
      <p className="td-done" role="status">
        {copy.done}
      </p>
    );
  }
  return (
    <form action={act} className="td-form">
      <label className="td-field">
        <span className="s-mono">{copy.fields.url}</span>
        <input name="url" type="text" inputMode="url" autoComplete="url" placeholder="yourbusiness.com" required />
      </label>
      <label className="td-field">
        <span className="s-mono">{copy.fields.contact}</span>
        <input name="contact" type="text" autoComplete="email" placeholder="you@yourbusiness.com" required />
      </label>
      <input name="company_url" tabIndex={-1} autoComplete="off" className="td-hp" aria-hidden="true" />
      <button type="submit" className="s-btn s-btn-light" disabled={pending}>
        {pending ? "Sending…" : copy.cta} <span aria-hidden="true">→</span>
      </button>
      {state?.error && (
        <p className="td-err" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
