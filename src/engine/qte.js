import { state, keys, inputState, combatState, qteState } from './state.js';
import { playSfx } from './audio.js';
import { showToast } from './toast.js';

export function resetTransientState() {
  for (const k in keys) keys[k] = false;
  inputState.mouseDown = false;
  inputState.mobFiring = false;
  qteState.holding = false;
  inputState.joyVec = { x: 0, y: 0 };
  combatState.reloadActive = false;
  combatState.reloadFumbleTimer = 0;
  state.hitstopTimer = 0;
  document.getElementById('reloadBar').classList.remove('active');
  document.getElementById('qteOverlay').classList.remove('active');
  document.getElementById('hitMarker').classList.remove('show');
  document.getElementById('damageVignette').style.opacity = '0';
}

export function startQteSequence(steps, onDone) {
  resetTransientState();
  state.gameMode = 'qte';
  document.exitPointerLock?.();
  qteState.steps = steps;
  qteState.idx = 0;
  qteState.onDone = onDone;
  document.getElementById('qteOverlay').classList.add('active');
  setupQteStep();
}

export function setupQteStep() {
  const s = qteState.steps[qteState.idx];
  if (!s) {
    document.getElementById('qteOverlay').classList.remove('active');
    state.dialogGuardUntil = performance.now() + 450;
    const cb = qteState.onDone;
    qteState.onDone = null;
    if (cb) cb();
    return;
  }
  qteState.timer = s.time || 6;
  qteState.val = 0;
  qteState.seqPos = 0;
  qteState.holding = false;
  qteState.retries = 1;
  document.getElementById('qteStepTag').textContent = `QTE ${qteState.idx + 1}/${qteState.steps.length}`;
  document.getElementById('qteTitle').textContent = s.title;
  document.getElementById('qteKeyBadge').textContent = s.type === 'seq' ? s.keys.join(' → ') : `[${s.key}]`;
  document.getElementById('qteTimingZone').style.display = s.type === 'timing' ? 'block' : 'none';
  document.getElementById('qteTimingCursor').style.display = s.type === 'timing' ? 'block' : 'none';
  document.getElementById('qteProgress').style.width = '0%';
}

export function handleQteKeyDown(k, isRepeat = false) {
  if (state.gameMode !== 'qte' || isRepeat) return;
  if (k === ' ') return; // NEVER Space
  const s = qteState.steps[qteState.idx]; if (!s) return;
  const ku = k.toUpperCase();
  if (s.type === 'mash' && ku === s.key) {
    qteState.val++; playSfx('click');
    document.getElementById('qteProgress').style.width = Math.min(100, qteState.val / s.target * 100) + '%';
    if (qteState.val >= s.target) { playSfx('chime'); qteState.idx++; setupQteStep(); }
  } else if (s.type === 'timing' && ku === s.key) {
    if (qteState.val >= 0.52 && qteState.val <= 0.8) { playSfx('chime'); qteState.idx++; setupQteStep(); }
    else { playSfx('buzzer'); showToast('MIMO ZÓNU!'); }
  } else if (s.type === 'seq' && ku === s.keys[qteState.seqPos]) {
    qteState.seqPos++; playSfx('click');
    document.getElementById('qteProgress').style.width = (qteState.seqPos / s.keys.length * 100) + '%';
    if (qteState.seqPos >= s.keys.length) { playSfx('chime'); qteState.idx++; setupQteStep(); }
  } else if (s.type === 'hold' && ku === s.key) {
    qteState.holding = true;
  }
}

export function handleQteKeyUp(k) {
  const s = qteState.steps[qteState.idx];
  if (s && s.type === 'hold' && k.toUpperCase() === s.key) qteState.holding = false;
}

export function qtePointerDown(e) {
  if (e) e.preventDefault();
  const s = qteState.steps[qteState.idx]; if (!s) return;
  if (s.type === 'hold') qteState.holding = true;
  else if (s.type === 'seq') handleQteKeyDown(s.keys[qteState.seqPos], false);
  else handleQteKeyDown(s.key, false);
}

export function qtePointerUp() {
  qteState.holding = false;
}
