import * as THREE from 'three';
import { state, TEX, keys, inputState, dialogState, combatState, bossAI, qteState } from '../engine/state.js';
import { schedule } from '../engine/timers.js';
import { playBeep, playSfx } from '../engine/audio.js';
import { clampCharToGround, resolveCircleObstacleCollisions, raycastObstacles } from '../engine/physics.js';
import { spawnTracer } from '../engine/fx.js';
import { showToast } from '../engine/toast.js';
import { formatDialogHtml } from '../engine/director.js';
import { setupQteStep } from '../engine/qte.js';
import { updateHud, firePlayerWeapon, finishActiveReload } from '../engine/combat.js';
import { setActorProp } from '../characters/props.js';
import { updateActorAnim } from '../characters/character.js';

let lastTime = 0;

export function startMainLoop() {
  lastTime = performance.now();
  requestAnimationFrame(animate);
}

export function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (state.gameMode === 'pause') { state.renderer.render(state.scene, state.camera); return; }
  if (state.hitstopTimer > 0) { state.hitstopTimer -= rawDt; state.renderer.render(state.scene, state.camera); return; }
  const dt = rawDt;

  if (TEX.water) TEX.water.offset.y += dt * 0.35;
  if (state.trainMesh && state.trainMesh.position.x < 12) state.trainMesh.position.x += dt * 6.5;
  if (state.lampLight) state.lampLight.intensity = 1.55 + Math.sin(now * 0.031) * 0.08;
  if (state.dustPoints) state.dustPoints.rotation.y += dt * 0.02;

  // Prop arc handoffs
  for (let i = state.propAnims.length - 1; i >= 0; i--) {
    const p = state.propAnims[i]; p.t += dt / p.dur;
    if (p.t >= 1) {
      state.worldGroup.remove(p.mesh);
      setActorProp(p.toActor, p.type);
      p.toActor.gesture = 'idle';
      state.propAnims.splice(i, 1);
    } else {
      p.mesh.position.lerpVectors(p.start, p.end, p.t);
      p.mesh.position.y += Math.sin(p.t * Math.PI) * p.arc;
    }
  }

  // Particles & tracers
  for (let i = state.fxParticles.length - 1; i >= 0; i--) {
    const f = state.fxParticles[i]; f.life -= dt;
    f.vel.y -= 9.8 * dt;
    f.mesh.position.addScaledVector(f.vel, dt);
    if (f.life <= 0) { state.worldGroup.remove(f.mesh); state.fxParticles.splice(i, 1); }
  }
  for (let i = state.tracerLines.length - 1; i >= 0; i--) {
    const tr = state.tracerLines[i]; tr.life -= dt;
    tr.line.material.opacity = Math.max(0, tr.life / 0.09);
    if (tr.life <= 0) { state.worldGroup.remove(tr.line); tr.line.geometry.dispose(); state.tracerLines.splice(i, 1); }
  }

  state.actors.forEach(a => updateActorAnim(a, dt));

  if (state.gameMode === 'menu') {
    const t = now * 0.00018;
    state.camera.position.set(Math.sin(t) * 14, 5.2, 16.5 + Math.cos(t) * 2.5);
    state.camera.lookAt(0, 2.2, -12);
  } else if (state.gameMode === 'cutscene') {
    const line = dialogState.queue[dialogState.idx];
    if (line && dialogState.charIdx < line.text.length) {
      dialogState.timer += dt;
      if (dialogState.timer >= 0.025) {
        dialogState.timer = 0; dialogState.charIdx++;
        const el = line.style === 'box' ? document.getElementById('dialogText') : document.getElementById('subText');
        el.innerHTML = formatDialogHtml(line.text.slice(0, dialogState.charIdx));
        if (dialogState.charIdx % 2 === 0) playBeep(line.char);
      }
    }
    if (dialogState.activeLine && dialogState.activeLine.camEnd && dialogState.camLerp >= 1) {
      state.camera.position.lerp(new THREE.Vector3(...dialogState.activeLine.camEnd), dt * 0.65);
    } else if (dialogState.camLerp < 1) {
      dialogState.camLerp = Math.min(1, dialogState.camLerp + dt * 1.4);
      const ease = 1 - Math.pow(1 - dialogState.camLerp, 3);
      state.camera.position.lerpVectors(dialogState.camFrom, dialogState.camTo, ease);
      state.camera.fov = THREE.MathUtils.lerp(dialogState.fovFrom, dialogState.fovTo, ease);
      state.camera.updateProjectionMatrix();
    }
    state.camera.lookAt(dialogState.lookTo);
  } else if (state.gameMode === 'qte') {
    const s = qteState.steps[qteState.idx];
    if (s) {
      qteState.timer -= dt;
      document.getElementById('qteTimer').textContent = `Čas: ${Math.max(0, qteState.timer).toFixed(1)} s`;
      if (s.type === 'timing') {
        qteState.val = (qteState.val + dt * 0.95) % 1;
        document.getElementById('qteTimingCursor').style.left = (qteState.val * 98) + '%';
      } else if (s.type === 'hold' && qteState.holding) {
        qteState.val += dt;
        document.getElementById('qteProgress').style.width = Math.min(100, qteState.val / s.duration * 100) + '%';
        if (qteState.val >= s.duration) { playSfx('chime'); qteState.idx++; setupQteStep(); }
      }
      if (qteState.timer <= 0) {
        if (qteState.retries > 0) { qteState.retries--; qteState.timer = s.time || 5; playSfx('buzzer'); showToast('ZKUS ZNOVU!'); }
        else { playSfx('buzzer'); if (s.failMsg) showToast(s.failMsg); qteState.idx++; setupQteStep(); }
      }
    }
  } else if (state.gameMode === 'combat' && state.player) {
    combatState.fireCooldown = Math.max(0, combatState.fireCooldown - dt);
    combatState.camKick = Math.max(0, combatState.camKick - dt * 0.25);
    combatState.crosshairSpread = Math.max(0, combatState.crosshairSpread - dt * 28);

    const wCur = combatState.weapons[combatState.weaponIdx];
    if ((inputState.mouseDown || inputState.mobFiring) && wCur && wCur.auto) firePlayerWeapon();

    if (combatState.reloadActive) {
      if (combatState.reloadFumbleTimer > 0) {
        combatState.reloadFumbleTimer -= dt;
        if (combatState.reloadFumbleTimer <= 0) finishActiveReload(true);
      } else {
        combatState.reloadPos += dt / (wCur ? wCur.reload : 1.4);
        document.getElementById('reloadCursor').style.left = Math.min(100, combatState.reloadPos * 100) + '%';
        if (combatState.reloadPos >= 1) finishActiveReload(true);
      }
    }

    // Normalized diagonal movement with smooth accel/decel
    let inFwd = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0) - inputState.joyVec.y;
    let inStr = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0) + inputState.joyVec.x;
    const len = Math.hypot(inFwd, inStr);
    if (len > 1) { inFwd /= len; inStr /= len; }
    const sprinting = !!(keys['ShiftLeft'] || keys['ShiftRight']) && !combatState.inCover && len > 0.1;
    const maxSpd = combatState.inCover ? 3.1 : (sprinting ? 7.8 : 5.4);

    const fVec = new THREE.Vector3(Math.sin(combatState.yaw), 0, Math.cos(combatState.yaw));
    const rVec = new THREE.Vector3(-Math.cos(combatState.yaw), 0, Math.sin(combatState.yaw));
    const wantVel = fVec.clone().multiplyScalar(inFwd * maxSpd).addScaledVector(rVec, inStr * maxSpd);
    combatState.vel.lerp(wantVel, Math.min(1, dt * (len > 0.05 ? 14 : 12)));
    state.player.root.position.addScaledVector(combatState.vel, dt);
    resolveCircleObstacleCollisions(state.player.root.position, 0.45);
    clampCharToGround(state.player);
    state.player.root.rotation.y = combatState.yaw;

    if (combatState.inCover && (!combatState.coverObs || !combatState.coverObs.active || sprinting)) {
      combatState.inCover = false; combatState.coverObs = null; state.player.pose = 'idle';
    }
    combatState.peeking = combatState.inCover && !!(keys['KeyQ'] || inputState.mouseDown || inputState.mobFiring);

    const pill = document.getElementById('statusPill');
    if (combatState.peeking) { pill.textContent = '[VYKUK]'; pill.classList.add('show'); }
    else if (combatState.inCover) { pill.textContent = '[KRYT]'; pill.classList.add('show'); }
    else if (sprinting) { pill.textContent = '[SPRINT]'; pill.classList.add('show'); }
    else pill.classList.remove('show');

    // Crosshair spread update
    const sp = combatState.crosshairSpread + (len > 0.1 ? 3 : 0);
    document.querySelector('#crosshair .ch-top').style.transform = `translateY(${-sp}px)`;
    document.querySelector('#crosshair .ch-bot').style.transform = `translateY(${sp}px)`;
    document.querySelector('#crosshair .ch-left').style.transform = `translateX(${-sp}px)`;
    document.querySelector('#crosshair .ch-right').style.transform = `translateX(${sp}px)`;

    // Over-shoulder camera with wall collision pull-in
    state.camera.fov = THREE.MathUtils.lerp(state.camera.fov, sprinting ? 60 : 55, Math.min(1, dt * 8));
    state.camera.updateProjectionMatrix();
    const bob = len > 0.1 ? Math.sin(now * 0.014) * 0.04 : 0;
    const shoulder = 0.85 * combatState.shoulderSide;
    const idealOff = fVec.clone().multiplyScalar(-3.7).add(rVec.clone().multiplyScalar(shoulder));
    idealOff.y = (combatState.inCover && !combatState.peeking ? 1.65 : 2.05) + bob;
    const camHit = raycastObstacles(state.player.root.position.clone().add(new THREE.Vector3(0, 1.5, 0)), idealOff.clone().normalize(), idealOff.length());
    state.camera.position.copy(state.player.root.position).add(idealOff.setLength(Math.max(1.2, camHit.dist - 0.2)));
    const lookT = state.player.root.position.clone().add(fVec.clone().multiplyScalar(12));
    lookT.y = state.player.root.position.y + 1.35 + Math.sin(combatState.pitch + combatState.camKick) * 6;
    state.camera.lookAt(lookT);

    // Shield regen
    combatState.shieldDelay += dt;
    if (combatState.shieldDelay > 3.5 && combatState.shield < 25) {
      combatState.shield = Math.min(25, combatState.shield + dt * 8);
      updateHud();
    }

    // Active Ally Max in Ch.1
    if (state.ally && state.boss && state.boss.hp > 0) {
      state.ally.lookAtTarget = state.boss.root.position;
      if (Math.random() < dt * 0.45) {
        const ao = state.ally.root.position.clone().add(new THREE.Vector3(0, 1.3, 0));
        spawnTracer(ao, state.boss.root.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 1.1, 0)), 0xfef08a);
      }
    }

    // Boss AI FSM with telegraph
    if (state.boss && state.boss.hp > 0 && !combatState.jamTriggered) {
      state.boss.lookAtTarget = state.player.root.position;
      bossAI.fireCooldown -= dt;
      if (bossAI.state === 'telegraph') {
        bossAI.telegraphTimer -= dt;
        document.getElementById('bossBarWrap').classList.add('telegraph');
        if (bossAI.telegraphTimer <= 0) {
          document.getElementById('bossBarWrap').classList.remove('telegraph');
          bossAI.state = 'inCover'; bossAI.fireCooldown = 1.6 + Math.random() * 0.7;
          playSfx('shot');
          const bO = state.boss.root.position.clone().add(new THREE.Vector3(0, 1.25, 0));
          const bD = state.player.root.position.clone().add(new THREE.Vector3(0, 1.1, 0)).sub(bO).normalize();
          const pDist = bO.distanceTo(state.player.root.position);
          const blk = raycastObstacles(bO, bD, pDist);
          spawnTracer(bO, bO.clone().addScaledVector(bD, blk.dist), 0xf87171);
          if (blk.dist >= pDist - 0.5 && Math.random() < 0.62) {
            const rawDmg = combatState.inCover && !combatState.peeking ? 4 : 12;
            combatState.shieldDelay = 0;
            if (combatState.shield > 0) combatState.shield = Math.max(0, combatState.shield - rawDmg);
            else combatState.hp -= rawDmg;
            const vig = document.getElementById('damageVignette'); vig.style.opacity = '0.85';
            schedule(140, () => { vig.style.opacity = '0'; });
            updateHud();
            if (combatState.hp <= 0) {
              showToast('OBNOVENÍ V KRYTU (∞ ŽIVOTŮ)');
              combatState.hp = 100; combatState.shield = 25; updateHud();
            }
          }
        }
      } else if (bossAI.fireCooldown <= 0) {
        bossAI.state = 'telegraph'; bossAI.telegraphTimer = 0.52;
      }
    }
  }

  state.renderer.render(state.scene, state.camera);
}
