/**
 * Web Audio API synthesizer for 10 SFX, 7 adaptive music themes (menu + levels 1-6),
 * master/music/SFX volume controls, and mute toggle.
 */

const THEME_SCALES = Object.freeze({
  menu: [220, 261.63, 329.63, 392.0],
  level1: [261.63, 293.66, 329.63, 392.0],
  level2: [246.94, 293.66, 369.99, 440.0],
  level3: [196.0, 233.08, 293.66, 349.23],
  level4: [220.0, 246.94, 329.63, 415.3],
  level5: [174.61, 207.65, 261.63, 311.13],
  level6: [293.66, 349.23, 440.0, 523.25],
});

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;

    this.masterVolume = 0.8;
    this.musicVolume = 0.45;
    this.sfxVolume = 0.75;
    this.muted = false;

    this.currentTheme = null;
    this._musicTimer = null;
    this._noteIndex = 0;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this._applyGains();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  _applyGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVolume, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicVolume, now, 0.02);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.02);
  }

  setMasterVolume(v) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    this._applyGains();
  }

  setMusicVolume(v) {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this._applyGains();
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this._applyGains();
  }

  toggleMute() {
    this.muted = !this.muted;
    this._applyGains();
    return this.muted;
  }

  _tone(freq, duration, { type = "sine", gain = 0.25, slideTo = null, bus = "sfx" } = {}) {
    if (!this._ensureContext()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(gain, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(env);
    env.connect(bus === "music" ? this.musicGain : this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playSfx(name) {
    switch (name) {
      case "jump":
        this._tone(220, 0.14, { type: "triangle", slideTo: 480, gain: 0.22 });
        break;
      case "land":
        this._tone(140, 0.09, { type: "sine", slideTo: 65, gain: 0.2 });
        break;
      case "harpoonFire":
        this._tone(520, 0.16, { type: "sawtooth", slideTo: 180, gain: 0.2 });
        break;
      case "harpoonLatch":
        this._tone(680, 0.1, { type: "square", slideTo: 880, gain: 0.18 });
        break;
      case "cableSnap":
        this._tone(300, 0.22, { type: "sawtooth", slideTo: 55, gain: 0.3 });
        break;
      case "crystalCollect":
        this._tone(587, 0.12, { type: "sine", slideTo: 1174, gain: 0.22 });
        break;
      case "laserActivate":
        this._tone(440, 0.18, { type: "triangle", slideTo: 660, gain: 0.18 });
        break;
      case "checkpoint":
        this._tone(440, 0.15, { type: "sine", slideTo: 660, gain: 0.2 });
        break;
      case "victory":
        this._tone(523.25, 0.25, { type: "triangle", slideTo: 783.99, gain: 0.25 });
        break;
      case "uiClick":
      default:
        this._tone(720, 0.05, { type: "sine", gain: 0.12 });
        break;
    }
  }

  playTheme(themeKey = "menu") {
    if (this.currentTheme === themeKey) return;
    this.stopTheme();
    this.currentTheme = themeKey;
    const scale = THEME_SCALES[themeKey] || THEME_SCALES.menu;
    this._noteIndex = 0;

    this._musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const freq = scale[this._noteIndex % scale.length];
      this._tone(freq, 0.65, { type: "sine", gain: 0.09, bus: "music" });
      this._noteIndex++;
    }, 700);
  }

  stopTheme() {
    if (this._musicTimer !== null) {
      clearInterval(this._musicTimer);
      this._musicTimer = null;
    }
    this.currentTheme = null;
  }
}
