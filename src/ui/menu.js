import { SAVE_KEY, I18N, CHAPTERS } from '../data/index.js';
import { state } from '../engine/state.js';
import { clearScheduledTimers } from '../engine/timers.js';
import { ensureAudio, playMusic, setMasterAudioEnabled, updateMusicGain, updateSfxGain } from '../engine/audio.js';
import { resetTransientState } from '../engine/qte.js';
import { showToast } from '../engine/toast.js';
import { buildAlleyMap } from '../maps/alley.js';
import { startChapter } from '../chapters/index.js';

export function startNewGame() {
  ensureAudio();
  startChapter(0);
}

export function continueSavedGame() {
  ensureAudio();
  try { startChapter(parseInt(localStorage.getItem(SAVE_KEY) || '0', 10)); }
  catch (e) { startChapter(0); }
}

export function restartCurrentChapter() {
  startChapter(state.currentChapter);
}

export function returnToMenu() {
  clearScheduledTimers();
  resetTransientState();
  state.gameMode = 'menu';
  document.exitPointerLock?.();
  ['hud', 'crosshair', 'bossBarWrap', 'dialogBox', 'subtitleBar', 'skipCutsceneBtn', 'mobileControls'].forEach(id => {
    document.getElementById(id).classList.remove('active');
  });
  document.getElementById('lockPrompt').style.display = 'none';
  document.body.classList.remove('cinema-mode');
  closeModal('pauseModal');
  document.getElementById('mainMenu').classList.remove('hidden');
  buildAlleyMap(false);
  playMusic('none');
  updateContinueLink();
}

export function openChapters() { document.getElementById('chaptersModal').classList.add('open'); }
export function openSettings() { document.getElementById('settingsModal').classList.add('open'); }
export function closeModal(id) { document.getElementById(id).classList.remove('open'); }

export function togglePause() {
  if (state.gameMode === 'combat' || state.gameMode === 'cutscene' || state.gameMode === 'qte') {
    state.prevActiveMode = state.gameMode;
    state.gameMode = 'pause';
    document.exitPointerLock?.();
    document.getElementById('pauseModal').classList.add('open');
  } else if (state.gameMode === 'pause') {
    state.gameMode = state.prevActiveMode;
    document.getElementById('pauseModal').classList.remove('open');
    if (state.gameMode === 'combat' && state.controlMode === 'pc') state.canvas.requestPointerLock?.();
  }
}

export function setControlMode(m) {
  state.controlMode = m;
  document.getElementById('ctrlPcBtn').classList.toggle('active', m === 'pc');
  document.getElementById('ctrlMobBtn').classList.toggle('active', m === 'mobile');
}

export function setLang(l) {
  state.lang = l;
  document.getElementById('langCsBtn').classList.toggle('active', l === 'cs');
  document.getElementById('langEnBtn').classList.toggle('active', l === 'en');
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (I18N[l][el.dataset.i18n]) el.textContent = I18N[l][el.dataset.i18n];
  });
}

export function toggleAudio() {
  state.audioEnabled = !state.audioEnabled;
  const b = document.getElementById('audioToggleBtn');
  b.textContent = state.audioEnabled ? 'ZAPNUTO' : 'VYPNUTO';
  b.classList.toggle('active', state.audioEnabled);
  setMasterAudioEnabled(state.audioEnabled);
}

export function setMusicVol(v) {
  state.musicVol = parseFloat(v);
  updateMusicGain(state.musicVol);
}

export function setSfxVol(v) {
  state.sfxVol = parseFloat(v);
  updateSfxGain(state.sfxVol);
}

export function setSensitivity(v) {
  state.mouseSens = parseFloat(v);
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  updateContinueLink();
  showToast('Uložený postup smazán');
}

export function updateContinueLink() {
  let v = null;
  try { v = localStorage.getItem(SAVE_KEY); } catch (e) {}
  document.getElementById('continueLink').style.display = v !== null ? 'block' : 'none';
}

export function initChapterGrid() {
  const g = document.getElementById('chapterGrid');
  CHAPTERS.forEach(c => {
    const b = document.createElement('button');
    b.className = 'chap-item';
    b.innerHTML = `<div class="chap-num">${c.tag}</div><div class="chap-name">${c.name}</div><div class="chap-sub">${c.sub}</div>`;
    b.onclick = () => startChapter(c.id);
    g.appendChild(b);
  });
}
