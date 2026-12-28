import * as THREE from 'three';
import { playMusic } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { startCombat } from '../engine/combat.js';
import { createCharacter } from '../characters/character.js';
import { attachHandcuffs, transferProp } from '../characters/props.js';
import { buildForestMap } from '../maps/index.js';

export function runChapter3(startChapter) {
  transitionTo('SCÉNA', 'NOČNÍ LES • ZASTAVENÍ', () => {
    buildForestMap(false); playMusic('forest');
    const jura = createCharacter('jura', 0, -4.5);
    const karel = createCharacter('karel', 2.8, 0.5);
    jura.lookAtTarget = karel.root.position; karel.lookAtTarget = jura.root.position;
    startCutscene([
      { char: 'karel', actor: karel, style: 'subtitle', emotion: 'sarcastic', cam: [0.4, 2.0, 7.6], look: [0, 0.9, -1.2], fov: 54, text: 'Stát! Noční procházka, pane šéfe?', onStart: () => { jura.targetPos = new THREE.Vector3(-0.6, 0, -0.4); karel.targetPos = new THREE.Vector3(1.1, 0, -0.2); } },
      { char: 'jura', actor: jura, style: 'box', emotion: 'surprised', gesture: 'raiseBoth', cam: [-0.4, 1.75, 5.4], look: [-0.4, 1.2, -0.4], fov: 40, text: 'Cože? Jenom jdu domů z lesa!' }
    ], () => {
      transitionTo('BOSSFIGHT', 'JURA (NELETÁLNÍ)', () => {
        buildForestMap(true);
        startCombat({
          playerId: 'karel', bossId: 'jura', bossLabel: 'JURA • ODPOR', bossHp: 100, nonLethal: true,
          pPos: [0, 6.2], bPos: [0.5, -4.5], objective: 'Sniž odpor Jury gumovou pistolí (100 → 0)',
          onWin: () => {
            transitionTo('SCÉNA', 'ZATČENÍ V LESE', () => {
              buildForestMap(false); playMusic('forest');
              const j = createCharacter('jura', -0.4, 0); j.pose = 'handsUp';
              const k = createCharacter('karel', 1.6, 0.2);
              k.lookAtTarget = j.root.position; j.lookAtTarget = k.root.position;
              startCutscene([
                { char: 'karel', actor: k, style: 'subtitle', emotion: 'smug', cam: [0.4, 1.85, 6.4], look: [0.2, 1.0, 0], fov: 46, text: 'Ruce vzhůru. Provedu osobní prohlídku.', onStart: () => { k.targetPos = new THREE.Vector3(0.45, 0, 0.1); transferProp('baggie', k, j, 0.65, 0.12); } },
                { char: 'karel', actor: k, style: 'box', emotion: 'sarcastic', cam: [0.2, 1.7, 5.0], look: [0, 1.15, 0], fov: 38, text: 'Ajaj, copak to máte v kapse?' },
                { char: 'jura', actor: j, style: 'box', emotion: 'panic', cam: [-0.4, 1.65, 4.6], look: [-0.4, 1.25, 0], fov: 36, text: 'To není moje! Někdo mi to tam podstrčil!' },
                { char: 'karel', actor: k, style: 'subtitle', emotion: 'neutral', cam: [0.6, 1.85, 6.8], look: [0, 0.9, -0.8], fov: 48, sfx: 'cuffs', text: 'Otočte se. Jste zatčen, máte právo nevypovídat.', onStart: () => { j.pose = 'boundHands'; j.root.rotation.y = Math.PI; attachHandcuffs(j); } },
                { char: 'karel', actor: k, style: 'subtitle', cam: [0.8, 2.0, 9.2], look: [0, 0.8, -4.0], fov: 54, text: 'Jdeme.', onStart: () => { j.targetPos = new THREE.Vector3(0, 0, -10.5); k.targetPos = new THREE.Vector3(0.6, 0, -9.2); } }
              ], () => startChapter(4));
            });
          }
        });
      });
    });
  });
}
