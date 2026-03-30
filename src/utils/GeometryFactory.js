import * as THREE from 'three';

const geoCache = new Map();

function key(...args) { return args.join('_'); }

export const GeometryFactory = {
  box(w, h, d) {
    const k = key('box', w, h, d);
    if (!geoCache.has(k)) geoCache.set(k, new THREE.BoxGeometry(w, h, d));
    return geoCache.get(k);
  },
  cylinder(rt, rb, h, seg = 8) {
    const k = key('cyl', rt, rb, h, seg);
    if (!geoCache.has(k)) geoCache.set(k, new THREE.CylinderGeometry(rt, rb, h, seg));
    return geoCache.get(k);
  },
  sphere(r, seg = 8) {
    const k = key('sph', r, seg);
    if (!geoCache.has(k)) geoCache.set(k, new THREE.SphereGeometry(r, seg, seg));
    return geoCache.get(k);
  },
  cone(r, h, seg = 8) {
    const k = key('cone', r, h, seg);
    if (!geoCache.has(k)) geoCache.set(k, new THREE.ConeGeometry(r, h, seg));
    return geoCache.get(k);
  },
};
