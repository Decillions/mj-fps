import * as THREE from 'three';
import { CollisionManager } from '../game/CollisionManager.js';

const MOVE_SPEED = 6;
const FRICTION = 12;

export class PlayerController {
  constructor(player, fpsCamera, inputManager, collisionManager) {
    this.player = player;
    this.fpsCamera = fpsCamera;
    this.input = inputManager;
    this.collision = collisionManager;
    this.isMoving = false;
  }

  update(dt) {
    const p = this.player;
    if (!p.isAlive) return;

    const fwd = this.fpsCamera.getForwardXZ();
    const right = this.fpsCamera.getRightXZ();

    let moveX = 0, moveZ = 0;

    if (this.input.isDown('ArrowUp')    || this.input.isDown('KeyW')) { moveX += fwd.x; moveZ += fwd.z; }
    if (this.input.isDown('ArrowDown')  || this.input.isDown('KeyS')) { moveX -= fwd.x; moveZ -= fwd.z; }
    if (this.input.isDown('ArrowRight') || this.input.isDown('KeyD')) { moveX += right.x; moveZ += right.z; }
    if (this.input.isDown('ArrowLeft')  || this.input.isDown('KeyA')) { moveX -= right.x; moveZ -= right.z; }

    const len = Math.sqrt(moveX * moveX + moveZ * moveZ);
    if (len > 0) { moveX /= len; moveZ /= len; }

    p.velocity.x += moveX * MOVE_SPEED * dt * 8;
    p.velocity.z += moveZ * MOVE_SPEED * dt * 8;

    // Friction
    p.velocity.x *= Math.max(0, 1 - FRICTION * dt);
    p.velocity.z *= Math.max(0, 1 - FRICTION * dt);

    // Cap speed
    const spd = Math.sqrt(p.velocity.x * p.velocity.x + p.velocity.z * p.velocity.z);
    if (spd > MOVE_SPEED) {
      p.velocity.x = (p.velocity.x / spd) * MOVE_SPEED;
      p.velocity.z = (p.velocity.z / spd) * MOVE_SPEED;
    }

    // Move and resolve collision
    p.position.x += p.velocity.x * dt;
    p.position.z += p.velocity.z * dt;

    const resolved = this.collision.resolveXZ(p.position, p.halfW);
    p.position.x = resolved.x;
    p.position.z = resolved.z;

    this.isMoving = spd > 0.5;
  }
}
