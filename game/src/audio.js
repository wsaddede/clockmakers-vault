// audio.js — tiny WebAudio synth: clicks, chimes, ratchets, no audio files.
let ctx = null;
export let soundOn = true;
export function setSound(on) { soundOn = on; }

function ac() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { return null; }
  return ctx;
}

function tone(freq, t0, dur, type = 'sine', gain = 0.16) {
  const a = ac();
  if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.02);
}

export const sfx = {
  click()  { if (soundOn) tone(660, 0, 0.07, 'triangle', 0.10); },
  pickup() { if (soundOn) { tone(880, 0, 0.12, 'triangle'); tone(1320, 0.09, 0.16, 'triangle'); } },
  unlock() { if (soundOn) { tone(523, 0, 0.14, 'triangle'); tone(784, 0.12, 0.14, 'triangle'); tone(1046, 0.24, 0.3, 'triangle'); } },
  denied() { if (soundOn) { tone(196, 0, 0.18, 'square', 0.07); tone(165, 0.16, 0.24, 'square', 0.07); } },
  ratchet(){ if (soundOn) for (let i = 0; i < 7; i++) tone(300 + i * 60, i * 0.09, 0.05, 'square', 0.06); },
  chime()  { if (soundOn) [659, 784, 988, 1318].forEach((f, i) => tone(f, i * 0.22, 0.7, 'sine', 0.18)); },
  escape() { if (soundOn) [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.16, 0.8, 'triangle', 0.18)); },
};
