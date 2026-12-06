/**
 * Paper, synthesised: short bursts of filtered noise, no audio files to download.
 * Nothing is created until the visitor turns sound on, which is also the gesture browsers need.
 */

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function setup() {
  if (ctx) return ctx;
  ctx = new AudioContext();
  noise = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

export function wake() {
  const c = setup();
  if (c.state === "suspended") c.resume();
}

/** one crinkle; strength 0–1 sets loudness and how bright the paper sounds */
export function crinkle(strength: number) {
  if (!ctx || !noise || ctx.state !== "running") return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 1800 + Math.random() * 3500 * (0.5 + strength);
  band.Q.value = 0.8 + Math.random() * 2;
  const gain = ctx.createGain();
  const len = 0.02 + Math.random() * 0.06;
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.05 + strength * 0.12, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(band).connect(gain).connect(ctx.destination);
  src.start(t, Math.random() * 0.4, len + 0.02);
}
