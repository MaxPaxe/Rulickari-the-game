import { CHAR_META } from '../data/index.js';
import { state, dialogState } from './state.js';
import { schedule, clearScheduledTimers } from './timers.js';
import { playSfx } from './audio.js';
import { setEmotion } from '../characters/character.js';

export function formatDialogHtml(text) {
  return text
    .replace(/(v lese)/gi, '<span class="kw-yellow">$1</span>')
    .replace(/(sebevražda|se-be-vraž-da)/gi, '<span class="kw-red">$1</span>')
    .replace(/(jdu si zavolat|si zavolat)/gi, '<span class="kw-blue">$1</span>');
}

export function drawPortrait(charId, emo = 'neutral') {
  const c = document.getElementById('dialogPortrait');
  const ctx = c.getContext('2d');
  const m = CHAR_META[charId] || CHAR_META.lada;
  ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 80, 80);
  ctx.fillStyle = m.shirt; ctx.fillRect(10, 56, 60, 24);
  ctx.fillStyle = m.skin; ctx.fillRect(22, 16, 36, 40);
  ctx.fillStyle = m.police ? '#111827' : (m.cap || m.hair);
  ctx.fillRect(20, 10, 40, 14);
  // eyes
  if (emo === 'panic' || emo === 'surprised') {
    ctx.fillStyle = '#fff'; ctx.fillRect(28, 29, 10, 10); ctx.fillRect(44, 29, 10, 10);
    ctx.fillStyle = '#111'; ctx.fillRect(31, 32, 4, 4); ctx.fillRect(47, 32, 4, 4);
  } else {
    ctx.fillStyle = '#111'; ctx.fillRect(30, 32, 6, 6); ctx.fillRect(46, 32, 6, 6);
  }
  // mouth
  ctx.fillStyle = '#451a03';
  if (emo === 'angry') ctx.fillRect(30, 48, 20, 5);
  else if (emo === 'panic') ctx.fillRect(34, 46, 12, 8);
  else if (emo === 'smug' || emo === 'sarcastic') ctx.fillRect(34, 47, 16, 3);
  else ctx.fillRect(32, 46, 16, 4);
}

export function transitionTo(tag, title, fn, yellowFlash = false) {
  clearScheduledTimers();
  const tok = ++state.sceneToken;
  const fade = document.getElementById('sceneFade');
  const card = document.getElementById('sceneCard');
  fade.classList.toggle('yellow-flash', yellowFlash);
  document.getElementById('sceneCardTag').textContent = tag;
  document.getElementById('sceneCardTitle').textContent = title;
  fade.classList.add('active'); card.classList.add('show');
  schedule(400, () => {
    fn(tok);
    schedule(320, () => {
      card.classList.remove('show');
      fade.classList.remove('active');
      fade.classList.remove('yellow-flash');
    }, tok);
  }, tok);
}

export function startCutscene(lines, onDone) {
  state.gameMode = 'cutscene';
  document.exitPointerLock?.();
  document.body.classList.add('cinema-mode');
  document.getElementById('hud').classList.remove('active');
  document.getElementById('crosshair').classList.remove('active');
  document.getElementById('bossBarWrap').classList.remove('active');
  document.getElementById('mobileControls').classList.remove('active');
  document.getElementById('lockPrompt').style.display = 'none';
  document.getElementById('skipCutsceneBtn').classList.add('active');
  dialogState.queue = lines;
  dialogState.idx = 0;
  dialogState.doneCb = onDone;
  showDialogLine(0);
}

export function showDialogLine(idx) {
  const line = dialogState.queue[idx];
  if (!line) return finishCutscene();
  dialogState.activeLine = line;
  dialogState.charIdx = 0;
  dialogState.timer = 0;
  const meta = CHAR_META[line.char] || { name: line.speaker || 'NARRÁTOR' };
  const speakerName = line.speaker || meta.name;
  const useBox = line.style === 'box';

  document.getElementById('subtitleBar').classList.toggle('active', !useBox);
  document.getElementById('dialogBox').classList.toggle('active', useBox);
  if (useBox) {
    document.getElementById('dialogSpeaker').textContent = speakerName;
    document.getElementById('dialogText').innerHTML = '';
    drawPortrait(line.char || 'lada', line.emotion || 'neutral');
  } else {
    document.getElementById('subSpeaker').textContent = speakerName;
    document.getElementById('subText').innerHTML = '';
  }

  state.actors.forEach(a => {
    a.isSpeaking = (line.actor && a === line.actor);
    if (line.actor && a === line.actor) {
      setEmotion(a, line.emotion || 'neutral');
      a.gesture = line.gesture || 'idle';
    } else if (line.listener && a === line.listener) {
      setEmotion(a, line.listenerEmotion || 'neutral');
    } else {
      a.gesture = 'idle';
    }
  });

  if (line.cam) {
    dialogState.camFrom.copy(state.camera.position);
    dialogState.camTo.set(line.cam[0], line.cam[1], line.cam[2]);
    dialogState.lookFrom.copy(dialogState.lookTo);
    dialogState.lookTo.set(line.look[0], line.look[1], line.look[2]);
    dialogState.fovFrom = state.camera.fov;
    dialogState.fovTo = line.fov || 52;
    dialogState.camLerp = line.cut ? 1 : 0;
    if (line.cut) {
      state.camera.position.copy(dialogState.camTo);
      state.camera.fov = dialogState.fovTo;
      state.camera.updateProjectionMatrix();
    }
  }
  if (line.sfx) playSfx(line.sfx);
  if (line.onStart) line.onStart();
}

export function advanceDialog() {
  if (state.gameMode !== 'cutscene' || performance.now() < state.dialogGuardUntil) return;
  const line = dialogState.queue[dialogState.idx];
  if (!line) return;
  const targetEl = line.style === 'box' ? document.getElementById('dialogText') : document.getElementById('subText');
  if (dialogState.charIdx < line.text.length) {
    dialogState.charIdx = line.text.length;
    targetEl.innerHTML = formatDialogHtml(line.text);
    return;
  }
  dialogState.idx++;
  if (dialogState.idx < dialogState.queue.length) showDialogLine(dialogState.idx);
  else finishCutscene();
}

export function skipCurrentCutscene() {
  if (state.gameMode !== 'cutscene') return;
  clearScheduledTimers();
  finishCutscene();
}

export function finishCutscene() {
  document.getElementById('subtitleBar').classList.remove('active');
  document.getElementById('dialogBox').classList.remove('active');
  document.getElementById('skipCutsceneBtn').classList.remove('active');
  document.body.classList.remove('cinema-mode');
  state.actors.forEach(a => { a.isSpeaking = false; a.gesture = 'idle'; });
  const cb = dialogState.doneCb;
  dialogState.doneCb = null;
  dialogState.activeLine = null;
  if (cb) cb();
}
