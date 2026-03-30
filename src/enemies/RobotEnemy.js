import * as THREE from 'three';
import { Enemy } from './Enemy.js';

function mat(color) { return new THREE.MeshLambertMaterial({ color }); }

export class RobotEnemy extends Enemy {
  constructor(scene) {
    super(scene);
    this.type = 'robot';
    this.health = 120;
    this.maxHealth = 120;
    this.speed = 2.2;
    this.attackDamage = 20;
    this.attackCooldown = 2.0;
    this.detectionRadius = 16;
    this.attackRadius = 8;

    this.mesh = this._buildMesh();
    scene.add(this.mesh);
    this.mesh.visible = false;
  }

  _buildMesh() {
    const g = new THREE.Group();
    const metal     = mat(0x777788);
    const darkMetal = mat(0x444455);
    const panel     = mat(0x555566);

    // Torso (boxy)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.55), metal);
    torso.position.y = 0.92;
    g.add(torso);

    // Shoulder plates
    const spGeo = new THREE.BoxGeometry(0.22, 0.2, 0.5);
    [-0.52, 0.52].forEach(sx => {
      const sp = new THREE.Mesh(spGeo, darkMetal);
      sp.position.set(sx, 1.22, 0);
      g.add(sp);
    });

    // Head (cubic)
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.5), metal);
    head.position.y = 1.55;
    g.add(head);

    // Eyes — glowing red
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    [-0.12, 0.12].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
      eye.position.set(ex, 1.57, 0.26);
      g.add(eye);
    });

    // Arms (cylindrical)
    const armGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.6, 8);
    [-0.52, 0.52].forEach(ax => {
      const arm = new THREE.Mesh(armGeo, darkMetal);
      arm.position.set(ax, 0.8, 0);
      arm.rotation.z = ax < 0 ? 0.15 : -0.15;
      g.add(arm);
    });

    // Hands (cannon-like)
    const handGeo = new THREE.CylinderGeometry(0.07, 0.1, 0.22, 8);
    [-0.52, 0.52].forEach(ax => {
      const hand = new THREE.Mesh(handGeo, mat(0x333344));
      hand.position.set(ax, 0.47, 0);
      hand.rotation.x = Math.PI / 2;
      g.add(hand);
    });

    // Legs (thick)
    const legGeo = new THREE.BoxGeometry(0.3, 0.7, 0.35);
    [-0.2, 0.2].forEach(lx => {
      const leg = new THREE.Mesh(legGeo, panel);
      leg.position.set(lx, 0.37, 0);
      g.add(leg);
    });

    // Feet
    const footGeo = new THREE.BoxGeometry(0.32, 0.14, 0.45);
    [-0.2, 0.2].forEach(fx => {
      const foot = new THREE.Mesh(footGeo, darkMetal);
      foot.position.set(fx, 0.07, 0.05);
      g.add(foot);
    });

    // Antenna
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), mat(0x888888));
    ant.position.set(0.18, 1.82, 0);
    g.add(ant);

    return g;
  }
}
