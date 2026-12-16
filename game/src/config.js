// config.js — stage geometry, scoring constants and difficulty knobs for
// Paper Cranes: Twin Tea Gardens. One place for every number the other
// modules share, so the ledger in the UI and the rules in world.js agree.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// The two garden panels, in stage pixels. Difference coordinates in
// differences.js are fractions of one panel, so both panels share them.
export const PANEL = { y: 168, w: 572, h: 452, leftX: 36, rightX: 672 };

export const panelX = (side) => (side === 0 ? PANEL.leftX : PANEL.rightX);
export const toStageX = (side, fx) => panelX(side) + fx * PANEL.w;
export const toStageY = (fy) => PANEL.y + fy * PANEL.h;

// Click tolerance as a fraction of panel width, per difficulty.
export const HIT_RADIUS = { normal: 0.062, hard: 0.045 };

export const SCORE = {
  basePerFind: 100,
  comboStep: 25,
  mistakePenalty: 30,
  mistakeTimePenalty: 5,
  timeBonusPerSecond: 5,
  hardMultiplier: 1.5,
};

export const HEARTS = { total: 3, mistakesPerHeart: 3 };

export const HINTS = { normal: 3, hard: 1 };
export const HARD_TIME_FACTOR = 0.6;

// Per-garden time limits in seconds; later gardens ask for more finds in
// less time, which is the difficulty ramp the level cards advertise.
export const TIME_LIMITS = [150, 142, 134, 126, 118];

// The twin magnifier zooms both gardens by this factor around the
// pointer, so a detail can be compared without losing its twin.
export const MAGNIFY_ZOOM = 2.1;
export const MAGNIFY_RADIUS = 104;

export const PALETTE = {
  ink: '#1d2b21',
  paper: '#f4efe2',
  moss: '#3f6b4f',
  bamboo: '#5d8a5a',
  gold: '#e8b64c',
  vermilion: '#d64533',
  teal: '#2e7f86',
  plum: '#7a4a6e',
  skyTop: '#bfe0d8',
  skyBottom: '#eef3df',
};
