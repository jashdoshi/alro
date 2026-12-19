"use client";

import { useEffect } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/\\|";

/**
 * Each scene's words arrive scrambled: letters flicker through other letters in a green that
 * splits off them, and settle left to right. They play when their scene comes up and reset
 * when it goes, so they play again on the way back.
 */
export function Scenes() {
  useEffect(() => {
    const pin = document.querySelector<HTMLElement>(".intro .pin");
    if (!pin) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const split = (el: HTMLElement) => {
      if (el.dataset.split) return;
      el.dataset.split = "1";
      const walk = (n: Node) => {
        for (const c of Array.from(n.childNodes)) {
          if (c.nodeType === 3) {
            const frag = document.createDocumentFragment();
            for (const ch of Array.from(c.textContent ?? "")) {
              if (ch === " " || ch === "\n") {
                frag.append(document.createTextNode(ch));
                continue;
              }
              const s = document.createElement("span");
              s.className = "gl-ch";
              s.dataset.c = ch;
              s.textContent = ch;
              frag.append(s);
            }
            c.replaceWith(frag);
          } else if (c instanceof HTMLElement && !c.classList.contains("visually-hidden")) walk(c);
        }
      };
      walk(el);
    };
    const timers = new Map<HTMLElement, number>();
    const play = (el: HTMLElement) => {
      split(el);
      const chars = Array.from(el.querySelectorAll<HTMLElement>(".gl-ch"));
      el.classList.add("is-glitch");
      if (still) {
        el.classList.remove("is-glitch");
        return;
      }
      const t0 = performance.now();
      const run = () => {
        const e = performance.now() - t0;
        let left = 0;
        chars.forEach((c, i) => {
          const settle = 180 + i * 22;
          if (e < settle) {
            left++;
            if (Math.random() < 0.45) c.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            c.classList.add("is-on");
          } else if (c.textContent !== c.dataset.c) {
            c.textContent = c.dataset.c!;
            c.classList.remove("is-on");
          }
        });
        if (left) timers.set(el, requestAnimationFrame(run));
        else el.classList.remove("is-glitch");
      };
      cancelAnimationFrame(timers.get(el) ?? 0);
      run();
    };
    let last = "";
    const check = () => {
      const s = pin.dataset.scene ?? "0";
      if (s === last) return;
      last = s;
      pin.querySelectorAll<HTMLElement>(`[data-scene-of="${s}"] [data-glitch]`).forEach(play);
    };
    const mo = new MutationObserver(check);
    mo.observe(pin, { attributes: true, attributeFilter: ["data-scene"] });
    // the first scene plays once the visitor is in
    const root = document.documentElement;
    const mo2 = new MutationObserver(() => {
      if (root.classList.contains("ready")) {
        mo2.disconnect();
        last = "";
        setTimeout(check, 500);
      }
    });
    mo2.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => {
      mo.disconnect();
      mo2.disconnect();
    };
  }, []);
  return null;
}
