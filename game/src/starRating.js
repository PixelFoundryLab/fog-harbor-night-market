// Star rating: each stall earns 1-3 stars from time left, accuracy and
// hints unused, so replaying a stall for a cleaner run always means something.

export function rateStall({ secondsLeft, timeLimit, misclicks, hintsUsed }) {
  let points = 0;
  const timeFrac = timeLimit > 0 ? secondsLeft / timeLimit : 0;
  if (timeFrac >= 0.45) points += 2;
  else if (timeFrac >= 0.2) points += 1;
  if (misclicks === 0) points += 2;
  else if (misclicks <= 2) points += 1;
  if (hintsUsed === 0) points += 1;
  if (points >= 4) return 3;
  if (points >= 2) return 2;
  return 1;
}

export function paintStars(ctx, x, y, earned, size = 22) {
  for (let i = 0; i < 3; i++) {
    paintStar(ctx, x + (i - 1) * size * 2.3, y, size, i < earned);
  }
}

export function paintStar(ctx, x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffc94d' : 'rgba(120,135,180,0.45)';
  ctx.fill();
  ctx.strokeStyle = filled ? '#8a5a08' : 'rgba(120,135,180,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function totalStars(starsByLevel) {
  return Object.values(starsByLevel).reduce((a, b) => a + b, 0);
}
