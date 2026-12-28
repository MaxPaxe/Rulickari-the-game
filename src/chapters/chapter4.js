import { playMusic } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { createCharacter } from '../characters/character.js';
import { buildGarageMap } from '../maps/index.js';

export function runChapter4(startChapter) {
  transitionTo('KAPITOLA 4', 'DALŠÍ DEN • RANNÍ PARANOIA', () => {
    buildGarageMap(false); playMusic('tension');
    const fi = createCharacter('fila', -2.0, 0.8);
    const la = createCharacter('lada', 0.2, 0.6);
    const mx = createCharacter('max', 2.2, 0.8);
    fi.lookAtTarget = la.root.position; la.lookAtTarget = fi.root.position; mx.lookAtTarget = la.root.position;
    startCutscene([
      { char: 'fila', actor: fi, style: 'box', emotion: 'angry', gesture: 'throwHands', cam: [-0.6, 1.75, 5.4], look: [-1.4, 1.2, 0.8], fov: 42, text: 'Juru v noci sebrali policajti!' },
      { char: 'lada', actor: la, style: 'box', emotion: 'nervous', cam: [0.2, 1.65, 4.4], look: [0.2, 1.25, 0.6], fov: 36, text: 'Fakt? Takže ho chytili v lese…' },
      { char: 'max', actor: mx, listener: la, style: 'box', emotion: 'angry', gesture: 'point', cam: [1.2, 1.7, 4.8], look: [1.4, 1.25, 0.8], fov: 38, text: 'Počkat. Kdo ti řekl, že to bylo v lese? Jdeme za Honzou.' }
    ], () => startChapter(5));
  });
}
