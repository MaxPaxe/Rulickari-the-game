import * as THREE from 'three';
import { playMusic } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { createCharacter } from '../characters/character.js';
import { buildGarageMap } from '../maps/index.js';

export function runChapter2(startChapter) {
  transitionTo('KAPITOLA 2', 'DESÍTKA KÁROVÁ', () => {
    buildGarageMap(false); playMusic('noir');
    const jura = createCharacter('jura', -1.8, -0.5);
    const max = createCharacter('max', 1.7, -0.5); max.pose = 'sitting';
    const honza = createCharacter('honza', 0, -1.6); honza.pose = 'sitting';
    const lada = createCharacter('lada', 0, 0.7); lada.pose = 'sitting';
    const stepan = createCharacter('stepan', -1.7, 0.4); stepan.pose = 'sitting';
    const fila = createCharacter('fila', 1.7, 0.4); fila.pose = 'sitting';
    jura.lookAtTarget = lada.root.position; max.lookAtTarget = jura.root.position;
    startCutscene([
      { char: 'lada', actor: lada, style: 'subtitle', emotion: 'smug', cam: [0.4, 2.2, 5.6], camEnd: [0, 1.85, 4.4], look: [0, 0.8, -0.5], fov: 54, sfx: 'card', text: 'Na riveru… desítka kárová. Honza bere pot na barvu!' },
      { char: 'jura', actor: jura, style: 'box', emotion: 'sad', gesture: 'shrug', cam: [-0.4, 1.75, 4.8], look: [-1.4, 1.15, -0.5], fov: 42, text: 'Dneska mám smůlu. Jdu domů zadní cestou přes les.', onStart: () => { jura.targetPos = new THREE.Vector3(-4.5, 0, 3.2); } },
      { char: 'max', actor: max, style: 'box', emotion: 'neutral', cam: [0.5, 1.85, 5.2], look: [1.2, 1.0, -0.5], fov: 44, text: 'Jdu si ven na chvíli zavolat.', onStart: () => { max.targetPos = new THREE.Vector3(4.5, 0, 3.2); } }
    ], () => startChapter(3));
  });
}
