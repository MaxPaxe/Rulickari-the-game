import { state, keys, inputState, combatState, qteState } from '../engine/state.js';
import { advanceDialog } from '../engine/director.js';
import { handleQteKeyDown, handleQteKeyUp } from '../engine/qte.js';
import { swapWeapon, toggleCoverOrPickup, firePlayerWeapon, startActiveReload, finishActiveReload } from '../engine/combat.js';
import { togglePause } from './menu.js';

export function bindInputListeners() {
  const canvas = state.canvas;

  window.addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
    inputState.mouseDown = false;
    inputState.mobFiring = false;
    qteState.holding = false;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      for (const k in keys) keys[k] = false;
      inputState.mouseDown = false;
    }
  });

  document.addEventListener('pointerlockchange', () => {
    const locked = document.pointerLockElement === canvas;
    document.getElementById('lockPrompt').style.display = (state.gameMode === 'combat' && state.controlMode === 'pc' && !locked) ? 'block' : 'none';
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && (state.gameMode === 'cutscene' || state.gameMode === 'combat')) e.preventDefault();
    keys[e.code] = true;
    if (state.gameMode === 'qte') { handleQteKeyDown(e.key, e.repeat); return; }
    if (e.code === 'Escape' && (state.gameMode === 'combat' || state.gameMode === 'cutscene' || state.gameMode === 'pause')) { togglePause(); return; }
    if (state.gameMode === 'cutscene' && (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter')) { advanceDialog(); return; }
    if (state.gameMode === 'combat') {
      if (e.code === 'KeyR') { combatState.reloadActive ? finishActiveReload(false) : startActiveReload(); }
      if (e.code === 'KeyE') toggleCoverOrPickup();
      if (e.code === 'Tab') { e.preventDefault(); combatState.shoulderSide *= -1; }
      if (e.code === 'Digit1') swapWeapon(0);
      if (e.code === 'Digit2') swapWeapon(1);
      if (e.code === 'Digit3') swapWeapon(2);
    }
  });

  window.addEventListener('keyup', (e) => { keys[e.code] = false; handleQteKeyUp(e.key); });

  window.addEventListener('mousemove', (e) => {
    if (state.gameMode === 'combat' && document.pointerLockElement === canvas) {
      combatState.yaw -= e.movementX * 0.0026 * state.mouseSens;
      combatState.pitch = Math.max(-0.45, Math.min(0.45, combatState.pitch - e.movementY * 0.0022 * state.mouseSens));
    }
  });

  canvas.addEventListener('mousedown', () => {
    if (state.gameMode === 'combat') {
      if (state.controlMode === 'pc' && document.pointerLockElement !== canvas) canvas.requestPointerLock?.();
      else { inputState.mouseDown = true; firePlayerWeapon(); }
    }
  });

  window.addEventListener('mouseup', () => { inputState.mouseDown = false; });

  // Mobile Touch Controls
  const joyZone = document.getElementById('joyZone'), joyKnob = document.getElementById('joyKnob');
  joyZone.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const t = e.touches[0], r = joyZone.getBoundingClientRect();
    const dx = Math.max(-36, Math.min(36, t.clientX - (r.left + r.width / 2)));
    const dy = Math.max(-36, Math.min(36, t.clientY - (r.top + r.height / 2)));
    joyKnob.style.left = (34 + dx) + 'px'; joyKnob.style.top = (34 + dy) + 'px';
    inputState.joyVec.x = dx / 36; inputState.joyVec.y = dy / 36;
  });
  joyZone.addEventListener('touchend', () => {
    joyKnob.style.left = '34px'; joyKnob.style.top = '34px';
    inputState.joyVec = { x: 0, y: 0 };
  });
  document.getElementById('mobFire').addEventListener('touchstart', (e) => { e.preventDefault(); inputState.mobFiring = true; firePlayerWeapon(); });
  document.getElementById('mobFire').addEventListener('touchend', () => { inputState.mobFiring = false; });
  document.getElementById('mobReload').addEventListener('touchstart', (e) => { e.preventDefault(); combatState.reloadActive ? finishActiveReload(false) : startActiveReload(); });
  document.getElementById('mobCover').addEventListener('touchstart', (e) => { e.preventDefault(); toggleCoverOrPickup(); });
  document.getElementById('mobSwap').addEventListener('touchstart', (e) => { e.preventDefault(); swapWeapon((combatState.weaponIdx + 1) % combatState.weapons.length); });
  document.getElementById('mobAction').addEventListener('touchstart', (e) => { e.preventDefault(); toggleCoverOrPickup(); });
  const mlz = document.getElementById('mobLookZone');
  mlz.addEventListener('touchstart', (e) => {
    inputState.lookTouchId = e.changedTouches[0].identifier;
    inputState.lastLookX = e.changedTouches[0].clientX;
    inputState.lastLookY = e.changedTouches[0].clientY;
  });
  mlz.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === inputState.lookTouchId) {
        combatState.yaw -= (t.clientX - inputState.lastLookX) * 0.005 * state.mouseSens;
        combatState.pitch = Math.max(-0.4, Math.min(0.4, combatState.pitch - (t.clientY - inputState.lastLookY) * 0.004 * state.mouseSens));
        inputState.lastLookX = t.clientX;
        inputState.lastLookY = t.clientY;
      }
    }
  });
}
