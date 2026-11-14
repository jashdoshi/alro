"use client";

import { track } from "@vercel/analytics";
import { startTransition, useActionState, useEffect, type FormEvent } from "react";
import { requestTeardown, type TeardownState } from "@/app/actions";
import { Arrow, Swap } from "@/components/flow/bits";

const fieldCls =
  "w-full min-h-12 rounded-full border border-transparent bg-ink/[0.045] px-5 py-3 text-[16px] leading-normal text-copy placeholder:text-copy/40 transition-colors duration-300 hover:bg-ink/[0.07] focus:border-ink/40 focus:bg-white focus-visible:outline-offset-2";

/** Free site teardown: a URL and an email, nothing else. Posts to requestTeardown. */
export function TeardownForm() {
  const [state, formAction, pending] = useActionState<TeardownState, FormData>(requestTeardown, null);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  };

  useEffect(() => {
    if (state?.ok) track("teardown_requested");
  }, [state]);

  if (state?.ok) {
    return (
      <div className="grid gap-3 rounded-[1.5rem] border border-ink/12 bg-white/70 p-6" role="status" aria-live="polite">
        <p className="h3">
          Got it. <em>We’re on it.</em>
        </p>
        <p className="body">Your video lands in your inbox within two working days.</p>
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="grid gap-3">
      <label className="sr-only" htmlFor="td-site">
        Your website
      </label>
      <input id="td-site" name="site" type="text" inputMode="url" autoComplete="url" placeholder="yourcompany.com" className={fieldCls} required />
      <label className="sr-only" htmlFor="td-email">
        Your work email
      </label>
      <input id="td-email" name="email" type="email" autoComplete="email" placeholder="you@yourcompany.com" className={fieldCls} required />
      <input type="text" name="website_url" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {state?.error && (
        <p className="tiny !text-copy" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn liquid mt-2 w-fit" disabled={pending}>
        <Swap>{pending ? "Sending…" : "Send me the teardown"}</Swap>
        <Arrow />
      </button>
    </form>
  );
}
