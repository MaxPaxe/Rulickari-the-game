import * as THREE from 'three';
import { state } from './state.js';

export function spawnParticles(pos, color, count = 8, speed = 3.5) {
  const geo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
  const mat = new THREE.MeshBasicMaterial({ color });
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pos);
    state.worldGroup.add(m);
    const vel = new THREE.Vector3((Math.random() - 0.5) * speed, Math.random() * speed * 0.9 + 0.8, (Math.random() - 0.5) * speed);
    state.fxParticles.push({ mesh: m, vel, life: 0.4 + Math.random() * 0.3 });
  }
}

export function spawnTracer(from, to, color = 0xfde047) {
  const geo = new THREE.BufferGeometry().setFromPoints([from.clone(), to.clone()]);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
  const line = new THREE.Line(geo, mat);
  state.worldGroup.add(line);
  state.tracerLines.push({ line, life: 0.09 });
}

export function spawnDustMotes(count, spreadX, heightY, spreadZ, color = 0xffffff) {
  const geo = new THREE.BufferGeometry();
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    arr[i * 3] = (Math.random() - 0.5) * spreadX;
    arr[i * 3 + 1] = Math.random() * heightY + 0.3;
    arr[i * 3 + 2] = (Math.random() - 0.5) * spreadZ;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const mat = new THREE.PointsMaterial({ color, size: 0.09, transparent: true, opacity: 0.45 });
  state.dustPoints = new THREE.Points(geo, mat);
  state.worldGroup.add(state.dustPoints);
}
