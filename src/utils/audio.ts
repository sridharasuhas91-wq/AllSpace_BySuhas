import confetti from 'canvas-confetti';

class SoundController {
  private ctx: AudioContext | null = null;
  private isUnlocked = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlockAudioContext();
        if (this.isUnlocked) {
          window.removeEventListener('pointerdown', unlock);
          window.removeEventListener('touchstart', unlock);
          window.removeEventListener('keydown', unlock);
          window.removeEventListener('click', unlock);
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('touchstart', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
      window.addEventListener('click', unlock, { passive: true });
    }
  }

  public unlockAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      // Play a 1-sample silent buffer to unlock iOS Safari WebAudio engine
      if (this.ctx && !this.isUnlocked) {
        try {
          const buffer = this.ctx.createBuffer(1, 1, 22050);
          const source = this.ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(this.ctx.destination);
          source.start(0);
        } catch {
          // ignore
        }
      }
      if (this.ctx && this.ctx.state === 'running') {
        this.isUnlocked = true;
      }
    } catch {
      // Audio context unlock error handled silently
    }
    return this.ctx;
  }

  private getAudioContext(): AudioContext | null {
    return this.unlockAudioContext();
  }

  /**
   * Trigger mobile physical vibration if supported
   */
  public triggerVibration(pattern: number[] = [250, 100, 250, 100, 400]) {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore vibration restrictions
      }
    }
  }

  /**
   * Pleasant ascending chord chime for task completion
   */
  public playCompletionSound(enabled = true) {
    if (!enabled) return;
    this.triggerVibration([120, 60, 180]);
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Harmonious chime frequencies: C5, E5, G5, C6
      const freqs = [523.25, 659.25, 783.99, 1046.5];

      freqs.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.07);

        // Soft attack, gentle exponential decay
        const startTime = now + index * 0.07;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.25, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.5);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.55);
      });
    } catch {
      // Audio playback fails gracefully if browser blocked without interaction
    }
  }

  public playComplete(enabled = true) {
    this.playCompletionSound(enabled);
  }

  public playPop(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Ignore audio context errors
    }
  }

  /**
   * Rich, melodious, audible reminder alarm for scheduled tasks
   * Renders the distinct bell chime 4 times consecutively as requested
   */
  public playTaskReminderAlarm(enabled = true, repetitions = 4) {
    if (!enabled) return;
    // 4 distinct vibration pulses for mobile devices
    this.triggerVibration([250, 100, 250, 200, 250, 100, 250, 200, 250, 100, 250, 200, 250, 100, 250]);
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Melodic high-clarity notes
      const singlePhrase = [
        { freq: 783.99, time: 0.0, dur: 0.12 },
        { freq: 987.77, time: 0.10, dur: 0.12 },
        { freq: 1174.66, time: 0.20, dur: 0.14 },
        { freq: 1567.98, time: 0.32, dur: 0.35 },
      ];

      const cycleDuration = 0.75; // Time between each of the 4 rings

      for (let rep = 0; rep < repetitions; rep++) {
        const cycleOffset = rep * cycleDuration;

        singlePhrase.forEach(({ freq, time, dur }) => {
          const osc = ctx.createOscillator();
          const subOsc = ctx.createOscillator();
          const gain = ctx.createGain();

          const startTime = now + cycleOffset + time;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          // Harmonic overtone for crisp clarity on laptop & mobile phone speakers
          subOsc.type = 'triangle';
          subOsc.frequency.setValueAtTime(freq * 2, startTime);

          gain.gain.setValueAtTime(0.0001, startTime);
          gain.gain.exponentialRampToValueAtTime(0.32, startTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

          osc.connect(gain);
          subOsc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(startTime);
          subOsc.start(startTime);
          osc.stop(startTime + dur + 0.05);
          subOsc.stop(startTime + dur + 0.05);
        });
      }
    } catch {
      // Ignore audio context autoplay errors
    }
  }

  /**
   * Crisp double-beep for general notifications
   */
  public playNotificationBeep(enabled = true) {
    this.playTaskReminderAlarm(enabled);
  }
}

export const soundFx = new SoundController();

/**
 * Fires celebration confetti particles
 */
export function fireCompletionConfetti() {
  try {
    // Left burst
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { x: 0.2, y: 0.7 },
      colors: ['#3D75DE', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'],
      ticks: 180,
      gravity: 0.9,
      scalar: 1,
      shapes: ['circle', 'square'],
    });

    // Right burst
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { x: 0.8, y: 0.7 },
      colors: ['#3D75DE', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'],
      ticks: 180,
      gravity: 0.9,
      scalar: 1,
      shapes: ['circle', 'square'],
    });
  } catch {
    // Fallback if canvas is unavailable
  }
}
