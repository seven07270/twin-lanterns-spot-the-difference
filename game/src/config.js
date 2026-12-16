// Twin Lanterns — shared constants: panel geometry, palette, difficulties, scoring.
// Every scene is painted in the same logical panel space, so a difference has one
// (x, y, r) that means the same spot on the left picture and the right picture.

export const PANEL = { width: 560, height: 420 };

export const PALETTE = {
  ink: '#101826',
  deepBlue: '#16233a',
  slate: '#33465f',
  mist: '#8fa6bd',
  paper: '#f3e9d2',
  amber: '#ffb454',
  amberSoft: '#ffd9a0',
  coral: '#ff7a66',
  teal: '#3ec6b8',
  leaf: '#5da271',
  plum: '#7a5c8f',
};

export const DIFFICULTIES = {
  relaxed: {
    id: 'relaxed',
    label: 'Relaxed',
    blurb: 'Extra time, five hints, no penalty for a wrong tap.',
    timeScale: 1.6,
    hints: 5,
    missPenaltySeconds: 0,
    missPenaltyScore: 0,
    tolerance: 1.3,
    scoreScale: 1,
  },
  classic: {
    id: 'classic',
    label: 'Classic',
    blurb: 'The intended hunt: three hints, a wrong tap costs five seconds.',
    timeScale: 1,
    hints: 3,
    missPenaltySeconds: 5,
    missPenaltyScore: 25,
    tolerance: 1,
    scoreScale: 1,
  },
  expert: {
    id: 'expert',
    label: 'Expert',
    blurb: 'Short clock, one hint, tight taps, double score.',
    timeScale: 0.68,
    hints: 1,
    missPenaltySeconds: 10,
    missPenaltyScore: 50,
    tolerance: 0.78,
    scoreScale: 2,
  },
};

export const SCORE = {
  perFind: 100,
  comboStep: 25,
  comboWindowSeconds: 9,
  hintCost: 60,
  timeBonusPerSecond: 10,
};

export const BEST_KEY = 'twin-lanterns-best-v1';
