(function (root) {
  'use strict';
  const U = root.Util;

  const AudioSys = {
    ctx: null,
    master: null,
    sfx: null,
    amb: null,
    noiseBuf: null,
    enabled: true,
    volume: 0.6,
    listener: { x: 0, y: 0, dir: 0 },
    ambientNodes: null,
    lastGrowl: 0,

    init() {
      if (this.ctx) return;
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) { this.enabled = false; return; }
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.enabled ? this.volume : 0;
        this.master.connect(this.ctx.destination);
        this.sfx = this.ctx.createGain();
        this.sfx.gain.value = 1;
        this.sfx.connect(this.master);
        this.amb = this.ctx.createGain();
        this.amb.gain.value = 0.5;
        this.amb.connect(this.master);
        this.noiseBuf = this.makeNoise();
      } catch (e) { this.enabled = false; }
    },

    resume() {
      if (!this.ctx) this.init();
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },

    setVolume(v) {
      this.volume = U.clamp(v, 0, 1);
      if (this.master) this.master.gain.value = this.enabled ? this.volume : 0;
    },

    setEnabled(on) {
      this.enabled = on;
      if (this.master) this.master.gain.value = on ? this.volume : 0;
      if (on) this.resume();
    },

    setListener(x, y, dir) { this.listener.x = x; this.listener.y = y; this.listener.dir = dir; },

    makeNoise() {
      const len = Math.floor(this.ctx.sampleRate * 1.2);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    },

    _env(gainNode, t0, attack, dur, peak) {
      const g = gainNode.gain;
      g.setValueAtTime(0.0001, t0);
      g.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
      g.exponentialRampToValueAtTime(0.0001, t0 + dur);
    },

    tone(o) {
      if (!this.enabled) return;
      this.resume();
      if (!this.ctx) return;
      const c = this.ctx, t0 = c.currentTime + (o.delay || 0);
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = o.type || 'square';
      osc.frequency.setValueAtTime(o.freq, t0);
      if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.freqEnd), t0 + (o.dur || 0.15));
      const pan = o.pan || 0;
      let out = g;
      if (c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.value = U.clamp(pan, -1, 1);
        g.connect(p); p.connect(this.sfx); out = null;
      }
      if (out) g.connect(this.sfx);
      this._env(g, t0, o.attack || 0.005, o.dur || 0.15, o.gain || 0.15);
      osc.connect(g);
      osc.start(t0);
      osc.stop(t0 + (o.dur || 0.15) + 0.05);
    },

    noise(o) {
      if (!this.enabled) return;
      this.resume();
      if (!this.ctx) return;
      const c = this.ctx, t0 = c.currentTime + (o.delay || 0);
      const src = c.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const filt = c.createBiquadFilter();
      filt.type = o.filter || 'lowpass';
      filt.frequency.setValueAtTime(o.freq || 1200, t0);
      if (o.freqEnd) filt.frequency.exponentialRampToValueAtTime(Math.max(40, o.freqEnd), t0 + (o.dur || 0.2));
      filt.Q.value = o.q || 0.8;
      const g = c.createGain();
      this._env(g, t0, o.attack || 0.004, o.dur || 0.2, o.gain || 0.2);
      src.connect(filt); filt.connect(g);
      let tail = g;
      if (c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.value = U.clamp(o.pan || 0, -1, 1);
        g.connect(p); tail = p;
      }
      tail.connect(this.sfx);
      src.start(t0, Math.random() * 0.5);
      src.stop(t0 + (o.dur || 0.2) + 0.05);
    },

    playAt(name, x, y) {
      const dx = x - this.listener.x, dy = y - this.listener.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 26) return;
      const ang = Math.atan2(dy, dx) - this.listener.dir;
      const pan = U.clamp(Math.sin(ang), -1, 1) * 0.85;
      const vol = U.clamp(1 / (1 + d * 0.16), 0.08, 1);
      this.play(name, { pan, vol });
    },

    play(name, opt) {
      if (!this.enabled) return;
      opt = opt || {};
      const v = opt.vol == null ? 1 : opt.vol;
      const pan = opt.pan || 0;
      switch (name) {
        case 'pistol':
          this.noise({ dur: 0.09, gain: 0.22 * v, freq: 2600, freqEnd: 500, pan });
          this.tone({ type: 'square', freq: 190, freqEnd: 60, dur: 0.09, gain: 0.12 * v, pan });
          break;
        case 'shotgun':
          this.noise({ dur: 0.34, gain: 0.34 * v, freq: 1800, freqEnd: 140, pan });
          this.tone({ type: 'sine', freq: 110, freqEnd: 32, dur: 0.3, gain: 0.3 * v, pan });
          this.noise({ dur: 0.06, gain: 0.18 * v, freq: 4000, freqEnd: 900, pan, delay: 0.16 });
          break;
        case 'chaingun':
          this.noise({ dur: 0.06, gain: 0.18 * v, freq: 3200, freqEnd: 900, pan });
          this.tone({ type: 'square', freq: 150, freqEnd: 70, dur: 0.05, gain: 0.07 * v, pan });
          break;
        case 'rocket':
          this.noise({ dur: 0.4, gain: 0.2 * v, freq: 900, freqEnd: 2500, filter: 'bandpass', pan });
          this.tone({ type: 'sawtooth', freq: 120, freqEnd: 40, dur: 0.3, gain: 0.14 * v, pan });
          break;
        case 'explosion':
          this.noise({ dur: 0.65, gain: 0.4 * v, freq: 700, freqEnd: 60, pan });
          this.tone({ type: 'sine', freq: 80, freqEnd: 22, dur: 0.55, gain: 0.36 * v, pan });
          this.noise({ dur: 0.25, gain: 0.16 * v, freq: 3000, freqEnd: 400, pan, delay: 0.04 });
          break;
        case 'plasma':
          this.tone({ type: 'sawtooth', freq: 900, freqEnd: 260, dur: 0.14, gain: 0.1 * v, pan });
          this.noise({ dur: 0.08, gain: 0.08 * v, freq: 5000, freqEnd: 2000, filter: 'bandpass', pan });
          break;
        case 'bfg':
          this.tone({ type: 'sawtooth', freq: 60, freqEnd: 240, dur: 0.9, gain: 0.2 * v, pan });
          this.tone({ type: 'square', freq: 220, freqEnd: 60, dur: 1.0, gain: 0.12 * v, pan });
          this.noise({ dur: 0.9, gain: 0.18 * v, freq: 400, freqEnd: 3000, filter: 'bandpass', pan });
          break;
        case 'railgun':
          this.tone({ type: 'sawtooth', freq: 1600, freqEnd: 120, dur: 0.55, gain: 0.18 * v, pan });
          this.noise({ dur: 0.4, gain: 0.22 * v, freq: 6000, freqEnd: 300, filter: 'bandpass', pan });
          this.tone({ type: 'square', freq: 90, freqEnd: 35, dur: 0.3, gain: 0.12 * v, pan, delay: 0.05 });
          break;
        case 'punch':
          this.noise({ dur: 0.12, gain: 0.2 * v, freq: 600, freqEnd: 120, pan });
          this.tone({ type: 'sine', freq: 90, freqEnd: 40, dur: 0.12, gain: 0.12 * v, pan });
          break;
        case 'splat':
          this.noise({ dur: 0.14, gain: 0.12 * v, freq: 900, freqEnd: 180, pan });
          this.tone({ type: 'sine', freq: 130, freqEnd: 60, dur: 0.1, gain: 0.06 * v, pan });
          break;
        case 'empty':
          this.tone({ type: 'square', freq: 900, freqEnd: 700, dur: 0.05, gain: 0.05 * v, pan });
          break;
        case 'hurt':
          this.tone({ type: 'sawtooth', freq: 180, freqEnd: 70, dur: 0.22, gain: 0.16 * v, pan });
          this.noise({ dur: 0.18, gain: 0.1 * v, freq: 800, freqEnd: 200, pan });
          break;
        case 'pickup':
          this.tone({ type: 'square', freq: 620, freqEnd: 980, dur: 0.1, gain: 0.07 * v, pan });
          this.tone({ type: 'square', freq: 940, freqEnd: 1400, dur: 0.09, gain: 0.05 * v, pan, delay: 0.06 });
          break;
        case 'weapon':
          this.tone({ type: 'square', freq: 300, dur: 0.08, gain: 0.08 * v, pan });
          this.tone({ type: 'square', freq: 500, dur: 0.1, gain: 0.08 * v, pan, delay: 0.08 });
          this.tone({ type: 'square', freq: 800, dur: 0.14, gain: 0.08 * v, pan, delay: 0.17 });
          break;
        case 'levelup':
          this.tone({ type: 'triangle', freq: 440, dur: 0.16, gain: 0.1 * v });
          this.tone({ type: 'triangle', freq: 660, dur: 0.16, gain: 0.1 * v, delay: 0.12 });
          this.tone({ type: 'triangle', freq: 880, dur: 0.28, gain: 0.12 * v, delay: 0.24 });
          break;
        case 'growl':
          this.tone({ type: 'sawtooth', freq: 95, freqEnd: 55, dur: 0.5, gain: 0.1 * v, pan });
          this.noise({ dur: 0.45, gain: 0.06 * v, freq: 300, freqEnd: 120, pan });
          break;
        case 'roar':
          this.tone({ type: 'sawtooth', freq: 70, freqEnd: 38, dur: 1.3, gain: 0.24 * v, pan });
          this.tone({ type: 'square', freq: 48, freqEnd: 30, dur: 1.5, gain: 0.14 * v, pan });
          this.noise({ dur: 1.2, gain: 0.12 * v, freq: 500, freqEnd: 100, pan });
          break;
        case 'enemyshot':
          this.tone({ type: 'sawtooth', freq: 320, freqEnd: 90, dur: 0.22, gain: 0.1 * v, pan });
          break;
        case 'death':
          this.tone({ type: 'sawtooth', freq: 220, freqEnd: 45, dur: 0.55, gain: 0.13 * v, pan });
          break;
        case 'bossdeath':
          this.tone({ type: 'sawtooth', freq: 140, freqEnd: 25, dur: 2.4, gain: 0.26 * v });
          this.noise({ dur: 2.2, gain: 0.2 * v, freq: 900, freqEnd: 50 });
          break;
        case 'splash':
          this.noise({ dur: 0.12, gain: 0.07 * v, freq: 1500, freqEnd: 400, pan });
          break;
        case 'exit':
          this.tone({ type: 'sine', freq: 200, freqEnd: 1200, dur: 0.9, gain: 0.14 * v });
          break;
        case 'click':
          this.tone({ type: 'square', freq: 520, freqEnd: 420, dur: 0.04, gain: 0.04 * v });
          break;
        case 'denied':
          this.tone({ type: 'square', freq: 140, freqEnd: 90, dur: 0.25, gain: 0.1 * v });
          break;
        case 'secret':
          this.tone({ type: 'triangle', freq: 520, dur: 0.12, gain: 0.08 * v });
          this.tone({ type: 'triangle', freq: 780, dur: 0.18, gain: 0.08 * v, delay: 0.1 });
          break;
        case 'reload':
          this.noise({ dur: 0.06, gain: 0.08 * v, freq: 2500, freqEnd: 1200 });
          break;
      }
    },

    startAmbient() {
      if (!this.ctx || this.ambientNodes) return;
      const c = this.ctx;
      const g = c.createGain();
      g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(0.05, c.currentTime + 3);
      g.connect(this.amb);
      const o1 = c.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 41.2;
      const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 55;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.07;
      const lfoGain = c.createGain(); lfoGain.gain.value = 40;
      lfo.connect(lfoGain); lfoGain.connect(f.frequency);
      o1.connect(f); o2.connect(f); f.connect(g);
      o1.start(); o2.start(); lfo.start();
      this.ambientNodes = { g, o1, o2, lfo };
    },

    stopAmbient() {
      if (!this.ambientNodes) return;
      const n = this.ambientNodes;
      try {
        n.g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.6);
        setTimeout(() => { try { n.o1.stop(); n.o2.stop(); n.lfo.stop(); } catch (e) {} }, 800);
      } catch (e) {}
      this.ambientNodes = null;
    }
  };

  root.AudioSys = AudioSys;
})(typeof window !== 'undefined' ? window : globalThis);
