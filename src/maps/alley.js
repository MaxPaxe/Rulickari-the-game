import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { disposeWorld } from '../engine/renderer.js';
import { makeCanvasTex } from '../engine/textures.js';
import { addSolidBox } from '../engine/physics.js';
import { spawnDustMotes } from '../engine/fx.js';
import { setLighting, addTree, addParkedCar, addParksideCrate, spawnPickup } from './helpers.js';

export function buildAlleyMap(combatOnly = false) {
  state.currentMapId = 'alley'; disposeWorld();
  setLighting(0x8bb8e8, 0xa8c8ea, 35, 135, 1.35, 0.85);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ map: TEX.asphalt, roughness: 0.92 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; state.worldGroup.add(ground);

  for (let i = 0; i < 6; i++) {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(28 + i * 6, 18 + (i % 3) * 7, 10), new THREE.MeshStandardMaterial({ color: 0x3b5946, roughness: 1 }));
    hill.position.set(-60 + i * 26, 7, -58 - (i % 2) * 14); state.worldGroup.add(hill);
  }
  const doorColors = ['#5c3a21', '#2f5d3a', '#4b5563', '#6b4423', '#3b5249'];
  for (let i = 0; i < 14; i++) {
    const gx = -26 + i * 4.1;
    addSolidBox(3.9, 3.3, 4.4, new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xd8d2c5 : 0xcbc4b5, roughness: 0.9 }), gx, 0, -9);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.45), new THREE.MeshStandardMaterial({ map: TEX.garageDoor(doorColors[i % doorColors.length]) }));
    door.position.set(gx, 1.25, -6.78); state.worldGroup.add(door);
    const nt = makeCanvasTex(64, 32, (ctx, w, h) => { ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#111'; ctx.font = 'bold 20px sans-serif'; ctx.fillText(String(101 + i), 12, 23); });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.34), new THREE.MeshBasicMaterial({ map: nt }));
    plate.position.set(gx + 1.35, 2.75, -6.76); state.worldGroup.add(plate);
  }
  addSolidBox(3.4, 3.1, 3.4, new THREE.MeshStandardMaterial({ map: TEX.seaGraffiti }), -6.5, 0, -2.5);
  for (let p = 0; p < 5; p++) {
    const pm = new THREE.Mesh(new THREE.BoxGeometry(14, 24 + (p % 2) * 5, 8), new THREE.MeshStandardMaterial({ map: TEX.panelak, roughness: 0.85 }));
    pm.position.set(-34 + p * 17, 12, -26 - (p % 2) * 6); state.worldGroup.add(pm);
  }
  const creek = new THREE.Mesh(new THREE.PlaneGeometry(140, 4.2), new THREE.MeshStandardMaterial({ map: TEX.water, roughness: 0.25, metalness: 0.2 }));
  creek.rotation.x = -Math.PI / 2; creek.position.set(0, 0.03, 12.5); state.worldGroup.add(creek);
  [-7, 9].forEach(bx => {
    const br = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 4.8), new THREE.MeshStandardMaterial({ color: 0x7c5332 }));
    br.position.set(bx, 0.12, 12.5); state.worldGroup.add(br);
  });
  [[-16, 16], [-4, 17], [14, 17], [24, 16], [22, -2], [-22, 2]].forEach(([tx, tz]) => addTree(tx, tz, 1.05, 'alley'));
  addParkedCar(9.5, -2.5, 0xc81e1e, 0.05);
  addParksideCrate(4.2, -3.5);
  addParksideCrate(5.4, -3.5);
  spawnDustMotes(36, 30, 5, 22, 0xfef9c3);

  if (combatOnly) {
    addSolidBox(2.2, 1.05, 0.7, new THREE.MeshStandardMaterial({ map: TEX.concrete }), -1.2, 0, 2.5);
    addSolidBox(2.2, 1.05, 0.7, new THREE.MeshStandardMaterial({ map: TEX.concrete }), 3.8, 0, 3.2);
    addParksideCrate(-3.5, 5.2); addParksideCrate(7.2, 4.5); addParksideCrate(1.2, -1.8);
    spawnPickup(2.5, 5.8);
  }
}
