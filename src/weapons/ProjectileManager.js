import * as THREE from 'three';
import { AudioManager } from '../game/AudioManager.js';

class Projectile {
  constructor(scene) {
    const geo = new THREE.SphereGeometry(0.08, 6, 6);
    const mat = new THREE.MeshBasicMaterial({ color: 0xff4400 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.visible = false;
    scene.add(this.mesh);
    this.active = false;
    this.velocity = new THREE.Vector3();
    this.splashRadius = 0;
    this.splashDamage = 0;
    this.timeAlive = 0;
    this.maxLife = 4;

    // Explosion particles
    this._particles = [];
    for (let i = 0; i < 8; i++) {
      const pm = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 4, 4),
        new THREE.MeshBasicMaterial({ color: 0xff6600 })
      );
      pm.visible = false;
      scene.add(pm);
      this._particles.push({ mesh: pm, vel: new THREE.Vector3(), life: 0 });
    }
  }
}

export class ProjectileManager {
  constructor(scene, collisionManager) {
    this.scene = scene;
    this.collision = collisionManager;
    this._pool = [];
    for (let i = 0; i < 8; i++) this._pool.push(new Projectile(scene));
    this._active = [];
    this._enemyManager = null;
    this._player = null;
  }

  setEnemyManager(em) { this._enemyManager = em; }
  setPlayer(p) { this._player = p; }

  fire(origin, dir, speed, splashRadius, splashDamage) {
    const proj = this._pool.find(p => !p.active) || this._pool[0];
    proj.active = true;
    proj.mesh.visible = true;
    proj.mesh.position.copy(origin);
    proj.velocity.copy(dir).multiplyScalar(speed);
    proj.splashRadius = splashRadius;
    proj.splashDamage = splashDamage;
    proj.timeAlive = 0;
    proj.maxLife = 4;
    if (!this._active.includes(proj)) this._active.push(proj);
  }

  update(dt) {
    for (let i = this._active.length - 1; i >= 0; i--) {
      const proj = this._active[i];
      if (!proj.active) { this._active.splice(i, 1); continue; }

      proj.timeAlive += dt;
      const prevPos = proj.mesh.position.clone();
      proj.mesh.position.addScaledVector(proj.velocity, dt);

      // Check wall collision
      const dir = proj.velocity.clone().normalize();
      const hit = this.collision.raycastWalls(prevPos, dir, proj.velocity.length() * dt + 0.1);
      if (hit !== null || proj.timeAlive > proj.maxLife) {
        this._explode(proj);
        this._deactivate(proj);
        this._active.splice(i, 1);
        continue;
      }

      // Update particles
      for (const p of proj._particles) {
        if (p.life > 0) {
          p.life -= dt;
          p.mesh.position.addScaledVector(p.vel, dt);
          p.mesh.visible = p.life > 0;
        }
      }
    }
  }

  _explode(proj) {
    const pos = proj.mesh.position.clone();
    AudioManager.play('explosion');

    // Apply splash damage to enemies
    if (this._enemyManager) {
      this._enemyManager.applyExplosion(pos, proj.splashRadius, proj.splashDamage);
    }

    // Spawn explosion particles
    for (const p of proj._particles) {
      p.mesh.visible = true;
      p.mesh.position.copy(pos);
      p.vel.set(
        (Math.random() - 0.5) * 8,
        Math.random() * 4 + 1,
        (Math.random() - 0.5) * 8
      );
      p.life = 0.4 + Math.random() * 0.3;
    }
  }

  _deactivate(proj) {
    proj.active = false;
    proj.mesh.visible = false;
  }
}
