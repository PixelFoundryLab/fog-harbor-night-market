// Difference forge: lays out every prop in a stall scene, then forges the
// hidden changes for the right-hand picture. Each change is fair (big enough
// to see once spotted, spaced from its neighbours) and clickable on either
// picture. Kinds: colour swap, missing, extra, bigger, moved, sign character.

import { mulberry32, shuffleWith } from './config.js';

export const LAYOUT = {
  moon: { x: 522, y: 62, r: 30 },
  sign: { x: 303, y: 164, w: 216, h: 58 },
  awning: { x: 52, y: 196, w: 502, h: 58 },
  shelfY: 312,
  counterY: 424,
  vendor: { x: 356, headY: 358 },
  customerL: { x: 92, headY: 478 },
  customerR: { x: 514, headY: 478 },
  cat: { x: 466, y: 402 },
  crate: { x: 66, y: 492 },
  barrel: { x: 540, y: 492 },
};

export function lanternStringPositions() {
  const pts = [];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    pts.push({ x: 56 + t * 494, y: 52 + Math.sin(t * Math.PI) * 34 });
  }
  return pts;
}

export function shelfPositions() {
  return [118, 196, 303, 410, 488].map((x) => ({ x, y: LAYOUT.shelfY }));
}

export function goodsPositions() {
  return [116, 188, 258, 348, 418, 488].map((x) => ({ x, y: LAYOUT.counterY }));
}

export function hangingPositions() {
  return [128, 224, 382, 478].map((x) => ({ x, y: 282 }));
}

export function windowPositions() {
  return [
    { x: 66, y: 168 }, { x: 128, y: 150 }, { x: 470, y: 148 }, { x: 532, y: 170 },
  ];
}

// Every change a stall could hide, with where it sits and how it reads.
function candidateChanges(level) {
  const c = [];
  const add = (key, x, y, r, kind, label) => c.push({ key, x, y, r, kind, label });

  lanternStringPositions().forEach((p, i) => {
    if (i % 2 === 0) add(`lantern:${i}:color`, p.x, p.y, 40, 'colour', 'a lantern changed colour');
    else add(`lantern:${i}:missing`, p.x, p.y, 40, 'missing', 'a lantern went out');
  });
  shelfPositions().forEach((p, i) => {
    add(`shelf:${i}:color`, p.x, p.y - 26, 42, 'colour', 'a shelf item changed colour');
    add(`shelf:${i}:scale`, p.x, p.y - 26, 44, 'size', 'a shelf item grew');
  });
  goodsPositions().forEach((p, i) => {
    add(`goods:${i}:missing`, p.x, p.y - 24, 42, 'missing', 'something left the counter');
    add(`goods:${i}:color`, p.x, p.y - 24, 42, 'colour', 'a counter item changed colour');
  });
  hangingPositions().forEach((p, i) => {
    add(`hang:${i}:color`, p.x, p.y, 38, 'colour', 'a hanging charm changed colour');
  });
  windowPositions().forEach((p, i) => {
    add(`window:${i}:lit`, p.x, p.y, 34, 'missing', 'a rooftop window went dark');
  });
  add('moon:color', LAYOUT.moon.x, LAYOUT.moon.y, 46, 'colour', 'the moon turned amber');
  add('sign:char', LAYOUT.sign.x + 52, LAYOUT.sign.y, 48, 'sign', 'the signboard character changed');
  add('awning:stripe', 150, 224, 46, 'colour', 'an awning stripe changed colour');
  add('cat:missing', LAYOUT.cat.x, LAYOUT.cat.y, 42, 'missing', 'the stall cat wandered off');
  add('hat:color', LAYOUT.vendor.x, LAYOUT.vendor.headY - 26, 42, 'colour', "the vendor's hat changed colour");
  add('scarf:color', LAYOUT.customerL.x, LAYOUT.customerL.headY - 8, 42, 'colour', "a customer's scarf changed colour");
  add('extra:jar', 152, LAYOUT.counterY - 22, 40, 'extra', 'an extra jar appeared');
  add('goods:2:move', 284, LAYOUT.counterY - 24, 46, 'moved', 'an item slid along the counter');
  add('flag:color', 76, 120, 40, 'colour', 'the lane flag changed colour');
  if (level.theme === 'dock') add('boat:sail', 110, 250, 48, 'colour', 'the boat sail changed colour');
  if (level.theme === 'teahouse') add('steam:extra', 420, 330, 44, 'extra', 'extra steam curls up');
  return c;
}

// Pick `count` changes, spread out so two rings never crowd each other.
export function forgeDifferences(level) {
  const rng = mulberry32(level.seed);
  const pool = shuffleWith(rng, candidateChanges(level));
  // Always keep one sign/colour anchor so the pair reads as "same stall".
  const picked = [];
  const farEnough = (cand, minDist) =>
    picked.every((p) => Math.hypot(p.x - cand.x, p.y - cand.y) >= minDist) &&
    !picked.some((p) => p.key.split(':').slice(0, 2).join(':') === cand.key.split(':').slice(0, 2).join(':'));
  for (const minDist of [118, 96, 76, 0]) {
    for (const cand of pool) {
      if (picked.length >= level.diffs) break;
      if (picked.includes(cand)) continue;
      if (farEnough(cand, minDist)) picked.push(cand);
    }
    if (picked.length >= level.diffs) break;
  }
  return picked.map((d, i) => ({ ...d, id: i, found: false }));
}

export function describeKind(kind) {
  return {
    colour: 'colour swap', missing: 'something missing', extra: 'something extra',
    size: 'grew bigger', moved: 'slid over', sign: 'sign changed',
  }[kind] || kind;
}

// Hit test in panel-local coordinates; generous radius keeps it friendly.
export function differenceAt(diffs, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}
