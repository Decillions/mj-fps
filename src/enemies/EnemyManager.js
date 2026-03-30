import * as THREE from 'three';
import { SoldierEnemy } from './SoldierEnemy.js';
import { RobotEnemy } from './RobotEnemy.js';
import { ScoreManager } from '../game/ScoreManager.js';
import { ENEMY_STATE } from './Enemy.js';

export class EnemyManager {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this._enemies = [];
    this._onAllDeadCb = null;
    this._raycaster = new THREE.Raycaster();
  }

  onAllDead(cb) { this._onAllDeadCb = cb; }

  spawnLevel(spawns) {
    // Deactivate all existing enemies first
    this._enemies.forEach(e => {
      e.active = false;
      if (e.mesh) e.mesh.visible = false;
    });

    // Activate/create enemies for this level
    for (const spawnData of spawns) {
      // Try to re-use a pooled enemy of the same type
      let enemy = this._enemies.find(e => !e.active && e.type === spawnData.type);
      if (!enemy) {
        enemy = spawnData.type === 'robot'
          ? new RobotEnemy(this.scene)
          : new SoldierEnemy(this.scene);
        enemy.onDead((e) => this._onEnemyDead(e));
        this._enemies.push(enemy);
      }
      enemy.init(spawnData.x, spawnData.z, spawnData.patrol);
    }
  }

  clearAll() {
    this._enemies.forEach(e => {
      e.active = false;
      if (e.mesh) e.mesh.visible = false;
    });
  }

  update(dt, collisionManager) {
    const playerPos = this.player.position;
    for (const e of this._enemies) {
      if (e.active) e.update(dt, playerPos, collisionManager, this.player);
    }
  }

  get activeCount() {
    return this._enemies.filter(e => e.active && e.state !== ENEMY_STATE.DEAD).length;
  }

  _onEnemyDead(enemy) {
    ScoreManager.addKill(enemy.type);
    this._updateKillHUD();
    // Check if all dead
    if (this.activeCount === 0 && this._onAllDeadCb) {
      setTimeout(() => this._onAllDeadCb(), 800);
    }
  }

  _updateKillHUD() {
    const el = document.getElementById('kill-display');
    if (el) el.textContent = `KILLS: ${ScoreManager.kills}`;
  }

  // Raycast from origin along dir, up to maxDist, returns {enemy, dist} or null
  raycastEnemies(origin, dir, maxDist) {
    const originVec = new THREE.Vector3(origin.x, origin.y, origin.z);
    const dirVec = new THREE.Vector3(dir.x, dir.y, dir.z).normalize();
    this._raycaster.set(originVec, dirVec);
    this._raycaster.far = maxDist;

    const meshes = [];
    const meshToEnemy = new Map();

    for (const e of this._enemies) {
      if (!e.active || e.state === ENEMY_STATE.DEAD || !e.mesh) continue;
      e.mesh.traverse(child => {
        if (child.isMesh) {
          meshes.push(child);
          meshToEnemy.set(child, e);
        }
      });
    }

    const hits = this._raycaster.intersectObjects(meshes, false);
    if (!hits.length) return null;

    const hit = hits[0];
    const enemy = meshToEnemy.get(hit.object);
    return enemy ? { enemy, dist: hit.distance } : null;
  }

  applyExplosion(pos, radius, damage) {
    for (const e of this._enemies) {
      if (!e.active || e.state === ENEMY_STATE.DEAD) continue;
      const dx = e.position.x - pos.x;
      const dz = e.position.z - pos.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < radius) {
        const falloff = 1 - dist / radius;
        e.takeDamage(Math.floor(damage * falloff));
      }
    }
  }
}
