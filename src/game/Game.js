import * as THREE from 'three';
import { GameState, STATE } from './GameState.js';
import { InputManager } from './InputManager.js';
import { CollisionManager } from './CollisionManager.js';
import { ScoreManager } from './ScoreManager.js';
import { AudioManager } from './AudioManager.js';
import { Player } from '../player/Player.js';
import { FPSCamera } from '../player/Camera.js';
import { PlayerController } from '../player/PlayerController.js';
import { Hands } from '../player/Hands.js';
import { WeaponSystem } from '../weapons/WeaponSystem.js';
import { ProjectileManager } from '../weapons/ProjectileManager.js';
import { EnemyManager } from '../enemies/EnemyManager.js';
import { LevelManager } from '../levels/LevelManager.js';
import { HUD } from '../hud/HUD.js';
import { UIManager } from '../ui/UIManager.js';

class Game {
  constructor() {
    // Canvas
    this._canvas = document.getElementById('game-canvas');

    // Renderer
    this._renderer = new THREE.WebGLRenderer({ canvas: this._canvas, antialias: false });
    this._renderer.setPixelRatio(1);
    this._renderer.setSize(window.innerWidth, window.innerHeight);
    this._renderer.autoClear = false;

    // Scenes
    this._worldScene  = new THREE.Scene();
    this._weaponScene = new THREE.Scene();
    this._weaponScene.add(new THREE.AmbientLight(0xffffff, 1.5));
    this._weaponScene.add(new THREE.DirectionalLight(0xffffff, 0.8));

    // Core systems
    this._input      = new InputManager();
    this._collision  = new CollisionManager();
    AudioManager.init();

    // Player
    this._player = new Player();
    this._fpsCamera = new FPSCamera(this._canvas);

    // Weapon camera (for rendering hands on top of world)
    const aspect = window.innerWidth / window.innerHeight;
    this._weaponCamera = new THREE.PerspectiveCamera(75, aspect, 0.01, 10);
    this._weaponScene.add(this._weaponCamera); // camera must be in scene to use .add()

    // Controllers
    this._controller = new PlayerController(this._player, this._fpsCamera, this._input, this._collision);
    this._hands = new Hands(this._weaponScene);
    // Parent hands to weapon camera so they follow view rotation
    this._weaponCamera.add(this._hands.group);

    // Projectile manager
    this._projectiles = new ProjectileManager(this._worldScene, this._collision);

    // Weapon system
    this._weaponSystem = new WeaponSystem(
      this._worldScene,
      this._fpsCamera,
      this._collision,
      this._projectiles
    );
    this._weaponSystem.setHands(this._hands);

    // Enemy manager
    this._enemyManager = new EnemyManager(this._worldScene, this._player);
    this._weaponSystem.setEnemyManager(this._enemyManager);
    this._projectiles.setEnemyManager(this._enemyManager);
    this._projectiles.setPlayer(this._player);

    // Level manager
    this._levelManager = new LevelManager(
      this._worldScene,
      this._collision,
      this._enemyManager,
      this._player,
      this._weaponSystem
    );

    // Give level manager a reference to camera for yaw reset
    this._weaponSystem.camera = this._fpsCamera;

    // HUD + UI
    this._hud = new HUD();
    this._ui  = new UIManager(this._input);
    this._ui.setLevelManager(this._levelManager);
    this._ui.setWeaponSystem(this._weaponSystem);

    // Wire game events
    this._player.onDeath(() => GameState.transition(STATE.DEAD));
    this._enemyManager.onAllDead(() => {
      if (GameState.is(STATE.PLAYING)) GameState.transition(STATE.LEVEL_COMPLETE);
    });
    this._levelManager.onLevelComplete(() => {
      if (GameState.is(STATE.PLAYING)) GameState.transition(STATE.LEVEL_COMPLETE);
    });

    // Level complete → unlock weapon
    GameState.on(STATE.LEVEL_COMPLETE, 'enter', () => {
      const lvl = this._levelManager.currentLevel;
      if (lvl.weaponUnlock) {
        const def = { smg: 80, shotgun: 10, rpg: 3, energy_rifle: 15, tank: 2 };
        this._weaponSystem.unlockWeapon(lvl.weaponUnlock, def[lvl.weaponUnlock] || 5);
      }
    });

    // Resize
    window.addEventListener('resize', () => this._onResize());

    // Start in MENU state
    GameState.transition(STATE.MENU);

    // Game loop
    this._lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  _loop(now) {
    requestAnimationFrame((t) => this._loop(t));

    const dt = Math.min((now - this._lastTime) / 1000, 0.05);
    this._lastTime = now;

    if (GameState.is(STATE.PLAYING)) {
      this._update(dt);
    }
    this._render();
  }

  _update(dt) {
    const { dx, dy } = this._input.consumeMouseDelta();

    this._controller.update(dt);
    this._fpsCamera.update(this._player, dx, dy, this._controller.isMoving, dt);
    this._weaponSystem.update(dt, this._input);
    this._hands.update(dt, this._weaponCamera);
    this._enemyManager.update(dt, this._collision);
    this._projectiles.update(dt);
    this._levelManager.update(dt);
    this._hud.update(this._player, this._weaponSystem);
  }

  _render() {
    this._renderer.clear();

    // 1. Render world
    this._renderer.render(this._worldScene, this._fpsCamera.camera);

    // 2. Render weapon on top (clear depth buffer only)
    this._renderer.clearDepth();
    // Weapon camera has no world position — hands are parented to it, so FOV matches main camera
    this._weaponCamera.aspect = this._fpsCamera.camera.aspect;
    this._weaponCamera.updateProjectionMatrix();
    this._renderer.render(this._weaponScene, this._weaponCamera);
  }

  _onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    this._renderer.setSize(w, h);
    this._fpsCamera.onResize(this._canvas);
    this._weaponCamera.aspect = w / h;
    this._weaponCamera.updateProjectionMatrix();
  }
}

// Boot
window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
