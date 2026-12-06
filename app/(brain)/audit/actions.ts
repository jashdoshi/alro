"use server";

import { site } from "@/content/site";

export type AuditState = { ok: boolean; error?: string } | null;

const clean = (v: FormDataEntryValue | null, n = 300) => String(v ?? "").trim().slice(0, n);

/** Posts the audit request to the endpoint in config. No third-party trackers. With no endpoint set the form falls back to a prefilled email on the client. */
export async function sendAudit(_prev: AuditState, form: FormData): Promise<AuditState> {
  if (clean(form.get("company_url"))) return { ok: true }; // honeypot
  const data = {
    name: clean(form.get("name")),
    business: clean(form.get("business")),
    place: clean(form.get("place")),
    teamSize: clean(form.get("teamSize")),
    where: form.getAll("where").map((v) => clean(v, 40)),
    language: clean(form.get("language")),
    time: clean(form.get("time")),
    phone: clean(form.get("phone"), 40),
    email: clean(form.get("email"), 320),
  };
  if (!data.name || !data.business || !data.phone) return { ok: false, error: "Please add your name, your business and a phone number." };
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { ok: false, error: "That email address doesn’t look quite right." };
  if (!site.auditFormEndpoint) return { ok: false, error: `The form isn’t connected yet. Please email ${site.email}.` };
  try {
    const res = await fetch(site.auditFormEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data), cache: "no-store" });
    if (!res.ok) return { ok: false, error: `Something went wrong sending that. Please email ${site.email}.` };
  } catch {
    return { ok: false, error: `Something went wrong sending that. Please email ${site.email}.` };
  }
  return { ok: true };
}
