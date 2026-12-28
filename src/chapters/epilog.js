import { state } from '../engine/state.js';
import { playMusic, playSfx } from '../engine/audio.js';
import { transitionTo, startCutscene } from '../engine/director.js';
import { createCharacter } from '../characters/character.js';
import { buildCellMap, buildStationMap } from '../maps/index.js';
import { returnToMenu } from '../ui/menu.js';

export function runEpilog() {
  transitionTo('EPILOG', 'BETONOVÁ CELA', () => {
    buildCellMap(); playMusic('noir');
    const st = createCharacter('stepan', -2.0, -1.6); st.pose = 'sitting';
    startCutscene([
      { char: 'stepan', actor: st, style: 'subtitle', emotion: 'sad', cam: [1.8, 2.1, 5.2], camEnd: [0.8, 1.65, 3.8], look: [-1.4, 0.85, -1.6], fov: 48, text: 'Rozsudek: Štěpán je odsouzen za všechny vraždy k doživotí v betonové cele.' }
    ], () => openCredits());
  });
}

export function openCredits() {
  state.gameMode = 'credits';
  document.getElementById('mainMenu').classList.add('hidden');
  document.getElementById('creditsScreen').classList.add('active');
  playMusic('noir');
}

export function finishCreditsToPostCredit() {
  document.getElementById('creditsScreen').classList.remove('active');
  transitionTo('PO TITULCÍCH', 'NÁDRAŽÍ ROŽNOV POD RADHOŠTĚM', () => {
    buildStationMap(); playMusic('station'); playSfx('train');
    const mil = createCharacter('milton', 0.4, 0.8);
    startCutscene([
      { char: 'milton', actor: mil, style: 'box', emotion: 'smug', cam: [0.8, 1.75, 5.6], camEnd: [1.4, 2.0, 8.2], look: [0.2, 1.0, 0.4], fov: 46, text: 'Hej… slyšel jsem, že tady v Rožnově je prý skvělá pokerová hra.' }
    ], () => returnToMenu());
  });
}
