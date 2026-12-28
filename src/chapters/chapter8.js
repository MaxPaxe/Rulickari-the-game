import * as THREE from 'three';
import { playMusic } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { startCombat } from '../engine/combat.js';
import { startQteSequence } from '../engine/qte.js';
import { createCharacter } from '../characters/character.js';
import { attachHandcuffs } from '../characters/props.js';
import { buildAlleyMap } from '../maps/index.js';

export function runChapter8(startChapter) {
  transitionTo('SCÉNA', 'ZÁSAH KARLA', () => {
    buildAlleyMap(false); playMusic('noir');
    const k = createCharacter('karel', 2.4, 3.2);
    const s = createCharacter('stepan', -1.4, -0.4);
    k.lookAtTarget = s.root.position; s.lookAtTarget = k.root.position;
    startCutscene([
      { char: 'karel', actor: k, style: 'box', emotion: 'angry', gesture: 'point', cam: [0, 1.9, 7.6], look: [0, 0.9, 1.2], fov: 48, text: 'Policie! Odhodit zbraň!' }
    ], () => {
      transitionTo('BOSSFIGHT', 'ŠTĚPÁN (NELETÁLNÍ)', () => {
        buildAlleyMap(true);
        startCombat({
          playerId: 'karel', bossId: 'stepan', bossLabel: 'ŠTĚPÁN • ODPOR', bossHp: 100, nonLethal: true,
          pPos: [0, 6.2], bPos: [0.2, -3.2], objective: 'Odzbroj Štěpána neletálně (100 → 0)',
          onWin: () => {
            startQteSequence([
              { type: 'timing', title: 'NASADIT POUTA', key: 'E', time: 5, failMsg: 'Štěpán se smířil s osudem.' }
            ], () => {
              transitionTo('SCÉNA', 'TAK TOHLE TI NEVYŠLO', () => {
                buildAlleyMap(false);
                const s2 = createCharacter('stepan', -0.4, 0.6); s2.pose = 'boundHands'; s2.root.rotation.y = Math.PI; attachHandcuffs(s2);
                const k2 = createCharacter('karel', 1.4, 0.8);
                k2.lookAtTarget = s2.root.position;
                startCutscene([
                  { char: 'karel', actor: k2, style: 'box', emotion: 'smug', cam: [0.4, 1.55, 5.4], look: [0.2, 1.15, 0.6], fov: 38, sfx: 'cuffs', text: 'Tak tohle ti nevyšlo.' },
                  { char: 'karel', actor: k2, style: 'subtitle', cam: [0.6, 2.0, 9.0], look: [0, 0.8, -3.0], fov: 54, text: 'Jdeme.', onStart: () => { s2.targetPos = new THREE.Vector3(0, 0, -6.5); k2.targetPos = new THREE.Vector3(0.8, 0, -5.8); } }
                ], () => startChapter(9));
              });
            });
          }
        });
      });
    });
  });
}
