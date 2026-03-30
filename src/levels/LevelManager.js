import { LEVELS } from './LevelData.js';
import { LevelBuilder } from './LevelBuilder.js';
import { LevelObjects } from './LevelObjects.js';
import { ENEMY_SPAWNS } from '../enemies/EnemyData.js';

export class LevelManager {
  constructor(scene, collisionManager, enemyManager, player, weaponSystem) {
    this.scene = scene;
    this.collision = collisionManager;
    this.enemyManager = enemyManager;
    this.player = player;
    this.weaponSystem = weaponSystem;

    this._builder = new LevelBuilder(scene, collisionManager);
    this._objects = new LevelObjects(scene);
    this.currentLevelIndex = 0;
    this._exitX = 0;
    this._exitZ = 0;
    this._onLevelComplete = null;
  }

  onLevelComplete(cb) { this._onLevelComplete = cb; }

  get currentLevel() { return LEVELS[this.currentLevelIndex]; }
  get totalLevels()  { return LEVELS.length; }

  loadLevel(index) {
    this.currentLevelIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
    const lvl = LEVELS[this.currentLevelIndex];

    // Build geometry + collision
    const { exitX, exitZ } = this._builder.build(lvl);
    this._exitX = exitX;
    this._exitZ = exitZ;

    // Set player start
    const { x: startX, z: startZ } = this._builder.gridToWorld(
      lvl.playerStart.gridX, lvl.playerStart.gridZ, lvl
    );
    this.player.reset(startX, startZ);

    // Camera yaw
    if (this.weaponSystem && this.weaponSystem.camera) {
      this.weaponSystem.camera.yaw = (lvl.playerStart.yawDeg || 0) * Math.PI / 180;
    }

    // Spawn enemies
    const spawns = ENEMY_SPAWNS[this.currentLevelIndex] || [];
    this.enemyManager.spawnLevel(spawns);

    // Spawn pickups
    this._objects.clearAll();
    this._objects.spawnPickups(lvl, this._builder);

    // Update HUD level name
    const el = document.getElementById('level-display');
    if (el) el.textContent = lvl.name;

    return lvl;
  }

  checkExit() {
    const px = this.player.position.x;
    const pz = this.player.position.z;
    const ts = (this.currentLevel.tileSize || 2) * 0.6;
    if (Math.abs(px - this._exitX) < ts && Math.abs(pz - this._exitZ) < ts) {
      if (this._onLevelComplete) this._onLevelComplete();
    }
  }

  update(dt) {
    this._objects.update(dt, this.player.position, this.player, this.weaponSystem);
    this.checkExit();
  }
}
