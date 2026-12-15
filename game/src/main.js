// Fog Harbor Night Market — spot the difference.
// Five stalls along a lantern lane; each pair of pictures hides 7-10 forged
// changes. Click either picture to ring a change, chain finds for combo
// points, spend hint lanterns when stuck, and clear every stall before the
// last ferry. Keyboard and mouse, no network, all art and sound in code.

import { LEVELS, PANEL, SCORING, levelById } from './config.js';
import { forgeDifferences, differenceAt, describeKind } from './differenceForge.js';
import { paintStallScene, paintFoundMarker, paintHintRing } from './scenePainter.js';
import { paintHud, paintControls, buttonAtPoint } from './hudRenderer.js';
import { paintLevelMap, stallAtPoint, panelAtPoint } from './levelMap.js';
import { ComboScore } from './comboScore.js';
import { MisclickPenalty } from './misclickPenalty.js';
import { HintLantern } from './hintLantern.js';
import { rateStall, paintStars, totalStars } from './starRating.js';
import { Achievements } from './achievements.js';
import { AudioSynth } from './audioSynth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const comboScore = new ComboScore();
const misclicks = new MisclickPenalty();
const achievements = new Achievements();
const audio = new AudioSynth();

const state = {
  level: LEVELS[0],
  diffs: [],
  variant: new Set(),
  foundOrder: [],
  secondsLeft: 0,
  phase: 'playing', // playing | paused | cleared | timeout
  hints: new HintLantern(3),
  starsByLevel: {},
  cleared: new Set(),
  lastTickSecond: -1,
  message: '',
  messageUntil: 0,
  hover: null,
};

function loadProgress() {
  try {
    const raw = localStorage.getItem('fog-harbor-spot-difference');
    if (!raw) return;
    const data = JSON.parse(raw);
    state.starsByLevel = data.starsByLevel || {};
    state.cleared = new Set(data.cleared || []);
  } catch { /* private mode: play without saving */ }
}

function saveProgress() {
  try {
    localStorage.setItem('fog-harbor-spot-difference', JSON.stringify({
      starsByLevel: state.starsByLevel,
      cleared: [...state.cleared],
    }));
  } catch { /* ignore */ }
}

function startLevel(id) {
  state.level = levelById(id);
  state.diffs = forgeDifferences(state.level);
  state.variant = new Set(state.diffs.map((d) => d.key));
  state.foundOrder = [];
  state.secondsLeft = state.level.time;
  state.phase = 'playing';
  state.hints.reset(state.level.hints);
  comboScore.reset();
  misclicks.reset();
  state.lastTickSecond = -1;
  state.message = state.level.story;
  state.messageUntil = performance.now() + 4200;
}

function remaining() {
  return state.diffs.filter((d) => !d.found).length;
}

function say(text, now, ms = 2600) {
  state.message = text;
  state.messageUntil = now + ms;
}

function ringDifference(diff, now, panelX) {
  diff.found = true;
  state.foundOrder.push(diff);
  const points = comboScore.registerFind(now, panelX + diff.x, PANEL.y + diff.y - 30);
  audio.findChime(comboScore.combo);
  achievements.unlock('first-find', now);
  if (comboScore.combo >= 4) achievements.unlock('combo-4', now);
  say(`Found: ${diff.label} (${describeKind(diff.kind)})  +${points}`, now);
  if (remaining() === 0) clearStall(now);
}

function clearStall(now) {
  state.phase = 'cleared';
  const bonus = Math.round(state.secondsLeft) * SCORING.timeBonusPerSecond;
  comboScore.addBonus(bonus, now, 640, 300, 'TIME BONUS');
  const hintsUsed = state.hints.total - state.hints.left;
  const stars = rateStall({
    secondsLeft: state.secondsLeft, timeLimit: state.level.time,
    misclicks: misclicks.count, hintsUsed,
  });
  state.starsByLevel[state.level.id] = Math.max(stars, state.starsByLevel[state.level.id] || 0);
  state.cleared.add(state.level.id);
  state.lastStars = stars;
  achievements.checkStallClear({
    misclicks: misclicks.count, hintsUsed,
    secondsLeft: state.secondsLeft, timeLimit: state.level.time,
    stars, clearedCount: state.cleared.size,
  }, now);
  audio.stallCleared();
  saveProgress();
}

function useHint(now) {
  if (state.phase !== 'playing') return;
  const target = state.hints.light(state.diffs, now);
  if (!target) { say('No hint lanterns left at this stall.', now); return; }
  comboScore.score = Math.max(0, comboScore.score + state.hints.scoreCost());
  audio.hintWhoosh();
  say('A hint lantern drifts over one change…', now, 3400);
}

function togglePause() {
  if (state.phase === 'playing') state.phase = 'paused';
  else if (state.phase === 'paused') state.phase = 'playing';
}

function nextStall() {
  const next = LEVELS.find((l) => l.id === state.level.id + 1);
  startLevel(next ? next.id : 1);
}

// ---- staged scenes for screenshots: real play states, frozen mid-hunt ----
function stageShot(name) {
  const now = performance.now();
  const presets = {
    cover: { level: 1, found: 4, seconds: 107, combo: 3, score: 850, cleared: [], stars: {} },
    hint: { level: 2, found: 3, seconds: 92, combo: 2, score: 620, cleared: [1], stars: { 1: 3 }, hint: true },
    combo: { level: 4, found: 5, seconds: 58, combo: 5, score: 1480, cleared: [1, 2, 3], stars: { 1: 3, 2: 2, 3: 3 } },
    finale: { level: 5, found: 8, seconds: 41, combo: 4, score: 2210, cleared: [1, 2, 3, 4], stars: { 1: 3, 2: 2, 3: 3, 4: 2 } },
  };
  const p = presets[name] || presets.cover;
  state.cleared = new Set(p.cleared);
  state.starsByLevel = { ...p.stars };
  startLevel(p.level);
  state.secondsLeft = p.seconds;
  comboScore.score = p.score;
  comboScore.combo = p.combo;
  comboScore.bestCombo = p.combo;
  comboScore.lastFindAt = now;
  state.diffs.slice(0, p.found).forEach((d) => {
    d.found = true;
    state.foundOrder.push(d);
  });
  if (p.hint) {
    state.hints.left = state.hints.total - 1;
    state.hints.target = state.diffs.find((d) => !d.found);
    state.hints.litUntil = now + 60000;
  }
  state.message = '';
  state.messageUntil = 0;
}

// ---- input ---------------------------------------------------------------

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('pointermove', (event) => {
  state.hover = canvasPoint(event);
});

canvas.addEventListener('pointerdown', (event) => {
  audio.ensure();
  const { x, y } = canvasPoint(event);
  const now = performance.now();

  const button = buttonAtPoint(x, y);
  if (button === 'hint') { useHint(now); return; }
  if (button === 'pause') { togglePause(); return; }
  if (button === 'restart') { startLevel(state.level.id); return; }

  const stall = stallAtPoint(x, y);
  if (stall) { startLevel(stall); return; }

  if (state.phase === 'cleared') { nextStall(); return; }
  if (state.phase === 'timeout') { startLevel(state.level.id); return; }
  if (state.phase !== 'playing') return;

  const panel = panelAtPoint(x, y);
  if (!panel) return;
  const hit = differenceAt(state.diffs, panel.localX, panel.localY);
  if (hit) {
    ringDifference(hit, now, panel.side === 'left' ? PANEL.leftX : PANEL.rightX);
  } else {
    const penalty = misclicks.registerMisclick(now, x, y);
    comboScore.breakCombo(now, x, y - 44, penalty.scoreDelta);
    state.secondsLeft = Math.max(0, state.secondsLeft - penalty.secondsLost);
    audio.misclickThud();
    say(`Nothing changed there — ${penalty.secondsLost} seconds lost.`, now, 1800);
    if (state.secondsLeft <= 0) timeOut(now);
  }
});

window.addEventListener('keydown', (event) => {
  const now = performance.now();
  const key = event.key.toLowerCase();
  if (key === 'h') useHint(now);
  else if (key === ' ') { event.preventDefault(); togglePause(); }
  else if (key === 'r') startLevel(state.level.id);
  else if (key === 'm') { audio.muted = !audio.muted; say(audio.muted ? 'Sound off.' : 'Sound on.', now, 1400); }
  else if (key >= '1' && key <= '5') startLevel(Number(key));
  else if ((key === 'n' || key === 'enter') && state.phase === 'cleared') nextStall();
});

function timeOut(now) {
  state.phase = 'timeout';
  audio.timeOut();
  say('The ferry bell rings — time is up.', now, 4000);
}

// ---- rendering -----------------------------------------------------------

function paintPanel(side, t, now) {
  const px = side === 'left' ? PANEL.leftX : PANEL.rightX;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, PANEL.y, PANEL.w, PANEL.h);
  ctx.clip();
  ctx.translate(px, PANEL.y);
  paintStallScene(ctx, state.level, side === 'right' ? state.variant : new Set(), t);
  const hint = state.hints.activeTarget(now);
  if (hint) paintHintRing(ctx, hint.x, hint.y, hint.r, t);
  state.foundOrder.forEach((d, i) => paintFoundMarker(ctx, d.x, d.y, d.r, i, t));
  ctx.restore();
  const tag = side === 'left' ? '◀ ORIGINAL' : 'CHANGED ▶';
  ctx.font = 'bold 16px Georgia, serif';
  const tagW = ctx.measureText(tag).width + 22;
  const tagX = side === 'left' ? px + 8 : px + PANEL.w - tagW - 8;
  ctx.fillStyle = 'rgba(13,21,48,0.88)';
  ctx.beginPath(); ctx.roundRect(tagX, PANEL.y + 8, tagW, 28, 14); ctx.fill();
  ctx.strokeStyle = side === 'left' ? 'rgba(157,184,232,0.8)' : 'rgba(255,179,71,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.roundRect(tagX, PANEL.y + 8, tagW, 28, 14); ctx.stroke();
  ctx.fillStyle = side === 'left' ? '#c9d8f5' : '#ffb347';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(tag, tagX + tagW / 2, PANEL.y + 23);
}

function paintOverlay(now) {
  if (state.phase === 'playing') return;
  ctx.fillStyle = 'rgba(8,12,28,0.62)';
  ctx.fillRect(0, PANEL.y, 1280, PANEL.h);
  const cx = 640, cy = PANEL.y + PANEL.h / 2;
  ctx.fillStyle = 'rgba(16,24,46,0.97)';
  ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(cx - 330, cy - 168, 660, 336, 24); ctx.fill(); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (state.phase === 'paused') {
    ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText('Paused · 暂停', cx, cy - 40);
    ctx.fillStyle = '#c9d8f5'; ctx.font = '24px Georgia, serif';
    ctx.fillText('The lanterns wait. Press SPACE to keep hunting.', cx, cy + 24);
    return;
  }
  if (state.phase === 'timeout') {
    ctx.fillStyle = '#ff8d8d'; ctx.font = 'bold 50px Georgia, serif';
    ctx.fillText('Time Up · 时间到', cx, cy - 96);
    ctx.fillStyle = '#fff3d6'; ctx.font = '26px Georgia, serif';
    ctx.fillText(`${remaining()} changes stayed hidden at ${state.level.name}.`, cx, cy - 34);
    ctx.fillText(`Score ${comboScore.score} · best combo x${comboScore.bestCombo}`, cx, cy + 12);
    ctx.fillStyle = '#8dff57'; ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText('Click or press R to try this stall again', cx, cy + 82);
    return;
  }
  // cleared
  const allDone = state.cleared.size >= LEVELS.length;
  ctx.fillStyle = '#8dff57'; ctx.font = 'bold 50px Georgia, serif';
  ctx.fillText(allDone ? 'Night Market Cleared!' : 'Stall Cleared!', cx, cy - 118);
  paintStars(ctx, cx, cy - 52, state.lastStars || 1, 30);
  ctx.fillStyle = '#fff3d6'; ctx.font = '26px Georgia, serif';
  ctx.fillText(
    `${state.level.name} · score ${comboScore.score} · best combo x${comboScore.bestCombo} · misclicks ${misclicks.count}`,
    cx, cy + 8);
  ctx.fillStyle = '#c9d8f5'; ctx.font = '23px Georgia, serif';
  ctx.fillText(
    allDone
      ? `All five stalls lit — ${totalStars(state.starsByLevel)} of 15 stars. The ferry is yours.`
      : `${state.cleared.size} of 5 stalls cleared · ${totalStars(state.starsByLevel)} stars so far`,
    cx, cy + 50);
  ctx.fillStyle = '#ffc94d'; ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(allDone ? 'Click to walk the lane again' : 'Click or press N for the next stall →', cx, cy + 112);
}

function paintMessage(now) {
  if (!state.message || now > state.messageUntil) return;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px Georgia, serif';
  const w = ctx.measureText(state.message).width + 44;
  ctx.fillStyle = 'rgba(13,21,48,0.92)';
  ctx.strokeStyle = 'rgba(255,201,77,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(640 - w / 2, PANEL.y + PANEL.h - 46, w, 38, 19);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.fillText(state.message, 640, PANEL.y + PANEL.h - 26);
}

let lastFrame = performance.now();
let framesPainted = 0;

function frame(nowMs) {
  const now = nowMs;
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const t = now / 1000;

  if (state.phase === 'playing' && !shotMode) {
    state.secondsLeft = Math.max(0, state.secondsLeft - dt);
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole !== state.lastTickSecond && whole > 0) {
      state.lastTickSecond = whole;
      audio.tick();
    }
    if (state.secondsLeft <= 0) timeOut(now);
  }

  ctx.fillStyle = '#0a1024';
  ctx.fillRect(0, 0, 1280, 800);
  paintPanel('left', t, now);
  paintPanel('right', t, now);
  paintControls(ctx);
  paintLevelMap(ctx, state, t);
  paintHud(ctx, {
    level: state.level,
    remaining: remaining(),
    total: state.diffs.length,
    foundCount: state.foundOrder.length,
    secondsLeft: state.secondsLeft,
    timeLimit: state.level.time,
    score: comboScore.score,
    combo: comboScore.comboAlive(now) || shotMode ? comboScore.combo : 0,
    comboFrac: shotMode ? 0.72 : comboScore.comboFraction(now),
    hints: state.hints,
    paused: state.phase === 'paused',
    misclicks: misclicks.count,
  }, t);
  comboScore.paintFloating(ctx, now);
  misclicks.paintShakes(ctx, now);
  paintMessage(now);
  achievements.paintToast(ctx, now, 640);
  paintOverlay(now);

  framesPainted += 1;
  if (framesPainted === 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}

loadProgress();
if (shotMode) stageShot(shotMode);
else startLevel(1);
requestAnimationFrame(frame);
