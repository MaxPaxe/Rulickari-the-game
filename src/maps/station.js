import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { disposeWorld } from '../engine/renderer.js';
import { setLighting } from './helpers.js';

export function buildStationMap() {
  state.currentMapId = 'station'; disposeWorld();
  setLighting(0x282640, 0x1e1b2e, 18, 90, 0.9, 0.65);
  const plat = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.MeshStandardMaterial({ map: TEX.concrete }));
  plat.rotation.x = -Math.PI / 2; state.worldGroup.add(plat);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.0), new THREE.MeshBasicMaterial({ map: TEX.stationSign }));
  sign.position.set(0, 3.2, -3.5); state.worldGroup.add(sign);
  const train = new THREE.Group();
  const car = new THREE.Mesh(new THREE.BoxGeometry(12, 3.0, 2.8), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.4 }));
  car.position.y = 1.6; train.add(car);
  const hl = new THREE.PointLight(0xfef9c3, 2.2, 18); hl.position.set(6.5, 1.5, 0); train.add(hl);
  train.position.set(-28, 0, -5.5); state.worldGroup.add(train);
  state.trainMesh = train;
}
