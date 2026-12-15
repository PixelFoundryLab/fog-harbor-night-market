// Combo score: finds in quick succession build a streak multiplier, so a
// sharp eye that keeps moving earns far more than slow careful clicking.

import { SCORING } from './config.js';

export class ComboScore {
  constructor() {
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.lastFindAt = -Infinity;
    this.floating = []; // {x, y, text, born, color}
  }

  reset() {
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.lastFindAt = -Infinity;
    this.floating = [];
  }

  // Register a find at time `now` (ms). Returns the points earned.
  registerFind(now, x, y) {
    if (now - this.lastFindAt <= SCORING.comboWindowMs) this.combo += 1;
    else this.combo = 1;
    this.lastFindAt = now;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const points = SCORING.baseFind + (this.combo - 1) * SCORING.comboStep;
    this.score += points;
    this.floating.push({
      x, y, born: now, color: this.combo >= 3 ? '#ffc94d' : '#8dff57',
      text: this.combo >= 2 ? `+${points}  COMBO x${this.combo}` : `+${points}`,
    });
    return points;
  }

  breakCombo(now, x, y, penalty) {
    this.combo = 0;
    this.score = Math.max(0, this.score + penalty);
    this.floating.push({ x, y, born: now, color: '#ff5d5d', text: `${penalty}` });
  }

  addBonus(points, now, x, y, label) {
    this.score += points;
    this.floating.push({ x, y, born: now, color: '#7fd4ff', text: `${label} +${points}` });
  }

  comboAlive(now) {
    return this.combo > 0 && now - this.lastFindAt <= SCORING.comboWindowMs;
  }

  comboFraction(now) {
    if (!this.comboAlive(now)) return 0;
    return 1 - (now - this.lastFindAt) / SCORING.comboWindowMs;
  }

  paintFloating(ctx, now) {
    this.floating = this.floating.filter((f) => now - f.born < 1400);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const f of this.floating) {
      const age = (now - f.born) / 1400;
      ctx.globalAlpha = 1 - age * age;
      ctx.font = 'bold 30px Georgia, serif';
      ctx.strokeStyle = 'rgba(10,14,32,0.9)'; ctx.lineWidth = 6;
      const fy = f.y - age * 56;
      ctx.strokeText(f.text, f.x, fy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, fy);
    }
    ctx.globalAlpha = 1;
  }
}
