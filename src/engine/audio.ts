/**
 * Procedural Web Audio API sound effects (zero external audio files).
 * Automatically unlocks on the first user pointer/touch gesture.
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    freqEnd?: number,
  ) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playTap() {
    this.playTone(520, 0.06, 'triangle', 0.05, 0, 640);
  }

  public playCoin() {
    this.playTone(880, 0.09, 'sine', 0.07, 0);
    this.playTone(1318.5, 0.14, 'sine', 0.07, 0.065);
  }

  public playUpgrade() {
    this.playTone(523.25, 0.09, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.09, 'triangle', 0.08, 0.07);
    this.playTone(783.99, 0.16, 'triangle', 0.09, 0.14);
  }

  public playUnlock() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.14, 'triangle', 0.085, i * 0.075);
    });
  }

  public playChat() {
    this.playTone(660, 0.07, 'sine', 0.06, 0, 880);
    this.playTone(990, 0.09, 'sine', 0.05, 0.06);
  }

  public playHeart() {
    this.playTone(740, 0.1, 'sine', 0.07, 0);
    this.playTone(987.77, 0.16, 'sine', 0.08, 0.08);
  }

  public playWarn() {
    this.playTone(220, 0.14, 'sawtooth', 0.04, 0, 175);
  }
}

export const soundManager = new SoundManager();
