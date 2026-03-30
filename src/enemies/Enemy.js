import * as THREE from 'three';
import { AudioManager } from '../game/AudioManager.js';

export const ENEMY_STATE = {
  PATROL: 'PATROL',
  CHASE:  'CHASE',
  ATTACK: 'ATTACK',
  DEAD:   'DEAD',
};

export class Enemy {
  constructor(scene) {
    this.scene = scene;
    this.position = new THREE.Vector3();
    this.health = 60;
    this.maxHealth = 60;
    this.state = ENEMY_STATE.PATROL;
    this.speed = 3;
    this.detectionRadius = 14;
    this.attackRadius = 7;
    this.attackDamage = 10;
    this.attackCooldown = 1.5;
    this._attackTimer = 0;
    this._lostSightTimer = 0;
    this.type = 'soldier';
    this.halfW = 0.4;

    // Patrol
    this._patrolPath = [];
    this._patrolIndex = 0;

    // Death animation
    this._deadTimer = 0;
    this._deadDuration = 0.4;
    this.active = false;

    // Flash
    this._flashTimer = 0;

    this.mesh = null;
    this._onDeadCb = null;
  }

  onDead(cb) { this._onDeadCb = cb; }

  init(x, z, patrolPath) {
    this.position.set(x, 0, z);
    this._patrolPath = patrolPath || [{ x, z }];
    this._patrolIndex = 0;
    this.state = ENEMY_STATE.PATROL;
    this._attackTimer = 0;
    this._lostSightTimer = 0;
    this.health = this.maxHealth;
    this.active = true;
    if (this.mesh) {
      this.mesh.position.set(x, 0, z);
      this.mesh.scale.set(1, 1, 1);
      this.mesh.visible = true;
    }
  }

  takeDamage(amount) {
    if (this.state === ENEMY_STATE.DEAD) return;
    this.health -= amount;
    this._flashTimer = 0.1;
    this._applyFlash(true);
    if (this.state === ENEMY_STATE.PATROL) this.state = ENEMY_STATE.CHASE;
    if (this.health <= 0) this._die();
  }

  _die() {
    this.state = ENEMY_STATE.DEAD;
    this._deadTimer = this._deadDuration;
    AudioManager.play('enemy_die');
    if (this._onDeadCb) this._onDeadCb(this);
  }

  _applyFlash(on) {
    if (!this.mesh) return;
    this.mesh.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.emissive = on
          ? new THREE.Color(0xffffff)
          : new THREE.Color(0x000000);
      }
    });
  }

  update(dt, playerPos, collisionManager, player) {
    if (!this.active || !this.mesh) return;

    // Flash
    if (this._flashTimer > 0) {
      this._flashTimer -= dt;
      if (this._flashTimer <= 0) this._applyFlash(false);
    }

    if (this.state === ENEMY_STATE.DEAD) {
      this._deadTimer -= dt;
      const t = Math.max(0, this._deadTimer / this._deadDuration);
      if (this.mesh) this.mesh.scale.setScalar(t);
      if (this._deadTimer <= 0) {
        this.active = false;
        if (this.mesh) this.mesh.visible = false;
      }
      return;
    }

    const dx = playerPos.x - this.position.x;
    const dz = playerPos.z - this.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    const toPlayerDir = { x: dx / (dist || 1), y: 0, z: dz / (dist || 1) };

    // LOS check via collision raycasting
    const hasLOS = dist < this.detectionRadius && this._checkLOS(toPlayerDir, dist, collisionManager);

    // State machine
    switch (this.state) {
      case ENEMY_STATE.PATROL:
        this._doPatrol(dt, collisionManager);
        if (hasLOS) this.state = ENEMY_STATE.CHASE;
        break;

      case ENEMY_STATE.CHASE:
        if (hasLOS) {
          this._lostSightTimer = 0;
          this._moveToward(playerPos.x, playerPos.z, dt, collisionManager);
          if (dist < this.attackRadius) this.state = ENEMY_STATE.ATTACK;
        } else {
          this._lostSightTimer += dt;
          if (this._lostSightTimer > 3) this.state = ENEMY_STATE.PATROL;
          else this._moveToward(playerPos.x, playerPos.z, dt, collisionManager);
        }
        break;

      case ENEMY_STATE.ATTACK:
        if (dist > this.attackRadius * 1.3) { this.state = ENEMY_STATE.CHASE; break; }
        if (!hasLOS) { this.state = ENEMY_STATE.CHASE; break; }
        // Face player
        this.mesh.rotation.y = Math.atan2(dx, dz);
        this._attackTimer -= dt;
        if (this._attackTimer <= 0) {
          this._attackTimer = this.attackCooldown;
          player.takeDamage(this.attackDamage);
          AudioManager.play('enemy_shoot');
        }
        break;
    }

    if (this.mesh && this.state !== ENEMY_STATE.DEAD) {
      this.mesh.position.set(this.position.x, 0, this.position.z);
      // Face movement direction
      if (this.state !== ENEMY_STATE.ATTACK) {
        this.mesh.rotation.y = Math.atan2(dx, dz);
      }
    }
  }

  _checkLOS(dir, dist, collisionManager) {
    const origin = { x: this.position.x, y: 0.5, z: this.position.z };
    const hit = collisionManager.raycastWalls(origin, dir, dist);
    return hit === null;
  }

  _moveToward(tx, tz, dt, collisionManager) {
    const dx = tx - this.position.x;
    const dz = tz - this.position.z;
    const len = Math.sqrt(dx * dx + dz * dz);
    if (len < 0.2) return;
    const nx = dx / len, nz = dz / len;
    this.position.x += nx * this.speed * dt;
    this.position.z += nz * this.speed * dt;
    const resolved = collisionManager.resolveXZ(this.position, this.halfW);
    this.position.x = resolved.x;
    this.position.z = resolved.z;
  }

  _doPatrol(dt, collisionManager) {
    if (!this._patrolPath.length) return;
    const target = this._patrolPath[this._patrolIndex];
    const dx = target.x - this.position.x;
    const dz = target.z - this.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < 0.4) {
      this._patrolIndex = (this._patrolIndex + 1) % this._patrolPath.length;
      return;
    }
    this._moveToward(target.x, target.z, dt * 0.5, collisionManager);
  }

  // Build the mesh — overridden by subclasses
  buildMesh() { return new THREE.Group(); }
}
