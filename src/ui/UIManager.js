import { GameState, STATE } from '../game/GameState.js';
import { ScoreManager } from '../game/ScoreManager.js';

export class UIManager {
  constructor(inputManager) {
    this.input = inputManager;
    this._levelManager = null;
    this._weaponSystem = null;

    this._setupListeners();
    this._setupStateCallbacks();
  }

  setLevelManager(lm) { this._levelManager = lm; }
  setWeaponSystem(ws) { this._weaponSystem = ws; }

  _show(id) {
    const screens = ['main-menu','pause-menu','death-screen','level-complete','win-screen'];
    screens.forEach(s => {
      const el = document.getElementById(s);
      if (el) el.style.display = s === id ? 'flex' : 'none';
    });
    if (id === null) screens.forEach(s => {
      const el = document.getElementById(s);
      if (el) el.style.display = 'none';
    });
  }

  _setupListeners() {
    // Main menu: Enter to start
    window.addEventListener('keydown', e => {
      if (e.code === 'Enter' && GameState.is(STATE.MENU)) {
        this._startGame();
      }
      if (e.code === 'Escape') {
        if (GameState.is(STATE.PLAYING)) {
          GameState.transition(STATE.PAUSED);
        } else if (GameState.is(STATE.PAUSED)) {
          GameState.transition(STATE.PLAYING);
        }
      }
    });

    // Pause menu buttons
    const btnResume = document.getElementById('btn-resume');
    if (btnResume) btnResume.addEventListener('click', () => {
      if (GameState.is(STATE.PAUSED)) GameState.transition(STATE.PLAYING);
    });

    const btnQuit = document.getElementById('btn-quit');
    if (btnQuit) btnQuit.addEventListener('click', () => {
      if (window.electronAPI) window.electronAPI.quit();
      else window.close();
    });

    // Death screen
    const btnRetry = document.getElementById('btn-retry');
    if (btnRetry) btnRetry.addEventListener('click', () => {
      if (this._levelManager) {
        ScoreManager.reset();
        if (this._weaponSystem) this._weaponSystem.reset();
        this._levelManager.loadLevel(this._levelManager.currentLevelIndex);
        GameState.transition(STATE.PLAYING);
      }
    });

    const btnMenu = document.getElementById('btn-menu');
    if (btnMenu) btnMenu.addEventListener('click', () => {
      GameState.transition(STATE.MENU);
    });

    // Level complete
    const btnNext = document.getElementById('btn-next-level');
    if (btnNext) btnNext.addEventListener('click', () => {
      if (!this._levelManager) return;
      const next = this._levelManager.currentLevelIndex + 1;
      if (next >= this._levelManager.totalLevels) {
        GameState.transition(STATE.WIN);
      } else {
        this._levelManager.loadLevel(next);
        GameState.transition(STATE.PLAYING);
      }
    });

    // Win screen
    const btnWinMenu = document.getElementById('btn-win-menu');
    if (btnWinMenu) btnWinMenu.addEventListener('click', () => {
      GameState.transition(STATE.MENU);
    });
  }

  _setupStateCallbacks() {
    GameState.on(STATE.MENU, 'enter', () => {
      this._show('main-menu');
      this.input.releasePointerLock();
    });
    GameState.on(STATE.PLAYING, 'enter', () => {
      this._show(null);
      this.input.requestPointerLock();
    });
    GameState.on(STATE.PAUSED, 'enter', () => {
      this._show('pause-menu');
      this.input.releasePointerLock();
    });
    GameState.on(STATE.DEAD, 'enter', () => {
      this._show('death-screen');
      this.input.releasePointerLock();
      const el = document.getElementById('death-score');
      if (el) el.textContent = `SCORE: ${ScoreManager.score}  |  KILLS: ${ScoreManager.kills}`;
    });
    GameState.on(STATE.LEVEL_COMPLETE, 'enter', () => {
      this._show('level-complete');
      this.input.releasePointerLock();
      if (this._levelManager) {
        const lvl = this._levelManager.currentLevel;
        const infoEl = document.getElementById('complete-info');
        if (infoEl) infoEl.textContent = `SCORE: ${ScoreManager.score}  |  KILLS: ${ScoreManager.kills}  |  TIME: ${ScoreManager.getTimeString()}`;
        const unlockEl = document.getElementById('unlock-msg');
        if (unlockEl && lvl.weaponUnlock) {
          unlockEl.textContent = `WEAPON UNLOCKED: ${lvl.weaponUnlock.toUpperCase().replace('_',' ')}`;
        }
      }
    });
    GameState.on(STATE.WIN, 'enter', () => {
      this._show('win-screen');
      this.input.releasePointerLock();
      const el = document.getElementById('win-score');
      if (el) el.textContent = `FINAL SCORE: ${ScoreManager.score}  |  KILLS: ${ScoreManager.kills}`;
    });
  }

  _startGame() {
    if (!this._levelManager) return;
    ScoreManager.reset();
    if (this._weaponSystem) this._weaponSystem.reset();
    this._levelManager.loadLevel(0);
    GameState.transition(STATE.PLAYING);
  }
}
