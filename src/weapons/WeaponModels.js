import * as THREE from 'three';

function mat(color, emissive = 0) {
  return new THREE.MeshLambertMaterial({ color, emissive });
}
function basicMat(color) {
  return new THREE.MeshBasicMaterial({ color });
}

export function buildWeaponMesh(id) {
  const g = new THREE.Group();
  switch (id) {
    case 'pistol':      buildPistol(g); break;
    case 'smg':         buildSMG(g); break;
    case 'shotgun':     buildShotgun(g); break;
    case 'rpg':         buildRPG(g); break;
    case 'energy_rifle':buildEnergyRifle(g); break;
    case 'tank':        buildTankCannon(g); break;
  }
  return g;
}

function add(group, geo, material, px=0, py=0, pz=0, rx=0, ry=0, rz=0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(px, py, pz);
  m.rotation.set(rx, ry, rz);
  group.add(m);
  return m;
}

function buildPistol(g) {
  const body = mat(0x333333);
  const grip = mat(0x8b4513);
  add(g, new THREE.BoxGeometry(0.06, 0.1, 0.22), body,  0, 0, -0.04);
  add(g, new THREE.BoxGeometry(0.05, 0.13, 0.06), grip, 0, -0.1, 0.05);
  add(g, new THREE.BoxGeometry(0.04, 0.04, 0.18), body, 0, 0.05, -0.12);
}

function buildSMG(g) {
  const body = mat(0x2a2a2a);
  const acc  = mat(0x555555);
  add(g, new THREE.BoxGeometry(0.07, 0.1, 0.38), body, 0, 0, -0.08);
  add(g, new THREE.BoxGeometry(0.05, 0.14, 0.06), mat(0x8b4513), 0, -0.1, 0.05);
  add(g, new THREE.BoxGeometry(0.04, 0.04, 0.25), acc,  0, 0.05, -0.22);
  // Magazine
  add(g, new THREE.BoxGeometry(0.04, 0.12, 0.04), acc,  0, -0.08, -0.04);
}

function buildShotgun(g) {
  const wood  = mat(0x8b4513);
  const metal = mat(0x444444);
  add(g, new THREE.BoxGeometry(0.07, 0.08, 0.42), wood,  0, 0, -0.08);
  add(g, new THREE.CylinderGeometry(0.025, 0.025, 0.38, 8), metal, 0, 0.04, -0.22, Math.PI/2, 0, 0);
  add(g, new THREE.BoxGeometry(0.07, 0.08, 0.04), metal, 0, 0, -0.3);
}

function buildRPG(g) {
  const tube    = mat(0x4a6741);
  const warhead = mat(0x888800);
  add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.55, 10), tube,    0, 0, -0.12, Math.PI/2, 0, 0);
  add(g, new THREE.ConeGeometry(0.05, 0.12, 8),             warhead, 0, 0, -0.42, Math.PI/2, 0, 0);
  // Grip
  add(g, new THREE.BoxGeometry(0.06, 0.12, 0.06), mat(0x333333), 0, -0.09, -0.04);
}

function buildEnergyRifle(g) {
  const body  = mat(0x1a1a3a);
  const glow  = new THREE.MeshBasicMaterial({ color: 0x00ffff });
  add(g, new THREE.BoxGeometry(0.07, 0.1, 0.5), body,  0, 0, -0.12);
  add(g, new THREE.BoxGeometry(0.04, 0.04, 0.5), glow, 0, 0.04, -0.12);
  // Scope
  add(g, new THREE.BoxGeometry(0.06, 0.06, 0.12), mat(0x003333), 0, 0.08, -0.18);
  // Barrel
  add(g, new THREE.CylinderGeometry(0.015, 0.015, 0.12, 6), glow, 0, 0.04, -0.39, Math.PI/2, 0, 0);
}

function buildTankCannon(g) {
  const metal    = mat(0x555555);
  const darkMetal= mat(0x333333);
  // Main barrel
  add(g, new THREE.CylinderGeometry(0.07, 0.08, 0.6, 10), metal,     0, 0, -0.2, Math.PI/2, 0, 0);
  // Body
  add(g, new THREE.BoxGeometry(0.2, 0.14, 0.22), darkMetal,           0, -0.02, 0.05);
  // Muzzle brake
  add(g, new THREE.CylinderGeometry(0.09, 0.09, 0.05, 8), metal,      0, 0, -0.52, Math.PI/2, 0, 0);
}
