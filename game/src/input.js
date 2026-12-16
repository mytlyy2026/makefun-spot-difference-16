// input.js — mouse and keyboard for the twin gardens. Clicks land on
// either garden copy, the keyboard drives a crosshair cursor, and every
// button on screen has a key twin so the whole game is playable without
// a mouse.

import { PANEL, panelX, STAGE_W, STAGE_H } from './config.js';
import { GARDENS } from './differences.js';
import { markAt, useHint, startLevel, nextLevel, say } from './world.js';
import { buttonsFor } from './render.js';
import { setMuted, isMuted, playClick } from './audio.js';

function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

export function panelPoint(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  for (const side of [0, 1]) {
    const px = panelX(side);
    if (x >= px && x <= px + PANEL.w) {
      return { side, fx: (x - px) / PANEL.w, fy: (y - PANEL.y) / PANEL.h };
    }
  }
  return null;
}

export function activateButton(world, id) {
  playClick();
  if (id === 'start') startLevel(world, world.levelIndex);
  else if (id === 'levels') {
    world.phase = 'levels';
    world.levelCursor = world.levelIndex;
  } else if (id === 'title') world.phase = 'title';
  else if (id === 'hint') useHint(world);
  else if (id === 'magnify') world.magnify.on = !world.magnify.on;
  else if (id === 'pause') world.paused = !world.paused;
  else if (id === 'restart') startLevel(world, world.levelIndex);
  else if (id === 'next') nextLevel(world);
  else if (id === 'mute') setMuted(!isMuted());
  else if (id === 'hard') {
    world.hard = !world.hard;
    say(world, world.hard ? 'Hard mode on: less time, fewer hints, score ×1.5.' : 'Hard mode off.');
    if (world.phase === 'play') startLevel(world, world.levelIndex);
  } else if (id.startsWith('card-')) {
    const index = Number(id.slice(5));
    world.levelCursor = index;
    if (index < world.progress.unlocked) startLevel(world, index);
    else say(world, 'That garden is locked. Clear the one before it first.');
  }
}

export function attachInput(canvas, world) {
  canvas.addEventListener('pointermove', (event) => {
    const p = stagePoint(canvas, event);
    const panel = panelPoint(p.x, p.y);
    if (panel) {
      world.magnify.side = panel.side;
      world.magnify.fx = panel.fx;
      world.magnify.fy = panel.fy;
      world.cursor.side = panel.side;
      world.cursor.fx = panel.fx;
      world.cursor.fy = panel.fy;
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = stagePoint(canvas, event);
    for (const b of buttonsFor(world)) {
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        activateButton(world, b.id);
        return;
      }
    }
    const panel = panelPoint(p.x, p.y);
    if (panel && world.phase === 'play') {
      world.cursor.visible = false;
      markAt(world, panel.side, panel.fx, panel.fy);
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    const lower = key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(lower)) event.preventDefault();

    if (world.phase === 'title') {
      if (key === 'Enter' || key === ' ') startLevel(world, world.levelIndex);
      else if (lower === 'l') activateButton(world, 'levels');
      else if (lower === 'm') setMuted(!isMuted());
      return;
    }
    if (world.phase === 'levels') {
      if (key === 'ArrowRight' || lower === 'd') world.levelCursor = Math.min(GARDENS.length - 1, world.levelCursor + 1);
      else if (key === 'ArrowLeft' || lower === 'a') world.levelCursor = Math.max(0, world.levelCursor - 1);
      else if (key === 'Enter' || key === ' ') activateButton(world, `card-${world.levelCursor}`);
      else if (/^[1-5]$/.test(key)) activateButton(world, `card-${Number(key) - 1}`);
      else if (lower === 'm') setMuted(!isMuted());
      return;
    }
    if (world.phase === 'win') {
      if (key === 'Enter' || key === ' ') nextLevel(world);
      else if (lower === 'r') startLevel(world, world.levelIndex);
      else if (lower === 'l') activateButton(world, 'levels');
      else if (lower === 'm') setMuted(!isMuted());
      return;
    }
    if (world.phase === 'gameover') {
      if (key === 'Enter' || lower === 'r') startLevel(world, world.levelIndex);
      else if (lower === 'l') activateButton(world, 'levels');
      else if (lower === 'm') setMuted(!isMuted());
      return;
    }

    // play phase
    const step = event.shiftKey ? 0.012 : 0.035;
    const move = (dx, dy) => {
      world.cursor.visible = true;
      world.cursor.fx = Math.max(0.02, Math.min(0.98, world.cursor.fx + dx));
      world.cursor.fy = Math.max(0.02, Math.min(0.98, world.cursor.fy + dy));
      world.magnify.fx = world.cursor.fx;
      world.magnify.fy = world.cursor.fy;
      world.magnify.side = world.cursor.side;
    };
    if (key === 'ArrowLeft' || lower === 'a') move(-step, 0);
    else if (key === 'ArrowRight' || lower === 'd') move(step, 0);
    else if (key === 'ArrowUp' || lower === 'w') move(0, -step);
    else if (key === 'ArrowDown' || lower === 's') move(0, step);
    else if (key === 'Tab') {
      world.cursor.visible = true;
      world.cursor.side = world.cursor.side === 0 ? 1 : 0;
      world.magnify.side = world.cursor.side;
    } else if (key === 'Enter' || key === ' ') markAt(world, world.cursor.side, world.cursor.fx, world.cursor.fy);
    else if (lower === 'h') useHint(world);
    else if (lower === 'z') world.magnify.held = true;
    else if (lower === 'p') world.paused = !world.paused;
    else if (lower === 'r') startLevel(world, world.levelIndex);
    else if (lower === 'm') setMuted(!isMuted());
    else if (lower === 'l') activateButton(world, 'levels');
    else if (/^[1-5]$/.test(key)) {
      const index = Number(key) - 1;
      if (index < world.progress.unlocked) startLevel(world, index);
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.key.toLowerCase() === 'z') world.magnify.held = false;
  });

  // Losing focus must never leave the magnifier stuck open.
  window.addEventListener('blur', () => {
    world.magnify.held = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}
