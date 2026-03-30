const KILL_VALUES = { soldier: 100, robot: 250 };

class ScoreManagerClass {
  constructor() {
    this.score = 0;
    this.kills = 0;
    this._startTime = 0;
  }

  reset() {
    this.score = 0;
    this.kills = 0;
    this._startTime = performance.now();
  }

  addKill(type) {
    this.kills++;
    this.score += KILL_VALUES[type] || 100;
  }

  addScore(v) { this.score += v; }

  getElapsedSeconds() {
    return Math.floor((performance.now() - this._startTime) / 1000);
  }

  getTimeString() {
    const s = this.getElapsedSeconds();
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${String(sec).padStart(2, '0')}`;
  }
}

export const ScoreManager = new ScoreManagerClass();
