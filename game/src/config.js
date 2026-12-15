// Fog Harbor Night Market — spot the difference. Tuning, levels and palette.
// One rainy-season night in Fog Harbor: five stalls along the lantern lane,
// each stall hides a handful of changes between the left and right picture.

export const VIEW = { width: 1280, height: 800 };
export const PANEL = { w: 606, h: 548, y: 118, leftX: 18, rightX: 656 };
export const HUD = { topH: 106, bottomY: 678 };

export const PALETTE = {
  ink: '#10182e',
  nightTop: '#16264d',
  nightMid: '#1d3468',
  nightLow: '#2a4479',
  fog: 'rgba(190,214,255,0.16)',
  paper: '#fff3d6',
  gold: '#ffc94d',
  amber: '#ff9d3c',
  lanternRed: '#e8452c',
  lanternTeal: '#1fb6a6',
  lanternPink: '#f06ba8',
  wood: '#6b4630',
  woodDark: '#4a2f20',
  cream: '#ffe9bd',
  lime: '#8dff57',
  coral: '#ff5d5d',
  sky: '#7fd4ff',
};

export const LEVELS = [
  {
    id: 1, name: 'Lantern Lane', sign: '灯笼巷', sub: 'Auntie Fen sells paper lanterns',
    theme: 'lanterns', diffs: 7, time: 150, hints: 3, seed: 1103,
    awning: ['#e8452c', '#fff3d6'], signBg: '#7a1f16', accent: '#ffc94d',
    goods: ['lantern', 'lantern', 'jar', 'lantern', 'bowl', 'lantern'],
    shelf: ['jar', 'lantern', 'bowl', 'jar', 'lantern'],
    story: 'The lane lights up at dusk. Someone repainted a few lanterns.',
  },
  {
    id: 2, name: 'Sweet Soup Stall', sign: '糖水铺', sub: 'Old Bo ladles ginger soup',
    theme: 'soup', diffs: 8, time: 150, hints: 3, seed: 2207,
    awning: ['#1fb6a6', '#fff3d6'], signBg: '#0d4f47', accent: '#7ff0d4',
    goods: ['bowl', 'pot', 'bowl', 'jar', 'bowl', 'pot'],
    shelf: ['jar', 'bowl', 'jar', 'bowl', 'jar'],
    story: 'Steam, ginger and red dates. The bowls keep changing colour.',
  },
  {
    id: 3, name: 'Fishing Dock', sign: '渔船码头', sub: 'Captain Luo mends his nets',
    theme: 'dock', diffs: 8, time: 140, hints: 3, seed: 3311,
    awning: ['#2a6fd6', '#fff3d6'], signBg: '#173a6e', accent: '#7fd4ff',
    goods: ['fish', 'crate', 'fish', 'jar', 'fish', 'crate'],
    shelf: ['fish', 'jar', 'fish', 'crate', 'fish'],
    story: 'The tide is in and the catch is laid out under the lamps.',
  },
  {
    id: 4, name: 'Mask Stall', sign: '面具摊', sub: 'Sister Qiu paints opera masks',
    theme: 'masks', diffs: 9, time: 140, hints: 2, seed: 4417,
    awning: ['#8b3fd9', '#fff3d6'], signBg: '#3d1a63', accent: '#e0aaff',
    goods: ['mask', 'mask', 'jar', 'mask', 'mask', 'bowl'],
    shelf: ['mask', 'mask', 'mask', 'mask', 'mask'],
    story: 'Every mask watches you back. One of them changed its face.',
  },
  {
    id: 5, name: 'Fog Harbor Teahouse', sign: '雾港茶馆', sub: 'The last ferry waits for tea',
    theme: 'teahouse', diffs: 10, time: 150, hints: 2, seed: 5521,
    awning: ['#c98a1b', '#fff3d6'], signBg: '#5c3a08', accent: '#ffd97a',
    goods: ['teapot', 'cup', 'teapot', 'jar', 'cup', 'teapot'],
    shelf: ['jar', 'teapot', 'cup', 'jar', 'teapot'],
    story: 'Final stall before the ferry. Ten changes hide in the steam.',
  },
];

export const SCORING = {
  baseFind: 100,
  comboStep: 25,
  comboWindowMs: 6000,
  misclickScore: -40,
  misclickSeconds: 5,
  hintScore: -60,
  timeBonusPerSecond: 4,
};

export function levelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Deterministic RNG so every visit to a stall hides the same fair changes.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleWith(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
