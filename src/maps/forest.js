import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { disposeWorld } from '../engine/renderer.js';
import { getGroundY, addSolidBox } from '../engine/physics.js';
import { spawnDustMotes } from '../engine/fx.js';
import { setLighting, addTree, spawnPickup } from './helpers.js';

export function buildForestMap(combatOnly = false) {
  state.currentMapId = 'forest'; disposeWorld();
  setLighting(0x283852, 0x24344c, 22, 85, 1.05, 0.9);
  const geo = new THREE.PlaneGeometry(110, 110, 32, 32); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, getGroundY('forest', pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: TEX.grass, roughness: 0.95 }));
  ground.receiveShadow = true; state.worldGroup.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 90), new THREE.MeshStandardMaterial({ color: 0x5d4b37, roughness: 1 }));
  path.rotation.x = -Math.PI / 2; path.position.y = 0.04; state.worldGroup.add(path);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    addTree(Math.cos(a) * (13 + (i % 4) * 4), Math.sin(a) * (23 + (i % 3) * 4), 1.15 + (i % 3) * 0.2, 'forest');
  }
  spawnDustMotes(40, 26, 4.5, 26, 0xbef264);
  if (combatOnly) {
    [[-3.2, -2.2], [3.4, -1.0], [-2.5, 4.2], [3.0, 4.8], [0.2, 1.6]].forEach(([rx, rz]) => {
      addSolidBox(1.8, 1.1, 1.2, new THREE.MeshStandardMaterial({ map: TEX.concrete }), rx, getGroundY('forest', rx, rz), rz);
    });
    spawnPickup(-4.0, 2.2);
  }
}
