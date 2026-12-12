// Synthesized harbour sounds: no audio files, just oscillators and filtered noise.
let ctx = null, muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delay, len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}
export const sfx = {
  card() { noise(0.14, 0.08, 1600); tone(520, 0.1, 'triangle', 0.05, 240); },
  hit(big = false) { noise(0.16, big ? 0.22 : 0.13, 420); tone(big ? 90 : 140, 0.2, 'sine', 0.2, -60); },
  block() { tone(880, 0.14, 'square', 0.05); tone(1320, 0.2, 'sine', 0.07, 0, 0.03); },
  coin() { tone(1180, 0.09, 'square', 0.05); tone(1560, 0.16, 'square', 0.05, 0, 0.07); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.09, -120); },
  tide() { noise(0.7, 0.05, 500); tone(196, 0.7, 'sine', 0.05, 90); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, 0, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.1, 0, i * 0.16)); },
  select() { tone(700, 0.06, 'triangle', 0.04, 120); },
  potion() { tone(440, 0.2, 'sine', 0.08, 330); noise(0.2, 0.04, 2000, 0.05); },
};
export function startAmbience() {
  if (muted) return; const a = ac(); if (!a || startAmbience.on) return;
  startAmbience.on = true;
  [110, 164.8, 220].forEach((f, i) => {
    const o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
    o.type = 'sine'; o.frequency.value = f; g.gain.value = 0.012;
    lfo.frequency.value = 0.07 + i * 0.03; lg.gain.value = 0.007;
    lfo.connect(lg).connect(g.gain); o.connect(g).connect(a.destination); o.start(); lfo.start();
  });
}
