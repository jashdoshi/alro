"use client";

import { useEffect, useState } from "react";

/** A word in brackets that never sits still: its letters keep rotating through it. */
export function Rotor({ word, every = 140 }: { word: string; every?: number }) {
  const loop = `${word} `;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % loop.length), every);
    return () => clearInterval(id);
  }, [loop.length, every]);
  const shown = (loop.slice(i) + loop.slice(0, i)).replace(/ /g, " ");
  return (
    <span className="rotor" data-reveal-whole="">
      <span className="visually-hidden">({word})</span>
      <span aria-hidden="true">({shown.trimEnd()})</span>
    </span>
  );
}
