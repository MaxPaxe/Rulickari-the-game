import * as THREE from 'three';
import { state } from './state.js';

export function initRenderer() {
  const canvas = document.getElementById('gameCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 260);
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  state.canvas = canvas;
  state.renderer = renderer;
  state.scene = scene;
  state.camera = camera;
  state.worldGroup = worldGroup;

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  return { canvas, renderer, scene, camera, worldGroup };
}

export function disposeWorld() {
  if (!state.worldGroup) return;
  state.worldGroup.traverse(obj => {
    if (obj.geometry && !obj.userData.sharedGeo) obj.geometry.dispose();
    if (obj.material && !obj.userData.sharedMat) {
      if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
      else obj.material.dispose();
    }
  });
  while (state.worldGroup.children.length) state.worldGroup.remove(state.worldGroup.children[0]);
  state.obstacles = [];
  state.actors = [];
  state.pickups = [];
  state.fxParticles = [];
  state.tracerLines = [];
  state.propAnims = [];
  state.dustPoints = null;
  state.trainMesh = null;
  state.lampLight = null;
  state.coverMarker = null;
}
