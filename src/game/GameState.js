export const STATE = {
  LOADING:        'LOADING',
  MENU:           'MENU',
  PLAYING:        'PLAYING',
  PAUSED:         'PAUSED',
  DEAD:           'DEAD',
  LEVEL_COMPLETE: 'LEVEL_COMPLETE',
  WIN:            'WIN',
};

class GameStateMachine {
  constructor() {
    this.current = STATE.LOADING;
    this._listeners = {};
  }

  on(state, event, fn) {
    const k = `${state}:${event}`;
    if (!this._listeners[k]) this._listeners[k] = [];
    this._listeners[k].push(fn);
  }

  transition(newState) {
    const old = this.current;
    this._emit(`${old}:exit`);
    this.current = newState;
    this._emit(`${newState}:enter`);
  }

  is(state) { return this.current === state; }

  _emit(k) {
    (this._listeners[k] || []).forEach(fn => fn());
  }
}

export const GameState = new GameStateMachine();
