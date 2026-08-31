import confetti from 'canvas-confetti';

class SoundController {
  private ctx: AudioContext | null = null;

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Pleasant ascending chord chime for task completion
   */
  public playCompletionSound(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Harmonious chime frequencies: C5, E5, G5, C6
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      
      freqs.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.07);

        // Soft attack, gentle exponential decay
        const startTime = now + index * 0.07;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.02);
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
      gain.gain.setValueAtTime(0.12, now);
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
   * Crisp double-beep for reminders and notifications
   */
  public playNotificationBeep(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const beeps = [
        { freq: 880, start: 0, duration: 0.08 },
        { freq: 1174.66, start: 0.12, duration: 0.12 },
      ];

      beeps.forEach(({ freq, start, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + start);

        const startTime = now + start;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(0.2, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.02);
      });
    } catch {
      // Ignore audio context autoplay errors
    }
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
