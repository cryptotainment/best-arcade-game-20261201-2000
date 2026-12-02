// Procedural sound: every effect is a small oscillator phrase, so the game ships no
// audio files and never asks the network for one.
export class SoundBank {
  constructor() {
    this.context = null;
    this.muted = false;
    this.master = null;
  }

  // The first user gesture unlocks audio in the browser; until then every call is a no-op.
  unlock() {
    if (this.context !== null) return;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.16;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone({ frequency, endFrequency, duration, type = 'square', volume = 1, delay = 0 }) {
    if (this.context === null || this.muted || this.master === null) return;
    try {
      const start = this.context.currentTime + delay;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (endFrequency !== undefined) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(this.master);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.05);
    } catch {
      // Sound is garnish: a failed blip never stops the game.
    }
  }

  shoot() {
    this.tone({ frequency: 880, endFrequency: 320, duration: 0.07, volume: 0.5 });
  }

  hit() {
    this.tone({ frequency: 220, endFrequency: 60, duration: 0.12, type: 'sawtooth', volume: 0.7 });
  }

  pickup(combo) {
    const base = 520 + Math.min(combo, 24) * 18;
    this.tone({ frequency: base, duration: 0.08, type: 'sine', volume: 0.8 });
    this.tone({ frequency: base * 1.5, duration: 0.1, type: 'sine', volume: 0.7, delay: 0.06 });
  }

  emberHit() {
    this.tone({ frequency: 160, endFrequency: 40, duration: 0.35, type: 'sawtooth', volume: 1 });
    this.tone({ frequency: 90, endFrequency: 30, duration: 0.4, type: 'triangle', volume: 0.9, delay: 0.05 });
  }

  waveClear() {
    [523, 659, 784, 1047].forEach((frequency, index) => {
      this.tone({ frequency, duration: 0.14, type: 'triangle', volume: 0.7, delay: index * 0.09 });
    });
  }

  gameOver() {
    [392, 330, 262, 196].forEach((frequency, index) => {
      this.tone({ frequency, duration: 0.3, type: 'triangle', volume: 0.8, delay: index * 0.18 });
    });
  }
}
