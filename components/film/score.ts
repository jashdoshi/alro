/* The sound of the film, all of it made here: wind, the inside of a cloud, rain, a heart, thunder a long way off,
   and one quiet chord to an act. Off until someone asks for it. */
export type Mix = { wind: number; cloud: number; rain: number; chord: number; pad: number; fast: number };
// low to high, in hertz: open, held, wide, falling, night, work, dawn, home
export const CHORDS = [[73.4, 110, 146.8, 220], [73.4, 73.6, 146.8, 147.2], [98, 146.8, 196, 246.9], [61.7, 92.5, 146.8, 220], [55, 82.4, 110, 130.8], [82.4, 123.5, 196, 293.7], [87.3, 130.8, 220, 329.6], [73.4, 146.8, 220, 370]];

export function score() {
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext, c = new C(), t0 = c.currentTime;
  const noise = (brown: boolean) => { const n = c.sampleRate * 5, b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let k = 0; for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; k = k * 0.985 + r * 0.055; d[i] = brown ? k : r * 0.5; } for (let i = 0; i < 4000; i++) { const f = i / 4000; d[i] = d[i] * f + d[n - 4000 + i] * (1 - f); } } return b; };
  const brown = noise(true), white = noise(false), out = c.createGain(), limit = c.createDynamicsCompressor(); out.gain.value = 0; out.connect(limit).connect(c.destination);
  const loop = (b: AudioBuffer) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = b.duration - 4000 / c.sampleRate; s.start(); return s; };
  const gain = (v: number, to: AudioNode) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
  const filter = (type: BiquadFilterType, f: number, to: AudioNode, q = 0.5) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; x.connect(to); return x; };
  const windG = gain(0, out), windF = filter("lowpass", 800, windG); loop(brown).connect(windF);
  const rainG = gain(0, out); loop(white).connect(filter("bandpass", 5200, gain(0.10, rainG), 0.4)); loop(brown).connect(filter("lowpass", 420, gain(0.5, rainG)));
  const padG = gain(0, out), padF = filter("lowpass", 620, padG, 0.3), voices = CHORDS[0].flatMap((f, i) => [-3, 3].map((cents) => { const o = c.createOscillator(); o.type = i < 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = cents; o.connect(gain(0.05 / (1 + i * 0.35), padF)); o.start(); return { o, i }; }));
  let on = false, chord = -1;
  const burst = (b: AudioBuffer, type: BiquadFilterType, from: number, to: number, len: number, v: number, peak = 0.35) => { const t = c.currentTime, s = c.createBufferSource(), g = gain(0, out), f = filter(type, from, g, 0.8); s.buffer = b; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + len * peak); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); s.start(t, Math.random() * 3); s.stop(t + len + 0.05); };
  const tone = (f: number, end: number, len: number, v: number, type: OscillatorType = "sine", wait = 0) => { const t = c.currentTime + wait, o = c.createOscillator(), g = gain(0, out); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(end, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); o.start(t); o.stop(t + len + 0.05); };
  void t0;
  return {
    play(v: boolean) { on = v; void c.resume(); out.gain.setTargetAtTime(v ? 0.8 : 0, c.currentTime, 0.5); },
    mix(m: Mix) {
      if (!on) return; const t = c.currentTime;
      windG.gain.setTargetAtTime(m.wind * 0.42, t, 0.35); windF.frequency.setTargetAtTime(m.cloud > 0.4 ? 170 : 620 + Math.min(m.fast, 12) * 130, t, 0.3);
      rainG.gain.setTargetAtTime(m.rain * 0.5, t, 0.4); padG.gain.setTargetAtTime(m.pad, t, 0.9);
      if (m.chord !== chord) { chord = m.chord; for (const { o, i } of voices) o.frequency.setTargetAtTime(CHORDS[chord][i], t, 0.7); }
    },
    thump(k = 1) { if (on) tone(92, 38, 0.6, 0.42 * k); },
    whoosh(k = 1) { if (on) burst(brown, "bandpass", 260, 1500, 1.1, 0.9 * k, 0.6); },
    thunder(k = 1) { if (on) { burst(brown, "lowpass", 260, 60, 3.4, 0.9 * k, 0.12); } },
    /** a light going on in somebody's window */
    tick(k = 1) { if (on) tone(1100 + Math.random() * 900, 700, 0.09, 0.012 * k, "triangle"); },
    /** the full stop comes down on the last line */
    land() { if (on) { tone(92, 40, 0.8, 0.5); tone(440, 440, 3.2, 0.07, "sine", 0.03); tone(587.3, 587.3, 3.6, 0.05, "sine", 0.12); tone(880, 880, 4.0, 0.03, "sine", 0.2); } },
    stop() { void c.close(); },
  };
}
