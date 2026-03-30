export class InputManager {
  constructor() {
    this._keys = new Set();
    this._mouseDX = 0;
    this._mouseDY = 0;
    this._mouseButtons = new Set();
    this._wheelDelta = 0;
    this.pointerLocked = false;

    window.addEventListener('keydown', e => {
      this._keys.add(e.code);
      e.preventDefault();
    });
    window.addEventListener('keyup', e => {
      this._keys.delete(e.code);
    });
    window.addEventListener('mousedown', e => {
      this._mouseButtons.add(e.button);
    });
    window.addEventListener('mouseup', e => {
      this._mouseButtons.delete(e.button);
    });
    window.addEventListener('mousemove', e => {
      if (this.pointerLocked) {
        this._mouseDX += e.movementX;
        this._mouseDY += e.movementY;
      }
    });
    window.addEventListener('wheel', e => {
      this._wheelDelta += e.deltaY;
    });
    document.addEventListener('pointerlockchange', () => {
      this.pointerLocked = document.pointerLockElement === document.getElementById('game-canvas');
    });
  }

  isDown(code) { return this._keys.has(code); }
  isMouseDown(btn) { return this._mouseButtons.has(btn); }

  consumeMouseDelta() {
    const dx = this._mouseDX, dy = this._mouseDY;
    this._mouseDX = 0; this._mouseDY = 0;
    return { dx, dy };
  }

  consumeWheel() {
    const d = this._wheelDelta;
    this._wheelDelta = 0;
    return d;
  }

  requestPointerLock() {
    document.getElementById('game-canvas').requestPointerLock();
  }

  releasePointerLock() {
    document.exitPointerLock();
  }
}
