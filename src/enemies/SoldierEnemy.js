import * as THREE from 'three';
import { Enemy } from './Enemy.js';

function mat(color) { return new THREE.MeshLambertMaterial({ color }); }

export class SoldierEnemy extends Enemy {
  constructor(scene) {
    super(scene);
    this.type = 'soldier';
    this.health = 60;
    this.maxHealth = 60;
    this.speed = 3.5;
    this.attackDamage = 8;
    this.attackCooldown = 1.2;
    this.detectionRadius = 14;
    this.attackRadius = 7;

    this.mesh = this._buildMesh();
    scene.add(this.mesh);
    this.mesh.visible = false;
  }

  _buildMesh() {
    const g = new THREE.Group();

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.35), mat(0x3a5c3a));
    torso.position.y = 0.85;
    g.add(torso);

    // Head / helmet
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.35, 0.35), mat(0x2a4a2a));
    head.position.y = 1.37;
    g.add(head);

    // Visor
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: 0xff4400 }));
    visor.position.set(0, 1.39, 0.18);
    g.add(visor);

    // Arms
    const armGeo = new THREE.BoxGeometry(0.18, 0.55, 0.2);
    const leftArm = new THREE.Mesh(armGeo, mat(0x3a5c3a));
    leftArm.position.set(-0.42, 0.82, 0);
    g.add(leftArm);
    const rightArm = new THREE.Mesh(armGeo, mat(0x3a5c3a));
    rightArm.position.set(0.42, 0.82, 0);
    g.add(rightArm);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.24, 0.65, 0.28);
    const leftLeg = new THREE.Mesh(legGeo, mat(0x2a3a2a));
    leftLeg.position.set(-0.17, 0.33, 0);
    g.add(leftLeg);
    const rightLeg = new THREE.Mesh(legGeo, mat(0x2a3a2a));
    rightLeg.position.set(0.17, 0.33, 0);
    g.add(rightLeg);

    // Gun
    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.3), mat(0x222222));
    gun.position.set(0.52, 0.88, -0.14);
    g.add(gun);

    return g;
  }
}
