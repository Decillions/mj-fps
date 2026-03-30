import * as THREE from 'three';
import { WEAPONS } from './WeaponData.js';
import { buildWeaponMesh } from './WeaponModels.js';
import { BulletTracer } from './Bullet.js';
import { AudioManager } from '../game/AudioManager.js';

export class WeaponSystem {
  constructor(worldScene, fpsCamera, collisionManager, projectileManager) {
    this.worldScene = worldScene;
    this.camera = fpsCamera;
    this.collision = collisionManager;
    this.projectiles = projectileManager;

    // Inventory: map of weaponId -> { unlocked, ammo }
    this.inventory = new Map(WEAPONS.map(w => [w.id, { unlocked: w.unlocked, ammo: w.ammoStart }]));
    this.currentIndex = 0;
    this._fireCooldown = 0;
    this._isReloading = false;
    this._reloadTimer = 0;
    this._enemyManager = null;
    this._hands = null;

    // Weapon meshes (built once)
    this._weaponMeshes = new Map(WEAPONS.map(w => [w.id, buildWeaponMesh(w.id)]));

    // Bullet tracers pool
    this._tracers = WEAPONS.map(w => new BulletTracer(worldScene, w.tracerColor));

    // Muzzle flash light
    this._muzzleLight = new THREE.PointLight(0xff8800, 0, 5);
    worldScene.add(this._muzzleLight);
    this._muzzleFlashTimer = 0;

    this._updateHUD();
  }

  setEnemyManager(em) { this._enemyManager = em; }
  setHands(hands) {
    this._hands = hands;
    this._hands.setWeapon(this._weaponMeshes.get(this._currentWeapon().id));
  }

  _currentWeapon() { return WEAPONS[this.currentIndex]; }

  get currentAmmo() {
    return this.inventory.get(this._currentWeapon().id).ammo;
  }

  reset() {
    this.inventory = new Map(WEAPONS.map(w => [w.id, { unlocked: w.unlocked, ammo: w.ammoStart }]));
    this.currentIndex = 0;
    this._fireCooldown = 0;
    this._isReloading = false;
    this._reloadTimer = 0;
    if (this._hands) this._hands.setWeapon(this._weaponMeshes.get(this._currentWeapon().id));
    this._updateHUD();
  }

  unlockWeapon(id, ammo) {
    const entry = this.inventory.get(id);
    if (entry) {
      entry.unlocked = true;
      entry.ammo = Math.min(getWeaponDef(id).ammoMax, entry.ammo + (ammo || 0));
    }
  }

  addAmmo(id, amount) {
    const entry = this.inventory.get(id);
    if (!entry) return false;
    const def = WEAPONS.find(w => w.id === id);
    if (entry.ammo >= def.ammoMax) return false;
    entry.ammo = Math.min(def.ammoMax, entry.ammo + amount);
    if (!entry.unlocked) entry.unlocked = true;
    this._updateHUD();
    return true;
  }

  switchTo(index) {
    if (index < 0 || index >= WEAPONS.length) return;
    if (!this.inventory.get(WEAPONS[index].id).unlocked) return;
    this.currentIndex = index;
    this._isReloading = false;
    if (this._hands) this._hands.setWeapon(this._weaponMeshes.get(this._currentWeapon().id));
    this._updateHUD();
  }

  cycleWeapon(dir) {
    let idx = this.currentIndex;
    for (let i = 0; i < WEAPONS.length; i++) {
      idx = (idx + dir + WEAPONS.length) % WEAPONS.length;
      if (this.inventory.get(WEAPONS[idx].id).unlocked) {
        this.switchTo(idx);
        return;
      }
    }
  }

  tryFire(inputManager) {
    if (this._fireCooldown > 0 || this._isReloading) return;
    const w = this._currentWeapon();
    const inv = this.inventory.get(w.id);
    if (!inputManager.isMouseDown(0)) return;
    if (inv.ammo <= 0) { this.reload(); return; }

    inv.ammo--;
    this._fireCooldown = 1 / w.fireRate;
    AudioManager.play(w.sound);
    if (this._hands) this._hands.fireRecoil();

    const camPos = this.camera.camera.position.clone();
    const camDir = new THREE.Vector3();
    this.camera.camera.getWorldDirection(camDir);

    if (w.isHitscan) {
      this._doHitscan(w, camPos, camDir);
    } else {
      this.projectiles.fire(
        camPos.clone().addScaledVector(camDir, 0.5),
        camDir,
        w.projectileSpeed,
        w.splashRadius,
        w.splashDamage
      );
    }

    // Muzzle flash
    this._muzzleLight.intensity = 3;
    this._muzzleLight.position.copy(camPos).addScaledVector(camDir, 1);
    this._muzzleFlashTimer = 0.05;

    this._updateHUD();

    if (inv.ammo === 0) this.reload();
  }

  _doHitscan(w, origin, dir) {
    for (let p = 0; p < w.pellets; p++) {
      // Apply spread
      const spreadDir = dir.clone();
      if (w.spread > 0) {
        spreadDir.x += (Math.random() - 0.5) * w.spread * 2;
        spreadDir.y += (Math.random() - 0.5) * w.spread * 2;
        spreadDir.z += (Math.random() - 0.5) * w.spread * 2;
        spreadDir.normalize();
      }

      const wallHit = this.collision.raycastWalls(origin, spreadDir, 80);
      const enemyHit = this._enemyManager
        ? this._enemyManager.raycastEnemies(origin, spreadDir, wallHit || 80)
        : null;

      const tracerDist = enemyHit ? enemyHit.dist : (wallHit || 20);
      if (p === 0) {
        const tracer = this._tracers[this.currentIndex];
        tracer.fire(origin, spreadDir, tracerDist);
      }

      if (enemyHit) {
        enemyHit.enemy.takeDamage(w.damage);
      }
    }
    // Crosshair spread animation
    const ch = document.getElementById('crosshair');
    if (ch) {
      ch.classList.add('spread');
      setTimeout(() => ch.classList.remove('spread'), 100);
    }
  }

  reload() {
    if (this._isReloading) return;
    const w = this._currentWeapon();
    const inv = this.inventory.get(w.id);
    if (inv.ammo >= w.ammoMax) return;
    this._isReloading = true;
    this._reloadTimer = w.reloadTime;
    AudioManager.play('reload');
    const rl = document.getElementById('reload-label');
    if (rl) rl.style.display = 'block';
  }

  update(dt, inputManager) {
    if (this._fireCooldown > 0) this._fireCooldown -= dt;
    if (this._muzzleFlashTimer > 0) {
      this._muzzleFlashTimer -= dt;
      if (this._muzzleFlashTimer <= 0) this._muzzleLight.intensity = 0;
    }

    // Update tracers
    this._tracers.forEach(t => t.update());

    if (this._isReloading) {
      this._reloadTimer -= dt;
      if (this._reloadTimer <= 0) {
        this._isReloading = false;
        const w = this._currentWeapon();
        this.inventory.get(w.id).ammo = w.ammoMax;
        const rl = document.getElementById('reload-label');
        if (rl) rl.style.display = 'none';
        this._updateHUD();
      }
      return;
    }

    // Weapon switching
    for (let i = 0; i < WEAPONS.length; i++) {
      if (inputManager.isDown(`Digit${i + 1}`)) { this.switchTo(i); break; }
    }
    const wheel = inputManager.consumeWheel();
    if (wheel > 0) this.cycleWeapon(1);
    else if (wheel < 0) this.cycleWeapon(-1);

    if (inputManager.isDown('KeyR')) this.reload();
    this.tryFire(inputManager);
  }

  _updateHUD() {
    const w = this._currentWeapon();
    const inv = this.inventory.get(w.id);
    const el = (id, txt) => { const e = document.getElementById(id); if (e) e.textContent = txt; };
    el('weapon-name', w.name);
    el('ammo-current', inv ? inv.ammo : 0);
    el('ammo-max', w.ammoMax);
  }
}

function getWeaponDef(id) { return WEAPONS.find(w => w.id === id); }
