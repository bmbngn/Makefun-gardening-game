// SUNPATCH — synthesized sound, no audio files. A few bleeps: plant, water, harvest, coin.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  plant() { tone(320, 0.12, 'sine', 0.15); tone(480, 0.1, 'sine', 0.1, 0.06); },
  water() { tone(900, 0.08, 'triangle', 0.08); tone(700, 0.08, 'triangle', 0.08, 0.07); tone(550, 0.1, 'triangle', 0.08, 0.14); },
  harvest() { tone(523, 0.1, 'sine', 0.14); tone(659, 0.1, 'sine', 0.14, 0.08); tone(784, 0.16, 'sine', 0.14, 0.16); },
  coin() { tone(988, 0.09, 'square', 0.06); tone(1319, 0.14, 'square', 0.06, 0.07); },
  error() { tone(160, 0.15, 'sawtooth', 0.08); },
  day() { tone(392, 0.12, 'sine', 0.12); tone(523, 0.12, 'sine', 0.12, 0.1); tone(659, 0.2, 'sine', 0.12, 0.2); },
  click() { tone(600, 0.05, 'sine', 0.08); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
