"use client";

import { useEffect } from "react";

/**
 * Headings come in a letter at a time, each rising from half a line below, stretched tall, and settling;
 * the hero's letters arrive in no order at all. Body copy comes in a line at a time from under a mask.
 * Each plays when its section comes into view and is ready to play again once it has left.
 */

const LETTER = { duration: 1400, stagger: 25, ease: "cubic-bezier(0.16, 1, 0.3, 1)" };
const LINE = { duration: 800, stagger: 40, ease: "cubic-bezier(0.215, 0.61, 0.355, 1)" };

function splitChars(el: HTMLElement) {
  if (el.dataset.split) return;
  el.dataset.split = "1";
  const label = el.textContent?.replace(/\s+/g, " ").trim() ?? "";
  if (!el.getAttribute("aria-label") && el.tagName !== "SPAN") el.setAttribute("aria-label", label);
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        for (const word of (child.textContent ?? "").split(/(\s+)/)) {
          if (!word) continue;
          if (/^\s+$/.test(word)) {
            frag.append(document.createTextNode(word));
            continue;
          }
          const w = document.createElement("span");
          w.className = "rv-word";
          w.setAttribute("aria-hidden", "true");
          for (const ch of Array.from(word)) {
            const c = document.createElement("span");
            c.className = "rv-char";
            c.textContent = ch;
            w.append(c);
          }
          frag.append(w);
        }
        child.replaceWith(frag);
      } else if (child instanceof HTMLElement && !child.hasAttribute("data-reveal-whole") && !child.classList.contains("visually-hidden")) {
        walk(child);
      }
    }
  };
  walk(el);
}

function splitLines(el: HTMLElement) {
  if (el.dataset.split) return;
  el.dataset.split = "1";
  const words = (el.textContent ?? "").trim().split(/\s+/);
  el.textContent = "";
  const spans = words.map((w, i) => {
    const s = document.createElement("span");
    s.textContent = w + (i < words.length - 1 ? " " : "");
    el.append(s);
    return s;
  });
  const lines: string[][] = [];
  let top = Number.NaN;
  for (const s of spans) {
    if (!lines.length || Math.abs(s.offsetTop - top) > 2) {
      lines.push([]);
      top = s.offsetTop;
    }
    lines[lines.length - 1].push(s.textContent ?? "");
  }
  el.textContent = "";
  for (const l of lines) {
    const mask = document.createElement("span");
    mask.className = "rv-mask";
    const line = document.createElement("span");
    line.className = "rv-line";
    line.textContent = l.join("");
    mask.append(line);
    el.append(mask);
  }
}

const shuffled = (n: number) => {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Once an entrance has played, drop it: the played state in the CSS is the same as its last frame. */
const release = (a: Animation) => a.finished.then(() => a.cancel(), () => {});

function play(group: HTMLElement) {
  const heads = Array.from(group.querySelectorAll<HTMLElement>("[data-reveal='heading'], [data-reveal='scatter']"));
  if (group.matches("[data-reveal]")) heads.unshift(group);
  let at = 0;
  for (const h of heads.filter((x) => x.dataset.reveal !== "text")) {
    const chars = Array.from(h.querySelectorAll<HTMLElement>(".rv-char, [data-reveal-whole]"));
    if (h.dataset.reveal === "scatter") {
      const order = shuffled(chars.length);
      chars.forEach((c, i) => {
        release(c.animate(
          [{ opacity: 0, transform: "scale(0.75)" }, { opacity: 1, transform: "scale(1)" }],
          { duration: 1000, delay: at + order[i] * (1000 / chars.length) * 0.5, easing: LETTER.ease, fill: "both" },
        ));
      });
      at += 850;
    } else {
      chars.forEach((c, i) => {
        release(c.animate(
          [
            { opacity: 0, transform: "translateY(50%) scaleY(1.4)", offset: 0 },
            { opacity: 0, offset: 0.03 },
            { opacity: 1, offset: 0.3 },
            { opacity: 1, transform: "translateY(0) scaleY(1)", offset: 1 },
          ],
          { duration: LETTER.duration, delay: at + i * LETTER.stagger, easing: LETTER.ease, fill: "both" },
        ));
      });
      at += ((chars.length - 1) * LETTER.stagger + 800) * 0.5;
    }
  }
  const texts = Array.from(group.querySelectorAll<HTMLElement>("[data-reveal='text']"));
  for (const t of texts) {
    const lines = Array.from(t.querySelectorAll<HTMLElement>(".rv-line"));
    lines.forEach((l, i) => {
      release(l.animate([{ transform: "translateY(120%)" }, { transform: "translateY(0)" }], {
        duration: LINE.duration, delay: at + i * LINE.stagger, easing: LINE.ease, fill: "both",
      }));
      release(l.animate([{ opacity: 0 }, { opacity: 1 }], { duration: LINE.duration * 1.1, delay: at + i * LINE.stagger, easing: LINE.ease, fill: "both" }));
    });
    at += ((lines.length - 1) * LINE.stagger + LINE.duration) * 0.2;
  }
  const blocks = Array.from(group.querySelectorAll<HTMLElement>("[data-reveal='block'] > *"));
  blocks.forEach((b, i) => {
    release(b.animate([{ transform: "translateY(110%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], {
      duration: LINE.duration, delay: at + i * LINE.stagger, easing: LINE.ease, fill: "both",
    }));
  });
}

function reset(group: HTMLElement) {
  group.querySelectorAll<HTMLElement>(".rv-char, .rv-line, [data-reveal-whole], [data-reveal='block'] > *").forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  group.classList.remove("rv-played");
}

export function Reveals() {
  useEffect(() => {
    const root = document.documentElement;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let io: IntersectionObserver | null = null;
    const start = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal='heading'], [data-reveal='scatter']").forEach(splitChars);
      document.querySelectorAll<HTMLElement>("[data-reveal='text']").forEach(splitLines);
      root.classList.add("rv");
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const g = e.target as HTMLElement;
            if (e.isIntersecting && !g.classList.contains("rv-played")) {
              g.classList.add("rv-played");
              play(g);
            } else if (!e.isIntersecting && e.boundingClientRect.top > innerHeight) reset(g);
          }
        },
        { rootMargin: "0px 0px -18% 0px" },
      );
      document.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((g) => io!.observe(g));
    };
    // after the fonts and the loader, so the lines are measured in the real face
    const go = () => document.fonts.ready.then(start);
    if (root.classList.contains("ready")) go();
    else {
      const mo = new MutationObserver(() => {
        if (root.classList.contains("ready")) {
          mo.disconnect();
          go();
        }
      });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    }
    return () => io?.disconnect();
  }, []);
  return null;
}

/** Text that rolls up and is replaced from below when its link is hovered. */
export function Roll({ children }: { children: string }) {
  const chars = Array.from(children);
  const row = (k: string) => (
    <span className={`roll-row roll-${k}`} aria-hidden="true">
      {chars.map((c, i) => (
        <span key={i} className="roll-ch" style={{ "--i": i } as React.CSSProperties}>
          {c === " " ? " " : c}
        </span>
      ))}
    </span>
  );
  return (
    <span className="roll">
      <span className="visually-hidden">{children}</span>
      {row("a")}
      {row("b")}
    </span>
  );
}
