import { ScoreManager } from '../game/ScoreManager.js';

export class HUD {
  constructor() {
    this._lastHealth = -1;
    this._lastAmmo   = -1;
    this._lastScore  = -1;
    this._lastKills  = -1;
  }

  update(player, weaponSystem) {
    // Health
    if (player.health !== this._lastHealth) {
      this._lastHealth = player.health;
      const pct = (player.health / player.maxHealth) * 100;
      const fill = document.getElementById('health-fill');
      const val  = document.getElementById('health-value');
      if (fill) {
        fill.style.width = `${pct}%`;
        fill.style.background = pct < 25 ? '#ff2200' : pct < 50 ? '#ff8800' : '#00cc44';
      }
      if (val) val.textContent = Math.ceil(player.health);
    }

    // Ammo
    const ammo = weaponSystem.currentAmmo;
    if (ammo !== this._lastAmmo) {
      this._lastAmmo = ammo;
      const el = document.getElementById('ammo-current');
      if (el) {
        el.textContent = ammo;
        el.style.color = ammo === 0 ? '#ff2200' : '#ffd700';
      }
    }

    // Score
    if (ScoreManager.score !== this._lastScore) {
      this._lastScore = ScoreManager.score;
      const el = document.getElementById('score-display');
      if (el) el.textContent = `SCORE: ${ScoreManager.score}`;
    }

    // Kills
    if (ScoreManager.kills !== this._lastKills) {
      this._lastKills = ScoreManager.kills;
      const el = document.getElementById('kill-display');
      if (el) el.textContent = `KILLS: ${ScoreManager.kills}`;
    }

    // Timer (every frame, lightweight string update)
    const el = document.getElementById('timer-display');
    if (el) el.textContent = ScoreManager.getTimeString();
  }
}
