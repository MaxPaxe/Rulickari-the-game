import { CHAR_META } from '../data/index.js';
import { state } from './state.js';

let audioCtx = null, masterGain = null, musicGain = null, sfxGain = null;
let musicInterval = null, currentMusic = 'none';
let noiseBuffer = null;

export function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    musicGain = audioCtx.createGain();
    sfxGain = audioCtx.createGain();
    masterGain.gain.value = state.audioEnabled ? 1 : 0;
    musicGain.gain.value = state.musicVol;
    sfxGain.gain.value = state.sfxVol;
    musicGain.connect(masterGain);
    sfxGain.connect(masterGain);
    masterGain.connect(audioCtx.destination);
    // Reusable white noise buffer
    noiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.5, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
}

export function setMasterAudioEnabled(enabled) {
  if (masterGain && audioCtx) masterGain.gain.setValueAtTime(enabled ? 1 : 0, audioCtx.currentTime);
  if (!enabled) stopMusic();
}

export function updateMusicGain(val) {
  if (musicGain && audioCtx) musicGain.gain.setValueAtTime(val, audioCtx.currentTime);
}

export function updateSfxGain(val) {
  if (sfxGain && audioCtx) sfxGain.gain.setValueAtTime(val, audioCtx.currentTime);
}

export function cutMusicHard() {
  if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
  if (audioCtx && musicGain) {
    const t = audioCtx.currentTime;
    musicGain.gain.cancelScheduledValues(t);
    musicGain.gain.setValueAtTime(musicGain.gain.value, t);
    musicGain.gain.linearRampToValueAtTime(0.0001, t + 0.12);
  }
  currentMusic = 'none';
}

export function stopMusic() {
  if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
  currentMusic = 'none';
}

export function playMusic(mode) {
  if (!state.audioEnabled || mode === currentMusic) return;
  stopMusic();
  currentMusic = mode;
  if (mode === 'none') return;
  ensureAudio();
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime;
  musicGain.gain.cancelScheduledValues(t0);
  musicGain.gain.setValueAtTime(Math.max(0.001, musicGain.gain.value), t0);
  musicGain.gain.linearRampToValueAtTime(state.musicVol, t0 + 0.35);

  let step = 0;
  const tempo = mode === 'metal' ? 142 : mode === 'tension' ? 260 : mode === 'forest' ? 520 : mode === 'station' ? 620 : 410;
  musicInterval = setInterval(() => {
    if (!state.audioEnabled || !audioCtx || state.gameMode === 'pause') return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    if (mode === 'metal') {
      const riffs = [82.41, 82.41, 98.0, 82.41, 110.0, 82.41, 73.42, 65.41];
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(riffs[step % riffs.length], t);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    } else if (mode === 'tension') {
      const notes = [92.5, 98.0, 92.5, 87.31];
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[step % notes.length], t);
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    } else if (mode === 'forest') {
      const notes = [146.8, 174.6, 164.8, 130.8];
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[step % notes.length], t);
      g.gain.setValueAtTime(0.032, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    } else if (mode === 'station') {
      const notes = [110, 130.8, 164.8, 146.8];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[step % notes.length], t);
      g.gain.setValueAtTime(0.03, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.56);
    } else {
      const noir = [110, 123.5, 130.8, 98];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(noir[step % noir.length], t);
      g.gain.setValueAtTime(0.038, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.39);
    }
    osc.connect(g); g.connect(musicGain);
    osc.start(t); osc.stop(t + 0.6);
    step++;
  }, tempo);
}

export function playBeep(charId) {
  if (!state.audioEnabled || !audioCtx || !sfxGain) return;
  const m = CHAR_META[charId] || CHAR_META.lada;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = m.style || 'square';
  osc.frequency.setValueAtTime(m.beep + (Math.random() * 26 - 13), t);
  g.gain.setValueAtTime(0.036, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.042);
  osc.connect(g); g.connect(sfxGain);
  osc.start(t); osc.stop(t + 0.046);
}

export function playNoiseBurst(dur, freq, gainAmt) {
  if (!audioCtx || !noiseBuffer || !sfxGain) return;
  const t = audioCtx.currentTime;
  const src = audioCtx.createBufferSource();
  src.buffer = noiseBuffer;
  const filt = audioCtx.createBiquadFilter();
  filt.type = 'lowpass'; filt.frequency.setValueAtTime(freq, t);
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(gainAmt, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filt); filt.connect(g); g.connect(sfxGain);
  src.start(t); src.stop(t + dur + 0.02);
}

export function playSfx(type) {
  if (!state.audioEnabled) return;
  ensureAudio();
  if (!audioCtx || !sfxGain) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  if (type === 'shot') {
    playNoiseBurst(0.14, 1800, 0.22);
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(195, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.16);
  } else if (type === 'shotgun') {
    playNoiseBurst(0.26, 950, 0.34);
    osc.type = 'triangle'; osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 0.25);
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.28);
  } else if (type === 'skorpion') {
    playNoiseBurst(0.07, 2600, 0.14);
    osc.type = 'square'; osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(75, t + 0.06);
    g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.07);
  } else if (type === 'silenced') {
    playNoiseBurst(0.08, 1200, 0.09);
    osc.type = 'triangle'; osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.08);
    g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.1);
  } else if (type === 'rubber') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(65, t + 0.1);
    g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.12);
  } else if (type === 'click') {
    osc.type = 'square'; osc.frequency.setValueAtTime(1120, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.028);
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.036);
  } else if (type === 'chime') {
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = audioCtx.createOscillator(), gn = audioCtx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f, t + i * 0.055);
      gn.gain.setValueAtTime(0.07, t + i * 0.055);
      gn.gain.exponentialRampToValueAtTime(0.001, t + i * 0.055 + 0.22);
      o.connect(gn); gn.connect(sfxGain); o.start(t + i * 0.055); o.stop(t + i * 0.055 + 0.24);
    });
  } else if (type === 'cuffs') {
    for (let i = 0; i < 6; i++) {
      const o = audioCtx.createOscillator(), gn = audioCtx.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(1250 + i * 150, t + i * 0.045);
      gn.gain.setValueAtTime(0.045, t + i * 0.045);
      gn.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.03);
      o.connect(gn); gn.connect(sfxGain); o.start(t + i * 0.045); o.stop(t + i * 0.045 + 0.035);
    }
  } else if (type === 'explosion') {
    playNoiseBurst(0.5, 450, 0.38);
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(22, t + 0.55);
    g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.6);
  } else if (type === 'crate') {
    playNoiseBurst(0.18, 900, 0.22);
  } else if (type === 'card') {
    playNoiseBurst(0.06, 3200, 0.09);
  } else if (type === 'chip') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(1850, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.045);
    g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.055);
  } else if (type === 'paper') {
    playNoiseBurst(0.14, 2400, 0.06);
  } else if (type === 'clink') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(1600, t);
    g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.18);
  } else if (type === 'step') {
    const f = state.currentMapId === 'forest' ? 600 : 320;
    playNoiseBurst(0.045, f, 0.045);
  } else if (type === 'buzzer') {
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(140, t);
    g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.58);
  } else if (type === 'train') {
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(92, t);
    g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 1.2);
  } else if (type === 'fumble') {
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(190, t);
    osc.frequency.linearRampToValueAtTime(110, t + 0.14);
    g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.16);
  }
}
