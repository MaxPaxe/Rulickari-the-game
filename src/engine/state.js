import * as THREE from 'three';

export const state = {
  controlMode: 'pc',
  lang: 'cs',
  audioEnabled: true,
  musicVol: 0.7,
  sfxVol: 0.85,
  mouseSens: 1.0,

  gameMode: 'menu', // menu | cutscene | combat | qte | pause | credits
  prevActiveMode: 'menu',
  currentChapter: 0,
  sceneToken: 0,
  dialogGuardUntil: 0,
  currentMapId: 'alley',
  hitstopTimer: 0,
  scheduledTimers: [],

  // Three.js scene handles (populated by initRenderer)
  canvas: null,
  renderer: null,
  scene: null,
  camera: null,
  worldGroup: null,

  // Active world collections & refs
  obstacles: [],
  actors: [],
  pickups: [],
  fxParticles: [],
  tracerLines: [],
  propAnims: [],
  dustPoints: null,
  trainMesh: null,
  lampLight: null,
  coverMarker: null,

  // Combat entities
  player: null,
  boss: null,
  ally: null,

  // Poker minigame
  pkChips: 5000,
  pkPot: 0,
  pkRound: 0
};

export const TEX = {};

export const keys = {};

export const inputState = {
  mouseDown: false,
  mobFiring: false,
  joyVec: { x: 0, y: 0 },
  lookTouchId: null,
  lastLookX: 0,
  lastLookY: 0
};

export const dialogState = {
  queue: [],
  idx: 0,
  charIdx: 0,
  timer: 0,
  doneCb: null,
  camFrom: new THREE.Vector3(),
  camTo: new THREE.Vector3(),
  lookFrom: new THREE.Vector3(),
  lookTo: new THREE.Vector3(),
  fovFrom: 55,
  fovTo: 55,
  camLerp: 1,
  activeLine: null
};

export const combatState = {
  hp: 100,
  shield: 25,
  shieldDelay: 0,
  nonLethal: false,
  weapons: [],
  weaponIdx: 0,
  fireCooldown: 0,
  bonusShot: false,
  reloadActive: false,
  reloadPos: 0,
  reloadFumbleTimer: 0,
  yaw: Math.PI,
  pitch: 0.06,
  shoulderSide: 1,
  vel: new THREE.Vector3(),
  inCover: false,
  coverObs: null,
  peeking: false,
  camKick: 0,
  crosshairSpread: 0,
  jamTriggered: false,
  onWin: null
};

export const bossAI = {
  state: 'idle',
  timer: 0,
  telegraphTimer: 0,
  fireCooldown: 1.2,
  moveTarget: null
};

export const qteState = {
  steps: [],
  idx: 0,
  onDone: null,
  timer: 0,
  val: 0,
  seqPos: 0,
  holding: false,
  retries: 1
};
