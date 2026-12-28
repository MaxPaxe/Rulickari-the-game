import * as THREE from 'three';
import { schedule } from '../engine/timers.js';
import { playMusic } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { createCharacter } from '../characters/character.js';
import { setActorProp, transferProp } from '../characters/props.js';
import { buildGarageMap, buildPostaMap, buildAlleyMap } from '../maps/index.js';

export function runProlog(startChapter) {
  transitionTo('PROLOG 1/4', 'GARÁŽ • ÚVODNÍ STŮL', () => {
    buildGarageMap(false); playMusic('noir');
    const lada = createCharacter('ladaHood', 0, -1.6); lada.pose = 'sitting'; setActorProp(lada, 'envelope');
    startCutscene([
      { char: 'ladaHood', actor: lada, style: 'subtitle', emotion: 'smug', cam: [1.2, 2.2, 5.2], camEnd: [0.2, 1.85, 3.8], look: [0, 0.72, -1.2], fov: 54, text: 'Rožnov pod Radhoštěm. Všechno jde podle plánu…' },
      { char: 'ladaHood', actor: lada, style: 'subtitle', emotion: 'neutral', cam: [0.2, 1.6, 2.9], look: [0, 0.85, -1.2], fov: 38, text: 'Stačí pár starých bankovek, jedna fotka a zkorumpovaný policajt.' }
    ], () => {
      transitionTo('PROLOG 2/4', 'PODLOUBÍ • ČESKÁ POŠTA', () => {
        buildPostaMap();
        const max = createCharacter('maxRed', -1.8, 1.6);
        const roza = createCharacter('roza', 1.6, 1.6);
        const stepan = createCharacter('stepan', -4.2, -1.8);
        max.lookAtTarget = roza.root.position; roza.lookAtTarget = max.root.position;
        setActorProp(max, 'money');
        startCutscene([
          { char: 'maxRed', actor: max, listener: roza, style: 'subtitle', gesture: 'openPalm', emotion: 'smug', cam: [0, 1.9, 8.2], camEnd: [0, 1.75, 6.8], look: [0, 0.72, 1.2], fov: 52, text: 'Pět tisíc korun, slečno. Směnárny jsou dneska stejně zavřené.', onStart: () => { max.targetPos = new THREE.Vector3(-0.6, 0, 1.6); } },
          { char: 'roza', actor: roza, listener: max, style: 'box', emotion: 'surprised', cam: [0.3, 1.5, 4.2], look: [0.1, 1.25, 1.5], fov: 36, text: 'Děkuju moc, jste strašně hodný!', onStart: () => { transferProp('money', max, roza, 0.75, 0.2); } },
          { char: 'stepan', actor: stepan, style: 'subtitle', emotion: 'smug', cam: [-0.6, 2.0, 8.8], look: [-2.2, 0.9, 0.2], fov: 50, text: 'Čistá práce. Máme vystaráno.', onStart: () => { roza.targetPos = new THREE.Vector3(6.5, 0, 1.6); } }
        ], () => {
          transitionTo('PROLOG 3/4', 'GARÁŽ • PŘÍPRAVA OBÁLKY', () => {
            buildGarageMap(false);
            const lada2 = createCharacter('ladaHood', 0, -1.4); lada2.pose = 'sitting';
            const env = setActorProp(lada2, 'envelope');
            startCutscene([
              { char: 'ladaHood', actor: lada2, style: 'subtitle', emotion: 'smug', cam: [0.5, 1.85, 3.4], look: [0, 0.78, -1.0], fov: 36, sfx: 'paper', text: 'Fotografie Jury dovnitř. K tomu bankovky. Ať to vypadá profesionálně.', onStart: () => { if (env && env.userData.flapPivot) env.userData.flapPivot.rotation.x = 2.8; } }
            ], () => {
              transitionTo('PROLOG 4/4', 'ULIČKA SEA • PŘEDÁNÍ ÚPLATKU', () => {
                buildAlleyMap(false);
                const karel = createCharacter('karel', 2.4, 1.8);
                const lada3 = createCharacter('ladaHood', -4.2, -0.6);
                karel.lookAtTarget = lada3.root.position; lada3.lookAtTarget = karel.root.position;
                setActorProp(lada3, 'envelope');
                startCutscene([
                  { char: 'karel', actor: karel, style: 'subtitle', cam: [0, 1.9, 8.4], look: [-0.5, 0.72, 0.6], fov: 54, text: '…', onStart: () => { karel.targetPos = new THREE.Vector3(0.4, 0, 1.2); lada3.targetPos = new THREE.Vector3(-1.1, 0, 0.9); } },
                  { char: 'ladaHood', actor: lada3, listener: karel, style: 'subtitle', emotion: 'smug', cam: [0.1, 1.45, 4.0], look: [-0.2, 1.1, 1.0], fov: 36, text: 'Vezmi si to. Ten chlap na fotce ti dneska projde lesem.', onStart: () => { transferProp('envelope', lada3, karel, 0.75, 0.18); } },
                  { char: 'karel', actor: karel, style: 'box', emotion: 'neutral', cam: [0.8, 1.9, 7.6], look: [0.2, 0.9, 1.2], fov: 48, text: 'Rozumím. Zmiz.', onStart: () => { karel.targetPos = new THREE.Vector3(6.5, 0, 1.8); lada3.targetPos = new THREE.Vector3(-6.2, 0, -0.6); } }
                ], () => {
                  const tb = document.getElementById('titleBanner'); tb.classList.add('show');
                  schedule(2600, () => { tb.classList.remove('show'); startChapter(1); });
                });
              });
            });
          });
        });
      });
    });
  });
}
