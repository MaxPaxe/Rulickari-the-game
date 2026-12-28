import { playMusic } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { startCombat } from '../engine/combat.js';
import { createCharacter } from '../characters/character.js';
import { buildGarageMap, buildAlleyMap } from '../maps/index.js';

export function runChapter7(startChapter) {
  transitionTo('SCÉNA', 'ZRADA LÁĎI', () => {
    buildGarageMap(false); playMusic('tension');
    const st = createCharacter('stepan', -1.8, 1.2);
    const la = createCharacter('lada', 1.2, 0.8);
    const mx = createCharacter('max', 2.4, 1.6);
    la.lookAtTarget = mx.root.position; la.gunGroup.visible = true;
    startCutscene([
      { char: 'lada', actor: la, style: 'box', emotion: 'smug', cam: [0.4, 1.75, 5.8], look: [1.2, 1.2, 1.0], fov: 42, text: 'Teď už jsem šéfem já, Štěpáne.' },
      { char: 'stepan', actor: st, style: 'box', emotion: 'angry', cam: [-0.6, 1.75, 5.8], look: [-1.2, 1.2, 1.0], fov: 42, text: 'Ty jsi podplatil Karla… a zabil Honzu i Maxe!' }
    ], () => {
      // Offscreen Max betrayal cutaway -> Karel smoking outside
      transitionTo('STŘIH', 'VENKU U GARÁŽÍ', () => {
        buildAlleyMap(false);
        const k = createCharacter('karel', 1.2, 1.8);
        startCutscene([
          { char: 'karel', actor: k, style: 'subtitle', emotion: 'surprised', cam: [0, 1.9, 6.8], look: [1.0, 1.2, 1.8], fov: 46, sfx: 'shot', text: 'Co to bylo za ránu?!' }
        ], () => {
          transitionTo('BOSSFIGHT', 'LÁĎA • FINÁLE', () => {
            buildGarageMap(true);
            startCombat({
              playerId: 'stepan', bossId: 'lada', bossLabel: 'LÁĎA', bossHp: 175,
              pPos: [-2.2, 3.8], bPos: [1.8, -3.0], objective: 'Zatlač Láďu do kouta (sleduj jeho zbraň!)',
              onWin: () => {
                transitionTo('SCÉNA', 'KONEC LÁĎI', () => {
                  buildGarageMap(false);
                  const l2 = createCharacter('lada', 0.4, 2.2); l2.pose = 'deadSlump';
                  const s2 = createCharacter('stepan', -1.6, 1.0); s2.lookAtTarget = l2.root.position;
                  startCutscene([
                    { char: 'stepan', actor: s2, style: 'box', emotion: 'sad', cam: [0, 1.9, 6.6], look: [0, 0.75, 1.4], fov: 46, text: 'Ta samá pistole… zasekla se mu.' }
                  ], () => startChapter(8));
                });
              }
            });
          });
        });
      });
    });
  });
}
