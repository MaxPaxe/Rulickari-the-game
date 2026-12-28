import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { disposeWorld } from '../engine/renderer.js';
import { addSolidBox } from '../engine/physics.js';
import { setLighting, addTree, addParkedCar } from './helpers.js';

export function buildPostaMap() {
  state.currentMapId = 'posta'; disposeWorld();
  setLighting(0x9bc4f0, 0xbfd8f5, 30, 120, 1.35, 0.9);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: TEX.asphalt }));
  g.rotation.x = -Math.PI / 2; state.worldGroup.add(g);
  addSolidBox(22, 7.5, 2.5, new THREE.MeshStandardMaterial({ map: TEX.brick, roughness: 0.9 }), 0, 0, -5);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.65), new THREE.MeshBasicMaterial({ map: TEX.postaSign }));
  sign.position.set(0, 5.1, -3.72); state.worldGroup.add(sign);
  [-7.5, -2.5, 2.5, 7.5].forEach(px => addSolidBox(0.9, 4.4, 0.9, new THREE.MeshStandardMaterial({ color: 0x94a3b8 }), px, 0, -1.2));
  addParkedCar(7.2, 4.2, 0xdc2626, -0.3);
  addTree(-11, 4, 1.1, 'posta'); addTree(12, 3, 1.0, 'posta');
}
