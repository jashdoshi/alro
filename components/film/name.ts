"use client";

import { useEffect, useState } from "react";

const KEY = "alro-name", LONGEST = 16;
/** What the visitor calls the thing they are making. Letters, numbers and a little punctuation; it is only ever drawn, never sent. */
export const tidy = (s: string) => s.replace(/[^\p{Script=Latin}\p{N} &'\u2019.-]/gu, "").replace(/\s+/g, " ").replace(/^[\s.]+/, "").slice(0, LONGEST);
const read = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
export const first = () => { if (typeof location === "undefined") return ""; const asked = new URLSearchParams(location.search).get("for"); return tidy(asked ?? read()).replace(/[\s.]+$/, ""); };
export const keep = (n: string) => { try { if (n) localStorage.setItem(KEY, n); else localStorage.removeItem(KEY); } catch {} };
/** Their name, from the link they were sent (/?for=Araaha) or from last time. Empty until the page is running. */
export function useName() {
  const [name, set] = useState("");
  useEffect(() => { const n = first(); if (n) { set(n); keep(n); } }, []);
  return [name, (n: string) => { const t = tidy(n); set(t); keep(t.replace(/[\s.]+$/, "")); }] as const;
}
