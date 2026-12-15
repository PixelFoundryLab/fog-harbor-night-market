// HUD renderer: the frame around the two pictures. The remaining count is
// huge and central, the clock bar drains in plain sight, combo and score
// sit beside it, and hint lanterns + buttons are always within reach.

import { formatClock } from './config.js';
import { paintLantern } from './scenePainter.js';

export const BUTTONS = [
  { id: 'hint', label: 'HINT LANTERN · H', x: 748, y: 68, w: 168, h: 34 },
  { id: 'pause', label: 'PAUSE · SPACE', x: 928, y: 68, w: 152, h: 34 },
  { id: 'restart', label: 'RESTART · R', x: 1092, y: 68, w: 168, h: 34 },
];

export function buttonAtPoint(x, y) {
  for (const b of BUTTONS) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
  }
  return null;
}

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
}

export function paintHud(ctx, state, t) {
  const { level, remaining, total, foundCount, secondsLeft, timeLimit,
    score, combo, comboFrac, hints, paused, misclicks } = state;

  // top bar backing
  const bar = ctx.createLinearGradient(0, 0, 0, 110);
  bar.addColorStop(0, '#0d1530');
  bar.addColorStop(1, '#16264d');
  ctx.fillStyle = bar; ctx.fillRect(0, 0, 1280, 110);
  ctx.fillStyle = 'rgba(255,201,77,0.9)'; ctx.fillRect(0, 108, 1280, 2.4);

  // title + stall name, left
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9bd';
  ctx.font = 'bold 32px Georgia, "Songti SC", serif';
  ctx.fillText('雾港夜市找不同', 20, 28);
  ctx.fillStyle = '#9db8e8';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText('FOG HARBOR NIGHT MARKET', 21, 55);
  ctx.fillStyle = '#ffffff';
  const stallLine = `Stall ${level.id} · ${level.name} ${level.sign}`;
  ctx.font = `bold ${stallLine.length > 34 ? 19 : 22}px Georgia, serif`;
  ctx.fillText(stallLine, 20, 87);

  // the remaining counter, huge and central
  const cx = 562;
  pill(ctx, cx - 166, 8, 332, 94, 'rgba(232,69,44,0.16)');
  ctx.strokeStyle = 'rgba(255,157,60,0.85)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.roundRect(cx - 166, 8, 332, 94, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb347';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('DIFFERENCES REMAINING · 还剩', cx, 27);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText(String(remaining), cx - 56, 68);
  ctx.font = 'bold 29px Georgia, serif';
  ctx.fillStyle = '#ffe9bd';
  ctx.fillText(`of ${total} 处`, cx + 44, 72);
  for (let i = 0; i < total; i++) {
    const px = cx - (total - 1) * 13 + i * 26;
    ctx.beginPath(); ctx.arc(px, 93, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = i < foundCount ? '#8dff57' : 'rgba(157,184,232,0.4)';
    ctx.fill();
    if (i < foundCount) {
      ctx.strokeStyle = '#10182e'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px - 3.6, 93); ctx.lineTo(px - 1, 96); ctx.lineTo(px + 4, 89.4);
      ctx.stroke();
    }
  }

  // clock + draining bar
  const tx = 748;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9db8e8'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('TIME LEFT', tx, 22);
  const urgent = secondsLeft <= 20;
  ctx.fillStyle = urgent && Math.sin(t * 7) > 0 ? '#ff5d5d' : '#ffffff';
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText(formatClock(secondsLeft), tx, 50);
  const frac = Math.max(0, Math.min(1, secondsLeft / timeLimit));
  pill(ctx, tx + 104, 42, 64, 12, 'rgba(157,184,232,0.3)');
  pill(ctx, tx + 104, 42, Math.max(12, 64 * frac), 12, urgent ? '#ff5d5d' : '#ffc94d');

  // score + combo / misclicks
  ctx.fillStyle = '#9db8e8'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('SCORE', 928, 22);
  ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(String(score), 928, 50);
  if (combo >= 2) {
    ctx.fillStyle = '#ffc94d'; ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText(`COMBO x${combo}`, 1016, 42);
    pill(ctx, 1016, 58, 104, 8, 'rgba(255,201,77,0.3)');
    pill(ctx, 1016, 58, Math.max(8, 104 * comboFrac), 8, '#ffc94d');
  } else if (misclicks > 0) {
    ctx.fillStyle = '#ff8d8d'; ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`misclicks ${misclicks}`, 1016, 50);
  }

  // hint lanterns, top right
  ctx.fillStyle = '#9db8e8'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('HINTS', 1172, 22);
  hints.paintRow(ctx, 1166, 46, paintLantern, 38);

  // buttons row
  for (const b of BUTTONS) {
    pill(ctx, b.x, b.y, b.w, b.h, 'rgba(255,201,77,0.16)');
    ctx.strokeStyle = 'rgba(255,201,77,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, b.h / 2); ctx.stroke();
    ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 16.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.id === 'pause' && paused ? 'RESUME · SPACE' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
}

// Bottom strip backing + controls line, so the game teaches itself.
export function paintControls(ctx) {
  ctx.fillStyle = '#0d1530'; ctx.fillRect(0, 672, 1280, 128);
  ctx.fillStyle = 'rgba(255,201,77,0.55)'; ctx.fillRect(0, 672, 1280, 2);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#c9d8f5';
  ctx.font = '16.5px Georgia, serif';
  ctx.fillText(
    'Click either picture where it changed  ·  H = hint lantern  ·  SPACE = pause  ·  R = restart stall  ·  1-5 = walk to a stall  ·  M = mute',
    640, 788);
}
