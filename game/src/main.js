// main.js — entry point: build the world, wire input, run the frame
// loop, and expose the world for the maker's screenshot script.

import { createWorld, tickWorld } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;
const world = createWorld(seed);
applyShot(world, params);
attachInput(canvas, world);

// The screenshot and test scripts read live state from here; the game
// itself never depends on it.
window.__teagarden = { world };

// If the tab loses focus mid-hunt, hold the tea: pause rather than
// letting the clock drain unseen.
window.addEventListener('blur', () => {
  if (world.phase === 'play' && !world.frozen) world.paused = true;
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tickWorld(world, dt);
  render(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
