// audio.js — Street Five-a-Side: every sound is synthesised live with WebAudio, no audio files are loaded.
export class SoundBank {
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
  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, when = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }
  noise(dur, gain = 0.1, when = 0, freq = 900) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t0);
  }
  kick(power = 0.5) { this.noise(0.09, 0.16 * power + 0.05, 0, 300); this.tone(120, 0.1, 'sine', 0.14, 55); }
  whistle(long = false) {
    const n = long ? 3 : 2;
    for (let i = 0; i < n; i++) this.tone(2350, long ? 0.34 : 0.14, 'square', 0.05, 2100, i * (long ? 0.4 : 0.2));
  }
  cheer(big = false) {
    this.noise(big ? 1.1 : 0.5, big ? 0.22 : 0.12, 0, 1100);
    this.noise(big ? 0.9 : 0.4, 0.1, 0.08, 700);
  }
  horn() { this.tone(392, 0.32, 'sawtooth', 0.09); this.tone(523, 0.4, 'sawtooth', 0.09, null, 0.1); this.tone(659, 0.55, 'sawtooth', 0.1, null, 0.2); }
  post() { this.tone(1560, 0.3, 'triangle', 0.12, 900); }
  click() { this.tone(660, 0.06, 'triangle', 0.07); }
}
