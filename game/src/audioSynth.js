// Audio synth: all sound is WebAudio oscillators — a soft pentatonic chime
// that rises with the combo, a low thud for misclicks, a lantern whoosh for
// hints and a little festival arpeggio when a stall is cleared. No files.

const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class AudioSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  tone(freq, dur = 0.22, type = 'sine', gain = 0.16, when = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  findChime(combo) {
    const note = PENTA[Math.min(combo - 1, PENTA.length - 1)];
    this.tone(note, 0.3, 'sine', 0.18);
    this.tone(note * 2, 0.18, 'triangle', 0.07, 0.02);
  }

  misclickThud() {
    this.tone(130, 0.2, 'triangle', 0.2);
    this.tone(92, 0.26, 'sine', 0.18, 0.03);
  }

  hintWhoosh() {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t0);
    osc.frequency.exponentialRampToValueAtTime(1560, t0 + 0.45);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(0.1, t0 + 0.08);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.6);
  }

  stallCleared() {
    [0, 2, 4, 5, 7].forEach((step, i) => {
      this.tone(PENTA[step], 0.42, 'triangle', 0.16, i * 0.11);
    });
    this.tone(1567.98, 0.7, 'sine', 0.12, 0.58);
  }

  timeOut() {
    [392, 329.63, 261.63].forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.15, i * 0.18));
  }

  tick() {
    this.tone(1180, 0.06, 'square', 0.045);
  }
}
