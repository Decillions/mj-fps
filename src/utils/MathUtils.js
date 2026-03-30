export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function degToRad(d) {
  return d * (Math.PI / 180);
}

export function radToDeg(r) {
  return r * (180 / Math.PI);
}

// AABB overlap test. Returns null if no overlap, or {dx,dy,dz} penetration vector.
export function aabbOverlap(aMin, aMax, bMin, bMax) {
  if (aMax.x <= bMin.x || aMin.x >= bMax.x) return null;
  if (aMax.y <= bMin.y || aMin.y >= bMax.y) return null;
  if (aMax.z <= bMin.z || aMin.z >= bMax.z) return null;
  const ox = Math.min(aMax.x - bMin.x, bMax.x - aMin.x);
  const oy = Math.min(aMax.y - bMin.y, bMax.y - aMin.y);
  const oz = Math.min(aMax.z - bMin.z, bMax.z - aMin.z);
  return { ox, oy, oz };
}

// Slab-method ray vs AABB intersection. Returns t (distance) or null.
export function rayAABB(origin, dir, bMin, bMax) {
  let tMin = -Infinity, tMax = Infinity;
  const axes = ['x', 'y', 'z'];
  for (const ax of axes) {
    if (Math.abs(dir[ax]) < 1e-8) {
      if (origin[ax] < bMin[ax] || origin[ax] > bMax[ax]) return null;
    } else {
      const t1 = (bMin[ax] - origin[ax]) / dir[ax];
      const t2 = (bMax[ax] - origin[ax]) / dir[ax];
      tMin = Math.max(tMin, Math.min(t1, t2));
      tMax = Math.min(tMax, Math.max(t1, t2));
    }
  }
  if (tMax < 0 || tMin > tMax) return null;
  return tMin >= 0 ? tMin : tMax;
}
