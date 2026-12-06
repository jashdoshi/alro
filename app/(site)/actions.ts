"use server";

import { site } from "@/content/site";

export type LeadState = { ok: boolean; error?: string; fallback?: string } | null;

const clean = (v: FormDataEntryValue | null, n = 300) => String(v ?? "").trim().slice(0, n);

async function post(kind: string, data: Record<string, unknown>) {
  if (!site.leadFormEndpoint) return false;
  try {
    const res = await fetch(site.leadFormEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, ...data }), cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

/** The free teardown. With no endpoint set, hands back a prefilled email so the request still reaches us. */
export async function sendTeardown(_prev: LeadState, form: FormData): Promise<LeadState> {
  if (clean(form.get("company_url"))) return { ok: true }; // honeypot
  const url = clean(form.get("url"));
  const contact = clean(form.get("contact"), 120);
  if (!url || !contact) return { ok: false, error: "Add your website and a way to reach you." };
  if (await post("teardown", { url, contact })) return { ok: true };
  const body = `Website: ${url}\nReach me at: ${contact}`;
  return { ok: false, fallback: `mailto:${site.email}?subject=${encodeURIComponent("Website teardown")}&body=${encodeURIComponent(body)}` };
}

/** The project qualifier. Always succeeds from the visitor's side: the answers also travel to Cal.com as booking notes. */
export async function sendProject(answers: Record<string, string>): Promise<{ ok: boolean }> {
  const data = Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, String(v).slice(0, 500)]));
  if (data.company_url) return { ok: true }; // honeypot
  return { ok: await post("project", data) };
}
