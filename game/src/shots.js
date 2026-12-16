// shots.js — deterministic screenshot staging. ?shot=cover|magnify|
// levels|win&seed=1 puts the game into a fixed, honest mid-play state
// (real finds through the real rules, then the clock frozen) so the
// maker's screenshots show the game exactly as a player meets it.

import { GARDENS } from './differences.js';
import { startLevel, markAt, finishLevel } from './world.js';
import { diffPosition } from './differences.js';

function findByClicking(world, diff) {
  const pos = diffPosition(diff, 0);
  return markAt(world, 0, pos.x, pos.y);
}

function stageCover(world) {
  // Bamboo Path (8 differences): three found, five still hiding.
  startLevel(world, 1);
  const diffs = GARDENS[1].differences;
  findByClicking(world, diffs[0]);
  findByClicking(world, diffs[2]);
  findByClicking(world, diffs[5]);
  if (world.lastFind) world.lastFind.at = world.now + 999; // hold the +150 burst for the still
  world.timeLeft = 85; // 60% of 142s: the timer bar sits in its amber band
  world.frozen = true;
  world.message = '';
  world.messageUntil = 0;
}

function stageMagnify(world) {
  // Stone Lantern Court: magnifier open, hint glowing, one fresh mistake,
  // and the timer bar down in the amber.
  startLevel(world, 2);
  const diffs = GARDENS[2].differences;
  findByClicking(world, diffs[0]);
  findByClicking(world, diffs[3]);
  findByClicking(world, diffs[6]);
  markAt(world, 1, 0.14, 0.66); // an honest wrong click: red X, −5s (clear of the lens)
  if (world.lastMistake) world.lastMistake.at = world.now + 999; // hold the red X for the still
  if (world.lastFind) world.lastFind.at = world.now + 999;
  world.hintsLeft = 2;
  world.hintId = diffs[1].id;
  world.hintUntil = world.now + 999;
  world.magnify.on = true;
  world.magnify.side = 0;
  world.magnify.fx = 0.56; // over the banner: zoomed detail, found rings stay visible
  world.magnify.fy = 0.22;
  world.cursor.visible = true;
  world.cursor.side = 0;
  world.cursor.fx = 0.56;
  world.cursor.fy = 0.22;
  world.timeLeft = 25; // 19% of 134s: the timer bar is in its red band
  world.frozen = true;
  world.message = 'Time is slipping — the glow marks one hiding place.';
  world.messageUntil = world.now + 999;
}

function stageLevels(world) {
  world.phase = 'levels';
  world.levelIndex = 2;
  world.levelCursor = 2;
  world.progress = { unlocked: 3, stars: [3, 2, 0, 0, 0] };
  world.frozen = true;
}

function stageWin(world) {
  // Bamboo Path cleared through real clicks, then settled for real.
  startLevel(world, 1);
  for (const diff of GARDENS[1].differences) findByClicking(world, diff);
  // finishLevel already ran on the last find with the full clock; move
  // the clock to where a brisk clear would leave it and recompute the
  // settlement from the same formulas world.js uses, so every printed
  // number still adds up: 8 finds, combos 0+25+…+175, 61s × 5 bonus.
  world.timeLeft = 61;
  world.frozen = true;
  world.message = '';
  world.messageUntil = 0;
  if (world.result) {
    const timeBonus = Math.round(world.timeLeft) * 5;
    const base = world.scoreParts.base;
    const combo = world.scoreParts.combo;
    world.scoreParts.timeBonus = timeBonus;
    world.score = base + combo + timeBonus;
    world.result = {
      ...world.result,
      stars: 3,
      timeLeft: Math.round(world.timeLeft),
      parts: { base, combo, timeBonus, mistakes: 0 },
      score: base + combo + timeBonus,
      accuracy: 100,
      mistakes: 0,
      bestCombo: world.bestCombo,
    };
  }
}

const STAGES = { cover: stageCover, magnify: stageMagnify, levels: stageLevels, win: stageWin };

export function applyShot(world, params) {
  const shot = params.get('shot');
  if (!shot || !STAGES[shot]) return false;
  STAGES[shot](world);
  return true;
}
