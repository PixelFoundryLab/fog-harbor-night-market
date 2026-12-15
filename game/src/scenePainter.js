// Scene painter: every stall is drawn in code on Canvas — night sky, fog,
// rooftops, lantern strings, striped awning, big signboard, shelf and counter
// goods, vendor and customers. The right picture repaints the same scene with
// the forged changes applied, so differences are real drawn differences.

import { PALETTE, mulberry32 } from './config.js';
import {
  LAYOUT, lanternStringPositions, shelfPositions, goodsPositions,
  hangingPositions, windowPositions,
} from './differenceForge.js';

const PROP_COLORS = ['#e8452c', '#ffc94d', '#1fb6a6', '#f06ba8', '#2a6fd6', '#8b3fd9'];
const SWAP_COLORS = ['#1fb6a6', '#8b3fd9', '#e8452c', '#ffc94d', '#f06ba8', '#2a6fd6'];

function propColor(index, mutated) {
  return mutated ? SWAP_COLORS[index % SWAP_COLORS.length] : PROP_COLORS[index % PROP_COLORS.length];
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

// ---------- individual props, each with outline, highlight and shadow ----

export function paintLantern(ctx, x, y, s, color, lit = true) {
  if (lit) glow(ctx, x, y, 52 * s, 'rgba(255,190,80,0.40)');
  ctx.strokeStyle = 'rgba(20,16,40,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 34 * s); ctx.lineTo(x, y - 18 * s); ctx.stroke();
  ctx.fillStyle = lit ? color : '#3a4266';
  ctx.beginPath(); ctx.ellipse(x, y, 21 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,10,0.55)'; ctx.lineWidth = 1.6;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, 21 * s * Math.cos(k * 1.2)), 17 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#5c3a08';
  ctx.fillRect(x - 8 * s, y - 20 * s, 16 * s, 5 * s);
  ctx.fillRect(x - 8 * s, y + 15 * s, 16 * s, 5 * s);
  ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x, y + 20 * s); ctx.lineTo(x, y + 32 * s); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(x - 7 * s, y - 6 * s, 5 * s, 8 * s, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = `bold ${Math.round(15 * s)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('福', x, y + 1);
}

export function paintJar(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 20 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y - 40 * s);
  ctx.bezierCurveTo(x - 22 * s, y - 34 * s, x - 21 * s, y - 8 * s, x - 13 * s, y);
  ctx.lineTo(x + 13 * s, y);
  ctx.bezierCurveTo(x + 21 * s, y - 8 * s, x + 22 * s, y - 34 * s, x + 11 * s, y - 40 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.fillRect(x - 12 * s, y - 46 * s, 24 * s, 7 * s);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 24 * s, 4 * s, 11 * s, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,243,214,0.9)'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x - 16 * s, y - 16 * s); ctx.lineTo(x + 16 * s, y - 16 * s); ctx.stroke();
}

export function paintBowl(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 24 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 25 * s, y - 26 * s);
  ctx.quadraticCurveTo(x, y + 8 * s, x + 25 * s, y - 26 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.ellipse(x, y - 26 * s, 25 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(x, y - 27 * s, 19 * s, 4.4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8452c';
  ctx.beginPath(); ctx.arc(x - 7 * s, y - 28 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 8 * s, y - 27 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2f20'; ctx.fillRect(x - 10 * s, y - 3 * s, 20 * s, 4 * s);
}

export function paintPot(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 26 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x - 24 * s, y - 34 * s, 48 * s, 34 * s, 8 * s); ctx.fill();
  ctx.fillStyle = '#2e2a33'; ctx.fillRect(x - 26 * s, y - 40 * s, 52 * s, 8 * s);
  ctx.fillStyle = '#ffc94d';
  ctx.beginPath(); ctx.arc(x, y - 44 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(x - 15 * s, y - 28 * s); ctx.lineTo(x - 15 * s, y - 8 * s); ctx.stroke();
}

export function paintFish(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 28 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 26 * s, y - 16 * s);
  ctx.quadraticCurveTo(x - 4 * s, y - 34 * s, x + 20 * s, y - 18 * s);
  ctx.quadraticCurveTo(x - 4 * s, y - 2 * s, x - 26 * s, y - 16 * s);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 18 * s, y - 18 * s);
  ctx.lineTo(x + 32 * s, y - 30 * s); ctx.lineTo(x + 32 * s, y - 6 * s);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#10182e';
  ctx.beginPath(); ctx.arc(x - 16 * s, y - 19 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2 * s;
  for (const dx of [-4, 4, 12]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y - 18 * s, 7 * s, -1.1, 1.1); ctx.stroke();
  }
}

export function paintCrate(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 28 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(x - 26 * s, y - 36 * s, 52 * s, 36 * s);
  ctx.strokeStyle = 'rgba(40,22,10,0.8)'; ctx.lineWidth = 3 * s;
  ctx.strokeRect(x - 26 * s, y - 36 * s, 52 * s, 36 * s);
  ctx.beginPath();
  ctx.moveTo(x - 26 * s, y - 24 * s); ctx.lineTo(x + 26 * s, y - 24 * s);
  ctx.moveTo(x - 26 * s, y - 12 * s); ctx.lineTo(x + 26 * s, y - 12 * s);
  ctx.moveTo(x - 26 * s, y - 36 * s); ctx.lineTo(x + 26 * s, y);
  ctx.stroke();
  ctx.fillStyle = '#ffc94d';
  ctx.beginPath(); ctx.arc(x - 12 * s, y - 40 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4 * s, y - 42 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8452c';
  ctx.beginPath(); ctx.arc(x + 16 * s, y - 39 * s, 6 * s, 0, Math.PI * 2); ctx.fill();
}

export function paintMask(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 20 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y - 24 * s, 19 * s, 25 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath(); ctx.ellipse(x, y - 24 * s, 14 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x - 6 * s, y - 30 * s, 3.4 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 6 * s, y - 30 * s, 3.4 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#10182e'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.arc(x, y - 16 * s, 7 * s, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = '#ffc94d';
  ctx.beginPath(); ctx.arc(x, y - 44 * s, 4.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(16,24,46,0.7)'; ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(x - 13 * s, y - 38 * s); ctx.quadraticCurveTo(x, y - 48 * s, x + 13 * s, y - 38 * s); ctx.stroke();
}

export function paintTeapot(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 24 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y - 18 * s, 22 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 18 * s, y - 24 * s); ctx.lineTo(x + 34 * s, y - 34 * s); ctx.lineTo(x + 22 * s, y - 14 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 5 * s;
  ctx.beginPath(); ctx.arc(x - 24 * s, y - 20 * s, 9 * s, Math.PI * 0.4, Math.PI * 1.6); ctx.stroke();
  ctx.fillStyle = '#4a2f20'; ctx.fillRect(x - 9 * s, y - 38 * s, 18 * s, 6 * s);
  ctx.fillStyle = '#ffc94d';
  ctx.beginPath(); ctx.arc(x, y - 42 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 24 * s, 4 * s, 8 * s, 0.3, 0, Math.PI * 2); ctx.fill();
}

export function paintCup(ctx, x, y, s, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 18 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y - 26 * s); ctx.lineTo(x + 15 * s, y - 26 * s);
  ctx.lineTo(x + 10 * s, y); ctx.lineTo(x - 10 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(x, y - 26 * s, 15 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.4 * s;
  ctx.beginPath(); ctx.moveTo(x - 12 * s, y - 14 * s); ctx.lineTo(x + 12 * s, y - 14 * s); ctx.stroke();
}

const PAINTERS = {
  lantern: (ctx, x, y, s, c) => paintLantern(ctx, x, y - 24 * s, s, c),
  jar: paintJar, bowl: paintBowl, pot: paintPot, fish: paintFish,
  crate: paintCrate, mask: paintMask, teapot: paintTeapot, cup: paintCup,
};

export function paintProp(ctx, type, x, y, s, color) {
  (PAINTERS[type] || paintJar)(ctx, x, y, s, color);
}

// ---------- people silhouettes with faces, hats and scarves ---------------

export function paintPerson(ctx, x, headY, s, opts) {
  const { coat, hat, scarf, skin = '#f2c79b', flip = 1 } = opts;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, headY + 118 * s, 34 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, headY + 116 * s);
  ctx.quadraticCurveTo(x - 34 * s, headY + 44 * s, x - 16 * s, headY + 34 * s);
  ctx.lineTo(x + 16 * s, headY + 34 * s);
  ctx.quadraticCurveTo(x + 34 * s, headY + 44 * s, x + 30 * s, headY + 116 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = coat; ctx.lineWidth = 13 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + flip * 24 * s, headY + 52 * s);
  ctx.quadraticCurveTo(x + flip * 46 * s, headY + 72 * s, x + flip * 40 * s, headY + 96 * s); ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, headY, 21 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1c12';
  ctx.beginPath(); ctx.arc(x - 7 * s, headY - 2 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 7 * s, headY - 2 * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a4b2a'; ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.arc(x, headY + 6 * s, 7 * s, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.fillStyle = 'rgba(240,107,168,0.55)';
  ctx.beginPath(); ctx.arc(x - 13 * s, headY + 6 * s, 4.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 13 * s, headY + 6 * s, 4.4 * s, 0, Math.PI * 2); ctx.fill();
  if (scarf) {
    ctx.fillStyle = scarf;
    roundRect(ctx, x - 17 * s, headY + 20 * s, 34 * s, 13 * s, 6 * s); ctx.fill();
    ctx.fillRect(x + 6 * s, headY + 30 * s, 10 * s, 26 * s);
  }
  if (hat) {
    ctx.fillStyle = hat;
    ctx.beginPath(); ctx.ellipse(x, headY - 15 * s, 27 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, headY - 16 * s, 17 * s, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffc94d';
    ctx.beginPath(); ctx.arc(x, headY - 33 * s, 4.6 * s, 0, Math.PI * 2); ctx.fill();
  }
}

export function paintCat(ctx, x, y, s) {
  ctx.fillStyle = '#232a45';
  ctx.beginPath(); ctx.ellipse(x, y, 24 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 20 * s, y - 12 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 30 * s, y - 20 * s); ctx.lineTo(x - 27 * s, y - 32 * s); ctx.lineTo(x - 20 * s, y - 22 * s);
  ctx.moveTo(x - 16 * s, y - 22 * s); ctx.lineTo(x - 11 * s, y - 32 * s); ctx.lineTo(x - 8 * s, y - 20 * s);
  ctx.fill();
  ctx.strokeStyle = '#232a45'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 22 * s, y - 4 * s);
  ctx.quadraticCurveTo(x + 40 * s, y - 18 * s, x + 34 * s, y - 34 * s); ctx.stroke();
  ctx.fillStyle = '#8dff57';
  ctx.beginPath(); ctx.arc(x - 24 * s, y - 13 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - 15 * s, y - 13 * s, 2.4 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8452c'; ctx.fillRect(x - 28 * s, y - 4 * s, 16 * s, 5 * s);
}

function paintSteam(ctx, x, y, t, big = false) {
  ctx.strokeStyle = 'rgba(230,242,255,0.75)';
  ctx.lineWidth = big ? 6 : 4; ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    const sway = Math.sin(t * 1.7 + i * 1.9 + x) * 7;
    ctx.beginPath();
    ctx.moveTo(x + i * 14, y);
    ctx.bezierCurveTo(x + i * 14 + sway, y - 22, x + i * 14 - sway, y - 40, x + i * 14 + sway, y - (big ? 74 : 56));
    ctx.stroke();
  }
}

// ---------- the whole stall, one picture ----------------------------------
// variant: Set of forged change keys applied to this picture (right side).

export function paintStallScene(ctx, level, variant, t) {
  const W = 606, H = 548;
  const has = (k) => variant.has(k);

  // night sky + stars + moon
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, PALETTE.nightTop);
  sky.addColorStop(0.45, PALETTE.nightMid);
  sky.addColorStop(1, PALETTE.nightLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const rng = mulberry32(level.seed * 7 + 13);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 70; i++) {
    const sx = rng() * W, sy = rng() * 190, sr = rng() * 1.7 + 0.5;
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const moonColor = has('moon:color') ? '#ff9d3c' : '#ffeec2';
  glow(ctx, LAYOUT.moon.x, LAYOUT.moon.y, 84, 'rgba(255,230,170,0.35)');
  ctx.fillStyle = moonColor;
  ctx.beginPath(); ctx.arc(LAYOUT.moon.x, LAYOUT.moon.y, LAYOUT.moon.r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,160,90,0.5)';
  ctx.beginPath(); ctx.arc(LAYOUT.moon.x - 10, LAYOUT.moon.y - 6, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(LAYOUT.moon.x + 9, LAYOUT.moon.y + 11, 4.4, 0, Math.PI * 2); ctx.fill();

  // rooftops with lit windows
  ctx.fillStyle = '#141f3d';
  ctx.beginPath();
  ctx.moveTo(0, 238); ctx.lineTo(0, 196); ctx.lineTo(58, 158); ctx.lineTo(150, 158);
  ctx.lineTo(196, 196); ctx.lineTo(410, 196); ctx.lineTo(456, 156); ctx.lineTo(548, 156);
  ctx.lineTo(606, 198); ctx.lineTo(606, 238); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0d1530';
  ctx.fillRect(40, 150, 128, 12); ctx.fillRect(438, 148, 128, 12);
  windowPositions().forEach((p, i) => {
    const lit = !has(`window:${i}:lit`);
    if (lit) glow(ctx, p.x, p.y, 30, 'rgba(255,200,90,0.35)');
    ctx.fillStyle = lit ? '#ffd97a' : '#26315c';
    ctx.fillRect(p.x - 11, p.y - 14, 22, 28);
    ctx.strokeStyle = '#0d1530'; ctx.lineWidth = 2.4;
    ctx.strokeRect(p.x - 11, p.y - 14, 22, 28);
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 14); ctx.lineTo(p.x, p.y + 14); ctx.stroke();
  });

  // lane flag on a pole, left
  ctx.strokeStyle = '#0d1530'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(52, 238); ctx.lineTo(52, 96); ctx.stroke();
  ctx.fillStyle = has('flag:color') ? '#1fb6a6' : '#e8452c';
  ctx.beginPath();
  ctx.moveTo(52, 100); ctx.quadraticCurveTo(84, 108, 104, 100);
  ctx.quadraticCurveTo(84, 124, 52, 130); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('市', 74, 114);

  // dock boat behind the stall
  if (level.theme === 'dock') {
    ctx.fillStyle = '#1a2c52'; ctx.fillRect(0, 252, W, 40);
    ctx.strokeStyle = 'rgba(127,212,255,0.6)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(20 + i * 100, 268 + (i % 2) * 10);
      ctx.quadraticCurveTo(45 + i * 100, 260 + (i % 2) * 10, 72 + i * 100, 268 + (i % 2) * 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a2f20';
    ctx.beginPath();
    ctx.moveTo(58, 258); ctx.lineTo(168, 258); ctx.lineTo(146, 282); ctx.lineTo(78, 282);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2b1c12'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(112, 258); ctx.lineTo(112, 196); ctx.stroke();
    ctx.fillStyle = has('boat:sail') ? '#f06ba8' : '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(116, 200); ctx.lineTo(158, 252); ctx.lineTo(116, 252); ctx.closePath(); ctx.fill();
  }

  // lantern string across the top
  const pts = lanternStringPositions();
  ctx.strokeStyle = 'rgba(10,14,32,0.9)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(8, 30);
  ctx.quadraticCurveTo(303, 118, 598, 30); ctx.stroke();
  pts.forEach((p, i) => {
    if (has(`lantern:${i}:missing`)) {
      paintLantern(ctx, p.x, p.y, 0.92, '#3a4266', false);
    } else {
      paintLantern(ctx, p.x, p.y, 0.92, propColor(i, has(`lantern:${i}:color`)));
    }
  });

  // stall posts + back wall
  ctx.fillStyle = '#22335f'; ctx.fillRect(70, 238, 466, 250);
  ctx.fillStyle = 'rgba(255,201,77,0.10)'; ctx.fillRect(70, 238, 466, 250);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(62, 196, 14, 300); ctx.fillRect(530, 196, 14, 300);

  // big signboard — the stall name in large characters
  const sign = LAYOUT.sign;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, sign.x - sign.w / 2 + 4, sign.y - sign.h / 2 + 5, sign.w, sign.h, 10); ctx.fill();
  ctx.fillStyle = level.signBg;
  roundRect(ctx, sign.x - sign.w / 2, sign.y - sign.h / 2, sign.w, sign.h, 10); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3.4;
  roundRect(ctx, sign.x - sign.w / 2 + 5, sign.y - sign.h / 2 + 5, sign.w - 10, sign.h - 10, 8); ctx.stroke();
  let signText = level.sign;
  if (has('sign:char')) {
    const swaps = { '巷': '港', '铺': '馆', '头': '市', '摊': '店', '馆': '楼' };
    const last = signText[signText.length - 1];
    signText = signText.slice(0, -1) + (swaps[last] || '市');
  }
  ctx.fillStyle = '#ffe9bd';
  ctx.font = `bold ${signText.length > 3 ? 38 : 44}px Georgia, "Songti SC", serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(signText, sign.x, sign.y + 2);
  paintLantern(ctx, sign.x - sign.w / 2 - 4, sign.y + 6, 0.62, '#e8452c');
  paintLantern(ctx, sign.x + sign.w / 2 + 4, sign.y + 6, 0.62, '#e8452c');

  // striped awning with scalloped edge
  const aw = LAYOUT.awning;
  const stripes = 12;
  for (let i = 0; i < stripes; i++) {
    let col = level.awning[i % 2];
    if (has('awning:stripe') && i === 2) col = '#1fb6a6';
    ctx.fillStyle = col;
    const x0 = aw.x + (aw.w / stripes) * i;
    ctx.beginPath();
    ctx.moveTo(x0, aw.y); ctx.lineTo(x0 + aw.w / stripes, aw.y);
    ctx.lineTo(x0 + aw.w / stripes + 8, aw.y + aw.h); ctx.lineTo(x0 - 8, aw.y + aw.h);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.arc(x0 + aw.w / stripes / 2, aw.y + aw.h, aw.w / stripes / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(aw.x - 8, aw.y + aw.h + 8, aw.w + 16, 10);

  // hanging charms under the awning
  hangingPositions().forEach((p, i) => {
    ctx.strokeStyle = 'rgba(10,14,32,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x, 258); ctx.lineTo(p.x, p.y - 16); ctx.stroke();
    paintLantern(ctx, p.x, p.y + 4, 0.66, propColor(i + 2, has(`hang:${i}:color`)));
  });

  // shelf with goods
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(84, LAYOUT.shelfY, 438, 12);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(84, LAYOUT.shelfY + 12, 438, 5);
  shelfPositions().forEach((p, i) => {
    const type = level.shelf[i % level.shelf.length];
    const scale = has(`shelf:${i}:scale`) ? 1.38 : 1;
    paintProp(ctx, type, p.x, p.y, scale, propColor(i + 1, has(`shelf:${i}:color`)));
  });

  // vendor behind the counter
  paintPerson(ctx, LAYOUT.vendor.x, LAYOUT.vendor.headY, 0.92, {
    coat: level.accent === '#7ff0d4' ? '#0d6e5f' : '#7a3b2e',
    hat: has('hat:color') ? '#1fb6a6' : '#e8452c',
    scarf: '#fff3d6', flip: 1,
  });

  // counter + goods on top
  ctx.fillStyle = '#5a3a24'; ctx.fillRect(76, LAYOUT.counterY, 454, 16);
  ctx.fillStyle = '#7a4e2e'; ctx.fillRect(84, LAYOUT.counterY + 16, 438, 62);
  ctx.strokeStyle = 'rgba(40,22,10,0.65)'; ctx.lineWidth = 2.4;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(84 + i * 73, LAYOUT.counterY + 16);
    ctx.lineTo(84 + i * 73, LAYOUT.counterY + 78);
    ctx.stroke();
  }
  ctx.fillStyle = level.accent;
  ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(level.name.toUpperCase(), 303, LAYOUT.counterY + 50);
  goodsPositions().forEach((p, i) => {
    if (has(`goods:${i}:missing`)) return;
    const type = level.goods[i % level.goods.length];
    const dx = has(`goods:${i}:move`) ? 30 : 0;
    paintProp(ctx, type, p.x + dx, p.y, 1.02, propColor(i + 3, has(`goods:${i}:color`)));
  });
  if (has('extra:jar')) paintJar(ctx, 152, LAYOUT.counterY, 1.02, '#f06ba8');
  if (!has('cat:missing')) paintCat(ctx, LAYOUT.cat.x, LAYOUT.cat.y, 0.95);

  // steam over hot stalls
  if (level.theme === 'soup' || level.theme === 'teahouse') {
    paintSteam(ctx, 258, LAYOUT.counterY - 52, t);
    paintSteam(ctx, 418, LAYOUT.counterY - 52, t + 2);
    if (has('steam:extra')) paintSteam(ctx, 420, 372, t + 4, true);
  }

  // ground: cobbles, puddle reflections, crate and barrel
  const ground = ctx.createLinearGradient(0, 488, 0, H);
  ground.addColorStop(0, '#2c3a63'); ground.addColorStop(1, '#1a2547');
  ctx.fillStyle = ground; ctx.fillRect(0, 488, W, H - 488);
  ctx.strokeStyle = 'rgba(160,190,255,0.28)'; ctx.lineWidth = 2;
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.ellipse(40 + i * 68 + row * 30, 512 + row * 26, 30, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  glow(ctx, 303, 522, 190, 'rgba(255,180,80,0.20)');
  paintCrate(ctx, LAYOUT.crate.x, LAYOUT.crate.y + 44, 0.95, '#8a5a2b');
  ctx.fillStyle = '#6b4630';
  ctx.beginPath(); ctx.ellipse(LAYOUT.barrel.x, LAYOUT.barrel.y + 8, 26, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2415'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(LAYOUT.barrel.x, LAYOUT.barrel.y - 12, 25, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(LAYOUT.barrel.x, LAYOUT.barrel.y + 26, 24, 7, 0, 0, Math.PI * 2); ctx.stroke();

  // customers in the foreground
  paintPerson(ctx, LAYOUT.customerL.x, LAYOUT.customerL.headY - 34, 0.86, {
    coat: '#2a4a8f', hat: '#ffc94d',
    scarf: has('scarf:color') ? '#8dff57' : '#e8452c', flip: 1,
  });
  paintPerson(ctx, LAYOUT.customerR.x, LAYOUT.customerR.headY - 34, 0.86, {
    coat: '#5c2e7a', hat: '#1fb6a6', scarf: '#ffc94d', flip: -1,
  });

  // drifting fog bands
  ctx.fillStyle = PALETTE.fog;
  for (let i = 0; i < 3; i++) {
    const fy = 120 + i * 150 + Math.sin(t * 0.4 + i * 2.1) * 6;
    ctx.beginPath(); ctx.ellipse(150 + i * 160, fy, 210, 17, 0, 0, Math.PI * 2); ctx.fill();
  }

  // panel frame
  ctx.strokeStyle = 'rgba(255,201,77,0.85)'; ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, W - 3, H - 3);
}

// Bright double ring + number badge on a found difference (both pictures).
export function paintFoundMarker(ctx, x, y, r, index, pulse = 0) {
  const rr = r + Math.sin(pulse * 6) * 2;
  ctx.strokeStyle = 'rgba(16,24,46,0.9)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = PALETTE.lime; ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, rr - 6, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = PALETTE.lime;
  ctx.beginPath(); ctx.arc(x + rr * 0.72, y - rr * 0.72, 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#10182e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x + rr * 0.72, y - rr * 0.72, 14, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#10182e';
  ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(index + 1), x + rr * 0.72, y - rr * 0.72 + 1);
}

// Pulsing hint lantern ring around one unfound difference.
export function paintHintRing(ctx, x, y, r, t) {
  const rr = r + 12 + Math.sin(t * 5) * 6;
  ctx.strokeStyle = 'rgba(255,201,77,0.95)'; ctx.lineWidth = 5;
  ctx.setLineDash([14, 9]);
  ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  glow(ctx, x, y, rr + 26, 'rgba(255,201,77,0.30)');
}
