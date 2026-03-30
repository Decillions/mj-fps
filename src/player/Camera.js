import * as THREE from 'three';
import { clamp } from '../utils/MathUtils.js';

const SENSITIVITY = 0.002;
const EYE_HEIGHT = 0.75;
const HEAD_BOB_SPEED = 7;
const HEAD_BOB_AMOUNT = 0.04;

export class FPSCamera {
  constructor(canvas) {
    const aspect = canvas.clientWidth / canvas.clientHeight;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.05, 500);
    this.yaw = 0;
    this.pitch = 0;
    this._bobTimer = 0;
    this._bobActive = false;
  }

  update(player, mouseDX, mouseDY, isMoving, dt) {
    this.yaw   -= mouseDX * SENSITIVITY;
    this.pitch  = clamp(this.pitch - mouseDY * SENSITIVITY, -Math.PI * 0.45, Math.PI * 0.45);

    // Head bob
    let bobOffset = 0;
    if (isMoving) {
      this._bobTimer += dt * HEAD_BOB_SPEED;
      bobOffset = Math.sin(this._bobTimer) * HEAD_BOB_AMOUNT;
    } else {
      this._bobTimer = 0;
    }

    this.camera.position.set(
      player.position.x,
      EYE_HEIGHT + bobOffset,
      player.position.z,
    );

    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  getForwardXZ() {
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();
    return dir;
  }

  getRightXZ() {
    const fwd = this.getForwardXZ();
    return new THREE.Vector3(fwd.z, 0, -fwd.x);
  }

  onResize(canvas) {
    this.camera.aspect = canvas.clientWidth / canvas.clientHeight;
    this.camera.updateProjectionMatrix();
  }
}
