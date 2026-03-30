import * as THREE from 'three';
import { AudioManager } from '../game/AudioManager.js';
import { WEAPONS } from '../weapons/WeaponData.js';

// Pickup types and their world objects
export class LevelObjects {
  constructor(scene) {
    this.scene = scene;
    this._pickups = [];
    this._bobTimer = 0;
  }

  spawnPickups(levelData, levelBuilder) {
    this._pickups = [];

    // Health pickups - scattered around open areas
    const healthPositions = this._getPickupPositions(levelData, 3);
    for (const pos of healthPositions) {
      const mesh = this._buildHealthPickup();
      mesh.position.set(pos.x, 0.4, pos.z);
      this.scene.add(mesh);
      this._pickups.push({ mesh, type: 'health', amount: 40, x: pos.x, z: pos.z, active: true });
    }

    // Ammo pickups
    const ammoPositions = this._getPickupPositions(levelData, 4, healthPositions);
    for (const pos of ammoPositions) {
      const mesh = this._buildAmmoPickup();
      mesh.position.set(pos.x, 0.4, pos.z);
      this.scene.add(mesh);
      this._pickups.push({ mesh, type: 'ammo', x: pos.x, z: pos.z, active: true });
    }
  }

  _getPickupPositions(levelData, count, existing = []) {
    const { gridWidth: gw, gridHeight: gh, tileSize: ts, grid } = levelData;
    const positions = [];
    const attempts = 200;
    for (let i = 0; i < attempts && positions.length < count; i++) {
      const gr = 2 + Math.floor(Math.random() * (gh - 4));
      const gc = 2 + Math.floor(Math.random() * (gw - 4));
      if (grid[gr * gw + gc] !== 0) continue;
      const x = (gc - gw / 2) * ts + ts / 2;
      const z = (gr - gh / 2) * ts + ts / 2;
      // Don't place too close to player start
      if (Math.abs(x) < ts * 3 && Math.abs(z) < ts * 3) continue;
      // Don't overlap with existing
      if (existing.some(p => Math.abs(p.x - x) < ts && Math.abs(p.z - z) < ts)) continue;
      positions.push({ x, z });
    }
    return positions;
  }

  _buildHealthPickup() {
    const g = new THREE.Group();
    const redMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
    // Cross shape
    const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.12), redMat);
    const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.4), redMat);
    g.add(h1); g.add(h2);
    // Glow base
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.35),
      new THREE.MeshBasicMaterial({ color: 0x440011 }));
    base.position.y = -0.1;
    g.add(base);
    return g;
  }

  _buildAmmoPickup() {
    const g = new THREE.Group();
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.22), yellowMat);
    g.add(box);
    // Bullet shapes on top
    for (let i = -1; i <= 1; i++) {
      const bullet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6),
        new THREE.MeshBasicMaterial({ color: 0xddaa00 })
      );
      bullet.position.set(i * 0.08, 0.18, 0);
      g.add(bullet);
    }
    return g;
  }

  clearAll() {
    for (const p of this._pickups) {
      if (p.mesh) this.scene.remove(p.mesh);
    }
    this._pickups = [];
  }

  update(dt, playerPos, player, weaponSystem) {
    this._bobTimer += dt;

    for (const pickup of this._pickups) {
      if (!pickup.active) continue;
      // Bob animation
      pickup.mesh.position.y = 0.4 + Math.sin(this._bobTimer * 2) * 0.06;
      pickup.mesh.rotation.y += dt * 1.2;

      // Proximity check
      const dx = playerPos.x - pickup.x;
      const dz = playerPos.z - pickup.z;
      if (Math.sqrt(dx * dx + dz * dz) < 1.0) {
        this._collect(pickup, player, weaponSystem);
      }
    }
  }

  _collect(pickup, player, weaponSystem) {
    pickup.active = false;
    this.scene.remove(pickup.mesh);

    let msg = '';
    if (pickup.type === 'health') {
      if (player.health >= player.maxHealth) return;
      player.heal(pickup.amount);
      AudioManager.play('pickup_health');
      msg = `+${pickup.amount} HEALTH`;
    } else if (pickup.type === 'ammo') {
      const weaponId = WEAPONS[weaponSystem.currentIndex]
        ? WEAPONS[weaponSystem.currentIndex].id
        : 'pistol';
      const given = weaponSystem.addAmmo(weaponId, 30);
      if (!given) return;
      AudioManager.play('pickup_ammo');
      msg = 'AMMO COLLECTED';
    }

    this._showPickupMsg(msg);
  }

  _showPickupMsg(text) {
    const el = document.getElementById('pickup-msg');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(this._msgTimer);
    this._msgTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }
}
