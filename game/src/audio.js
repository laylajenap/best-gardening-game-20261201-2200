// audio.js — tiny WebAudio bleeps for planting, watering, harvesting and
// coins. No audio files: every sound is a synthesized oscillator tone.

let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctor();
    } catch (err) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, duration, type, volume, when = 0) {
  if (!audioCtx) return;
  try {
    const t0 = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  } catch (err) {
    // Audio is decoration; a failure must never break the game.
  }
}

export function playSound(name, muted) {
  if (muted) return;
  ensureAudio();
  if (!audioCtx) return;
  if (name === 'plant') {
    tone(220, 0.12, 'sine', 0.08);
    tone(330, 0.1, 'sine', 0.05, 0.06);
  } else if (name === 'water') {
    tone(520, 0.09, 'sine', 0.05);
    tone(420, 0.09, 'sine', 0.05, 0.07);
    tone(330, 0.12, 'sine', 0.05, 0.14);
  } else if (name === 'harvest') {
    tone(523, 0.1, 'triangle', 0.07);
    tone(659, 0.1, 'triangle', 0.07, 0.08);
    tone(784, 0.16, 'triangle', 0.07, 0.16);
  } else if (name === 'coin') {
    tone(988, 0.08, 'square', 0.03);
    tone(1319, 0.12, 'square', 0.03, 0.06);
  } else if (name === 'error') {
    tone(160, 0.15, 'sawtooth', 0.04);
  } else if (name === 'click') {
    tone(440, 0.05, 'sine', 0.04);
  } else if (name === 'day') {
    tone(392, 0.12, 'triangle', 0.05);
    tone(523, 0.18, 'triangle', 0.05, 0.1);
  }
}
