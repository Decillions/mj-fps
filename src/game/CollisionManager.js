import { rayAABB, aabbOverlap } from '../utils/MathUtils.js';

export class CollisionManager {
  constructor() {
    this.walls = []; // Array of {min:{x,y,z}, max:{x,y,z}}
  }

  reset() { this.walls = []; }

  addWall(cx, cy, cz, hw, hh, hd) {
    this.walls.push({
      min: { x: cx - hw, y: cy - hh, z: cz - hd },
      max: { x: cx + hw, y: cy + hh, z: cz + hd },
    });
  }

  // Returns corrected {x, z} position after sliding collision with walls.
  resolveXZ(pos, half) {
    let x = pos.x, z = pos.z;
    const yMin = pos.y - 0.9, yMax = pos.y + 0.1;

    for (const w of this.walls) {
      if (yMax <= w.min.y || yMin >= w.max.y) continue;

      const oX = overlap1D(x - half, x + half, w.min.x, w.max.x);
      const oZ = overlap1D(z - half, z + half, w.min.z, w.max.z);
      if (oX === 0 || oZ === 0) continue;

      // Push out along axis with smaller overlap (slide behavior)
      if (Math.abs(oX) <= Math.abs(oZ)) {
        x += oX;
      } else {
        z += oZ;
      }
    }
    return { x, z };
  }

  // Returns t (distance along ray) to first wall hit, or null.
  raycastWalls(origin, dir, maxDist) {
    let best = maxDist + 0.001;
    let hit = false;
    for (const w of this.walls) {
      const t = rayAABB(origin, dir, w.min, w.max);
      if (t !== null && t > 0.01 && t < best) {
        best = t;
        hit = true;
      }
    }
    return hit ? best : null;
  }
}

function overlap1D(aMin, aMax, bMin, bMax) {
  if (aMax <= bMin || aMin >= bMax) return 0;
  const overlapRight = bMax - aMin; // push left (negative)
  const overlapLeft  = aMax - bMin; // push right (positive) — wait, let me redo
  // How much to push 'a' out of 'b':
  const pushRight = bMax - aMin; // positive push (a moves right)
  const pushLeft  = bMin - aMax; // negative push (a moves left)
  return Math.abs(pushRight) < Math.abs(pushLeft) ? pushRight : pushLeft;
}
