// Achievements: small honours for sharp eyes — flawless stalls, long combos,
// hint-free runs and clearing the whole night market before the ferry.

export const ACHIEVEMENTS = [
  { id: 'first-find', name: 'First Lantern', desc: 'Find your first difference' },
  { id: 'combo-4', name: 'Quick Eyes', desc: 'Reach a x4 combo' },
  { id: 'flawless', name: 'Steady Hand', desc: 'Clear a stall with no misclicks' },
  { id: 'no-hints', name: 'Own Light', desc: 'Clear a stall using no hint lanterns' },
  { id: 'speedy', name: 'Before the Ferry', desc: 'Clear a stall with half the clock left' },
  { id: 'market-master', name: 'Night Market Master', desc: 'Clear all five stalls' },
  { id: 'three-stars', name: 'Golden Signboard', desc: 'Earn 3 stars on any stall' },
];

export class Achievements {
  constructor() {
    this.unlocked = new Set();
    this.toast = null; // {name, born}
  }

  unlock(id, now) {
    if (this.unlocked.has(id)) return false;
    this.unlocked.add(id);
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (def) this.toast = { name: def.name, desc: def.desc, born: now };
    return true;
  }

  checkStallClear({ misclicks, hintsUsed, secondsLeft, timeLimit, stars, clearedCount }, now) {
    if (misclicks === 0) this.unlock('flawless', now);
    if (hintsUsed === 0) this.unlock('no-hints', now);
    if (secondsLeft >= timeLimit / 2) this.unlock('speedy', now);
    if (stars === 3) this.unlock('three-stars', now);
    if (clearedCount >= 5) this.unlock('market-master', now);
  }

  paintToast(ctx, now, cx) {
    if (!this.toast) return;
    const age = now - this.toast.born;
    if (age > 3400) { this.toast = null; return; }
    const slide = Math.min(1, age / 320);
    const y = 84 + slide * 8;
    ctx.globalAlpha = age > 2900 ? 1 - (age - 2900) / 500 : 1;
    ctx.fillStyle = 'rgba(16,24,46,0.94)';
    ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 2.6;
    const w = 430, h = 58;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, y, w, h, 14);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffc94d';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`★ ${this.toast.name}`, cx, y + 20);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '17px Georgia, serif';
    ctx.fillText(this.toast.desc, cx, y + 42);
    ctx.globalAlpha = 1;
  }
}
