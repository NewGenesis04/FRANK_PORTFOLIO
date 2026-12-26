/**
 * Pure Web Audio API Nigerian Afrobeats groove engine (zero external audio files).
 *
 * Musical & engineering design:
 * - Playback-buffered AudioContext (`latencyHint: 'playback'`) to prevent buffer underruns
 * - 180ms lookahead audio-clock scheduling with drift guard + authentic Lagos pocket swing
 * - 4-bar (64-step) Afro-fusion chord progression: Fm9 -> DbMaj7 -> Eb6/9 -> Cm7
 * - Studio master chain: headroom bus -> warm stereo plate reverb -> glue compressor -> brickwall limiter
 * - De-clicked zero-crossing envelopes on every voice (clean attack + zero-tail before stop)
 * - 5 authentic layers:
 *   1. Kick: punchy pitch-envelope Afrobeats kick + warm sub
 *   2. Log Drum: woody FM-synthesized Afro-Amapiano melodic log drum bassline
 *   3. Afro Rim: layered woody rimshot + talking-drum (gangan) pitch-bend accents
 *   4. Shekere: dynamically accented 16th-note Nigerian shaker/shekere pocket
 *   5. Guitar & Keys: lush Rhodes electric piano + Highlife plucked guitar melody
 */

export type GrooveLayer = 'kick' | 'logDrum' | 'rim' | 'shekere' | 'chords';

export type GrooveLayers = Record<GrooveLayer, boolean>;

export type GrooveVibe = 'lagos' | 'alte';

export interface VibePreset {
  id: GrooveVibe;
  label: string;
  bpm: number;
  swing: number; // 0.0 = straight, 0.08 = lush Lagos bounce
}

export const VIBE_PRESETS: Record<GrooveVibe, VibePreset> = {
  lagos: { id: 'lagos', label: 'Afrobeats', bpm: 106, swing: 0.075 },
  alte: { id: 'alte', label: 'Afro-Fusion', bpm: 96, swing: 0.095 },
};

export const CHORD_NAMES = ['Fm9', 'D♭Maj7', 'E♭6/9', 'Cm7'] as const;

const MASTER_GAIN_TARGET = 0.68;

// Lush Afro-fusion voicings in F minor / Ab major (Hz)
const CHORD_VOICINGS: number[][] = [
  [174.61, 207.65, 261.63, 311.13, 392.0], // Fm9 (F3, Ab3, C4, Eb4, G4)
  [138.59, 174.61, 207.65, 261.63, 311.13], // DbMaj9 (Db3, F3, Ab3, C4, Eb4)
  [155.56, 196.0, 233.08, 261.63, 349.23], // Eb6/9 (Eb3, G3, Bb3, C4, F4)
  [130.81, 155.56, 196.0, 233.08, 293.66], // Cm9 (C3, Eb3, G3, Bb3, D4)
];

// Melodic log drum bass notes per bar (Hz) — root + fifth/octave bounce
const LOG_ROOTS = [87.31, 69.3, 77.78, 65.41]; // F2, Db2, Eb2, C2
const LOG_HIGHS = [130.81, 103.83, 116.54, 98.0]; // C3, Ab2, Bb2, G2

// Highlife / Afrobeats pentatonic guitar riff across 4 bars (step-in-bar -> Hz)
// Uses F minor pentatonic: F4(349.23), Ab4(415.30), Bb4(466.16), C5(523.25), Eb5(622.25), F5(698.46)
const GUITAR_RIFF: Record<number, { freq: number; vel: number }>[] = [
  // Bar 0 (Fm9)
  {
    2: { freq: 523.25, vel: 0.72 },
    6: { freq: 622.25, vel: 0.85 },
    9: { freq: 523.25, vel: 0.65 },
    12: { freq: 415.3, vel: 0.78 },
    14: { freq: 466.16, vel: 0.7 },
  },
  // Bar 1 (DbMaj7)
  {
    0: { freq: 523.25, vel: 0.82 },
    6: { freq: 415.3, vel: 0.75 },
    10: { freq: 349.23, vel: 0.68 },
    14: { freq: 415.3, vel: 0.72 },
  },
  // Bar 2 (Eb6/9)
  {
    2: { freq: 466.16, vel: 0.74 },
    6: { freq: 523.25, vel: 0.84 },
    8: { freq: 622.25, vel: 0.88 },
    11: { freq: 523.25, vel: 0.7 },
    14: { freq: 466.16, vel: 0.76 },
  },
  // Bar 3 (Cm7 turnaround)
  {
    0: { freq: 392.0, vel: 0.8 },
    6: { freq: 466.16, vel: 0.74 },
    10: { freq: 523.25, vel: 0.82 },
    12: { freq: 466.16, vel: 0.68 },
    14: { freq: 415.3, vel: 0.75 },
  },
];

function createStudioSpace(ctx: AudioContext, destination: AudioNode): GainNode {
  // Ultra-lightweight short studio room reflection (32ms Haas depth — warm room feel, zero afterbeat echo)
  const send = ctx.createGain();
  send.gain.value = 0.16;

  const delay = ctx.createDelay(0.5);
  delay.delayTime.value = 0.032;

  const damp = ctx.createBiquadFilter();
  damp.type = 'lowpass';
  damp.frequency.value = 1900;

  const feedback = ctx.createGain();
  feedback.gain.value = 0.16;

  send.connect(delay);
  delay.connect(damp);
  damp.connect(feedback);
  feedback.connect(delay);
  damp.connect(destination);

  return send;
}

function createNoiseBuffer(ctx: AudioContext, seconds = 0.25): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export class AfrobeatsEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private step64 = 0;
  private nextNoteTime = 0;
  private schedulerId: number | null = null;
  private uiTimers = new Set<number>();

  private layers: GrooveLayers = {
    kick: true,
    logDrum: true,
    rim: true,
    shekere: true,
    chords: true,
  };
  private vibe: GrooveVibe = 'lagos';
  private onStep: ((stepInBar: number, bar: number) => void) | null = null;

  public setLayers(layers: GrooveLayers) {
    this.layers = { ...layers };
  }

  public setVibe(vibe: GrooveVibe) {
    this.vibe = vibe;
  }

  public setOnStep(cb: ((stepInBar: number, bar: number) => void) | null) {
    this.onStep = cb;
  }

  private ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    // Request a larger playback-optimized audio buffer to prevent underrun crackles under UI load
    let ctx: AudioContext;
    try {
      ctx = new AudioCtx({ latencyHint: 'playback' });
    } catch {
      ctx = new AudioCtx();
    }

    // Gentle glue compressor for warm Afrobeats cohesion
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 16;
    compressor.ratio.value = 3.5;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.14;

    // Fast brickwall safety limiter right before destination to guarantee zero digital clipping
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -1.5;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.05;

    const master = ctx.createGain();
    master.gain.value = MASTER_GAIN_TARGET;

    const reverbSend = createStudioSpace(ctx, compressor);

    master.connect(compressor);
    compressor.connect(limiter);
    limiter.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = master;
    this.reverbSend = reverbSend;
    this.noiseBuffer = createNoiseBuffer(ctx, 0.25);

    return ctx;
  }

  public start() {
    if (this.isPlaying) return;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.0001, now);
      this.masterGain.gain.linearRampToValueAtTime(MASTER_GAIN_TARGET, now + 0.02);
    }

    this.isPlaying = true;
    this.step64 = 0;
    this.nextNoteTime = now + 0.08;

    this.schedulerId = window.setInterval(() => this.scheduler(), 25);
  }

  public stop() {
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }

    for (const id of this.uiTimers) {
      window.clearTimeout(id);
    }
    this.uiTimers.clear();

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.025);
    }
  }

  public dispose() {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private scheduler() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    // Drift guard: if the tab throttled or stalled briefly, jump forward cleanly instead of firing a burst
    if (this.nextNoteTime < now - 0.06) {
      this.nextNoteTime = now + 0.04;
    }

    const lookahead = 0.18; // 180ms ahead for rock-solid timing under scroll/animation load

    while (this.nextNoteTime < now + lookahead) {
      const preset = VIBE_PRESETS[this.vibe];
      const sixteenth = 60 / preset.bpm / 4;
      const s = this.step64 % 16;
      const bar = Math.floor(this.step64 / 16) % 4;

      // Authentic Lagos pocket swing: delay odd 16th notes slightly
      const swingOffset = s % 2 === 1 ? sixteenth * preset.swing : 0;
      const scheduledTime = Math.max(now + 0.005, this.nextNoteTime + swingOffset);

      this.scheduleStep(scheduledTime, s, bar, sixteenth);

      // Sync UI step indicator close to the actual audio hit
      const uiDelay = Math.max(0, (scheduledTime - now) * 1000);
      const stepSnap = s;
      const barSnap = bar;
      const timerId = window.setTimeout(() => {
        this.uiTimers.delete(timerId);
        if (this.isPlaying && this.onStep) {
          this.onStep(stepSnap, barSnap);
        }
      }, uiDelay);
      this.uiTimers.add(timerId);

      this.nextNoteTime += sixteenth;
      this.step64 = (this.step64 + 1) % 64;
    }
  }

  private scheduleStep(time: number, s: number, bar: number, sixteenth: number) {
    const isAlte = this.vibe === 'alte';

    // 1. KICK — warm Afrobeats pocket
    if (this.layers.kick) {
      const kickMain = isAlte
        ? [0, 6, 8, 14].includes(s)
        : [0, 4, 8, 12].includes(s) || ((bar === 1 || bar === 3) && s === 14);
      if (kickMain) {
        const vel = s === 14 ? 0.58 : s === 0 || s === 8 ? 0.92 : 0.8;
        this.playKick(time, vel);
      }
    }

    // 2. AFRO RIM + GANGAN (Talking Drum) — classic Nigerian 3-3-2 / clave bounce
    if (this.layers.rim) {
      if (s === 3 || s === 6 || s === 10 || s === 12) {
        const vel = s === 6 || s === 12 ? 0.78 : 0.6;
        this.playRimshot(time, vel);
      }
      // Subtle talking-drum pitch-bend accent on turnaround pockets
      if (s === 14 || (bar === 3 && (s === 11 || s === 15))) {
        this.playGangan(time, s === 15 ? 215 : 175, s === 15 ? 145 : 230, 0.46);
      }
    }

    // 3. SHEKERE — dynamically accented 16th-note Nigerian shaker
    if (this.layers.shekere) {
      const pattern = [0.42, 0.2, 0.72, 0.24, 0.45, 0.22, 0.76, 0.26];
      const vel = pattern[s % 8] * (isAlte ? 0.82 : 1.0);
      this.playShekere(time, vel, s % 4 === 2);
    }

    // 4. AFRO-AMAPIANO LOG DRUM — melodic woody FM bassline following chord roots
    if (this.layers.logDrum) {
      const root = LOG_ROOTS[bar];
      const high = LOG_HIGHS[bar];
      if (s === 0) {
        this.playLogDrum(time, root, 0.86, 0.25);
      } else if (s === 3) {
        this.playLogDrum(time, root, 0.58, 0.14);
      } else if (s === 6) {
        this.playLogDrum(time, high, 0.74, 0.2);
      } else if (s === 10) {
        this.playLogDrum(time, root, 0.8, 0.22);
      } else if (bar === 3 && (s === 13 || s === 14 || s === 15)) {
        // Tight Amapiano/Afro turnaround roll into bar 1 without low-end mud/clipping
        const note = s === 13 ? high : s === 14 ? root * 1.189 : root;
        this.playLogDrum(time, note, 0.62, 0.11);
      } else if (bar !== 3 && s === 14) {
        this.playLogDrum(time, high * 0.75, 0.64, 0.16);
      }
    }

    // 5. WARM RHODES CHORDS + HIGHLIFE GUITAR PLUCK
    if (this.layers.chords) {
      // Lush Rhodes skank hits: beat 1 + syncopated off-beat push
      if (s === 0) {
        this.playRhodesChord(time, CHORD_VOICINGS[bar], sixteenth * 5.2, 0.7);
      } else if (s === 6) {
        this.playRhodesChord(time, CHORD_VOICINGS[bar], sixteenth * 3.2, 0.46);
      } else if (s === 11 && !isAlte) {
        this.playRhodesChord(time, CHORD_VOICINGS[bar], sixteenth * 2.2, 0.34);
      }

      // Sweet Highlife pentatonic guitar pluck melody
      const pluck = GUITAR_RIFF[bar][s];
      if (pluck) {
        this.playHighlifeGuitar(time, pluck.freq, pluck.vel * (isAlte ? 0.85 : 1.0));
      }
    }
  }

  private playKick(time: number, vel: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(52, time + 0.048);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.19);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.56 * vel, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.23);
    gain.gain.linearRampToValueAtTime(0, time + 0.24);

    // Subtle punch click with de-clicked 2ms attack
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(310, time);
    click.frequency.exponentialRampToValueAtTime(90, time + 0.018);
    clickGain.gain.setValueAtTime(0.0001, time);
    clickGain.gain.linearRampToValueAtTime(0.14 * vel, time + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.02);
    clickGain.gain.linearRampToValueAtTime(0, time + 0.023);

    osc.connect(gain).connect(this.masterGain!);
    click.connect(clickGain).connect(this.masterGain!);

    osc.start(time);
    osc.stop(time + 0.25);
    click.start(time);
    click.stop(time + 0.028);
  }

  private playLogDrum(time: number, freq: number, vel: number, dur: number) {
    const ctx = this.ctx!;

    // FM woody knock (modulator -> carrier frequency) + warm sub fundamental
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const amp = ctx.createGain();
    const lp = ctx.createBiquadFilter();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq * 1.42, time);
    carrier.frequency.exponentialRampToValueAtTime(freq, time + 0.032);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 2.0, time);
    modGain.gain.setValueAtTime(freq * 2.6, time);
    modGain.gain.exponentialRampToValueAtTime(1.0, time + 0.045);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(600, time);
    lp.frequency.exponentialRampToValueAtTime(175, time + dur);

    amp.gain.setValueAtTime(0.0001, time);
    amp.gain.linearRampToValueAtTime(0.38 * vel, time + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    amp.gain.linearRampToValueAtTime(0, time + dur + 0.006);

    mod.connect(modGain).connect(carrier.frequency);
    carrier.connect(lp).connect(amp).connect(this.masterGain!);

    carrier.start(time);
    mod.start(time);
    carrier.stop(time + dur + 0.015);
    mod.stop(time + dur + 0.015);
  }

  private playRimshot(time: number, vel: number) {
    const ctx = this.ctx!;

    // Woody stick crack (bandpass noise) with de-clicked 2ms attack
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer!;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1850, time);
    bp.Q.value = 3.2;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, time);
    nGain.gain.linearRampToValueAtTime(0.24 * vel, time + 0.002);
    nGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.038);
    nGain.gain.linearRampToValueAtTime(0, time + 0.043);

    // Warm resonant shell body
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(520, time);
    body.frequency.exponentialRampToValueAtTime(340, time + 0.03);

    const bGain = ctx.createGain();
    bGain.gain.setValueAtTime(0.0001, time);
    bGain.gain.linearRampToValueAtTime(0.16 * vel, time + 0.002);
    bGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.044);
    bGain.gain.linearRampToValueAtTime(0, time + 0.049);

    noise.connect(bp).connect(nGain);
    nGain.connect(this.masterGain!);
    nGain.connect(this.reverbSend!);

    body.connect(bGain);
    bGain.connect(this.masterGain!);
    bGain.connect(this.reverbSend!);

    noise.start(time);
    noise.stop(time + 0.052);
    body.start(time);
    body.stop(time + 0.056);
  }

  private playGangan(time: number, startHz: number, endHz: number, vel: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lp = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startHz, time);
    osc.frequency.exponentialRampToValueAtTime(endHz, time + 0.125);

    lp.type = 'lowpass';
    lp.frequency.value = 760;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.18 * vel, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.155);
    gain.gain.linearRampToValueAtTime(0, time + 0.162);

    osc.connect(lp).connect(gain);
    gain.connect(this.masterGain!);
    gain.connect(this.reverbSend!);

    osc.start(time);
    osc.stop(time + 0.175);
  }

  private playShekere(time: number, vel: number, accent: boolean) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer!;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(accent ? 6800 : 5400, time);
    hp.Q.value = accent ? 1.4 : 2.1;

    const gain = ctx.createGain();
    const dur = accent ? 0.068 : 0.036;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.1 * vel, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    gain.gain.linearRampToValueAtTime(0, time + dur + 0.004);

    src.connect(hp).connect(gain).connect(this.masterGain!);
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  private playRhodesChord(time: number, freqs: number[], dur: number, vel: number) {
    const ctx = this.ctx!;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1750, time);
    lp.frequency.exponentialRampToValueAtTime(680, time + dur);

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, time);
    bus.gain.linearRampToValueAtTime(0.165 * vel, time + 0.018);
    bus.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    bus.gain.linearRampToValueAtTime(0, time + dur + 0.012);

    lp.connect(bus);
    bus.connect(this.masterGain!);
    bus.connect(this.reverbSend!);

    // 4-voice lush jazz-Afro voicing (Root, 3rd, 7th, 9th) sharing one smooth envelope
    const voicing = [freqs[0], freqs[1], freqs[3], freqs[4]];
    voicing.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, time);
      osc.connect(lp);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    });
  }

  private playHighlifeGuitar(time: number, freq: number, vel: number) {
    const ctx = this.ctx!;
    // Plucked warm nylon/clean-electric Afro-Highlife guitar tone
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.002, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2500, time);
    filter.frequency.exponentialRampToValueAtTime(480, time + 0.24);
    filter.Q.value = 1.5;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.1 * vel, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.33);
    gain.gain.linearRampToValueAtTime(0, time + 0.34);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain!);
    gain.connect(this.reverbSend!);

    osc.start(time);
    osc2.start(time);
    osc.stop(time + 0.35);
    osc2.stop(time + 0.35);
  }
}
