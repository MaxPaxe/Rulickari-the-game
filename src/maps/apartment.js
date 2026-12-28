import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { disposeWorld } from '../engine/renderer.js';
import { addSolidBox } from '../engine/physics.js';
import { setLighting } from './helpers.js';

export function buildApartmentMap(combatOnly = false) {
  state.currentMapId = 'apartment'; disposeWorld();
  setLighting(0x93b4d8, 0x334155, 20, 60, 1.0, 0.78);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), new THREE.MeshStandardMaterial({ color: 0x7c5a3c, roughness: 0.85 }));
  fl.rotation.x = -Math.PI / 2; state.worldGroup.add(fl);
  const wm = new THREE.MeshStandardMaterial({ color: 0xe2dfd7, roughness: 0.9 });
  addSolidBox(16, 3.2, 0.4, wm, 0, 0, -5.5);
  addSolidBox(0.4, 3.2, 14, wm, -6.5, 0, 0);
  addSolidBox(0.4, 3.2, 14, wm, 6.5, 0, 0);
  addSolidBox(2.2, 0.65, 3.0, new THREE.MeshStandardMaterial({ map: TEX.bedQuilt }), -3.2, 0, -2.5);
  addSolidBox(0.8, 0.7, 0.8, new THREE.MeshStandardMaterial({ color: 0x6b4423 }), -1.5, 0, -3.5);
  const wmap = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), new THREE.MeshBasicMaterial({ map: TEX.worldMap }));
  wmap.position.set(1.8, 1.85, -5.28); state.worldGroup.add(wmap);
  if (combatOnly) {
    addSolidBox(1.4, 1.0, 0.8, new THREE.MeshStandardMaterial({ color: 0x475569 }), 1.8, 0, 0.6);
    addSolidBox(1.2, 0.9, 0.9, new THREE.MeshStandardMaterial({ color: 0x64748b }), -1.0, 0, 2.4);
  }
}
