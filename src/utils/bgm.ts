export type BgmTrackId = 'haven' | 'market' | 'codex' | 'battle' | 'boss';
export type BgmMode = 'auto' | BgmTrackId | 'off';

export interface BgmTrackMeta {
  id: BgmTrackId;
  label: string;
  tempoBpm: number;
  vibe: string;
}

export const BGM_TRACKS: BgmTrackMeta[] = [
  { id: 'haven', label: 'Sky Haven', tempoBpm: 96, vibe: 'Warm Lobby Kalimba' },
  { id: 'market', label: 'Bazaar Bounce', tempoBpm: 116, vibe: 'Playful Market Groove' },
  { id: 'codex', label: 'Starlight Codex', tempoBpm: 84, vibe: 'Dreamy Bell Ambient' },
  { id: 'battle', label: 'Arena Clash', tempoBpm: 134, vibe: 'Heroic Tactical Beat' },
  { id: 'boss', label: 'Bloodmoon Duel', tempoBpm: 152, vibe: 'Intense PvP / Boss' },
];

const STORAGE_KEY = 'bibo-bgm-mode-v1';

interface TrackPattern {
  tempoBpm: number;
  steps: number; // 16 or 32 sixteenth-note steps per loop
  leadWave: OscillatorType;
  bassWave: OscillatorType;
  padWave: OscillatorType;
  leadGain: number;
  bassGain: number;
  padGain: number;
  percLevel: number;
  // MIDI note numbers (0 or null = rest)
  lead: (number | null)[];
  harmony: (number | null)[];
  bass: (number | null)[];
  chords: Record<number, number[]>; // step -> chord midi notes sustained across section
}

// MIDI helper: 60 = C4, 69 = A4 (440 Hz)
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const PATTERNS: Record<BgmTrackId, TrackPattern> = {
  // 1. Sky Haven — warm C Major / Fmaj7 kalimba & cozy sky pad (96 BPM)
  haven: {
    tempoBpm: 96,
    steps: 32,
    leadWave: 'triangle',
    bassWave: 'sine',
    padWave: 'sine',
    leadGain: 0.16,
    bassGain: 0.22,
    padGain: 0.08,
    percLevel: 0.25,
    lead: [
      72, null, 76, null, 79, null, 76, 74,
      72, null, 74, 76, 79, null, null, null,
      69, null, 72, null, 76, null, 74, 72,
      74, null, 79, null, 76, null, 74, null,
    ],
    harmony: [
      64, null, null, 67, null, null, 64, null,
      60, null, null, 64, null, null, 67, null,
      65, null, null, 69, null, null, 65, null,
      67, null, null, 71, null, null, 67, null,
    ],
    bass: [
      48, null, null, null, 48, null, 55, null,
      48, null, null, null, 52, null, 55, null,
      45, null, null, null, 45, null, 52, null,
      43, null, null, null, 47, null, 50, null,
    ],
    chords: {
      0: [60, 64, 67, 71], // Cmaj7
      8: [57, 60, 64, 67], // Am7
      16: [53, 57, 60, 64], // Fmaj7
      24: [55, 59, 62, 67], // G6
    },
  },

  // 2. Bazaar Bounce — G Mixolydian cheerful market workshop groove (116 BPM)
  market: {
    tempoBpm: 116,
    steps: 32,
    leadWave: 'sine',
    bassWave: 'triangle',
    padWave: 'triangle',
    leadGain: 0.18,
    bassGain: 0.2,
    padGain: 0.06,
    percLevel: 0.5,
    lead: [
      79, null, 83, 81, 79, null, 74, null,
      76, 79, null, 81, 79, null, 74, null,
      77, null, 81, 79, 77, null, 74, null,
      72, 74, 76, null, 79, null, 74, null,
    ],
    harmony: [
      null, 71, null, 74, null, 71, null, 67,
      null, 72, null, 76, null, 72, null, 67,
      null, 69, null, 72, null, 69, null, 65,
      null, 67, null, 71, null, 74, null, 71,
    ],
    bass: [
      43, null, 55, null, 43, null, 50, null,
      48, null, 60, null, 48, null, 55, null,
      41, null, 53, null, 41, null, 48, null,
      43, null, 50, null, 55, null, 47, null,
    ],
    chords: {
      0: [55, 59, 62],
      8: [60, 64, 67],
      16: [53, 57, 60],
      24: [55, 59, 62],
    },
  },

  // 3. Starlight Codex — A minor dreamy music-box & floating bells (84 BPM)
  codex: {
    tempoBpm: 84,
    steps: 32,
    leadWave: 'sine',
    bassWave: 'sine',
    padWave: 'sine',
    leadGain: 0.16,
    bassGain: 0.18,
    padGain: 0.09,
    percLevel: 0.15,
    lead: [
      81, null, null, 76, null, 79, null, null,
      72, null, null, 74, 76, null, null, null,
      77, null, null, 76, null, 72, null, null,
      74, null, 76, null, 71, null, null, null,
    ],
    harmony: [
      null, 69, null, null, 72, null, 76, null,
      null, 64, null, null, 69, null, 72, null,
      null, 65, null, null, 69, null, 72, null,
      null, 67, null, null, 71, null, 74, null,
    ],
    bass: [
      45, null, null, null, null, null, 52, null,
      48, null, null, null, null, null, 55, null,
      41, null, null, null, null, null, 48, null,
      43, null, null, null, 47, null, null, null,
    ],
    chords: {
      0: [57, 64, 69],
      8: [60, 67, 72],
      16: [53, 60, 65],
      24: [55, 62, 67],
    },
  },

  // 4. Arena Clash — D Dorian energetic adventure tactical theme (134 BPM)
  battle: {
    tempoBpm: 134,
    steps: 32,
    leadWave: 'square',
    bassWave: 'sawtooth',
    padWave: 'triangle',
    leadGain: 0.09,
    bassGain: 0.13,
    padGain: 0.06,
    percLevel: 0.75,
    lead: [
      74, null, 77, 79, 81, null, 79, null,
      77, null, 74, null, 72, 74, 76, null,
      74, null, 77, 79, 81, null, 84, null,
      81, null, 79, 77, 76, null, 74, null,
    ],
    harmony: [
      69, null, 72, null, 74, null, 72, null,
      69, null, 65, null, 67, null, 69, null,
      69, null, 72, null, 74, null, 76, null,
      74, null, 72, null, 69, null, 69, null,
    ],
    bass: [
      38, 38, 50, 38, 38, 38, 50, 45,
      36, 36, 48, 36, 36, 36, 48, 43,
      34, 34, 46, 34, 34, 34, 46, 41,
      36, 36, 48, 36, 38, 41, 45, 43,
    ],
    chords: {
      0: [50, 57, 62],
      8: [48, 55, 60],
      16: [46, 53, 58],
      24: [48, 55, 60],
    },
  },

  // 5. Bloodmoon Duel — E Phrygian intense high-stakes PvP / Boss theme (152 BPM)
  boss: {
    tempoBpm: 152,
    steps: 32,
    leadWave: 'sawtooth',
    bassWave: 'sawtooth',
    padWave: 'sawtooth',
    leadGain: 0.095,
    bassGain: 0.14,
    padGain: 0.05,
    percLevel: 0.95,
    lead: [
      76, null, 77, 76, 79, null, 76, 74,
      76, null, 83, null, 81, 79, 77, null,
      76, 77, 79, null, 83, null, 84, 83,
      81, null, 79, 77, 76, null, 71, null,
    ],
    harmony: [
      64, null, 65, null, 67, null, 64, null,
      64, null, 71, null, 69, null, 65, null,
      64, null, 67, null, 71, null, 72, null,
      69, null, 67, null, 64, null, 59, null,
    ],
    bass: [
      40, 40, 52, 40, 40, 40, 52, 40,
      41, 41, 53, 41, 43, 43, 55, 43,
      40, 40, 52, 40, 40, 40, 52, 40,
      36, 36, 48, 36, 38, 38, 50, 47,
    ],
    chords: {
      0: [52, 59, 64],
      8: [53, 60, 65],
      16: [52, 59, 64],
      24: [48, 55, 60],
    },
  },
};

function loadInitialMode(): BgmMode {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (
      raw === 'auto' ||
      raw === 'off' ||
      raw === 'haven' ||
      raw === 'market' ||
      raw === 'codex' ||
      raw === 'battle' ||
      raw === 'boss'
    ) {
      return raw;
    }
  } catch {
    // Ignore storage failures
  }
  return 'auto';
}

export class BgmController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private lowpass: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private mode: BgmMode = loadInitialMode();
  private autoTrack: BgmTrackId = 'haven';
  private soundMuted = false;

  private unlocked = false;
  private listenersAttached = false;
  private schedulerTimer: number | null = null;
  private nextNoteTime = 0;
  private stepIdx = 0;
  private currentPatternId: BgmTrackId | null = null;
  private subscribers = new Set<() => void>();

  constructor() {
    this.attachBrowserHooks();
  }

  public subscribe(listener: () => void): () => void {
    this.subscribers.add(listener);
    return () => {
      this.subscribers.delete(listener);
    };
  }

  private emitChange() {
    this.subscribers.forEach((cb) => {
      try {
        cb();
      } catch {
        // Ignore subscriber error
      }
    });
  }

  public getMode(): BgmMode {
    return this.mode;
  }

  public getAutoTrack(): BgmTrackId {
    return this.autoTrack;
  }

  public getEffectiveTrack(): BgmTrackId | null {
    if (this.soundMuted || this.mode === 'off') return null;
    return this.mode === 'auto' ? this.autoTrack : this.mode;
  }

  public getTrackMeta(track: BgmTrackId): BgmTrackMeta {
    return BGM_TRACKS.find((t) => t.id === track) || BGM_TRACKS[0];
  }

  public setMode(nextMode: BgmMode) {
    if (this.mode === nextMode) return;
    this.mode = nextMode;
    try {
      localStorage.setItem(STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage error
    }
    this.unlockAndSync();
    this.emitChange();
  }

  public cycleMode(): BgmMode {
    const order: BgmMode[] = ['auto', 'haven', 'market', 'codex', 'battle', 'boss', 'off'];
    const idx = order.indexOf(this.mode);
    const next = order[(idx + 1) % order.length];
    this.setMode(next);
    return next;
  }

  public setAutoTrack(track: BgmTrackId) {
    if (this.autoTrack === track) return;
    this.autoTrack = track;
    if (this.mode === 'auto') {
      this.syncPlayback();
    }
    this.emitChange();
  }

  public setSoundMuted(muted: boolean) {
    if (this.soundMuted === muted) return;
    this.soundMuted = muted;
    this.syncPlayback();
    this.emitChange();
  }

  public unlockAndSync() {
    this.unlocked = true;
    this.ensureContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.syncPlayback();
  }

  private attachBrowserHooks() {
    if (this.listenersAttached || typeof window === 'undefined') return;
    this.listenersAttached = true;

    const handleGesture = () => {
      this.unlocked = true;
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => this.syncPlayback())
          .catch(() => {});
      } else {
        this.syncPlayback();
      }
    };

    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        this.stopScheduler();
        if (this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      } else if (this.getEffectiveTrack() && this.unlocked) {
        this.ctx
          .resume()
          .then(() => this.syncPlayback())
          .catch(() => {});
      }
    });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(4, this.ctx.currentTime);

      this.lowpass = this.ctx.createBiquadFilter();
      this.lowpass.type = 'lowpass';
      this.lowpass.frequency.setValueAtTime(3400, this.ctx.currentTime);
      this.lowpass.Q.setValueAtTime(0.7, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.35, this.ctx.currentTime);

      this.lowpass.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Short white noise buffer for soft hi-hats/shakers
      const sampleRate = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, Math.floor(sampleRate * 0.12), sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  private syncPlayback() {
    const target = this.getEffectiveTrack();
    if (!target || !this.unlocked || (typeof document !== 'undefined' && document.hidden)) {
      this.stopScheduler();
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
      }
      this.currentPatternId = null;
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.lowpass) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    // Warmth filter differs slightly per track mood
    const cutoff = target === 'boss' ? 4200 : target === 'battle' ? 3800 : target === 'codex' ? 2400 : 3000;
    this.lowpass.frequency.setTargetAtTime(cutoff, ctx.currentTime, 0.08);
    this.masterGain.gain.setTargetAtTime(0.36, ctx.currentTime, 0.08);

    if (this.currentPatternId !== target) {
      this.currentPatternId = target;
      this.stepIdx = 0;
      this.nextNoteTime = ctx.currentTime + 0.05;
    }

    if (this.schedulerTimer === null) {
      this.schedulerTimer = window.setInterval(() => this.schedulerTick(), 55);
    }
  }

  private stopScheduler() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private schedulerTick() {
    const target = this.getEffectiveTrack();
    if (!target || !this.ctx || this.ctx.state !== 'running') return;
    const pattern = PATTERNS[target];
    const stepDuration = 60 / pattern.tempoBpm / 4; // 16th note in seconds
    const lookahead = 0.16;

    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(pattern, this.stepIdx, this.nextNoteTime, stepDuration);
      this.nextNoteTime += stepDuration;
      this.stepIdx = (this.stepIdx + 1) % pattern.steps;
    }
  }

  private scheduleStep(pattern: TrackPattern, step: number, time: number, stepDur: number) {
    if (!this.ctx || !this.lowpass) return;

    const leadNote = pattern.lead[step];
    if (leadNote) {
      this.playTone(midiToFreq(leadNote), time, stepDur * 1.7, pattern.leadWave, pattern.leadGain, 0.012);
    }

    const harmNote = pattern.harmony[step];
    if (harmNote) {
      this.playTone(
        midiToFreq(harmNote),
        time,
        stepDur * 1.6,
        'triangle',
        pattern.leadGain * 0.55,
        0.015
      );
    }

    const bassNote = pattern.bass[step];
    if (bassNote) {
      this.playTone(midiToFreq(bassNote), time, stepDur * 1.8, pattern.bassWave, pattern.bassGain, 0.01);
    }

    const chord = pattern.chords[step];
    if (chord) {
      const padDur = stepDur * 7.8;
      chord.forEach((m) => {
        this.playTone(midiToFreq(m), time, padDur, pattern.padWave, pattern.padGain / chord.length, 0.08);
      });
    }

    // Light groove percussion
    if (pattern.percLevel > 0) {
      if (step % 4 === 0 && pattern.percLevel >= 0.45) {
        // Soft punchy kick
        this.playKick(time, 0.11 * pattern.percLevel);
      }
      if (step % 8 === 4 && pattern.percLevel >= 0.65) {
        // Crisp snare/clap
        this.playNoise(time, 0.08, 1200, 0.065 * pattern.percLevel);
      } else if (step % 2 === 1 && pattern.percLevel >= 0.25) {
        // Gentle shaker / hat
        this.playNoise(time, 0.035, 5200, 0.025 * pattern.percLevel);
      }
    }
  }

  private playTone(
    freq: number,
    time: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    attack: number
  ) {
    if (!this.ctx || !this.lowpass) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    const safePeak = Math.max(0.002, peakGain);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(safePeak, time + Math.min(attack, duration * 0.35));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.lowpass);
    osc.start(time);
    osc.stop(time + duration + 0.02);
  }

  private playKick(time: number, peakGain: number) {
    if (!this.ctx || !this.lowpass) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, time);
    osc.frequency.exponentialRampToValueAtTime(46, time + 0.11);

    gain.gain.setValueAtTime(peakGain, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);

    osc.connect(gain);
    gain.connect(this.lowpass);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  private playNoise(time: number, duration: number, hpFreq: number, peakGain: number) {
    if (!this.ctx || !this.lowpass || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(hpFreq, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peakGain, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.lowpass);
    src.start(time);
    src.stop(time + duration + 0.01);
  }
}

export const bgm = new BgmController();
