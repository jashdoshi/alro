/** Tells one push of a wheel or a trackpad from the next. A trackpad goes on sending smaller and smaller turns for a second or two after the fingers have left it: those still belong to the push before.
    A new push begins after a pause, in the other direction, or when a wheel that was slowing down is turned faster again. */
export function pushes() {
  let id = 0, at = -1e9, dir = 0, low = 0, peak = 0, calm = 0, up = 0, last: number[] = [];
  return (dy: number, now: number) => {
    const a = Math.abs(dy), d = Math.sign(dy), gap = now - at, turned = d !== dir;
    if (a > calm * 1.05 && a >= 4 && a < peak) up++; else if (a >= peak) up = 0; // coasting only ever slows down; fingers waver
    const fresh = gap > 150 || turned || (low < peak * 0.7 && a > low * 1.6 + 8) || up > 5;
    if (fresh) { id++; peak = low = calm = a; up = 0; last = []; } else if (a >= peak) peak = low = a; else low = Math.min(low, a);
    calm += (a - calm) * 0.2; last.push(a); if (last.length > 20) last.shift();
    at = now; dir = d; const ratio = Math.min(...last) / Math.max(...last);
    return { id, a, d, gap, turned, fresh, steady: a >= 4 && ratio > (last.length < 20 ? 0.92 : 0.58) }; // steady: somebody is really still turning it
  };
}
