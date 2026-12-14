export class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = false;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = 'square', gainVal = 0.06, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.tone(523.25, 0.08, 'square', 0.05, 0);
      this.tone(659.25, 0.1, 'square', 0.05, 0.07);
    }
    return this.enabled;
  }

  click() {
    this.tone(660, 0.06, 'square', 0.045);
  }

  switchDay() {
    this.tone(392, 0.08, 'square', 0.05, 0);
    this.tone(523.25, 0.08, 'square', 0.05, 0.07);
    this.tone(659.25, 0.14, 'square', 0.05, 0.14);
  }

  arrive() {
    this.tone(587.33, 0.09, 'triangle', 0.06, 0);
    this.tone(783.99, 0.13, 'triangle', 0.06, 0.08);
  }

  dogHappy() {
    this.tone(520, 0.06, 'square', 0.05, 0);
    this.tone(760, 0.08, 'square', 0.05, 0.06);
    this.tone(920, 0.09, 'square', 0.04, 0.13);
  }

  droneChime() {
    this.tone(659.25, 0.14, 'triangle', 0.05, 0);
    this.tone(783.99, 0.14, 'triangle', 0.05, 0.11);
    this.tone(1046.5, 0.25, 'triangle', 0.05, 0.22);
  }
}
