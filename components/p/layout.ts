"use client";

/**
 * Where things sit on the page, measured once and kept until the page changes size. The loops
 * that run every frame ask here instead of measuring, so a frame never forces the browser to
 * lay the page out again after a style was written.
 */

type Box = { top: number; height: number; width: number; v: number };

const boxes = new Map<Element, Box>();
let version = 0;
let watching = false;

const measure = (el: Element) => {
  const r = el.getBoundingClientRect();
  const b = { top: r.top + scrollY, height: r.height, width: r.width, v: version };
  boxes.set(el, b);
  return b;
};

function watch() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  const bump = () => version++;
  // when the page changes size it has just been laid out, so everything is measured again
  // right then, for free, rather than in the middle of a later frame
  const remeasure = () => {
    version++;
    for (const el of boxes.keys()) {
      if (el.isConnected) measure(el);
      else boxes.delete(el);
    }
  };
  addEventListener("resize", bump);
  new ResizeObserver(remeasure).observe(document.body);
  document.fonts?.ready.then(bump);
}

/** The element's top and height in page pixels, and its width. */
export function box(el: Element): Box {
  watch();
  const b = boxes.get(el);
  return b && b.v === version ? b : measure(el);
}

/** Changes whenever the cached measurements were thrown away. */
export function layoutVersion() {
  watch();
  return version;
}
