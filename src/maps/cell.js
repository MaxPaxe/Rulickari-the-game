import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { disposeWorld } from '../engine/renderer.js';
import { addSolidBox } from '../engine/physics.js';
import { spawnDustMotes } from '../engine/fx.js';
import { setLighting } from './helpers.js';

export function buildCellMap() {
  state.currentMapId = 'cell'; disposeWorld();
  setLighting(0x1f2937, 0x111827, 10, 32, 0.85, 0.55);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: TEX.concrete }));
  fl.rotation.x = -Math.PI / 2; state.worldGroup.add(fl);
  const wm = new THREE.MeshStandardMaterial({ map: TEX.concrete });
  addSolidBox(10, 3.6, 0.4, wm, 0, 0, -3.5);
  addSolidBox(0.4, 3.6, 10, wm, -4.0, 0, 0);
  addSolidBox(0.4, 3.6, 10, wm, 4.0, 0, 0);
  addSolidBox(2.2, 0.55, 1.1, new THREE.MeshStandardMaterial({ color: 0x475569 }), -2.4, 0, -2.2);
  // Dramatic light beam from barred window
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 4.5), new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.14, side: THREE.DoubleSide }));
  beam.position.set(-1.6, 1.5, -1.6); beam.rotation.x = -0.6; state.worldGroup.add(beam);
  spawnDustMotes(24, 6, 3, 6, 0xe2e8f0);
}
