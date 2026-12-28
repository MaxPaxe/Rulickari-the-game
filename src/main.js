import { initRenderer } from './engine/renderer.js';
import { initTextures } from './engine/textures.js';
import { advanceDialog, skipCurrentCutscene } from './engine/director.js';
import { qtePointerDown, qtePointerUp } from './engine/qte.js';
import { buildAlleyMap } from './maps/alley.js';
import { startChapter, openCredits, finishCreditsToPostCredit } from './chapters/index.js';
import { openPokerModal, pokerAction } from './ui/poker.js';
import {
  startNewGame, continueSavedGame, restartCurrentChapter, returnToMenu,
  openChapters, openSettings, closeModal, togglePause,
  setControlMode, setLang, toggleAudio, setMusicVol, setSfxVol,
  setSensitivity, clearSave, updateContinueLink, initChapterGrid
} from './ui/menu.js';
import { bindInputListeners } from './ui/input.js';
import { startMainLoop } from './ui/loop.js';

// Expose handlers used by inline DOM event attributes in index.html
Object.assign(window, {
  startNewGame,
  continueSavedGame,
  restartCurrentChapter,
  returnToMenu,
  openChapters,
  openSettings,
  closeModal,
  togglePause,
  setControlMode,
  setLang,
  toggleAudio,
  setMusicVol,
  setSfxVol,
  setSensitivity,
  clearSave,
  startChapter,
  openCredits,
  finishCreditsToPostCredit,
  openPokerModal,
  pokerAction,
  advanceDialog,
  skipCurrentCutscene,
  qtePointerDown,
  qtePointerUp
});

function boot() {
  initRenderer();
  initTextures();
  initChapterGrid();
  bindInputListeners();
  buildAlleyMap(false);
  updateContinueLink();
  startMainLoop();
}

if (document.readyState === 'complete') boot();
else window.addEventListener('load', boot);
