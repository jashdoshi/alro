import { pushes } from "@/components/push";

/* What a push means. On a wheel or a trackpad the page is not dragged along pixel by pixel: a push asks for the next shot, the film plays it, and whatever is left
   of that push (a trackpad keeps coasting for a second or two) is spent on the way. The next shot takes a new push, and only once this one has been held long enough to be read.
   On a phone the browser's own scroll snapping does the same job, so the swipe stays native. */

type Lenis = { isScrolling: boolean | string; resize: () => void; targetScroll: number; scrollTo: (y: number, o?: object) => void };
export const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;
/** as if the hand had done it: Lenis then knows at once where the page is going, not only where it is */
export const glide = (y: number) => lenis()?.scrollTo(y, { lerp: 0.12, programmatic: false });

const NEED = 40, LEAST = 10; // pixels of scroll that make a push, and the least that counts once the hand has stopped

type Film = { last: number; rest: (i: number) => number; now: () => { want: number; moving: boolean; held: boolean; from: number }; go: (i: number) => void };
export function pace(film: Film) {
  const read = pushes(); let id = 0, spent = -1, at = -1e9, dir = 0, sum = 0, queue = 0, left = 0, since = 9, hurry = 0, seen = 0;
  const go = (i: number) => { const j = Math.max(0, Math.min(film.last, i)), { want } = film.now(); spent = id; sum = 0; queue = 0; since = 0; hurry = 0; if (j !== want) film.go(j); };
  return {
    go, step: (d: number) => { const { want, moving } = film.now(); if (moving && since < 0.35) return; go(want + d); },
    get hurry() { return hurry; },
    /** reading the credits: the keys belong to the page again */
    credits: (d: number) => { const end = film.rest(film.last); return scrollY > end + 2 || (scrollY > end - 2 && d > 0); },
    /** A turn of the wheel. True if the film has taken it, false if the page should simply scroll (that is only in the credits). */
    push(dy: number, now: number) {
      const l = lenis(); if (!l || !dy) return false;
      const g = read(dy, now), { a, d } = g; id = g.id; at = now; dir = d; if (g.fresh && (g.turned || g.gap > 700)) sum = 0;
      const y = l.targetScroll, end = film.rest(film.last);
      if (y > end + 2 || (y > end - 2 && d > 0)) { if (d > 0 || y + dy > end) return false; glide(end); spent = id; since = 0; return true; } // back up to the top of the credits, and stop there
      const coasting = id === spent && !(g.steady && since > 0.9), { want, moving, held, from } = film.now();
      if (coasting) return true;
      if (moving) {
        const way = Math.sign(want - from) || 1; if (d !== way) { sum += a; if (sum >= NEED) go(d > 0 ? Math.ceil(from) : Math.floor(from)); return true; } // changed your mind
        if (id !== spent && since > 0.45) { hurry = 1; if (Math.abs(want - from) < 0.4) { queue = d; spent = id; } }
        return true;
      }
      if (held) { if (id !== spent) { queue = d; spent = id; } return true; }
      sum += a; left = 0.17; if (sum >= NEED) go(want + d); return true;
    },
    tick(dt: number) {
      since += dt; const { want, moving, held } = film.now();
      if (!moving) { hurry = 0; if (queue && !held) go(want + queue); }
      if (left > 0 && (left -= dt) <= 0 && !moving && !held && sum >= LEAST && sum < NEED) go(want + dir);
      // a scroll bar or a finger on a laptop's screen can leave the page between two shots: put it right
      const l = lenis(); if (l && !l.isScrolling && !moving && !left && since > 0.9 && performance.now() - at > 400 && want < film.last && Math.abs(l.targetScroll - film.rest(want)) > 2 && Math.abs(scrollY - seen) < 1) glide(film.rest(want)); seen = scrollY;
    },
  };
}

/** Wheel, arrow keys, space, page up and down. */
export function listen(P: ReturnType<typeof pace>, touch: boolean) {
  const w = window as unknown as { __push?: (dy: number, now: number) => boolean }; if (!touch) w.__push = (dy, now) => P.push(dy, now);
  const key = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return; const t = e.target as HTMLElement; if (t.closest("input,textarea,select") || (e.key === " " && t.closest("button"))) return;
    const d = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey) ? 1 : e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey) ? -1 : 0; if (!d) return;
    if (P.credits(d)) return; e.preventDefault(); if (!e.repeat) P.step(d);
  };
  addEventListener("keydown", key); return () => { removeEventListener("keydown", key); delete w.__push; };
}
