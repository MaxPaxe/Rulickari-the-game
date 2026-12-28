import { playMusic, playSfx } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { startCombat } from '../engine/combat.js';
import { startQteSequence } from '../engine/qte.js';
import { createCharacter } from '../characters/character.js';
import { setActorProp, transferProp } from '../characters/props.js';
import { buildApartmentMap, buildAlleyMap } from '../maps/index.js';

export function runChapter5(startChapter) {
  transitionTo('SCÉNA', 'BYT HONZY', () => {
    buildApartmentMap(false); playMusic('noir');
    const la = createCharacter('lada', 2.2, 1.2);
    const ho = createCharacter('honza', -1.8, -0.4);
    la.lookAtTarget = ho.root.position; ho.lookAtTarget = la.root.position;
    startCutscene([
      { char: 'lada', actor: la, style: 'subtitle', emotion: 'smug', cam: [0.6, 1.9, 6.6], look: [0, 0.9, 0], fov: 50, text: 'Vstávej, Honzo. Musíme si promluvit.' },
      { char: 'honza', actor: ho, style: 'box', emotion: 'panic', cam: [-0.8, 1.7, 4.8], look: [-1.6, 1.2, -0.4], fov: 38, text: 'Co tady děláš s tou bouchačkou?!' }
    ], () => {
      transitionTo('BOSSFIGHT', 'HONZA', () => {
        buildApartmentMap(true);
        startCombat({
          playerId: 'lada', bossId: 'honza', bossLabel: 'HONZA', bossHp: 110,
          pPos: [2.8, 3.2], bPos: [-2.0, -1.8], objective: 'Přemož Honzu v bytě',
          onWin: () => {
            startQteSequence([
              { type: 'mash', title: 'POTYČKA O ZBRAŇ', key: 'E', target: 6, time: 6, failMsg: 'Honza se chvíli bránil!' },
              { type: 'timing', title: 'UHNI LAMPIČCE', key: 'K', time: 5, failMsg: 'Škrábla tě, ale držíš se!' },
              { type: 'seq', title: 'PŘEHOĎ HONZU NA POSTEL', keys: ['A', 'D', 'W'], time: 6, failMsg: 'Povedlo se na druhý pokus!' },
              { type: 'hold', title: 'POLŠTÁŘ A TLUMIČ', key: 'F', duration: 1.4, time: 6, failMsg: 'Tichý výstřel…' }
            ], () => {
              playSfx('silenced');
              transitionTo('SCÉNA', 'PŘED PANELÁKEM • DOPIS', () => {
                buildAlleyMap(false);
                const l = createCharacter('lada', -1.2, 1.6); setActorProp(l, 'letter');
                const m = createCharacter('max', 1.4, 1.6);
                l.lookAtTarget = m.root.position; m.lookAtTarget = l.root.position;
                startCutscene([
                  { char: 'lada', actor: l, listener: m, style: 'box', emotion: 'smug', cam: [0, 1.8, 6.2], look: [0, 1.0, 1.6], fov: 44, text: 'Se-be-vraž-da. Nechal tady dopis na rozloučenou.', onStart: () => { transferProp('letter', l, m, 0.7, 0.16); } },
                  { char: 'max', actor: m, style: 'box', emotion: 'sad', cam: [0.6, 1.75, 5.4], look: [1.1, 1.2, 1.6], fov: 40, text: 'Do háje… Honzo…' }
                ], () => startChapter(6));
              });
            });
          }
        });
      });
    });
  });
}
