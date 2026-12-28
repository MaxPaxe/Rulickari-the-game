import * as THREE from 'three';
import { state } from './state.js';

export function getGroundY(mapId, x, z) {
  if (mapId === 'forest') {
    const dist = Math.max(0, Math.abs(x) - 10);
    return Math.min(2.6, dist * 0.14 + Math.sin(z * 0.08) * (dist > 0 ? 0.1 : 0));
  }
  return 0;
}

export function clampCharToGround(actor) {
  if (!actor || !actor.root) return;
  actor.root.position.y = getGroundY(state.currentMapId, actor.root.position.x, actor.root.position.z);
}

export function addSolidBox(w, h, d, mat, x, y, z, opts = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true; m.receiveShadow = true;
  state.worldGroup.add(m);
  const obs = {
    minX: x - w / 2, maxX: x + w / 2,
    minY: y,         maxY: y + h,
    minZ: z - d / 2, maxZ: z + d / 2,
    mesh: m, hp: opts.hp || 60,
    destructible: !!opts.destructible,
    explosive: !!opts.explosive,
    isLow: h <= 1.35,
    active: true
  };
  if (opts.noBlock !== true) state.obstacles.push(obs);
  return obs;
}

export function resolveCircleObstacleCollisions(pos, radius = 0.42) {
  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];
    if (!o.active) continue;
    const cx = Math.max(o.minX, Math.min(pos.x, o.maxX));
    const cz = Math.max(o.minZ, Math.min(pos.z, o.maxZ));
    const dx = pos.x - cx, dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 < radius * radius) {
      const d = Math.sqrt(d2) || 0.0001;
      const push = radius - d;
      pos.x += (dx / d) * push;
      pos.z += (dz / d) * push;
    }
  }
}

export function raycastObstacles(origin, dir, maxDist) {
  let closest = maxDist, hitObs = null;
  for (let i = 0; i < state.obstacles.length; i++) {
    const o = state.obstacles[i];
    if (!o.active) continue;
    const tx1 = (o.minX - origin.x) / (dir.x || 1e-6);
    const tx2 = (o.maxX - origin.x) / (dir.x || 1e-6);
    const ty1 = (o.minY - origin.y) / (dir.y || 1e-6);
    const ty2 = (o.maxY - origin.y) / (dir.y || 1e-6);
    const tz1 = (o.minZ - origin.z) / (dir.z || 1e-6);
    const tz2 = (o.maxZ - origin.z) / (dir.z || 1e-6);
    const tmin = Math.max(Math.min(tx1, tx2), Math.min(ty1, ty2), Math.min(tz1, tz2));
    const tmax = Math.min(Math.max(tx1, tx2), Math.max(ty1, ty2), Math.max(tz1, tz2));
    if (tmax >= Math.max(0, tmin) && tmin > 0.02 && tmin < closest) {
      closest = tmin; hitObs = o;
    }
  }
  return { dist: closest, obs: hitObs };
}
