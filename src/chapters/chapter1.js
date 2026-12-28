import { playMusic, playSfx } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { startCombat } from '../engine/combat.js';
import { createCharacter } from '../characters/character.js';
import { buildAlleyMap } from '../maps/index.js';

export function runChapter1(startChapter) {
  transitionTo('SCÉNA', 'PŘED STŘETEM S VÍŤOU', () => {
    buildAlleyMap(false); playMusic('noir');
    const st = createCharacter('stepan', -2.0, 2.5);
    const mx = createCharacter('max', -3.6, 1.8);
    const vi = createCharacter('vita', 2.4, 1.2);
    st.lookAtTarget = vi.root.position; mx.lookAtTarget = vi.root.position; vi.lookAtTarget = st.root.position;
    startCutscene([
      { char: 'vita', actor: vi, style: 'box', emotion: 'panic', gesture: 'raiseBoth', cam: [1.2, 1.65, 5.2], look: [2.2, 1.35, 1.2], fov: 38, text: 'Hoši, fakt to nemám! Dejte mi ještě týden!' },
      { char: 'max', actor: mx, listener: vi, style: 'subtitle', emotion: 'angry', gesture: 'point', cam: [-1.2, 1.8, 6.8], look: [-2.0, 1.15, 2.0], fov: 44, text: 'Důležitým lidem se vrací peníze, Víťo. Žádné výmluvy.' }
    ], () => {
      transitionTo('BOSSFIGHT', 'VÍŤA', () => {
        buildAlleyMap(true);
        startCombat({
          playerId: 'stepan', allyId: 'max', bossId: 'vita', bossLabel: 'VÍŤA', bossHp: 130,
          pPos: [-1.5, 5.5], bPos: [1.8, -2.2], objective: 'Poraz Víťu u garáží',
          onWin: () => {
            transitionTo('SCÉNA', 'POPRAVA DLUŽNÍKA', () => {
              buildAlleyMap(false); playMusic('noir');
              const vi2 = createCharacter('vita', 0.4, 1.0); vi2.pose = 'kneeling';
              const st2 = createCharacter('stepan', -1.8, 1.4); st2.gunGroup.visible = true;
              const mx2 = createCharacter('max', 2.2, 1.2);
              st2.lookAtTarget = vi2.root.position; mx2.lookAtTarget = vi2.root.position;
              startCutscene([
                { char: 'vita', actor: vi2, style: 'box', emotion: 'panic', cam: [0, 1.45, 5.0], look: [0.4, 0.85, 1.0], fov: 38, text: 'Prosím, ne… já to seženu!' },
                { char: 'max', actor: mx2, style: 'subtitle', emotion: 'neutral', cam: [0.4, 1.85, 7.6], look: [0, 0.9, 1.0], fov: 48, text: 'Důležitým lidem se vrací peníze.' }
              ], () => { playSfx('shot'); startChapter(2); });
            });
          }
        });
      });
    });
  });
}
