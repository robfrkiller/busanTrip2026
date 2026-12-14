export type AmbientMood = 'ocean' | 'night' | 'city';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private masterSfx: GainNode | null = null;
  private masterBgm: GainNode | null = null;

  // Ambient ocean/breeze nodes
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientLfo: OscillatorNode | null = null;
  private ambientMood: AmbientMood = 'city';

  // Music-box 8-bit BGM scheduler
  private bgmTimer: number | null = null;
  private bgmStep = 0;

  public sfxEnabled = false;
  public bgmEnabled = false;

  // Backward-compat alias for callers checking `.enabled`
  public get enabled(): boolean {
    return this.sfxEnabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterSfx = this.ctx.createGain();
      this.masterSfx.gain.value = 0.85;
      this.masterSfx.connect(this.ctx.destination);

      this.masterBgm = this.ctx.createGain();
      this.masterBgm.gain.value = 0.55;
      this.masterBgm.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    // Soft pink-ish filtered noise for natural ocean waves & gentle wind
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = data[i];
      data[i] *= 2.4;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.06,
    delay = 0,
    slideToFreq?: number,
    target: 'sfx' | 'bgm' = 'sfx'
  ) {
    if (target === 'sfx' && !this.sfxEnabled) return;
    if (target === 'bgm' && !this.bgmEnabled) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const dest = target === 'sfx' ? this.masterSfx : this.masterBgm;
    if (!dest) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private noiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    startFreq: number,
    endFreq: number,
    gainVal = 0.08,
    delay = 0,
    q = 1.2
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterSfx) return;

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.ensureNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + Math.min(0.06, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterSfx);
    src.start(now);
    src.stop(now + duration + 0.04);
  }

  // --- Toggles ---

  toggleSfx(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    if (this.sfxEnabled) {
      this.tone(523.25, 0.08, 'triangle', 0.06, 0);
      this.tone(659.25, 0.11, 'triangle', 0.06, 0.06);
    }
    return this.sfxEnabled;
  }

  toggleBgm(): boolean {
    this.bgmEnabled = !this.bgmEnabled;
    if (this.bgmEnabled) {
      this.startAmbient();
      this.startMusicBox();
    } else {
      this.stopAmbient();
      this.stopMusicBox();
    }
    return this.bgmEnabled;
  }

  toggle(): boolean {
    return this.toggleSfx();
  }

  setAmbientMood(mood: AmbientMood) {
    this.ambientMood = mood;
    if (!this.ctx || !this.ambientFilter || !this.ambientGain || !this.bgmEnabled) return;
    const now = this.ctx.currentTime;
    if (mood === 'ocean') {
      this.ambientFilter.frequency.setTargetAtTime(520, now, 0.8);
      this.ambientGain.gain.setTargetAtTime(0.065, now, 0.8);
    } else if (mood === 'night') {
      this.ambientFilter.frequency.setTargetAtTime(320, now, 0.8);
      this.ambientGain.gain.setTargetAtTime(0.032, now, 0.8);
    } else {
      this.ambientFilter.frequency.setTargetAtTime(240, now, 0.8);
      this.ambientGain.gain.setTargetAtTime(0.018, now, 0.8);
    }
  }

  private startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterBgm) return;
    this.stopAmbient();

    const src = ctx.createBufferSource();
    src.buffer = this.ensureNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0.001;

    // Gentle slow breathing LFO simulating ocean surf rolling in and out
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterBgm);

    src.start();
    lfo.start();

    this.ambientSource = src;
    this.ambientFilter = filter;
    this.ambientGain = gain;
    this.ambientLfo = lfo;
    this.setAmbientMood(this.ambientMood);
  }

  private stopAmbient() {
    try {
      this.ambientSource?.stop();
      this.ambientLfo?.stop();
    } catch {
      // Ignore if already stopped
    }
    this.ambientSource = null;
    this.ambientLfo = null;
    this.ambientFilter = null;
    this.ambientGain = null;
  }

  private startMusicBox() {
    this.stopMusicBox();
    // Cozy pentatonic Busan seaside music-box melody (Hz)
    const melody = [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
      440.0, 0, 523.25, 659.25, 587.33, 0, 392.0, 0,
      523.25, 0, 659.25, 880.0, 783.99, 0, 659.25, 523.25,
      587.33, 523.25, 440.0, 0, 523.25, 0, 0, 0
    ];
    const bass = [
      261.63, 0, 0, 0, 196.0, 0, 0, 0,
      220.0, 0, 0, 0, 196.0, 0, 0, 0
    ];
    const stepMs = 460;
    this.bgmTimer = window.setInterval(() => {
      if (!this.bgmEnabled) return;
      const m = melody[this.bgmStep % melody.length];
      const b = bass[this.bgmStep % bass.length];
      const nightShift = this.ambientMood === 'night' ? 0.5 : 1.0;
      if (m > 0) this.tone(m * nightShift, 0.52, 'sine', 0.032, 0, undefined, 'bgm');
      if (b > 0) this.tone(b, 0.9, 'triangle', 0.02, 0, undefined, 'bgm');
      this.bgmStep++;
    }, stepMs);
  }

  private stopMusicBox() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  // --- Crafted Contextual SFX ---

  /** Crisp wooden Minecraft UI block click */
  click() {
    this.noiseBurst(0.04, 'bandpass', 1200, 600, 0.07);
    this.tone(440, 0.045, 'triangle', 0.045, 0, 320);
  }

  /** Soft paper rustle when flipping between 3D / Top-Down / Real Map modes */
  mapFlip() {
    this.noiseBurst(0.14, 'bandpass', 900, 2400, 0.065, 0, 0.9);
    this.noiseBurst(0.1, 'highpass', 1800, 900, 0.03, 0.06, 0.8);
  }

  /** Bright chime when copying Korean store name */
  copyPop() {
    this.tone(880, 0.07, 'sine', 0.05, 0);
    this.tone(1174.66, 0.1, 'sine', 0.05, 0.05);
  }

  /** Bright 8-bit arpeggio when switching Day 1–5 */
  switchDay() {
    this.tone(392.0, 0.09, 'triangle', 0.06, 0);
    this.tone(523.25, 0.09, 'triangle', 0.06, 0.07);
    this.tone(659.25, 0.1, 'triangle', 0.06, 0.14);
    this.tone(783.99, 0.18, 'sine', 0.06, 0.21);
  }

  /** Warm marimba ding-dong on stop arrival */
  arrive() {
    this.tone(587.33, 0.12, 'sine', 0.06, 0);
    this.tone(880.0, 0.18, 'triangle', 0.05, 0.09);
  }

  /**
   * Formant-synthesized dog bark helper:
   * Uses a pitch-gliding glottal source shaped by throat/snout bandpass formants
   * plus a short breathy air puff so it sounds like a real furry dog (not a beep).
   */
  private barkBurst(
    startPitch: number,
    peakPitch: number,
    endPitch: number,
    formantF1: number,
    formantF2: number,
    duration: number,
    delay: number,
    volume: number,
    breathiness = 0.06
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterSfx) return;

    const now = ctx.currentTime + delay;

    // 1. Vocal cord pitch envelope (quick rise -> bark peak -> fall)
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(startPitch, now);
    osc.frequency.exponentialRampToValueAtTime(peakPitch, now + duration * 0.22);
    osc.frequency.exponentialRampToValueAtTime(endPitch, now + duration);

    // Subtle vocal vibrato/roughness
    const vib = ctx.createOscillator();
    const vibGain = ctx.createGain();
    vib.frequency.value = 38;
    vibGain.gain.value = startPitch * 0.07;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    // 2. Dual throat/snout formant filters ("WOOF" / "ARF" vowel)
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.frequency.setValueAtTime(formantF1, now);
    f1.frequency.exponentialRampToValueAtTime(formantF1 * 0.72, now + duration);
    f1.Q.value = 2.6;

    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.frequency.setValueAtTime(formantF2, now);
    f2.frequency.exponentialRampToValueAtTime(formantF2 * 0.65, now + duration);
    f2.Q.value = 3.2;

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(volume, now + duration * 0.14);
    amp.gain.exponentialRampToValueAtTime(volume * 0.55, now + duration * 0.45);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(f1);
    osc.connect(f2);
    f1.connect(amp);
    f2.connect(amp);
    amp.connect(this.masterSfx);

    osc.start(now);
    vib.start(now);
    osc.stop(now + duration + 0.03);
    vib.stop(now + duration + 0.03);

    // 3. Breathy fur/muzzle air puff layered right at the attack
    this.noiseBurst(duration * 0.75, 'bandpass', formantF2 * 1.1, formantF1 * 0.9, breathiness, delay, 1.8);
  }

  /** Distinct Corgi voice: cheerful bright "Arf! Arf!" */
  corgiBark() {
    this.barkBurst(340, 620, 260, 740, 1520, 0.15, 0, 0.24, 0.055);
    this.barkBurst(380, 690, 280, 780, 1600, 0.17, 0.21, 0.26, 0.06);
  }

  /** Distinct Frenchie voice: chunky low "Woof-gruf!" with cute snort */
  frenchieBark() {
    this.barkBurst(165, 290, 120, 460, 980, 0.19, 0, 0.3, 0.085);
    this.barkBurst(185, 320, 125, 490, 1020, 0.21, 0.25, 0.3, 0.09);
  }

  dogHappy(dogId?: 'corgi' | 'frenchie') {
    if (dogId === 'corgi') {
      this.corgiBark();
    } else if (dogId === 'frenchie') {
      this.frenchieBark();
    } else {
      this.corgiBark();
      window.setTimeout(() => this.frenchieBark(), 150);
    }
  }

  /** Airport cabin chime + gentle jet swoosh for KHH <-> PUS flights */
  airplaneTakeoff() {
    // Classic cabin ding-dong
    this.tone(659.25, 0.22, 'sine', 0.06, 0);
    this.tone(523.25, 0.34, 'sine', 0.06, 0.18);
    // Soft filtered jet takeoff sweep
    this.noiseBurst(1.15, 'bandpass', 260, 1400, 0.075, 0.28, 1.1);
  }

  /** Smooth elevator glide matched to actual 2.2s ride duration */
  elevatorStart(goingUp: boolean) {
    const startF = goingUp ? 220 : 520;
    const endF = goingUp ? 520 : 220;
    this.tone(startF, 2.1, 'sine', 0.025, 0, endF);
    this.tone(startF * 1.5, 2.0, 'triangle', 0.012, 0.05, endF * 1.5);
  }

  /** Crisp 100F rooftop / lobby DING! fired the exact moment the elevator arrives */
  elevatorArrive() {
    this.tone(1318.5, 0.6, 'sine', 0.065, 0);
    this.tone(1760.0, 0.4, 'triangle', 0.032, 0);
  }

  /** Gentle pulley ticks + cheerful chime for Songdo Marine Cable Car */
  cableCar() {
    this.tone(740, 0.12, 'triangle', 0.05, 0);
    this.tone(987.77, 0.16, 'sine', 0.05, 0.1);
    this.noiseBurst(0.18, 'bandpass', 800, 1200, 0.03, 0.2, 2.0);
  }

  /** Sparkling starry harp cascade for Gwangalli M Drone Light Show */
  droneChime() {
    const notes = [659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    notes.forEach((f, idx) => {
      this.tone(f, 0.36, 'sine', 0.045, idx * 0.075);
    });
  }
}
