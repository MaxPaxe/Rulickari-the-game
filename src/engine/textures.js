import * as THREE from 'three';
import { TEX } from './state.js';

export function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  return t;
}

export function initTextures() {
  Object.assign(TEX, {
    asphalt: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4b5159'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1900; i++) {
        const v = 60 + Math.random() * 38;
        ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      ctx.strokeStyle = 'rgba(20,24,28,0.45)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(20, 10); ctx.lineTo(80, 90); ctx.lineTo(140, 110); ctx.stroke();
    }, 16, 16),
    grass: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#466638'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#3a572e' : i % 3 === 1 ? '#5b7f46' : '#4f703d';
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 5);
      }
    }, 18, 18),
    concrete: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#7b8087'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(30,34,38,0.28)'; ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, w, h / 2); ctx.strokeRect(0, h / 2, w, h / 2);
      for (let i = 0; i < 1200; i++) {
        const v = 104 + Math.random() * 36;
        ctx.fillStyle = `rgba(${v},${v},${v},0.35)`; ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
      }
    }, 4, 4),
    wood: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#6f4826'; ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle = `rgba(40,22,8,${0.12 + Math.random() * 0.15})`;
        ctx.fillRect(0, y, w, 2);
      }
    }, 2, 2),
    brick: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#8d3b1e'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#b4a595';
      for (let r = 0; r < 16; r++) {
        ctx.fillRect(0, r * 16, w, 2);
        const off = (r % 2) * 16;
        for (let c = 0; c < 8; c++) ctx.fillRect(off + c * 32, r * 16, 2, 16);
      }
    }, 4, 2),
    panelak: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#cbd2d9'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#9aa5b1';
      for (let y = 0; y < h; y += 64) ctx.fillRect(0, y, w, 3);
      for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 2, h);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
        const lit = ((r * 7 + c * 3) % 5 === 0);
        ctx.fillStyle = lit ? '#fde68a' : '#1e293b';
        ctx.fillRect(14 + c * 64, 14 + r * 64, 34, 38);
        ctx.fillStyle = lit ? 'rgba(255,255,255,0.4)' : '#334155';
        ctx.fillRect(17 + c * 64, 17 + r * 64, 12, 30);
      }
    }, 2, 2),
    parkside: makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#1b5e3a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#a3e635'; ctx.fillRect(0, h - 20, w, 12);
      ctx.font = 'bold 34px sans-serif'; ctx.fillStyle = '#fde047';
      ctx.fillText('PARKSIDE', 28, 72);
    }),
    seaGraffiti: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d6d0c4'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0f172a'; ctx.font = '900 88px sans-serif';
      ctx.fillText('SEA', 22, 165);
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 6;
      ctx.strokeText('SEA', 22, 165);
    }),
    postaSign: makeCanvasTex(512, 128, (ctx, w, h) => {
      ctx.fillStyle = '#1e40af'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#facc15'; ctx.font = '900 54px sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('ČESKÁ POŠTA', w / 2, 82);
    }),
    stationSign: makeCanvasTex(512, 96, (ctx, w, h) => {
      ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center'; ctx.fillText('ROŽNOV POD RADHOŠTĚM', w / 2, 60);
    }),
    radegast: makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#facc15'; ctx.fillRect(0, 44, w, 40);
      ctx.fillStyle = '#111'; ctx.font = 'bold 20px sans-serif'; ctx.fillText('RADEGAST', 8, 71);
    }),
    bedQuilt: makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1d4ed8';
      for (let i = 0; i < w; i += 32) ctx.fillRect(i, 0, 10, h);
      ctx.fillStyle = 'rgba(220,38,38,0.58)';
      for (let j = 0; j < h; j += 32) ctx.fillRect(0, j, w, 8);
    }, 2, 2),
    banknote: makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#bbf7d0'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#14532d'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#14532d'; ctx.font = '900 32px serif'; ctx.fillText('2000 KČ', 16, 46);
      ctx.font = 'bold 12px sans-serif'; ctx.fillText('ROŽNOVSKÁ STÁTNÍ BANKA', 16, 68);
      ctx.fillStyle = 'rgba(220,38,38,0.8)'; ctx.font = '900 24px sans-serif';
      ctx.save(); ctx.translate(150, 82); ctx.rotate(-0.2); ctx.fillText('COPY', -36, 0); ctx.restore();
    }),
    water: makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1e6091'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(186,230,253,0.42)';
      for (let i = 0; i < 36; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 42, 4);
    }, 1, 6),
    garageDoor: (col) => makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = col; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(0,0,0,0.38)'; ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w / 2, h); ctx.moveTo(w / 2, 0); ctx.lineTo(w, h); ctx.stroke();
    }),
    worldMap: makeCanvasTex(256, 140, (ctx, w, h) => {
      ctx.fillStyle = '#dbeafe'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#86efac'; ctx.fillRect(28, 30, 55, 40); ctx.fillRect(110, 20, 75, 45); ctx.fillRect(145, 75, 40, 35);
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, w - 4, h - 4);
    })
  });
  return TEX;
}

export function makeCardTex(label) {
  const red = label.includes('♦') || label.includes('♥');
  return makeCanvasTex(64, 96, (ctx, w, h) => {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.fillStyle = red ? '#dc2626' : '#111827';
    ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(label, w / 2, h / 2 + 10);
  });
}
