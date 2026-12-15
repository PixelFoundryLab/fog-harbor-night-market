// Level map: the five stalls of Fog Harbor night market strung along the
// lantern lane. Cleared stalls glow with their stars; click a stall (or
// press 1-5) to walk there. Later stalls hide more, subtler changes.

import { LEVELS, PANEL } from './config.js';
import { paintStar } from './starRating.js';
import { paintLantern } from './scenePainter.js';

export const MAP_Y = 720;

export function stallNodeX(index) {
  return 330 + index * 155;
}

export function paintLevelMap(ctx, state, t) {
  const { currentId, starsByLevel, cleared } = state;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#9db8e8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('NIGHT MARKET LANE', 150, MAP_Y - 16);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('click a stall · keys 1-5', 150, MAP_Y + 12);

  // the lane itself, a dotted lantern-lit path
  ctx.strokeStyle = 'rgba(255,201,77,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([3, 11]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(stallNodeX(0), MAP_Y);
  for (let i = 1; i < LEVELS.length; i++) {
    const x = stallNodeX(i);
    ctx.quadraticCurveTo(x - 78, MAP_Y - 20, x, MAP_Y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  LEVELS.forEach((level, i) => {
    const x = stallNodeX(i);
    const isCurrent = level.id === currentId;
    const isCleared = cleared.has(level.id);
    const bob = isCurrent ? Math.sin(t * 3.2) * 3 : 0;
    if (isCurrent) {
      ctx.strokeStyle = '#8dff57'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(x, MAP_Y + bob, 31, 0, Math.PI * 2); ctx.stroke();
    }
    paintLantern(ctx, x, MAP_Y + bob, 0.95,
      isCleared ? '#ffc94d' : isCurrent ? '#e8452c' : '#46609e', isCleared || isCurrent);
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.arc(x, MAP_Y + bob, 12.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10182e';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(String(level.id), x, MAP_Y + bob + 1);
    ctx.fillStyle = isCurrent ? '#ffffff' : '#c9d8f5';
    ctx.font = `${isCurrent ? 'bold ' : ''}16px Georgia, serif`;
    ctx.fillText(level.name, x, MAP_Y + 42);
    const stars = starsByLevel[level.id] || 0;
    for (let s = 0; s < 3; s++) {
      paintStar(ctx, x + (s - 1) * 19, MAP_Y - 36, 8, s < stars);
    }
  });

  // ferry at the end of the lane
  ctx.fillStyle = '#9db8e8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('LAST FERRY →', 1186, MAP_Y - 8);
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`${cleared.size} / 5 stalls cleared`, 1186, MAP_Y + 16);
}

// Which stall node (if any) a click at canvas coords landed on.
export function stallAtPoint(x, y) {
  for (let i = 0; i < LEVELS.length; i++) {
    if (Math.hypot(x - stallNodeX(i), y - MAP_Y) <= 36) return LEVELS[i].id;
  }
  return null;
}

export function panelAtPoint(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) {
    return { side: 'left', localX: x - PANEL.leftX, localY: y - PANEL.y };
  }
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) {
    return { side: 'right', localX: x - PANEL.rightX, localY: y - PANEL.y };
  }
  return null;
}
