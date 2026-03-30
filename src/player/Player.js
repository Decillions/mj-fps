import * as THREE from 'three';
import { GameState, STATE } from '../game/GameState.js';
import { AudioManager } from '../game/AudioManager.js';

export class Player {
  constructor() {
    this.position = new THREE.Vector3(4, 0, 4);
    this.velocity = new THREE.Vector3();
    this.health = 100;
    this.maxHealth = 100;
    this.isAlive = true;
    this.halfW = 0.4;  // AABB half-extents for XZ collision
    this._onDeathCb = null;
  }

  onDeath(cb) { this._onDeathCb = cb; }

  reset(x, z, health = 100) {
    this.position.set(x, 0, z);
    this.velocity.set(0, 0, 0);
    this.health = health;
    this.isAlive = true;
  }

  takeDamage(amount) {
    if (!this.isAlive) return;
    this.health = Math.max(0, this.health - amount);
    AudioManager.play('player_hurt');

    // Trigger damage flash
    const flash = document.getElementById('damage-flash');
    if (flash) {
      flash.classList.remove('active');
      void flash.offsetWidth; // reflow to restart animation
      flash.classList.add('active');
      setTimeout(() => flash.classList.remove('active'), 300);
    }

    if (this.health <= 0) {
      this.isAlive = false;
      if (this._onDeathCb) this._onDeathCb();
    }
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }
}
