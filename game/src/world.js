// world.js — the game state and its rules: starting a garden, marking a
// difference, mistakes and hearts, hints, the timer, scoring and stars.
// Rendering and input live elsewhere; this file only decides what is true.

import { GARDENS, diffPosition } from './differences.js';
import { HIT_RADIUS, SCORE, HEARTS, HINTS, HARD_TIME_FACTOR, TIME_LIMITS, PANEL } from './config.js';
import { playFind, playMistake, playHint, playWin, playLose } from './audio.js';

export function createWorld(seed = 1) {
  return {
    seed,
    phase: 'title', // title | levels | play | win | gameover
    paused: false,
    frozen: false, // screenshot staging freezes the clock
    hard: false,
    levelIndex: 0,
    levelCursor: 0,
    found: new Set(),
    foundOrder: [],
    mistakes: 0,
    combo: 0,
    bestCombo: 0,
    score: 0,
    scoreParts: { base: 0, combo: 0, timeBonus: 0, mistakes: 0 },
    timeLeft: 0,
    timeLimit: 0,
    hintsLeft: 0,
    hintId: null,
    hintUntil: 0,
    lastMistake: null, // {side, fx, fy, at}
    lastFind: null, // {id, at}
    cursor: { side: 0, fx: 0.5, fy: 0.5, visible: false },
    magnify: { on: false, held: false, side: 0, fx: 0.5, fy: 0.5 },
    result: null,
    progress: { unlocked: 1, stars: [0, 0, 0, 0, 0] },
    message: '',
    messageUntil: 0,
    now: 0,
  };
}

export function garden(world) {
  return GARDENS[world.levelIndex];
}

export function remainingCount(world) {
  return garden(world).differences.length - world.found.size;
}

export function heartsLeft(world) {
  return Math.max(0, HEARTS.total - Math.floor(world.mistakes / HEARTS.mistakesPerHeart));
}

export function startLevel(world, index) {
  world.levelIndex = Math.max(0, Math.min(GARDENS.length - 1, index));
  world.levelCursor = world.levelIndex;
  world.found = new Set();
  world.foundOrder = [];
  world.mistakes = 0;
  world.combo = 0;
  world.bestCombo = 0;
  world.score = 0;
  world.scoreParts = { base: 0, combo: 0, timeBonus: 0, mistakes: 0 };
  const base = TIME_LIMITS[world.levelIndex];
  world.timeLimit = world.hard ? Math.round(base * HARD_TIME_FACTOR) : base;
  world.timeLeft = world.timeLimit;
  world.hintsLeft = world.hard ? HINTS.hard : HINTS.normal;
  world.hintId = null;
  world.lastMistake = null;
  world.lastFind = null;
  world.result = null;
  world.paused = false;
  world.phase = 'play';
  world.cursor = { side: 0, fx: 0.5, fy: 0.5, visible: false };
  say(world, `${garden(world).name}: find ${garden(world).differences.length} differences.`);
}

export function say(world, text, seconds = 2.6) {
  world.message = text;
  world.messageUntil = world.now + seconds;
}

function hitRadius(world) {
  return world.hard ? HIT_RADIUS.hard : HIT_RADIUS.normal;
}

// Which unfound difference (if any) a panel-fraction point marks. The
// check uses the position in the copy that was clicked, so a moved
// object is found where it visibly sits in either garden.
export function differenceAt(world, side, fx, fy) {
  const r = hitRadius(world);
  let best = null;
  let bestDist = Infinity;
  for (const diff of garden(world).differences) {
    if (world.found.has(diff.id)) continue;
    const pos = diffPosition(diff, side);
    const dx = (fx - pos.x) * PANEL.w;
    const dy = (fy - pos.y) * PANEL.h;
    const dist = Math.hypot(dx, dy) / PANEL.w;
    if (dist <= r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

export function markAt(world, side, fx, fy) {
  if (world.phase !== 'play' || world.paused) return 'ignored';
  const diff = differenceAt(world, side, fx, fy);
  if (diff) {
    world.found.add(diff.id);
    world.foundOrder.push(diff.id);
    world.combo += 1;
    world.bestCombo = Math.max(world.bestCombo, world.combo);
    const comboBonus = SCORE.comboStep * (world.combo - 1);
    world.scoreParts.base += SCORE.basePerFind;
    world.scoreParts.combo += comboBonus;
    world.score += SCORE.basePerFind + comboBonus;
    world.lastFind = { id: diff.id, at: world.now };
    if (world.hintId === diff.id) world.hintId = null;
    playFind(world.combo);
    if (remainingCount(world) === 0) finishLevel(world, true);
    else say(world, `Found! ${remainingCount(world)} to go.`);
    return 'found';
  }
  world.mistakes += 1;
  world.combo = 0;
  world.scoreParts.mistakes -= SCORE.mistakePenalty;
  world.score = Math.max(0, world.score - SCORE.mistakePenalty);
  world.timeLeft = Math.max(0, world.timeLeft - SCORE.mistakeTimePenalty);
  world.lastMistake = { side, fx, fy, at: world.now };
  playMistake();
  if (heartsLeft(world) <= 0) finishLevel(world, false, 'Out of hearts');
  else if (world.timeLeft <= 0) finishLevel(world, false, 'Out of time');
  else say(world, `Not there. −${SCORE.mistakeTimePenalty}s`);
  return 'mistake';
}

export function useHint(world) {
  if (world.phase !== 'play' || world.paused) return false;
  if (world.hintsLeft <= 0) {
    say(world, 'No hints left in this garden.');
    return false;
  }
  const unfound = garden(world).differences.filter((d) => !world.found.has(d.id));
  if (!unfound.length) return false;
  world.hintsLeft -= 1;
  world.hintId = unfound[0].id;
  world.hintUntil = world.now + 4;
  playHint();
  say(world, 'A soft glow marks the neighbourhood of one difference.');
  return true;
}

export function starRating(world) {
  const frac = world.timeLimit ? world.timeLeft / world.timeLimit : 0;
  if (world.mistakes <= 1 && frac >= 0.3) return 3;
  if (world.mistakes <= 3 && frac >= 0.12) return 2;
  return 1;
}

export function finishLevel(world, won, reason = '') {
  if (won) {
    const timeBonus = Math.round(world.timeLeft) * SCORE.timeBonusPerSecond;
    world.scoreParts.timeBonus = timeBonus;
    world.score += timeBonus;
    if (world.hard) {
      world.score = Math.round(world.score * SCORE.hardMultiplier);
      for (const k of Object.keys(world.scoreParts)) world.scoreParts[k] = Math.round(world.scoreParts[k] * SCORE.hardMultiplier);
    }
    const stars = starRating(world);
    world.progress.stars[world.levelIndex] = Math.max(world.progress.stars[world.levelIndex], stars);
    world.progress.unlocked = Math.max(world.progress.unlocked, Math.min(GARDENS.length, world.levelIndex + 2));
    const clicks = world.found.size + world.mistakes;
    world.result = {
      won: true,
      stars,
      score: world.score,
      parts: { ...world.scoreParts },
      accuracy: clicks ? Math.round((world.found.size / clicks) * 100) : 100,
      timeLeft: Math.round(world.timeLeft),
      mistakes: world.mistakes,
      bestCombo: world.bestCombo,
    };
    world.phase = 'win';
    playWin();
  } else {
    world.result = { won: false, reason, found: world.found.size, total: garden(world).differences.length };
    world.phase = 'gameover';
    playLose();
  }
}

export function tickWorld(world, dt) {
  world.now += dt;
  if (world.phase !== 'play' || world.paused || world.frozen) return;
  world.timeLeft -= dt;
  if (world.hintId && world.now > world.hintUntil) world.hintId = null;
  if (world.timeLeft <= 0) {
    world.timeLeft = 0;
    finishLevel(world, false, 'Out of time');
  }
}

// One snapshot of the hunt's countable state, shared by the ledger
// strip, the settlement recheck and the maker's tests: found + left
// always equals the garden's difference total.
export function ledgerSnapshot(world) {
  const total = garden(world).differences.length;
  return { total, found: world.found.size, left: total - world.found.size, mistakes: world.mistakes };
}

export function nextLevel(world) {
  if (world.levelIndex < GARDENS.length - 1) startLevel(world, world.levelIndex + 1);
  else world.phase = 'levels';
}
