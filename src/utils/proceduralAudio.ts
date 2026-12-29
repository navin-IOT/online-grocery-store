// Procedural Web Audio API synthesizer & real-time FFT analyzer for 3D Orchard visual reactivity.
// Starts silent/muted until explicitly enabled by user gesture (browser autoplay safe).

type ChimeType = 'gate' | 'select' | 'mode';

class ProceduralOrchardAudio {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padLfo: OscillatorNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private enabled = false;
  private simulatedPulse = 0;

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.85;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return true;
  }

  private startAmbientPad() {
    if (!this.ctx || !this.masterGain || this.padOscs.length > 0) return;

    // Gentle warm harmonic chord (C4, G4, D5, E5) filtered low for calm botanical atmosphere
    const freqs = [130.81, 196.0, 293.66, 329.63];
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 480;
    filter.Q.value = 0.7;

    const padGain = this.ctx.createGain();
    padGain.gain.value = 0.065;

    filter.connect(padGain);
    padGain.connect(this.masterGain);

    // Subtle slow breathing LFO on filter cutoff
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();
    this.padLfo = lfo;

    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4;
      osc.connect(filter);
      osc.start();
      this.padOscs.push(osc);
    });
  }

  private stopAmbientPad() {
    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore if already stopped
      }
    });
    this.padOscs = [];
    if (this.padLfo) {
      try {
        this.padLfo.stop();
        this.padLfo.disconnect();
      } catch {
        // ignore
      }
      this.padLfo = null;
    }
  }

  public toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      if (!this.ensureContext() || !this.ctx || !this.masterGain) {
        this.enabled = false;
        return false;
      }
      this.startAmbientPad();
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.45, now, 0.25);
      this.playChime('gate');
    } else if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.15);
      setTimeout(() => {
        if (!this.enabled) {
          this.stopAmbientPad();
        }
      }, 400);
    }
    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public playChime(type: ChimeType = 'select') {
    this.simulatedPulse = 0.85;
    if (!this.enabled || !this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const notes =
      type === 'gate'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'mode'
        ? [440.0, 554.37, 659.25]
        : [587.33, 880.0];

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const start = now + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(type === 'gate' ? 0.11 : 0.075, start + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  }

  public getLevel(dt = 0.016): number {
    this.simulatedPulse = Math.max(0, this.simulatedPulse - dt * 1.4);
    if (!this.enabled || !this.analyser || !this.freqData) {
      return this.simulatedPulse * 0.35;
    }
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    const bins = Math.min(16, this.freqData.length);
    for (let i = 0; i < bins; i++) {
      sum += this.freqData[i];
    }
    const normalized = Math.min(1, sum / (bins * 180));
    return Math.max(normalized, this.simulatedPulse * 0.5);
  }

  public dispose() {
    this.enabled = false;
    this.stopAmbientPad();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.analyser = null;
      this.masterGain = null;
      this.freqData = null;
    }
  }
}

export const orchardAudio = new ProceduralOrchardAudio();
