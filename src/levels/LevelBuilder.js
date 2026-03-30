import * as THREE from 'three';

export class LevelBuilder {
  constructor(scene, collisionManager) {
    this.scene = scene;
    this.collision = collisionManager;
    this._objects = [];
  }

  clear() {
    for (const obj of this._objects) this.scene.remove(obj);
    this._objects = [];
    this.collision.reset();
  }

  build(levelData) {
    this.clear();
    const { gridWidth: gw, gridHeight: gh, tileSize: ts, wallHeight: wh, grid } = levelData;

    // Mats
    const wallMat  = new THREE.MeshLambertMaterial({ color: levelData.wallColor });
    const floorMat = new THREE.MeshLambertMaterial({ color: levelData.floorColor });
    const ceilMat  = new THREE.MeshLambertMaterial({ color: levelData.ceilColor });

    // Count walls for InstancedMesh
    const wallTiles = [];
    for (let r = 0; r < gh; r++) {
      for (let c = 0; c < gw; c++) {
        if (grid[r * gw + c] === 1) wallTiles.push({ r, c });
      }
    }

    // Wall InstancedMesh
    const wallGeo = new THREE.BoxGeometry(ts, wh, ts);
    const wallMesh = new THREE.InstancedMesh(wallGeo, wallMat, wallTiles.length);
    const matrix = new THREE.Matrix4();
    wallTiles.forEach(({ r, c }, i) => {
      const wx = (c - gw / 2) * ts + ts / 2;
      const wz = (r - gh / 2) * ts + ts / 2;
      matrix.makeTranslation(wx, wh / 2, wz);
      wallMesh.setMatrixAt(i, matrix);
      // Add AABB
      this.collision.addWall(wx, wh / 2, wz, ts / 2, wh / 2, ts / 2);
    });
    wallMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(wallMesh);
    this._objects.push(wallMesh);

    // Ceiling InstancedMesh (same grid)
    const ceilGeo = new THREE.BoxGeometry(ts, 0.15, ts);
    const ceilMesh = new THREE.InstancedMesh(ceilGeo, ceilMat, wallTiles.length);
    wallTiles.forEach(({ r, c }, i) => {
      const wx = (c - gw / 2) * ts + ts / 2;
      const wz = (r - gh / 2) * ts + ts / 2;
      matrix.makeTranslation(wx, wh + 0.075, wz);
      ceilMesh.setMatrixAt(i, matrix);
    });
    ceilMesh.instanceMatrix.needsUpdate = true;
    this.scene.add(ceilMesh);
    this._objects.push(ceilMesh);

    // Floor plane
    const floorGeo = new THREE.PlaneGeometry(gw * ts, gh * ts);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    this.scene.add(floor);
    this._objects.push(floor);

    // Ceiling plane (open floor tiles)
    const ceilPlane = new THREE.Mesh(new THREE.PlaneGeometry(gw * ts, gh * ts), ceilMat);
    ceilPlane.rotation.x = Math.PI / 2;
    ceilPlane.position.y = wh;
    this.scene.add(ceilPlane);
    this._objects.push(ceilPlane);

    // Exit marker
    const { gridX: ex, gridZ: ez } = levelData.exitTile;
    const exitX = (ex - gw / 2) * ts + ts / 2;
    const exitZ = (ez - gh / 2) * ts + ts / 2;
    const exitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(ts * 0.8, 0.05, ts * 0.8),
      new THREE.MeshBasicMaterial({ color: 0x00ff88 })
    );
    exitMesh.position.set(exitX, 0.03, exitZ);
    this.scene.add(exitMesh);
    this._objects.push(exitMesh);

    // Lighting
    this.scene.background = new THREE.Color(levelData.fogColor);
    this.scene.fog = new THREE.Fog(levelData.fogColor, levelData.fogNear, levelData.fogFar);

    const ambient = new THREE.AmbientLight(levelData.ambientColor, levelData.ambientIntensity);
    this.scene.add(ambient);
    this._objects.push(ambient);

    const dirLight = new THREE.DirectionalLight(levelData.dirLightColor, levelData.dirLightIntensity);
    dirLight.position.set(10, 20, 10);
    this.scene.add(dirLight);
    this._objects.push(dirLight);

    return { exitX, exitZ };
  }

  gridToWorld(gridX, gridZ, levelData) {
    const { gridWidth: gw, gridHeight: gh, tileSize: ts } = levelData;
    return {
      x: (gridX - gw / 2) * ts + ts / 2,
      z: (gridZ - gh / 2) * ts + ts / 2,
    };
  }
}
