import { site } from "@/content/site";

/** The teardown form, sent to our inbox. Needs RESEND_API_KEY, and RESEND_FROM on a domain Resend knows.
 * Without them it says so, and the page hands the answers to the visitor's own mail app. */
export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY, from = process.env.RESEND_FROM;
  let d: Record<string, unknown>; try { d = await req.json(); } catch { return new Response(null, { status: 400 }); }
  const line = (k: string) => (typeof d[k] === "string" ? (d[k] as string) : "").replace(/[\r\n]+/g, " ").trim().slice(0, 200), email = line("email"), url = line("site");
  if (line("company")) return Response.json({ ok: true }); // only a machine fills that one in
  if (!url || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return new Response(null, { status: 400 });
  if (!key || !from) return new Response(null, { status: 503 });
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json" }, body: JSON.stringify({ from, to: site.email, reply_to: email, subject: `Teardown: ${url}`, text: `Site: ${url}\nWhat\u2019s coming up: ${line("when")}\nBudget: ${line("budget")}\nReply to: ${email}` }) }).catch(() => null);
  return r?.ok ? Response.json({ ok: true }) : new Response(null, { status: 502 });
}
