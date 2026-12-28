import { playMusic } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { startCombat } from '../engine/combat.js';
import { createCharacter } from '../characters/character.js';
import { buildGarageMap } from '../maps/index.js';

export function runChapter6(startChapter) {
  transitionTo('SCÉNA', 'HÁDKA V GARÁŽI', () => {
    buildGarageMap(false); playMusic('tension');
    const st = createCharacter('stepan', -1.8, 1.0);
    const fi = createCharacter('fila', 1.8, 1.0);
    st.lookAtTarget = fi.root.position; fi.lookAtTarget = st.root.position;
    startCutscene([
      { char: 'fila', actor: fi, style: 'box', emotion: 'angry', gesture: 'argue', cam: [0.4, 1.75, 5.6], look: [1.2, 1.2, 1.0], fov: 42, text: 'Ty kryso! Věděl jsi, kdo udal Juru!' },
      { char: 'stepan', actor: st, style: 'box', emotion: 'angry', gesture: 'point', cam: [-0.6, 1.75, 5.6], look: [-1.2, 1.2, 1.0], fov: 42, text: 'Odlož tu bouchačku, Fílo!' }
    ], () => {
      transitionTo('BOSSFIGHT', 'FÍLA', () => {
        buildGarageMap(true);
        startCombat({
          playerId: 'stepan', bossId: 'fila', bossLabel: 'FÍLA', bossHp: 140,
          pPos: [-2.2, 3.8], bPos: [2.2, -3.2], objective: 'Poraz Fílu v garáži (pozor na PB láhev)',
          onWin: () => {
            transitionTo('SCÉNA', 'PO PŘESTŘELCE', () => {
              buildGarageMap(false);
              const f2 = createCharacter('fila', 1.4, -0.5); f2.pose = 'deadSlump';
              const s2 = createCharacter('stepan', -1.2, 0.6); s2.lookAtTarget = f2.root.position;
              startCutscene([
                { char: 'stepan', actor: s2, style: 'box', emotion: 'panic', cam: [0, 1.85, 6.2], look: [0, 0.85, 0], fov: 46, text: 'On… vytáhl zbraň první! Musel jsem!' }
              ], () => startChapter(7));
            });
          }
        });
      });
    });
  });
}
