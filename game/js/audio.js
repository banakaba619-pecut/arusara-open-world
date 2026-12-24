/* Audio prosedural WebAudio — tanpa file, mute default sampai dinyalakan. */
'use strict';
ARU.audio = {
  ctx: null, on: false,
  toggle() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; } }
    this.on = !this.on;
    if (this.on) { this.ctx.resume(); this.waves(); }
    return this.on;
  },
  tone(freq, dur, type, gain, when) {
    if (!this.on || !this.ctx) return;
    const t = this.ctx.currentTime + (when || 0);
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur);
  },
  coin() { this.tone(1180, 0.12, 'triangle', 0.07); this.tone(1560, 0.18, 'triangle', 0.06, 0.07); },
  bell() { this.tone(660, 0.7, 'sine', 0.09); this.tone(990, 0.5, 'sine', 0.04, 0.02); },
  quest() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.07, i * 0.1)); },
  splash() { this.tone(190, 0.16, 'sine', 0.05); },
  crash() { this.tone(82, 0.4, 'sawtooth', 0.11); this.tone(140, 0.28, 'square', 0.07, 0.03); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.09, i * 0.14)); },
  waves() { /* desis ombak: noise terfilter, gain berdenyut */
    if (!this.ctx || this._waves) return;
    const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
    const g = this.ctx.createGain(); g.gain.value = 0.018;
    const lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
    lfo.frequency.value = 0.14; lg.gain.value = 0.011;
    lfo.connect(lg).connect(g.gain);
    src.connect(f).connect(g).connect(this.ctx.destination);
    src.start(); lfo.start(); this._waves = g;
  },
};
