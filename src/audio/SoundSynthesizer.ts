/**
 * SoundSynthesizer - Procedural Web Audio API Chiptune & Samba Percussion Engine
 * Creates rich 8-bit Brazilian Samba sounds and dynamic adaptive music layers without external audio assets.
 */

export class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private isPlayingMusic = false;
  private bpm = 126;
  private currentStep = 0;
  private timerId: number | null = null;
  private intensity: 'intro' | 'normal' | 'combat' | 'frenzy' = 'normal';

  // Melodic notes for Samba Chiptune (in frequencies)
  private melodyNotes: number[] = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    349.23, // F4
    392.00, // G4
    440.00, // A4
    493.88, // B4
    523.25, // C5
    587.33, // D5
    659.25  // E5
  ];

  constructor() {
    // Lazy initialize on first user interaction to comply with browser audio autoplay policies
  }

  public init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.setValueAtTime(0.55, this.ctx.currentTime);
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setIntensity(level: 'intro' | 'normal' | 'combat' | 'frenzy') {
    this.intensity = level;
    if (level === 'frenzy') {
      this.bpm = 142;
    } else if (level === 'combat') {
      this.bpm = 132;
    } else {
      this.bpm = 124;
    }
  }

  public startMusic() {
    this.init();
    if (this.isPlayingMusic) return;
    this.isPlayingMusic = true;
    this.currentStep = 0;
    this.scheduleNextTick();
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private scheduleNextTick() {
    if (!this.isPlayingMusic || !this.ctx) return;

    const stepDurationMs = (60 / this.bpm / 4) * 1000; // 16th notes
    this.playStep(this.currentStep);

    this.currentStep = (this.currentStep + 1) % 64;
    this.timerId = window.setTimeout(() => this.scheduleNextTick(), stepDurationMs);
  }

  private playStep(step: number) {
    if (!this.ctx || !this.musicGain) return;
    const t = this.ctx.currentTime;

    const measureStep = step % 16;

    // --- BATERIA DE SAMBA PATTERNS ---

    // 1. SURDO (Marcador no tempo 2 e 4, resposta no 1 e 3)
    if (measureStep === 4 || measureStep === 12) {
      this.playSurdo(t, 65, 0.45); // Surdo de Primeira (Grave e forte)
    } else if (measureStep === 0 || measureStep === 8) {
      this.playSurdo(t, 85, 0.35); // Surdo de Segunda (Resposta)
    } else if (measureStep === 14 && (this.intensity === 'combat' || this.intensity === 'frenzy')) {
      this.playSurdo(t, 100, 0.25); // Surdo de Terceira (Corte)
    }

    // 2. TAMBORIM (Carreteiro sincopado clássico do samba)
    const tamborimPattern = [0, 3, 6, 8, 10, 11, 14];
    if (tamborimPattern.includes(measureStep)) {
      this.playTamborim(t, 0.2);
    }

    // 3. REPIQUE (Chamadas e repiques velozes em combate/frenesi)
    if (this.intensity === 'combat' || this.intensity === 'frenzy') {
      const repiquePattern = [1, 2, 5, 7, 9, 13, 15];
      if (repiquePattern.includes(measureStep) || (this.intensity === 'frenzy' && measureStep % 2 === 1)) {
        this.playRepique(t, 0.18);
      }
    }

    // 4. AGOGÔ (Campanhas agudas melódicas)
    if (measureStep === 0 || measureStep === 6 || measureStep === 10) {
      this.playAgogo(t, 880, 0.15); // Agudo
    } else if (measureStep === 2 || measureStep === 8 || measureStep === 12) {
      this.playAgogo(t, 620, 0.15); // Grave
    }

    // 5. CHIPTUNE MELODY & BASSLINE
    this.playChiptuneStep(step, t);
  }

  private playSurdo(time: number, freq: number, volume: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(35, time + 0.18);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.23);
  }

  private playTamborim(time: number, volume: number) {
    if (!this.ctx || !this.musicGain) return;
    // Fast high noise burst + square snap
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, time);
    osc.frequency.exponentialRampToValueAtTime(450, time + 0.04);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.055);
  }

  private playRepique(time: number, volume: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(950, time);
    osc.frequency.exponentialRampToValueAtTime(320, time + 0.03);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.04);
  }

  private playAgogo(time: number, freq: number, volume: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    osc.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + 0.1);
  }

  private playChiptuneStep(step: number, time: number) {
    if (!this.ctx || !this.musicGain) return;

    // 1. Chiptune Bassline (Samba groove on pulse/triangle)
    const bassNotes = [130.81, 130.81, 164.81, 196.00, 146.83, 146.83, 174.61, 220.00];
    const bassIdx = Math.floor((step % 32) / 4);
    if (step % 2 === 0) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bassNotes[bassIdx % bassNotes.length], time);

      bassGain.gain.setValueAtTime(0.25, time);
      bassGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

      bassOsc.connect(bassGain);
      bassGain.connect(this.musicGain);

      bassOsc.start(time);
      bassOsc.stop(time + 0.13);
    }

    // 2. Chiptune Lead Samba Melody (Arpeggiated & Joyous)
    // 32-step samba motif
    const melodyPattern = [
      0, 2, 4, 7,  4, 2, 0, -1,
      2, 4, 7, 9,  7, 4, 2, -1,
      4, 7, 9, 11, 9, 7, 4, -1,
      7, 4, 2, 0,  2, 4, 0, -1
    ];

    const noteIdx = melodyPattern[step % melodyPattern.length];
    if (noteIdx >= 0) {
      const noteFreq = this.melodyNotes[noteIdx % this.melodyNotes.length];
      const leadOsc = this.ctx.createOscillator();
      const leadGain = this.ctx.createGain();

      leadOsc.type = 'square';
      leadOsc.frequency.setValueAtTime(noteFreq, time);

      leadGain.gain.setValueAtTime(0.12, time);
      leadGain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);

      leadOsc.connect(leadGain);
      leadGain.connect(this.musicGain);

      leadOsc.start(time);
      leadOsc.stop(time + 0.12);
    }
  }

  // --- SOUND EFFECTS (SFX) ---

  public playCardSpawnSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 0.12);

    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.16);
  }

  public playApitoSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    // Classic samba referee whistle: 3 quick bursts
    for (let i = 0; i < 3; i++) {
      const startTime = t + i * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(2400, startTime);
      osc.frequency.setValueAtTime(2600, startTime + 0.03);

      gain.gain.setValueAtTime(0.25, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.06);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(startTime);
      osc.stop(startTime + 0.07);
    }
  }

  public playHitSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.08);

    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.1);
  }

  public playSurdoWaveSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.35);

    gain.gain.setValueAtTime(0.6, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.4);
  }

  public playConfettiExplosionSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    // Noise burst simulation
    const bufferSize = this.ctx.sampleRate * 0.25;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, t);
    filter.frequency.exponentialRampToValueAtTime(300, t + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    whiteNoise.start(t);
  }

  public playCarroEntranceSFX() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    // Heavy horn + majestic chiptune chords
    const chordFrequencies = [261.63, 329.63, 392.00, 523.25];
    chordFrequencies.forEach((freq) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t);
      osc.stop(t + 0.85);
    });
  }

  public playVictoryFanfare() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;

    const fanfareNotes = [
      { f: 523.25, d: 0.15, offset: 0 },
      { f: 523.25, d: 0.15, offset: 0.15 },
      { f: 523.25, d: 0.15, offset: 0.3 },
      { f: 659.25, d: 0.4, offset: 0.45 },
      { f: 587.33, d: 0.2, offset: 0.9 },
      { f: 783.99, d: 0.7, offset: 1.15 }
    ];

    fanfareNotes.forEach((note) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(note.f, t + note.offset);

      gain.gain.setValueAtTime(0.3, t + note.offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + note.offset + note.d);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(t + note.offset);
      osc.stop(t + note.offset + note.d + 0.05);
    });
  }
}

// Global Audio Singleton instance
export const audioSynthesizer = new SoundSynthesizer();
