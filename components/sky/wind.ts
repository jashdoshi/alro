/** The only sound on the page: wind. Close and muffled inside the cloud, wide open above it. */
export function wind() {
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const c = new C(), n = c.sampleRate * 6, buf = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b = 0;
    for (let i = 0; i < n; i++) { b = b * 0.985 + (Math.random() * 2 - 1) * 0.055; d[i] = b; }
    for (let i = 0; i < 4000; i++) { const k = i / 4000; d[i] = d[i] * k + d[n - 4000 + i] * (1 - k); } // hides the seam
  }
  const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.loopEnd = (n - 4000) / c.sampleRate;
  const low = c.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 900; low.Q.value = 0.4;
  const gust = c.createGain(); gust.gain.value = 0.8;
  const lfo = c.createOscillator(), depth = c.createGain(); lfo.frequency.value = 0.09; depth.gain.value = 0.25; lfo.connect(depth).connect(gust.gain); lfo.start();
  const out = c.createGain(); out.gain.value = 0;
  src.connect(low).connect(gust).connect(out).connect(c.destination); src.start();
  let on = false;
  return {
    play(v: boolean) { on = v; void c.resume(); out.gain.setTargetAtTime(v ? 0.35 : 0, c.currentTime, 0.6); },
    /** inside: 0 above the cloud, 1 in it. speed: how fast the sky is moving, 0 is a held breath */
    set(inside: number, speed: number) {
      if (!on) return;
      const t = c.currentTime;
      low.frequency.setTargetAtTime(inside ? 170 : 700 + Math.min(speed, 8) * 160, t, 0.35);
      out.gain.setTargetAtTime(speed < 0.05 ? 0.02 : inside ? 0.5 : 0.32, t, speed < 0.05 ? 0.05 : 0.5);
    },
    /** a press: a soft low knock in the air */
    thump(k = 1) {
      if (!on) return;
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.35);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * k, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.65);
    },
    stop() { void c.close(); },
  };
}
