"use client";

/**
 * Where things sit on the page, measured once and kept until the page changes size. The loops
 * that run every frame ask here instead of measuring, so a frame never forces the browser to
 * lay the page out again after a style was written.
 */

type Box = { top: number; height: number; width: number; v: number };

const boxes = new WeakMap<Element, Box>();
let version = 0;
let watching = false;

function watch() {
  if (watching || typeof window === "undefined") return;
  watching = true;
  const bump = () => version++;
  addEventListener("resize", bump);
  new ResizeObserver(bump).observe(document.body);
  document.fonts?.ready.then(bump);
}

/** The element's top and height in page pixels, and its width. */
export function box(el: Element): Box {
  watch();
  let b = boxes.get(el);
  if (!b || b.v !== version) {
    const r = el.getBoundingClientRect();
    b = { top: r.top + scrollY, height: r.height, width: r.width, v: version };
    boxes.set(el, b);
  }
  return b;
}

/** Changes whenever the cached measurements were thrown away. */
export function layoutVersion() {
  watch();
  return version;
}
