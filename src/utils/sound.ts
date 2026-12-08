class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'triangle', gainVal = 0.08, delay = 0) {
    const ctx = this.getCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Audio playback blocked or unavailable
    }
  }

  cardSelect() {
    this.tone(520, 0.08, 'sine', 0.06);
  }

  cardDeselect() {
    this.tone(360, 0.08, 'sine', 0.05);
  }

  meleeHit() {
    this.tone(180, 0.14, 'sawtooth', 0.07);
    this.tone(110, 0.12, 'triangle', 0.08, 0.04);
  }

  rangedShot() {
    this.tone(660, 0.09, 'sine', 0.06);
    this.tone(880, 0.1, 'triangle', 0.05, 0.05);
  }

  heal() {
    this.tone(523, 0.12, 'sine', 0.06);
    this.tone(659, 0.14, 'sine', 0.06, 0.08);
  }

  victory() {
    this.tone(523, 0.12, 'triangle', 0.07, 0);
    this.tone(659, 0.12, 'triangle', 0.07, 0.1);
    this.tone(784, 0.18, 'triangle', 0.08, 0.2);
    this.tone(1046, 0.28, 'triangle', 0.08, 0.32);
  }

  defeat() {
    this.tone(340, 0.16, 'triangle', 0.07, 0);
    this.tone(260, 0.24, 'triangle', 0.07, 0.16);
  }

  boop() {
    this.tone(580, 0.09, 'sine', 0.05);
    this.tone(740, 0.09, 'sine', 0.05, 0.06);
  }
}

export const sound = new SoundManager();
