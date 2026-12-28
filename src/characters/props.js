import * as THREE from 'three';
import { state, TEX } from '../engine/state.js';
import { playSfx } from '../engine/audio.js';
import { makeCardTex } from '../engine/textures.js';

export function buildProp(type) {
  const g = new THREE.Group();
  if (type === 'envelope') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    g.add(body);
    const flapPivot = new THREE.Group(); flapPivot.position.set(0, 0.012, -0.08);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.01, 0.09), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    flap.position.set(0, 0, 0.045); flapPivot.add(flap);
    g.add(flapPivot);
    g.userData.flapPivot = flapPivot;
  } else if (type === 'money' || type === 'rulicka') {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.15, 10), new THREE.MeshStandardMaterial({ map: TEX.banknote }));
    roll.rotation.z = Math.PI / 2; g.add(roll);
  } else if (type === 'baggie') {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
    g.add(bag);
  } else if (type === 'letter') {
    const lt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.24), new THREE.MeshStandardMaterial({ color: 0xfefce8 }));
    g.add(lt);
  } else if (type === 'pillow') {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.32), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    g.add(p);
  } else if (type === 'handcuffs') {
    const mat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.15 });
    const l = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 16), mat); l.position.x = -0.07; g.add(l);
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 16), mat); r.position.x = 0.07; g.add(r);
  } else if (type === 'card') {
    const cm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.008, 0.15), new THREE.MeshStandardMaterial({ map: makeCardTex('10♦') }));
    g.add(cm);
  }
  return g;
}

export function setActorProp(actor, type) {
  while (actor.rightArm.mount.children.length > 1) {
    const c = actor.rightArm.mount.children[actor.rightArm.mount.children.length - 1];
    if (c !== actor.gunGroup) actor.rightArm.mount.remove(c);
    else break;
  }
  if (!type) return null;
  const p = buildProp(type);
  p.position.set(0, 0, 0.05);
  actor.rightArm.mount.add(p);
  return p;
}

export function attachHandcuffs(actor) {
  if (actor.cuffsMesh) return;
  const c = buildProp('handcuffs');
  c.position.set(0, 0.06, -0.22);
  actor.pelvis.add(c);
  actor.cuffsMesh = c;
}

export function transferProp(type, fromActor, toActor, duration = 0.78, arcHeight = 0.24) {
  if (!fromActor || !toActor) return;
  const mesh = buildProp(type);
  const start = new THREE.Vector3(), end = new THREE.Vector3();
  fromActor.rightArm.mount.getWorldPosition(start);
  toActor.rightArm.mount.getWorldPosition(end);
  mesh.position.copy(start);
  state.worldGroup.add(mesh);
  fromActor.gesture = 'give';
  toActor.gesture = 'receive';
  playSfx('paper');
  state.propAnims.push({ mesh, start, end, t: 0, dur: duration, arc: arcHeight, toActor, type });
}
