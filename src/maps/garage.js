import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { disposeWorld } from '../engine/renderer.js';
import { addSolidBox } from '../engine/physics.js';
import { spawnDustMotes } from '../engine/fx.js';
import { buildProp } from '../characters/props.js';
import { setLighting, addWoodenChair, addParksideCrate, spawnPickup } from './helpers.js';

export function buildGarageMap(combatOnly = false) {
  state.currentMapId = 'garage'; disposeWorld();
  setLighting(0x1f2633, 0x1a202c, 16, 48, 0.95, 0.72);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: TEX.concrete, roughness: 0.95 }));
  f.rotation.x = -Math.PI / 2; f.receiveShadow = true; state.worldGroup.add(f);
  const wm = new THREE.MeshStandardMaterial({ color: 0xd8d5ce, roughness: 0.95 });
  addSolidBox(16, 4.2, 0.5, wm, 0, 0, -6.2);
  addSolidBox(0.5, 4.2, 14, wm, -7.2, 0, 0);
  addSolidBox(0.5, 4.2, 14, wm, 7.2, 0, 0);

  // Oak poker table + real chairs
  addSolidBox(2.8, 0.85, 1.5, new THREE.MeshStandardMaterial({ map: TEX.wood, roughness: 0.8 }), 0, 0, -0.5, { destructible: combatOnly, hp: 90 });
  if (!combatOnly) {
    addWoodenChair(0, -1.6, 0); addWoodenChair(0, 0.7, Math.PI);
    addWoodenChair(-1.7, -0.5, Math.PI / 2); addWoodenChair(1.7, -0.5, -Math.PI / 2);
  }
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 10), new THREE.MeshStandardMaterial({ map: TEX.radegast }));
  bottle.position.set(-0.7, 0.97, -0.4); state.worldGroup.add(bottle);
  const env = buildProp('envelope'); env.position.set(0.3, 0.87, -0.35); state.worldGroup.add(env);

  addSolidBox(2.4, 2.2, 0.7, new THREE.MeshStandardMaterial({ color: 0x4b5563 }), -4.6, 0, -5.4);
  addSolidBox(0.75, 1.15, 0.75, new THREE.MeshStandardMaterial({ color: 0x1e3a8a }), -5.4, 0, -1.8);
  addSolidBox(0.9, 0.5, 0.9, new THREE.MeshStandardMaterial({ color: 0x18181b }), 4.6, 0, 2.2);
  addSolidBox(0.55, 0.95, 0.55, new THREE.MeshStandardMaterial({ color: 0xdc2626 }), 4.2, 0, -3.8, { destructible: true, explosive: true, hp: 25 });

  state.lampLight = new THREE.PointLight(0xeef6ff, 1.6, 18);
  state.lampLight.position.set(0, 3.6, 0); state.worldGroup.add(state.lampLight);
  spawnDustMotes(28, 11, 3.5, 10, 0xe0f2fe);

  if (combatOnly) {
    addParksideCrate(-2.8, 2.2); addParksideCrate(2.8, 1.6);
    addSolidBox(1.8, 1.0, 0.6, new THREE.MeshStandardMaterial({ map: TEX.concrete }), 0.2, 0, 3.2);
    spawnPickup(-4.2, 1.5);
  }
}
