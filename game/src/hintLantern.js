// Hint lantern: a limited number of paper lanterns per stall. Lighting one
// sends its glow to circle a still-unfound difference for a few seconds,
// at a small score cost — help that behaves, never a free answer key.

import { SCORING } from './config.js';

export class HintLantern {
  constructor(count) {
    this.total = count;
    this.left = count;
    this.target = null;
    this.litUntil = 0;
  }

  reset(count) {
    this.total = count;
    this.left = count;
    this.target = null;
    this.litUntil = 0;
  }

  // Light a lantern over a random unfound difference. Returns it, or null.
  light(diffs, now) {
    if (this.left <= 0) return null;
    const unfound = diffs.filter((d) => !d.found);
    if (unfound.length === 0) return null;
    this.left -= 1;
    this.target = unfound[Math.floor(Math.random() * unfound.length)];
    this.litUntil = now + 4200;
    return this.target;
  }

  activeTarget(now) {
    if (!this.target || this.target.found || now > this.litUntil) return null;
    return this.target;
  }

  scoreCost() {
    return SCORING.hintScore;
  }

  // Row of little lanterns for the HUD: lit gold = still available.
  paintRow(ctx, x, y, paintLanternFn, spacing = 44) {
    for (let i = 0; i < this.total; i++) {
      const lit = i < this.left;
      paintLanternFn(ctx, x + i * spacing, y, 0.62, lit ? '#ffc94d' : '#3a4266', lit);
    }
  }
}
