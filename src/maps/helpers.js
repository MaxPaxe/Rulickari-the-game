import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { getGroundY, addSolidBox } from '../engine/physics.js';

export function setLighting(skyHex, fogHex, fogNear, fogFar, sunInt, hemiInt) {
  state.scene.background = new THREE.Color(skyHex);
  state.scene.fog = new THREE.Fog(fogHex, fogNear, fogFar);
  const rem = [];
  state.scene.children.forEach(c => { if (c.isLight) rem.push(c); });
  rem.forEach(l => state.scene.remove(l));

  const hemi = new THREE.HemisphereLight(0xeef6ff, 0x3b4252, hemiInt);
  state.scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff5e4, sunInt);
  sun.position.set(18, 28, 16); sun.castShadow = true;
  sun.shadow.mapSize.width = 1024; sun.shadow.mapSize.height = 1024;
  sun.shadow.camera.near = 2; sun.shadow.camera.far = 90;
  sun.shadow.camera.left = -28; sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 28; sun.shadow.camera.bottom = -28;
  state.scene.add(sun);
  const fill = new THREE.DirectionalLight(0x93c5fd, sunInt * 0.35);
  fill.position.set(-16, 12, -14);
  state.scene.add(fill);
}

export function addTree(x, z, scale = 1, mapId = 'alley') {
  const gy = getGroundY(mapId, x, z);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22 * scale, 0.32 * scale, 3.2 * scale, 8),
    new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.95 })
  );
  trunk.position.set(x, gy + 1.6 * scale, z); trunk.castShadow = true; state.worldGroup.add(trunk);
  const crownCol = (Math.floor(Math.abs(x + z)) % 2 === 0) ? 0x2d5a27 : 0x3a6b32;
  const crown = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.75 * scale, 0),
    new THREE.MeshStandardMaterial({ color: crownCol, roughness: 0.9 })
  );
  crown.position.set(x, gy + 3.8 * scale, z); crown.castShadow = true; state.worldGroup.add(crown);
}

export function addParkedCar(x, z, color = 0xb91c1c, rotY = 0) {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.72, 4.0), new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.35 }));
  body.position.y = 0.6; body.castShadow = true; car.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.58, 2.0), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.25 }));
  cabin.position.set(0, 1.15, -0.15); car.add(cabin);
  const wm = new THREE.MeshStandardMaterial({ color: 0x111111 });
  [[-0.9, -1.2], [0.9, -1.2], [-0.9, 1.2], [0.9, 1.2]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 12), wm);
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.32, wz); car.add(w);
  });
  car.position.set(x, 0, z); car.rotation.y = rotY; state.worldGroup.add(car);
  state.obstacles.push({ minX: x - 1.2, maxX: x + 1.2, minY: 0, maxY: 1.5, minZ: z - 2.1, maxZ: z + 2.1, active: true, mesh: car, destructible: false, isLow: false });
}

export function addWoodenChair(x, z, rotY = 0) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), mat); seat.position.y = 0.45; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.06), mat); back.position.set(0, 0.72, -0.22); g.add(back);
  [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.05), mat); leg.position.set(lx, 0.225, lz); g.add(leg);
  });
  g.position.set(x, 0, z); g.rotation.y = rotY; state.worldGroup.add(g);
}

export function addParksideCrate(x, z) {
  return addSolidBox(1.1, 0.9, 1.1, new THREE.MeshStandardMaterial({ map: TEX.parkside }), x, 0, z, { destructible: true, hp: 50 });
}

export function spawnPickup(x, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 10), new THREE.MeshStandardMaterial({ map: TEX.radegast }));
  m.position.set(x, getGroundY(state.currentMapId, x, z) + 0.35, z);
  state.worldGroup.add(m);
  state.pickups.push({ mesh: m, active: true });
}
