import * as THREE from 'three';
import { CHAR_META, LETHAL_WEAPONS, NONLETHAL_WEAPONS } from '../data/index.js';
import { state, combatState, bossAI } from './state.js';
import { schedule } from './timers.js';
import { cutMusicHard, playMusic, playSfx } from './audio.js';
import { raycastObstacles } from './physics.js';
import { spawnParticles, spawnTracer } from './fx.js';
import { showToast } from './toast.js';
import { resetTransientState, startQteSequence } from './qte.js';
import { createCharacter } from '../characters/character.js';

export function startCombat(cfg) {
  resetTransientState();
  state.gameMode = 'combat';
  document.body.classList.remove('cinema-mode');
  document.getElementById('subtitleBar').classList.remove('active');
  document.getElementById('dialogBox').classList.remove('active');
  document.getElementById('skipCutsceneBtn').classList.remove('active');
  document.getElementById('hud').classList.add('active');
  document.getElementById('crosshair').classList.add('active');
  document.getElementById('bossBarWrap').classList.add('active');
  document.getElementById('bossBarWrap').classList.remove('telegraph');
  if (state.controlMode === 'mobile') document.getElementById('mobileControls').classList.add('active');

  combatState.hp = 100; combatState.shield = 25; combatState.shieldDelay = 0;
  combatState.nonLethal = !!cfg.nonLethal;
  const src = combatState.nonLethal ? NONLETHAL_WEAPONS : LETHAL_WEAPONS;
  combatState.weapons = src.map(w => ({ ...w, ammo: w.mag, reserve: w.maxRes }));
  combatState.weaponIdx = 0; combatState.bonusShot = false; combatState.jamTriggered = false;
  combatState.inCover = false; combatState.coverObs = null; combatState.peeking = false;
  combatState.vel.set(0, 0, 0); combatState.yaw = Math.PI; combatState.pitch = 0.06;
  combatState.onWin = cfg.onWin;
  Object.assign(bossAI, { state: 'inCover', timer: 1.2, telegraphTimer: 0, fireCooldown: 1.3, moveTarget: null });

  state.player = createCharacter(cfg.playerId, cfg.pPos[0], cfg.pPos[1]);
  state.player.gunGroup.visible = true;
  state.boss = createCharacter(cfg.bossId, cfg.bPos[0], cfg.bPos[1]);
  state.boss.hp = cfg.bossHp; state.boss.maxHp = cfg.bossHp; state.boss.gunGroup.visible = true;
  state.ally = cfg.allyId ? createCharacter(cfg.allyId, cfg.pPos[0] - 2.2, cfg.pPos[1] + 0.8) : null;
  if (state.ally) state.ally.gunGroup.visible = true;

  document.getElementById('hudCharName').textContent = CHAR_META[cfg.playerId].name;
  document.getElementById('bossName').textContent = cfg.bossLabel;
  document.getElementById('bossFill').classList.toggle('resist', combatState.nonLethal);
  document.getElementById('objectiveBox').textContent = cfg.objective;
  updateHud();
  playMusic('metal');
  if (state.controlMode === 'pc') state.canvas.requestPointerLock?.();
}

export function updateHud() {
  document.getElementById('hpFill').style.width = Math.max(0, combatState.hp) + '%';
  document.getElementById('shieldFill').style.width = (combatState.shield / 25 * 100) + '%';
  document.getElementById('shieldText').textContent = Math.round(combatState.shield);
  if (state.boss) {
    document.getElementById('bossFill').style.width = Math.max(0, state.boss.hp / state.boss.maxHp * 100) + '%';
    document.getElementById('bossHpNum').textContent = Math.ceil(Math.max(0, state.boss.hp));
  }
  const w = combatState.weapons[combatState.weaponIdx];
  if (w) {
    document.getElementById('weaponName').textContent = w.name;
    document.getElementById('ammoText').textContent = `${w.ammo} / ${w.reserve}`;
    document.getElementById('bonusBadge').style.display = combatState.bonusShot ? 'block' : 'none';
  }
  const slots = document.getElementById('weaponSlots');
  slots.innerHTML = combatState.weapons.map((wp, i) =>
    `<div class="w-slot ${i === combatState.weaponIdx ? 'active' : ''}">[${i + 1}] ${wp.name.split(' ')[0]}<br>${wp.ammo}/${wp.reserve}</div>`
  ).join('');
}

export function swapWeapon(idx) {
  if (state.gameMode !== 'combat' || idx < 0 || idx >= combatState.weapons.length || idx === combatState.weaponIdx) return;
  combatState.reloadActive = false; combatState.reloadFumbleTimer = 0;
  document.getElementById('reloadBar').classList.remove('active');
  combatState.weaponIdx = idx;
  combatState.bonusShot = false;
  playSfx('click');
  updateHud();
}

export function findNearestCover() {
  if (!state.player) return null;
  let best = null, bestD = 2.15;
  for (const o of state.obstacles) {
    if (!o.active) continue;
    const cx = Math.max(o.minX, Math.min(state.player.root.position.x, o.maxX));
    const cz = Math.max(o.minZ, Math.min(state.player.root.position.z, o.maxZ));
    const d = Math.hypot(state.player.root.position.x - cx, state.player.root.position.z - cz);
    if (d < bestD) { bestD = d; best = o; }
  }
  return best;
}

export function toggleCoverOrPickup() {
  if (state.gameMode !== 'combat' || !state.player) return;
  // Prioritize nearby Radegast 12 pickup
  for (const p of state.pickups) {
    if (p.active && p.mesh.position.distanceTo(state.player.root.position) < 1.8) {
      p.active = false; p.mesh.visible = false;
      combatState.hp = Math.min(100, combatState.hp + 35);
      combatState.weapons.forEach(w => w.reserve = Math.min(w.maxRes + 12, w.reserve + 12));
      playSfx('clink'); showToast('RADEGAST 12 (+35 HP, +12 NÁBOJŮ)');
      updateHud(); return;
    }
  }
  if (combatState.inCover) {
    combatState.inCover = false; combatState.coverObs = null; combatState.peeking = false;
    state.player.pose = 'idle';
  } else {
    const cov = findNearestCover();
    if (cov) {
      combatState.inCover = true; combatState.coverObs = cov; state.player.pose = 'crouchCover';
      playSfx('step');
    }
  }
}

export function firePlayerWeapon() {
  if (state.gameMode !== 'combat' || combatState.reloadActive || combatState.fireCooldown > 0) return;
  const w = combatState.weapons[combatState.weaponIdx];
  if (!w) return;
  if (w.ammo <= 0) { startActiveReload(); return; }
  w.ammo--;
  combatState.fireCooldown = w.rate;
  combatState.camKick = Math.min(0.12, combatState.camKick + 0.04);
  combatState.crosshairSpread = Math.min(12, combatState.crosshairSpread + 5);
  combatState.peeking = combatState.inCover;
  playSfx(state.currentChapter === 5 ? 'silenced' : w.sfx);

  const bonusMult = combatState.bonusShot ? 1.4 : 1.0;
  combatState.bonusShot = false;
  updateHud();

  const mPos = new THREE.Vector3();
  state.player.muzzleMount.getWorldPosition(mPos);
  spawnParticles(mPos, 0xfde047, 4, 2.2);

  for (let p = 0; p < w.pellets; p++) {
    const dir = new THREE.Vector3(); state.camera.getWorldDirection(dir);
    dir.x += (Math.random() - 0.5) * w.spread; dir.y += (Math.random() - 0.5) * w.spread; dir.normalize();
    const hit = raycastObstacles(state.camera.position, dir, 60);
    const endPt = state.camera.position.clone().addScaledVector(dir, hit.dist);
    if (p === 0) spawnTracer(mPos, endPt, combatState.nonLethal ? 0x38bdf8 : 0xfde047);

    if (hit.obs && hit.obs.destructible) {
      hit.obs.hp -= w.dmg * bonusMult;
      spawnParticles(endPt, 0xd97706, 5, 3);
      if (hit.obs.hp <= 0) {
        hit.obs.active = false; hit.obs.mesh.visible = false;
        if (combatState.coverObs === hit.obs) { combatState.inCover = false; combatState.coverObs = null; state.player.pose = 'idle'; }
        playSfx(hit.obs.explosive ? 'explosion' : 'crate');
        if (hit.obs.explosive) {
          state.hitstopTimer = 0.04;
          spawnParticles(hit.obs.mesh.position, 0xf97316, 18, 6);
          showToast('VÝBUCH PB LÁHVE!');
          if (state.boss && state.boss.root.position.distanceTo(hit.obs.mesh.position) < 6.5) {
            state.boss.hp -= 60; state.boss.hitFlash = 0.35;
          }
        }
      }
    }

    if (state.boss && state.boss.hp > 0) {
      const bCenter = state.boss.root.position.clone().add(new THREE.Vector3(0, 1.15, 0));
      const bHead = state.boss.root.position.clone().add(new THREE.Vector3(0, 1.72, 0));
      const dist = bCenter.distanceTo(state.camera.position);
      if (dist < hit.dist + 0.65) {
        const toB = bCenter.clone().sub(state.camera.position).normalize();
        const toH = bHead.clone().sub(state.camera.position).normalize();
        const isHead = dir.angleTo(toH) < 0.045;
        if (isHead || dir.angleTo(toB) < 0.088) {
          const dmg = w.dmg * bonusMult * (isHead && !combatState.nonLethal ? 1.8 : 1.0);
          state.boss.hp -= dmg; state.boss.hitFlash = 0.25;
          spawnParticles(bCenter, combatState.nonLethal ? 0x38bdf8 : 0xef4444, 6, 3.2);
          const hm = document.getElementById('hitMarker');
          hm.style.setProperty('--hm-col', combatState.nonLethal ? '#38bdf8' : (isHead || bonusMult > 1 ? '#fde047' : '#ef4444'));
          hm.classList.add('show');
          schedule(90, () => hm.classList.remove('show'));
          updateHud();

          // Chapter 7 scripted 3x dry-fire jam!
          if (state.currentChapter === 7 && state.boss.hp <= 65 && !combatState.jamTriggered) {
            combatState.jamTriggered = true;
            cutMusicHard();
            const tok = state.sceneToken;
            showToast('ZÁSEK!');
            schedule(260, () => playSfx('click'), tok);
            schedule(660, () => playSfx('click'), tok);
            schedule(1060, () => playSfx('click'), tok);
            schedule(1350, () => {
              startQteSequence([
                { type: 'seq', title: 'SKOČ PRO SPADLOU ZBRAŇ', keys: ['A', 'D', 'W'], time: 6, failMsg: 'Láďa tě minul o vlas!' },
                { type: 'mash', title: 'VYSTŘEL NA LÁĎU', key: 'E', target: 6, time: 5, failMsg: 'Střelil jsi pozdě, ale trefil!' }
              ], () => {
                playSfx('shot'); state.hitstopTimer = 0.045; state.boss.hp = 0;
                const cb = combatState.onWin; combatState.onWin = null; if (cb) cb();
              });
            }, tok);
            return;
          }

          if (state.boss.hp <= 0) {
            state.boss.hp = 0; state.hitstopTimer = 0.04;
            const cb = combatState.onWin; combatState.onWin = null;
            if (cb) cb();
            return;
          }
        }
      }
    }
  }
}

export function startActiveReload() {
  const w = combatState.weapons[combatState.weaponIdx];
  if (!w || combatState.reloadActive || w.ammo >= w.mag || w.reserve <= 0) return;
  combatState.reloadActive = true;
  combatState.reloadPos = 0;
  combatState.reloadFumbleTimer = 0;
  document.getElementById('reloadBar').classList.add('active');
  playSfx('click');
}

export function finishActiveReload(forceNormal = false) {
  const w = combatState.weapons[combatState.weaponIdx];
  if (!w) return;
  if (!forceNormal && combatState.reloadPos < 0.32) {
    playSfx('click'); return; // locked start zone prevents R-spam exploit
  }
  const perf = !forceNormal && combatState.reloadPos >= 0.56 && combatState.reloadPos <= 0.76;
  const fumble = !forceNormal && !perf;
  if (fumble) {
    playSfx('fumble');
    showToast('ZASEKNUTÍ PŘEBITÍ');
    combatState.reloadFumbleTimer = 1.1;
    combatState.reloadPos = 0.99;
    return;
  }
  const need = w.mag - w.ammo;
  const take = Math.min(need, w.reserve);
  w.ammo += take; w.reserve -= take;
  combatState.reloadActive = false;
  document.getElementById('reloadBar').classList.remove('active');
  if (perf) { combatState.bonusShot = true; playSfx('chime'); showToast('PERFEKTNÍ PŘEBITÍ (+40% DMG)'); }
  updateHud();
}
