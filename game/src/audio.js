// WebAudio synth only — no assets. A soft observatory chime palette:
// pentatonic bells that climb with the streak, a low buzz for a wrong
// click, a sweep for a hint, a small fanfare for a cleared scene.
let ctx = null, master = null, muted = false;
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', vol = 0.5, slideTo = null) {
  const c = ac(); if (!c || muted) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5, 1568.0, 1760.0];
export function sfx(name, streak = 0) {
  const c = ac(); if (!c || muted) return;
  const t = c.currentTime + 0.01;
  if (name === 'find') {
    const base = SCALE[Math.min(streak, SCALE.length - 1)];
    tone(base, t, 0.55, 'sine', 0.5);
    tone(base * 2, t, 0.35, 'sine', 0.16);
    tone(base * 1.5, t + 0.07, 0.45, 'triangle', 0.22);
  } else if (name === 'wrong') {
    tone(160, t, 0.28, 'sawtooth', 0.16, 110);
    tone(113, t, 0.3, 'square', 0.07, 84);
  } else if (name === 'hint') {
    tone(740, t, 0.4, 'sine', 0.25, 1480);
    tone(1108, t + 0.12, 0.35, 'sine', 0.14, 1760);
  } else if (name === 'click') {
    tone(660, t, 0.09, 'triangle', 0.18);
  } else if (name === 'complete') {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      tone(f, t + i * 0.11, 0.7, 'sine', 0.42);
      tone(f * 2, t + i * 0.11, 0.4, 'sine', 0.1);
    });
  } else if (name === 'timeout') {
    [392, 329.63, 261.63].forEach((f, i) => tone(f, t + i * 0.18, 0.5, 'triangle', 0.3));
  }
}
