"use client";

import Link from "next/link";
import { useState } from "react";
import { SmoothScroll } from "@/components/smooth-scroll";
import { track } from "@/components/measure";
import { site } from "@/content/site";
import { smooth, sun } from "@/components/sky/timeline";
import sky from "@/components/sky/sky.module.css";
import css from "./pages.module.css";
import { Foot } from "./foot";
import { Nav } from "./nav";
import { STORM } from "./reel";
import { blank, useStage, type Now } from "./stage";

/** The dark bay, with our window on. on: how much of the name in the towers is lit. x: which way the camera leans. */
const night = (n: Now, on: number, x: number) => {
  const s = blank(n.T), p = 1 - Math.pow(1 - Math.min(1, n.t / 3), 3); s.light = STORM; s.sun = sun(0.4, 0.3); s.under = 1; s.city = 1; s.bot = -3.9; s.rain = 0.5; s.speed = 1.2; s.mark = [0, -60, 4, -4]; s.hand = 0.5; s.fov = n.T ? 1.15 : 1.45;
  s.wall = [on, 1 - on * 0.65, smooth(0.5, 1.4, n.t), 66, 132 * Math.min(0.6, Math.atan(n.aspect / s.fov) * 0.76)]; s.cam = [x * 8, -16.5, -30 - p * 9]; s.look = [x * 16, n.T ? -13 : -12, -110]; return s;
};

/** The 404. */
export function Lost() {
  const { root } = useStage((n) => night(n, smooth(1.0, 3.0, n.t), 0), { name: "404" });
  return (
    <div ref={root} className={`${sky.root} ${css.page} ${css.night}`} data-tone="light">
      <Nav />
      <main className={css.lost}><h1>Nobody lives here.</h1><p>The page you wanted has moved, or never was. <Link href="/">Back to the start</Link></p></main>
    </div>
  );
}

const WHEN = ["A launch", "A relaunch or a rebrand", "It\u2019s live and it isn\u2019t working"], BUDGET = ["Under $1,000", "$1,000 to $2,500", "More than $2,500", "Not sure yet"];

/** The free teardown: four questions, and our window is on while you answer them. */
export function Teardown() {
  const [sent, setSent] = useState<"" | "busy" | "yes" | "mail">(""), lit = { v: sent === "yes" };
  const since = useState(() => ({ t: 0 }))[0];
  const { root, rename } = useStage((n) => { if (lit.v && !since.t) since.t = n.t; return night(n, lit.v ? smooth(since.t, since.t + 2.4, n.t) : 0, n.T || lit.v ? 0 : 1.7); }, { name: "Got it" });
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; setSent("busy"); track("teardown");
    try { const r = await fetch("/api/teardown", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(d) }); if (!r.ok) throw new Error(String(r.status)); rename.current?.("Got it"); scrollTo({ top: 0 }); setSent("yes"); }
    catch { // the form can't send yet, or couldn't just now: their own mail app can
      setSent("mail"); location.href = `mailto:${site.email}?subject=${encodeURIComponent(`A teardown of ${d.site}`)}&body=${encodeURIComponent(`Our site: ${d.site}\nWhat\u2019s coming up: ${d.when}\nBudget: ${d.budget}\nReply to: ${d.email}\n`)}`;
    }
  };
  return (
    <div ref={root} className={`${sky.root} ${css.page} ${css.night}`} data-tone="light">
      <SmoothScroll /><Nav />
      {sent === "yes" ? <main className={css.lost}><h1>It’s with us.</h1><p>One of us will watch your site properly and send you the recording. <Link href="/">Back to the start</Link></p></main> : (
        <main className={css.tear}>
          <div>
            <h1>Send us your site. We’ll tell you what we’d change.</h1>
            <p>Three to five minutes, recorded by one of us, free. What stops people, what loses them, and one idea you can use whether you work with us or not.</p>
          </div>
          <form onSubmit={send}>
            <label>Your site<input name="site" type="text" inputMode="url" autoComplete="url" required maxLength={200} placeholder="yoursite.com" /></label>
            <fieldset><legend>What’s coming up?</legend>{WHEN.map((x, i) => <label key={x}><input type="radio" name="when" value={x} defaultChecked={!i} /><span>{x}</span></label>)}</fieldset>
            <fieldset><legend>If we built it, what could you put in?</legend>{BUDGET.map((x) => <label key={x}><input type="radio" name="budget" value={x} defaultChecked={x === "Not sure yet"} /><span>{x}</span></label>)}</fieldset>
            <label>Where should we send it?<input name="email" type="email" autoComplete="email" required maxLength={200} placeholder="you@yoursite.com" /></label>
            <input name="company" className={css.trap} tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button type="submit" className={sky.btn} disabled={sent === "busy"}>{sent === "busy" ? "Sending" : "Get my teardown"}</button>
            <p role="status">{sent === "mail" ? <>Your mail app should be open with it filled in. If not, write to <a href={`mailto:${site.email}`}>{site.email}</a>.</> : null}</p>
          </form>
        </main>
      )}
      <Foot />
    </div>
  );
}
