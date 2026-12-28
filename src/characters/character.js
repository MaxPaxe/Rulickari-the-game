import * as THREE from 'three';
import { CHAR_META } from '../data/index.js';
import { state } from '../engine/state.js';
import { makeCanvasTex } from '../engine/textures.js';
import { getGroundY, clampCharToGround } from '../engine/physics.js';

export function createCharacter(charId, x = 0, z = 0) {
  const m = CHAR_META[charId] || CHAR_META.stepan;
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: m.skin, roughness: 0.65 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: m.shirt, roughness: 0.78 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: m.pants, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
  const hairMat = new THREE.MeshStandardMaterial({ color: m.hair, roughness: 0.75 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.5 });

  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.96, 0);
  bodyPivot.add(pelvis);

  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.14, 0, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.48, 10), pantsMat);
    thigh.position.y = -0.24; thigh.castShadow = true; hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.set(0, -0.48, 0); hip.add(knee);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.44, 10), pantsMat);
    shin.position.y = -0.22; shin.castShadow = true; knee.add(shin);
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), shoeMat);
    shoe.position.set(0, -0.44, 0.04); shoe.castShadow = true; knee.add(shoe);
    pelvis.add(hip);
    return { hip, knee };
  }
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.26), shirtMat);
  torso.position.set(0, 0.30, 0); torso.castShadow = true; pelvis.add(torso);

  if (m.logo) {
    const lt = makeCanvasTex(128, 32, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(m.logo, w / 2, 23);
    });
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.08), new THREE.MeshBasicMaterial({ map: lt, transparent: true }));
    lp.position.set(0, 0.42, 0.135); pelvis.add(lp);
  }

  function makeArm(side) {
    const sh = new THREE.Group();
    sh.position.set(side * 0.29, 0.52, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.28, 10), shirtMat);
    upper.position.y = -0.14; upper.castShadow = true; sh.add(upper);
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.27, 0); sh.add(elbow);
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.24, 10), shirtMat);
    fore.position.y = -0.12; fore.castShadow = true; elbow.add(fore);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), m.gloves ? gloveMat : skinMat);
    hand.position.y = -0.26; elbow.add(hand);
    const mount = new THREE.Group();
    mount.position.set(0, -0.28, 0.06); elbow.add(mount);
    pelvis.add(sh);
    return { sh, elbow, mount };
  }
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.62, 0);
  pelvis.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16), skinMat);
  head.position.y = 0.14; head.castShadow = true; headPivot.add(head);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.045, 0.05), skinMat);
  nose.position.set(0, 0.12, 0.165); headPivot.add(nose);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 0.17; headPivot.add(hair);

  if (m.longHair) {
    const bh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.16), hairMat);
    bh.position.set(0, -0.02, -0.08); headPivot.add(bh);
  }
  if (m.cap || m.police) {
    const cm = new THREE.MeshStandardMaterial({ color: m.police ? 0x111827 : m.cap, roughness: 0.6 });
    const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.1, 16), cm);
    cr.position.y = 0.28; headPivot.add(cr);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.18), cm);
    br.position.set(0, 0.24, 0.15); headPivot.add(br);
  }
  if (m.hood) {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), shirtMat);
    hood.position.set(0, 0.18, -0.04); headPivot.add(hood);
  }

  // Expressive Eyes + Brows + Eyelids + Mouth
  const scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const scleraL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), scleraMat);
  scleraL.position.set(-0.06, 0.15, 0.142); headPivot.add(scleraL);
  const scleraR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), scleraMat);
  scleraR.position.set(0.06, 0.15, 0.142); headPivot.add(scleraR);
  const pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), pupilMat);
  pupilL.position.set(-0.06, 0.15, 0.168); headPivot.add(pupilL);
  const pupilR = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), pupilMat);
  pupilR.position.set(0.06, 0.15, 0.168); headPivot.add(pupilR);
  const lidMat = new THREE.MeshBasicMaterial({ color: m.skin });
  const eyelidL = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.06, 0.02), lidMat);
  eyelidL.position.set(-0.06, 0.175, 0.162); eyelidL.scale.y = 0.05; headPivot.add(eyelidL);
  const eyelidR = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.06, 0.02), lidMat);
  eyelidR.position.set(0.06, 0.175, 0.162); eyelidR.scale.y = 0.05; headPivot.add(eyelidR);
  const browMat = new THREE.MeshBasicMaterial({ color: m.hair });
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.02), browMat);
  browL.position.set(-0.06, 0.20, 0.164); headPivot.add(browL);
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.02), browMat);
  browR.position.set(0.06, 0.20, 0.164); headPivot.add(browR);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.016), new THREE.MeshBasicMaterial({ color: 0x3b120c }));
  mouth.position.set(0, 0.075, 0.158); headPivot.add(mouth);

  if (m.glasses || m.police) {
    const gl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.03), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.8 }));
    gl.position.set(0, 0.15, 0.175); headPivot.add(gl);
  }

  // Right-hand Gun
  const gunGroup = new THREE.Group();
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.28), new THREE.MeshStandardMaterial({ color: 0x1f242c, metalness: 0.7, roughness: 0.35 }));
  gunBody.position.set(0, 0.02, 0.12); gunGroup.add(gunBody);
  if (charId === 'lada' || charId === 'ladaHood') {
    const rs = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.022, 0.16), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    rs.position.set(0, 0.058, 0.12); gunGroup.add(rs);
  }
  if (charId === 'karel') {
    const bs = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.14), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    bs.position.set(0, 0.058, 0.12); gunGroup.add(bs);
  }
  const muzzleMount = new THREE.Group();
  muzzleMount.position.set(0, 0.04, 0.28); gunGroup.add(muzzleMount);
  gunGroup.position.set(0, 0.02, 0.02);
  gunGroup.rotation.x = Math.PI * 0.5;
  gunGroup.visible = false;
  rightArm.mount.add(gunGroup);

  root.position.set(x, getGroundY(state.currentMapId, x, z), z);
  state.worldGroup.add(root);

  const actor = {
    id: charId, root, bodyPivot, pelvis, torso, leftLeg, rightLeg, leftArm, rightArm,
    headPivot, scleraL, scleraR, pupilL, pupilR, eyelidL, eyelidR, browL, browR, mouth,
    gunGroup, muzzleMount, hp: 100, maxHp: 100,
    pose: 'idle', gesture: 'idle', emotion: 'neutral',
    walkPhase: Math.random() * 6, blinkTimer: 2 + Math.random() * 2.5,
    targetPos: null, lookAtTarget: null, walkSpeed: 2.8, isSpeaking: false,
    stepSoundCooldown: 0, hitFlash: 0, cuffsMesh: null
  };
  state.actors.push(actor);
  return actor;
}

export function setEmotion(actor, emo) {
  if (!actor) return;
  actor.emotion = emo || 'neutral';
  if (emo === 'panic') {
    actor.scleraL.scale.setScalar(1.48); actor.scleraR.scale.setScalar(1.48);
    actor.browL.position.y = 0.225; actor.browR.position.y = 0.225;
    actor.browL.rotation.z = -0.35; actor.browR.rotation.z = 0.35;
  } else if (emo === 'angry') {
    actor.scleraL.scale.setScalar(1.0); actor.scleraR.scale.setScalar(1.0);
    actor.browL.position.y = 0.19; actor.browR.position.y = 0.19;
    actor.browL.rotation.z = 0.4; actor.browR.rotation.z = -0.4;
  } else if (emo === 'surprised') {
    actor.scleraL.scale.setScalar(1.25); actor.scleraR.scale.setScalar(1.25);
    actor.browL.position.y = 0.22; actor.browR.position.y = 0.22;
    actor.browL.rotation.z = 0; actor.browR.rotation.z = 0;
  } else if (emo === 'sad' || emo === 'nervous') {
    actor.scleraL.scale.setScalar(1.0); actor.scleraR.scale.setScalar(1.0);
    actor.browL.position.y = 0.205; actor.browR.position.y = 0.205;
    actor.browL.rotation.z = -0.25; actor.browR.rotation.z = 0.25;
  } else if (emo === 'sarcastic' || emo === 'smug') {
    actor.scleraL.scale.setScalar(0.92); actor.scleraR.scale.setScalar(0.92);
    actor.browL.position.y = 0.195; actor.browR.position.y = 0.215;
    actor.browL.rotation.z = 0.12; actor.browR.rotation.z = -0.18;
  } else {
    actor.scleraL.scale.setScalar(1.0); actor.scleraR.scale.setScalar(1.0);
    actor.browL.position.y = 0.20; actor.browR.position.y = 0.20;
    actor.browL.rotation.z = 0; actor.browR.rotation.z = 0;
  }
}

export function updateActorAnim(actor, dt) {
  let moving = false, moveSpd = 0;
  if (actor.targetPos) {
    const dx = actor.targetPos.x - actor.root.position.x;
    const dz = actor.targetPos.z - actor.root.position.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.08) {
      moving = true; moveSpd = actor.walkSpeed;
      const step = Math.min(d, actor.walkSpeed * dt);
      actor.root.position.x += (dx / d) * step;
      actor.root.position.z += (dz / d) * step;
      const wantYaw = Math.atan2(dx, dz);
      let diff = wantYaw - actor.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      actor.root.rotation.y += diff * Math.min(1, dt * 8);
    } else actor.targetPos = null;
  }

  if (actor.lookAtTarget && !moving && actor.pose !== 'deadSlump') {
    const lx = actor.lookAtTarget.x - actor.root.position.x;
    const lz = actor.lookAtTarget.z - actor.root.position.z;
    const want = Math.atan2(lx, lz);
    let diff = want - actor.root.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    actor.root.rotation.y += diff * Math.min(1, dt * 5.5);
  }

  clampCharToGround(actor);

  // Blinking
  actor.blinkTimer -= dt;
  if (actor.blinkTimer <= 0) actor.blinkTimer = 2.4 + Math.random() * 2.6;
  const blinkAmt = (actor.blinkTimer < 0.11) ? 1.0 : 0.05;
  actor.eyelidL.scale.y = THREE.MathUtils.lerp(actor.eyelidL.scale.y, blinkAmt, Math.min(1, dt * 24));
  actor.eyelidR.scale.y = THREE.MathUtils.lerp(actor.eyelidR.scale.y, blinkAmt, Math.min(1, dt * 24));

  // Mouth talk animation
  const wantMouth = actor.isSpeaking ? (0.4 + Math.abs(Math.sin(performance.now() * 0.02)) * 1.45) : 0.35;
  actor.mouth.scale.y = THREE.MathUtils.lerp(actor.mouth.scale.y, wantMouth, Math.min(1, dt * 18));

  // Pose targets (damped lerp)
  const k = Math.min(1, dt * 10);
  let targetPelvisY = 0.96, targetBodyRotX = 0;
  let lLegX = 0, rLegX = 0, lKneeX = 0, rKneeX = 0;
  let lArmX = 0, rArmX = 0, lArmZ = 0, rArmZ = 0, lElbX = -0.1, rElbX = -0.1;

  if (actor.pose === 'kneeling') {
    targetPelvisY = 0.62; lLegX = -0.9; rLegX = -0.9; lKneeX = 1.4; rKneeX = 1.4;
  } else if (actor.pose === 'sitting') {
    targetPelvisY = 0.66; lLegX = -1.45; rLegX = -1.45; lKneeX = 1.35; rKneeX = 1.35;
  } else if (actor.pose === 'deadSlump') {
    targetPelvisY = 0.25; targetBodyRotX = -Math.PI * 0.48;
  } else if (actor.pose === 'crouchCover') {
    targetPelvisY = 0.68; lLegX = -0.7; rLegX = -0.7; lKneeX = 1.0; rKneeX = 1.0;
  } else {
    targetPelvisY = 0.96 + Math.sin(performance.now() * 0.0024 + actor.walkPhase) * 0.012;
  }

  if (moving) {
    actor.walkPhase += dt * (moveSpd * 2.5);
    const s = Math.sin(actor.walkPhase);
    lLegX = s * 0.58; rLegX = -s * 0.58;
    lKneeX = Math.max(0, -s * 0.65); rKneeX = Math.max(0, s * 0.65);
    targetPelvisY += Math.abs(s) * 0.035;
    if (!actor.gunGroup.visible && actor.pose !== 'boundHands') {
      lArmX = -s * 0.42; rArmX = s * 0.42;
    }
  }

  if (actor.pose === 'handsUp') {
    lArmX = -2.6; rArmX = -2.6; lElbX = -0.2; rElbX = -0.2;
  } else if (actor.pose === 'boundHands') {
    lArmX = 0.62; rArmX = 0.62; lArmZ = -0.34; rArmZ = 0.34; lElbX = -0.6; rElbX = -0.6;
  } else if (actor.gunGroup.visible) {
    rArmX = -1.35; lArmX = -1.1; rElbX = -0.15; lElbX = -0.35;
  } else if (actor.gesture === 'openPalm' || actor.gesture === 'give') {
    rArmX = -1.0; rElbX = -0.3; lArmX = -0.25;
  } else if (actor.gesture === 'receive') {
    rArmX = -0.95; lArmX = -0.75; rElbX = -0.35;
  } else if (actor.gesture === 'point') {
    rArmX = -1.45; rElbX = -0.05;
  } else if (actor.gesture === 'raiseBoth' || actor.gesture === 'throwHands') {
    lArmX = -1.65; rArmX = -1.65; lArmZ = -0.45; rArmZ = 0.45;
  } else if (actor.gesture === 'shrug') {
    lArmX = -0.45; rArmX = -0.45; lArmZ = -0.5; rArmZ = 0.5; lElbX = -1.2; rElbX = -1.2;
  } else if (actor.gesture === 'argue' || actor.isSpeaking) {
    const g = Math.sin(performance.now() * 0.011);
    lArmX = -0.55 + g * 0.32; rArmX = -0.65 - g * 0.3; lElbX = -0.4; rElbX = -0.4;
  }

  actor.pelvis.position.y = THREE.MathUtils.lerp(actor.pelvis.position.y, targetPelvisY, k);
  actor.bodyPivot.rotation.x = THREE.MathUtils.lerp(actor.bodyPivot.rotation.x, targetBodyRotX, k);
  actor.leftLeg.hip.rotation.x = THREE.MathUtils.lerp(actor.leftLeg.hip.rotation.x, lLegX, k);
  actor.rightLeg.hip.rotation.x = THREE.MathUtils.lerp(actor.rightLeg.hip.rotation.x, rLegX, k);
  actor.leftLeg.knee.rotation.x = THREE.MathUtils.lerp(actor.leftLeg.knee.rotation.x, lKneeX, k);
  actor.rightLeg.knee.rotation.x = THREE.MathUtils.lerp(actor.rightLeg.knee.rotation.x, rKneeX, k);
  actor.leftArm.sh.rotation.x = THREE.MathUtils.lerp(actor.leftArm.sh.rotation.x, lArmX, k);
  actor.rightArm.sh.rotation.x = THREE.MathUtils.lerp(actor.rightArm.sh.rotation.x, rArmX, k);
  actor.leftArm.sh.rotation.z = THREE.MathUtils.lerp(actor.leftArm.sh.rotation.z, lArmZ, k);
  actor.rightArm.sh.rotation.z = THREE.MathUtils.lerp(actor.rightArm.sh.rotation.z, rArmZ, k);
  actor.leftArm.elbow.rotation.x = THREE.MathUtils.lerp(actor.leftArm.elbow.rotation.x, lElbX, k);
  actor.rightArm.elbow.rotation.x = THREE.MathUtils.lerp(actor.rightArm.elbow.rotation.x, rElbX, k);

  if (actor.hitFlash > 0) {
    actor.hitFlash -= dt;
    actor.torso.material.emissive.setHex(0xff3333);
    actor.torso.material.emissiveIntensity = actor.hitFlash * 2.5;
  } else if (actor.torso.material.emissiveIntensity > 0) {
    actor.torso.material.emissiveIntensity = 0;
  }
}
