class AudioManagerClass {
  constructor() {
    this._ctx = null;
    this._enabled = true;
  }

  init() {
    try {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      this._enabled = false;
    }
  }

  _gain(vol, pan = 0) {
    if (!this._ctx) return null;
    const gainNode = this._ctx.createGain();
    gainNode.gain.value = vol;
    if (pan !== 0) {
      const panner = this._ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      gainNode.connect(panner);
      panner.connect(this._ctx.destination);
    } else {
      gainNode.connect(this._ctx.destination);
    }
    return gainNode;
  }

  _noise(duration, vol = 0.3) {
    if (!this._ctx || !this._enabled) return;
    const bufLen = Math.floor(this._ctx.sampleRate * duration);
    const buf = this._ctx.createBuffer(1, bufLen, this._ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1);
    const src = this._ctx.createBufferSource();
    src.buffer = buf;
    const filter = this._ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1200;
    filter.Q.value = 0.5;
    src.connect(filter);
    const g = this._gain(vol);
    if (g) { filter.connect(g); }
    else { filter.connect(this._ctx.destination); }
    src.start();
    src.stop(this._ctx.currentTime + duration);
  }

  _tone(freq, duration, vol = 0.2, type = 'sine') {
    if (!this._ctx || !this._enabled) return;
    const osc = this._ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this._ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.3, this._ctx.currentTime + duration);
    const g = this._gain(vol);
    if (g) osc.connect(g);
    else osc.connect(this._ctx.destination);
    osc.start();
    osc.stop(this._ctx.currentTime + duration);
  }

  play(id) {
    if (!this._ctx || !this._enabled) return;
    switch (id) {
      case 'shoot_pistol':    this._noise(0.08, 0.25); break;
      case 'shoot_smg':       this._noise(0.05, 0.18); break;
      case 'shoot_shotgun':   this._noise(0.12, 0.35); break;
      case 'shoot_rpg':       this._noise(0.15, 0.4); this._tone(80, 0.3, 0.3, 'sawtooth'); break;
      case 'shoot_energy':    this._tone(800, 0.1, 0.2, 'square'); break;
      case 'shoot_tank':      this._noise(0.2, 0.5); this._tone(60, 0.4, 0.4, 'sawtooth'); break;
      case 'reload':          this._tone(400, 0.05, 0.1); break;
      case 'enemy_die':       this._tone(200, 0.2, 0.15, 'square'); break;
      case 'enemy_shoot':     this._noise(0.06, 0.12); break;
      case 'player_hurt':     this._tone(150, 0.15, 0.2, 'sawtooth'); break;
      case 'pickup_health':   this._tone(660, 0.1, 0.2); this._tone(880, 0.1, 0.2); break;
      case 'pickup_ammo':     this._tone(440, 0.08, 0.15); break;
      case 'level_complete':  this._tone(523, 0.15, 0.3); this._tone(659, 0.15, 0.3); this._tone(784, 0.3, 0.3); break;
      case 'explosion':       this._noise(0.3, 0.5); this._tone(50, 0.4, 0.4, 'sawtooth'); break;
    }
  }
}

export const AudioManager = new AudioManagerClass();
