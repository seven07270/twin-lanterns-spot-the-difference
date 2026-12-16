// Synthesised sound: soft chimes for a find (rising with the combo), a low
// thud for a miss, a little arpeggio for the win. No audio files, so the game
// stays a handful of static files that play offline.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;

  function ensureContext() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = 0.5;
    master.connect(context.destination);
    return true;
  }

  function tone(frequency, { at = 0, duration = 0.22, type = 'sine', gain = 0.22 } = {}) {
    if (muted || !ensureContext()) return;
    const start = context.currentTime + at;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(gain, start + 0.015);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  return {
    unlock() {
      if (!muted) ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    click() {
      tone(660, { duration: 0.08, type: 'triangle', gain: 0.12 });
    },
    find(combo = 1) {
      const steps = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      const base = steps[Math.min(combo - 1, steps.length - 1)];
      tone(base, { duration: 0.3, gain: 0.24 });
      tone(base * 1.5, { at: 0.07, duration: 0.34, gain: 0.18 });
      tone(base * 2, { at: 0.14, duration: 0.4, gain: 0.1 });
    },
    miss() {
      tone(164.81, { duration: 0.24, type: 'triangle', gain: 0.22 });
      tone(130.81, { at: 0.05, duration: 0.28, type: 'triangle', gain: 0.16 });
    },
    hint() {
      tone(987.77, { duration: 0.2, gain: 0.14 });
      tone(1318.5, { at: 0.1, duration: 0.26, gain: 0.12 });
    },
    tick() {
      tone(1174.66, { duration: 0.07, type: 'square', gain: 0.05 });
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((frequency, i) => {
        tone(frequency, { at: i * 0.11, duration: 0.5, gain: 0.2 });
      });
    },
    lose() {
      [392, 329.63, 261.63].forEach((frequency, i) => {
        tone(frequency, { at: i * 0.16, duration: 0.42, type: 'triangle', gain: 0.18 });
      });
    },
  };
}
