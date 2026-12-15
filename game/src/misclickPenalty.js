// Misclick penalty: tapping where nothing changed costs points and seconds
// and breaks the combo — wild clicking is never the winning strategy.

import { SCORING } from './config.js';

export class MisclickPenalty {
  constructor() {
    this.count = 0;
    this.shakes = []; // {x, y, born}
  }

  reset() {
    this.count = 0;
    this.shakes = [];
  }

  // Returns {scoreDelta, secondsLost} for one wrong tap.
  registerMisclick(now, x, y) {
    this.count += 1;
    this.shakes.push({ x, y, born: now });
    return { scoreDelta: SCORING.misclickScore, secondsLost: SCORING.misclickSeconds };
  }

  accuracy(foundCount) {
    const total = foundCount + this.count;
    return total === 0 ? 1 : foundCount / total;
  }

  paintShakes(ctx, now) {
    this.shakes = this.shakes.filter((s) => now - s.born < 650);
    for (const s of this.shakes) {
      const age = (now - s.born) / 650;
      const wobble = Math.sin(age * Math.PI * 6) * 7 * (1 - age);
      ctx.globalAlpha = 1 - age;
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const r = 17;
      ctx.beginPath();
      ctx.moveTo(s.x + wobble - r, s.y - r); ctx.lineTo(s.x + wobble + r, s.y + r);
      ctx.moveTo(s.x + wobble + r, s.y - r); ctx.lineTo(s.x + wobble - r, s.y + r);
      ctx.stroke();
      ctx.font = 'bold 24px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ff5d5d';
      ctx.fillText(`-${SCORING.misclickSeconds}s`, s.x + wobble, s.y - 34);
    }
    ctx.globalAlpha = 1;
  }
}
