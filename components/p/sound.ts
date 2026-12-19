"use client";

/**
 * Alro's score, made in the browser: a slow pad that drifts through four chords, a breath of
 * filtered air over it, a whoosh when the scene turns, a soft tick under the pointer. Faster
 * scrolling opens the filter. Nothing is downloaded; nothing plays until the visitor asks.
 */

type Engine = {
  ctx: AudioContext;
  master: GainNode;
  filter: BiquadFilterNode;
  verb: ConvolverNode;
  timer: number;
};

let eng: Engine | null = null;
let on = false;
const listeners = new Set<(v: boolean) => void>();

// D major ninths and their neighbours, voiced low and wide
const CHORDS = [
  [146.83, 220.0, 277.18, 329.63, 440.0],
  [123.47, 185.0, 246.94, 277.18, 369.99],
  [98.0, 146.83, 196.0, 246.94, 369.99],
  [110.0, 164.81, 220.0, 277.18, 329.63],
];

function impulse(ctx: AudioContext, secs = 4.5) {
  const len = Math.floor(ctx.sampleRate * secs);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
  }
  return buf;
}

function noise(ctx: AudioContext, secs = 2) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * secs, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function build(): Engine {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.6;
  const verb = ctx.createConvolver();
  verb.buffer = impulse(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.55;
  filter.connect(master);
  filter.connect(verb);
  verb.connect(wet);
  wet.connect(master);
  master.connect(ctx.destination);

  // air: pink-ish noise through a slow band
  const air = ctx.createBufferSource();
  air.buffer = noise(ctx, 4);
  air.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 1400;
  band.Q.value = 0.4;
  const airGain = ctx.createGain();
  airGain.gain.value = 0.012;
  air.connect(band).connect(airGain).connect(filter);
  air.start();
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoAmt = ctx.createGain();
  lfoAmt.gain.value = 500;
  lfo.connect(lfoAmt).connect(band.frequency);
  lfo.start();

  // the pad: each chord swells in over the last, two slightly detuned voices a note
  let k = 0;
  const play = () => {
    const now = ctx.currentTime;
    for (const f of CHORDS[k % CHORDS.length]) {
      for (const det of [-6, 5]) {
        const o = ctx.createOscillator();
        o.type = det < 0 ? "sawtooth" : "triangle";
        o.frequency.value = f;
        o.detune.value = det;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(det < 0 ? 0.012 : 0.03, now + 3.5);
        g.gain.setValueAtTime(det < 0 ? 0.012 : 0.03, now + 7);
        g.gain.linearRampToValueAtTime(0, now + 11);
        o.connect(g).connect(filter);
        o.start(now);
        o.stop(now + 11.2);
      }
    }
    k++;
  };
  play();
  const timer = window.setInterval(play, 8000);
  return { ctx, master, filter, verb, timer };
}

export function soundOn() {
  return on;
}

export function onSound(fn: (v: boolean) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setSound(v: boolean) {
  on = v;
  if (v) {
    eng ??= build();
    eng.ctx.resume();
    eng.master.gain.cancelScheduledValues(eng.ctx.currentTime);
    eng.master.gain.setTargetAtTime(0.9, eng.ctx.currentTime, 1.2);
  } else if (eng) {
    eng.master.gain.setTargetAtTime(0, eng.ctx.currentTime, 0.25);
  }
  listeners.forEach((f) => f(v));
}

/** The scene turns: a breath of noise swept up and away. */
export function whoosh(strength = 1) {
  if (!on || !eng) return;
  const { ctx, verb } = eng;
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx, 1.4);
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = 1.2;
  const now = ctx.currentTime;
  bp.frequency.setValueAtTime(300, now);
  bp.frequency.exponentialRampToValueAtTime(3200, now + 0.7);
  bp.frequency.exponentialRampToValueAtTime(900, now + 1.3);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.05 * strength, now + 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
  src.connect(bp).connect(g);
  g.connect(eng.master);
  g.connect(verb);
  src.start(now);
}

/** A soft tick under the pointer. */
export function tick() {
  if (!on || !eng) return;
  const { ctx } = eng;
  const now = ctx.currentTime;
  const o = ctx.createOscillator();
  o.type = "sine";
  o.frequency.setValueAtTime(1900, now);
  o.frequency.exponentialRampToValueAtTime(1200, now + 0.06);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.018, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  o.connect(g).connect(eng.master);
  o.start(now);
  o.stop(now + 0.1);
}

/** Faster scrolling opens the pad's filter, and it settles when you stop. */
export function scrollSpeed(pxPerSec: number) {
  if (!on || !eng) return;
  const f = 900 + Math.min(Math.abs(pxPerSec), 4000) * 0.9;
  eng.filter.frequency.setTargetAtTime(f, eng.ctx.currentTime, 0.25);
}

export function pauseForHidden(hidden: boolean) {
  if (!eng) return;
  if (hidden) eng.ctx.suspend();
  else if (on) eng.ctx.resume();
}
