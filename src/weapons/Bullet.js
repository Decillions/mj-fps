import * as THREE from 'three';

// Visual tracer for hitscan shots
export class BulletTracer {
  constructor(scene, color) {
    this.scene = scene;
    const geo = new THREE.BoxGeometry(0.02, 0.02, 0.4);
    const mat = new THREE.MeshBasicMaterial({ color });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.visible = false;
    scene.add(this.mesh);
    this.life = 0;
    this.maxLife = 3; // frames
  }

  fire(origin, dir, dist) {
    this.mesh.visible = true;
    this.life = this.maxLife;
    const mid = origin.clone().addScaledVector(dir, dist / 2);
    this.mesh.position.copy(mid);
    this.mesh.lookAt(origin.clone().addScaledVector(dir, dist));
    // Scale Z to match dist
    this.mesh.scale.z = dist / 0.4;
  }

  update() {
    if (this.life > 0) {
      this.life--;
      if (this.life <= 0) this.mesh.visible = false;
    }
  }

  dispose() {
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
