import * as THREE from 'three';

// MJ's iconic white glove hands in first-person view
export class Hands {
  constructor(weaponScene) {
    this.scene = weaponScene;
    this.group = new THREE.Group();
    // Position is set relative to the camera (set in Game.js after parenting to weaponCamera)
    this.group.position.set(0.25, -0.3, -0.5);

    this._buildGlove();
    this._weaponGroup = null;
    this._recoilTimer = 0;
    this._recoilDuration = 0.08;
    this._baseZ = -0.5;
  }

  _buildGlove() {
    const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf0f0e8 });
    const darkMat  = new THREE.MeshLambertMaterial({ color: 0x222222 });

    // Palm
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.08), whiteMat);
    this.group.add(palm);

    // Thumb
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.05), whiteMat);
    thumb.position.set(-0.1, 0.03, 0);
    thumb.rotation.z = 0.4;
    this.group.add(thumb);

    // Fingers (4)
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.04), whiteMat);
      f.position.set(-0.05 + i * 0.04, 0.14, 0);
      this.group.add(f);
    }

    // Glitter studs (dots on back of glove)
    for (let i = 0; i < 6; i++) {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.008, 4, 4),
        new THREE.MeshBasicMaterial({ color: 0xffffff }));
      stud.position.set(-0.04 + (i % 3) * 0.04, 0.04 - Math.floor(i / 3) * 0.04, 0.042);
      this.group.add(stud);
    }

    // Wrist / sleeve cuff
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.1), darkMat);
    cuff.position.set(0, -0.12, 0);
    this.group.add(cuff);
  }

  setWeapon(weaponMesh) {
    if (this._weaponGroup) this.group.remove(this._weaponGroup);
    this._weaponGroup = weaponMesh;
    if (weaponMesh) {
      weaponMesh.position.set(0.02, -0.06, -0.22);
      this.group.add(weaponMesh);
    }
  }

  fireRecoil() {
    this._recoilTimer = this._recoilDuration;
  }

  update(dt, weaponCamera) {
    // Sync to weapon camera
    this.group.position.x = 0.25;
    this.group.position.y = -0.3;

    if (this._recoilTimer > 0) {
      this._recoilTimer -= dt;
      const t = this._recoilTimer / this._recoilDuration;
      this.group.position.z = this._baseZ + 0.08 * t;
    } else {
      this.group.position.z = this._baseZ;
    }
  }
}
