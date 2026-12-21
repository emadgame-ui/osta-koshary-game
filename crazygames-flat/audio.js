/**
 * audio.js
 * Zero-asset Web Audio API synthesizer for Koshary cart sound effects.
 */
window.KosharyShop = window.KosharyShop || {};

window.KosharyShop.SoundFX = class SoundFX {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.radioMode = "off"; // "off" | "oud" | "street"
    this._radioTimer = null;
    this._oudStep = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.32;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.32, this.ctx.currentTime, 0.01);
    }
    return this.muted;
  }

  _ready() {
    return !this.muted && this.ctx && this.master;
  }

  _tone({ type = "sine", f1 = 440, f2 = 440, dur = 0.14, gain = 0.28, delay = 0 }) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), t + dur);

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(gain, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(env);
    env.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _noise({ dur = 0.12, freq = 1000, type = "bandpass", gain = 0.24, delay = 0 }) {
    if (!this._ready()) return;
    const t = this.ctx.currentTime + delay;
    const size = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, size, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(gain, t);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  playBowlPlace() {
    this._tone({ type: "triangle", f1: 240, f2: 140, dur: 0.09, gain: 0.28 });
    this._tone({ type: "sine", f1: 520, f2: 640, dur: 0.07, gain: 0.15, delay: 0.02 });
  }

  playScoop() {
    this._noise({ dur: 0.09, freq: 900, type: "bandpass", gain: 0.22 });
    this._tone({ type: "triangle", f1: 310, f2: 470, dur: 0.1, gain: 0.24 });
  }

  playSprinkle() {
    this._noise({ dur: 0.11, freq: 2400, type: "highpass", gain: 0.2 });
    this._tone({ type: "sine", f1: 680, f2: 880, dur: 0.07, gain: 0.16, delay: 0.02 });
  }

  playDessert() {
    // Sweet creamy bell chime for Roz Bel Laban, Om Ali, Qashouta
    this._tone({ type: "sine", f1: 784, f2: 988, dur: 0.11, gain: 0.2 });
    this._tone({ type: "triangle", f1: 1175, f2: 1319, dur: 0.14, gain: 0.18, delay: 0.05 });
  }

  playCheckout() {
    this._tone({ type: "triangle", f1: 988, f2: 1319, dur: 0.08, gain: 0.2 });
    this._tone({ type: "sine", f1: 1568, f2: 1568, dur: 0.16, gain: 0.22, delay: 0.06 });
  }

  playPourSauce() {
    this._noise({ dur: 0.22, freq: 650, type: "lowpass", gain: 0.28 });
    this._tone({ type: "sine", f1: 290, f2: 430, dur: 0.18, gain: 0.18 });
  }

  playCashRegister() {
    // Classic bright "Cha-Ching!"
    this._tone({ type: "triangle", f1: 1175, f2: 1200, dur: 0.09, gain: 0.26 });
    this._tone({ type: "sine", f1: 1760, f2: 1780, dur: 0.24, gain: 0.28, delay: 0.08 });
    this._tone({ type: "sine", f1: 2349, f2: 2349, dur: 0.22, gain: 0.18, delay: 0.1 });
  }

  playImpatientBell() {
    // Brass counter ding-ding!
    this._tone({ type: "sine", f1: 1396, f2: 1396, dur: 0.14, gain: 0.25 });
    this._tone({ type: "sine", f1: 1396, f2: 1396, dur: 0.18, gain: 0.25, delay: 0.14 });
  }

  playWrongOrder() {
    this._tone({ type: "sawtooth", f1: 230, f2: 130, dur: 0.24, gain: 0.25 });
    this._tone({ type: "sawtooth", f1: 170, f2: 105, dur: 0.26, gain: 0.22, delay: 0.12 });
  }

  playTrash() {
    this._noise({ dur: 0.14, freq: 480, type: "lowpass", gain: 0.3 });
    this._tone({ type: "square", f1: 160, f2: 75, dur: 0.13, gain: 0.2 });
  }

  playUpgrade() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this._tone({ type: "triangle", f1: f, f2: f * 1.03, dur: 0.15, gain: 0.24, delay: i * 0.065 });
    });
  }

  playDayComplete() {
    // Festive celebratory arpeggio
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this._tone({ type: "triangle", f1: f, f2: f, dur: 0.2, gain: 0.26, delay: i * 0.085 });
    });
  }

  playGameOver() {
    const notes = [392.0, 349.23, 311.13, 246.94];
    notes.forEach((f, i) => {
      this._tone({ type: "sawtooth", f1: f, f2: f * 0.94, dur: 0.24, gain: 0.2, delay: i * 0.16 });
    });
  }

  playPhoneOpen() {
    this._tone({ type: "sine", f1: 660, f2: 880, dur: 0.08, gain: 0.18 });
    this._tone({ type: "sine", f1: 990, f2: 1180, dur: 0.09, gain: 0.16, delay: 0.05 });
  }

  playOrderPlaced() {
    this._tone({ type: "triangle", f1: 587.33, f2: 783.99, dur: 0.1, gain: 0.22 });
    this._tone({ type: "sine", f1: 1046.5, f2: 1174.66, dur: 0.14, gain: 0.2, delay: 0.07 });
  }

  playDeliveryArrived() {
    // Friendly delivery truck horn / arrival chime
    this._tone({ type: "triangle", f1: 523.25, f2: 523.25, dur: 0.1, gain: 0.22 });
    this._tone({ type: "triangle", f1: 659.25, f2: 783.99, dur: 0.14, gain: 0.24, delay: 0.1 });
    this._tone({ type: "sine", f1: 1046.5, f2: 1046.5, dur: 0.18, gain: 0.22, delay: 0.2 });
  }

  playOutOfStock() {
    this._tone({ type: "square", f1: 210, f2: 145, dur: 0.13, gain: 0.18 });
    this._tone({ type: "square", f1: 175, f2: 120, dur: 0.14, gain: 0.16, delay: 0.09 });
  }

  playPoliceSiren() {
    // Classic Cairo patrol siren (sweeping wee-woo wail, 3 cycles)
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = "sawtooth";
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);

    const cycles = 3;
    const cycleDur = 0.62;
    const totalDur = cycles * cycleDur;
    osc.frequency.setValueAtTime(620, now);
    for (let i = 0; i < cycles; i++) {
      const t0 = now + i * cycleDur;
      osc.frequency.linearRampToValueAtTime(980, t0 + cycleDur * 0.48);
      osc.frequency.linearRampToValueAtTime(600, t0 + cycleDur);
    }

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.18, now + 0.08);
    env.gain.setValueAtTime(0.18, now + totalDur - 0.18);
    env.gain.exponentialRampToValueAtTime(0.001, now + totalDur);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    osc.start(now);
    osc.stop(now + totalDur + 0.04);
  }

  /** Cycles Cairo Street Radio: off -> oud (Hijaz melody) -> street (warm ambience). */
  cycleRadio() {
    const modes = ["off", "oud", "street", "einSehreya"];
    const next = modes[(modes.indexOf(this.radioMode) + 1) % modes.length];
    this.setRadioMode(next);
    return next;
  }

  setRadioMode(mode) {
    this.radioMode = ["off", "oud", "street", "einSehreya"].includes(mode) ? mode : "off";
    if (this._radioTimer) {
      clearInterval(this._radioTimer);
      this._radioTimer = null;
    }
    if (this.radioMode === "off") return;

    this.unlock();
    if (this.radioMode === "oud") {
      // Gentle Egyptian Hijaz plucked-oud motif
      const scale = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 554.37, 587.33];
      const pattern = [0, 2, 3, 4, 3, 2, 1, 0, 4, 5, 4, 3, 2, 1, 0, -1];
      this._radioTimer = setInterval(() => {
        if (!this._ready() || this.radioMode !== "oud") return;
        const idx = pattern[this._oudStep % pattern.length];
        this._oudStep += 1;
        if (idx >= 0) {
          this._tone({
            type: "triangle",
            f1: scale[idx],
            f2: scale[idx] * 0.995,
            dur: 0.34,
            gain: 0.075,
          });
        }
      }, 420);
    } else if (this.radioMode === "street") {
      // Warm soft Cairo street breeze ambience
      this._radioTimer = setInterval(() => {
        if (!this._ready() || this.radioMode !== "street") return;
        this._noise({ dur: 0.9, freq: 380 + Math.random() * 140, type: "lowpass", gain: 0.045 });
      }, 850);
    }
  }

  playClick() {
    this._tone({ freq: 520, endFreq: 660, dur: 0.05, type: "sine", gain: 0.09 });
  }

  playMistake() {
    this.playWrongOrder();
  }

  playCash() {
    this.playCashRegister();
  }
};
