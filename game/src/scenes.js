// scenes.js — vector painting of the five tea gardens. Every garden is
// drawn twice from the same code: the left copy uses each difference's
// `a` value, the right copy its `b` value, so a difference can never be
// a ghost that exists in the data but not on the canvas.

import { PANEL, panelX, PALETTE } from './config.js';
import { gardenStream, range } from './random.js';
import { diffPosition } from './differences.js';

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

// ---- garden backdrops, one painter per theme --------------------------

function paintSky(ctx, x, top, bottom) {
  const grad = ctx.createLinearGradient(0, PANEL.y, 0, PANEL.y + PANEL.h);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(x, PANEL.y, PANEL.w, PANEL.h);
}

function paintPond(ctx, x, seed) {
  paintSky(ctx, x, '#bfe0d8', '#eef3df');
  ellipse(ctx, x + PANEL.w * 0.5, PANEL.y + PANEL.h * 0.68, PANEL.w * 0.46, PANEL.h * 0.3, '#7fb8ad');
  ellipse(ctx, x + PANEL.w * 0.5, PANEL.y + PANEL.h * 0.68, PANEL.w * 0.4, PANEL.h * 0.25, '#97c9bd');
  const rng = gardenStream(seed, 0, 'ripples');
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const rx = x + range(rng, 60, PANEL.w - 60);
    const ry = PANEL.y + range(rng, PANEL.h * 0.5, PANEL.h * 0.9);
    ctx.beginPath();
    ctx.ellipse(rx, ry, range(rng, 14, 34), 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, x + 70, PANEL.y + 60, 90, 34, '#8fbf8a');
  ellipse(ctx, x + PANEL.w - 70, PANEL.y + 52, 100, 36, '#7fae7a');
}

function paintBamboo(ctx, x, seed) {
  paintSky(ctx, x, '#cfe6c8', '#eef3df');
  // Distant hills behind the grove, so the scene has depth to study.
  ellipse(ctx, x + PANEL.w * 0.2, PANEL.y + PANEL.h * 0.36, 160, 48, 'rgba(150,190,130,.55)');
  ellipse(ctx, x + PANEL.w * 0.8, PANEL.y + PANEL.h * 0.3, 175, 54, 'rgba(135,180,118,.5)');
  const rng = gardenStream(seed, 1, 'stalks');
  for (let i = 0; i < 9; i++) {
    const bx = x + 30 + i * ((PANEL.w - 60) / 8) + range(rng, -8, 8);
    ctx.fillStyle = i % 2 ? '#5d8a5a' : '#6f9d63';
    ctx.fillRect(bx, PANEL.y + 20, 13, PANEL.h - 90);
    ctx.fillStyle = 'rgba(29,43,33,.35)';
    for (let s = 0; s < 5; s++) ctx.fillRect(bx, PANEL.y + 70 + s * 76, 13, 4);
    ellipse(ctx, bx + 16, PANEL.y + 44, 26, 9, '#7fae5f');
    ellipse(ctx, bx - 8, PANEL.y + 74, 22, 8, '#8fbf6f');
    // A mid-height leaf spray on alternating stalks.
    if (i % 2 === 0) ellipse(ctx, bx + 20, PANEL.y + PANEL.h * 0.4, 20, 7, '#7fae5f');
    else ellipse(ctx, bx - 12, PANEL.y + PANEL.h * 0.34, 18, 7, '#8fbf6f');
  }
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath();
  ctx.moveTo(x + PANEL.w * 0.38, PANEL.y + PANEL.h);
  ctx.lineTo(x + PANEL.w * 0.47, PANEL.y + PANEL.h * 0.55);
  ctx.lineTo(x + PANEL.w * 0.56, PANEL.y + PANEL.h * 0.55);
  ctx.lineTo(x + PANEL.w * 0.66, PANEL.y + PANEL.h);
  ctx.closePath();
  ctx.fill();
  // Stepping stones down the path centre.
  for (const fy of [0.66, 0.78, 0.9]) {
    ellipse(ctx, x + PANEL.w * 0.517, PANEL.y + PANEL.h * fy, 27, 8, '#b8a888');
    ellipse(ctx, x + PANEL.w * 0.517, PANEL.y + PANEL.h * fy - 2, 21, 6, '#c9bb9c');
  }
  // Ground shadow and grass tufts along the foot of the grove.
  ctx.fillStyle = 'rgba(63,107,79,.14)';
  ctx.fillRect(x, PANEL.y + PANEL.h * 0.93, PANEL.w, PANEL.h * 0.07);
  ctx.strokeStyle = '#5d8a5a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const gx = x + 18 + i * ((PANEL.w - 36) / 13) + range(rng, -6, 6);
    const gy = PANEL.y + PANEL.h - 4;
    for (const lean of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + lean * 0.5, gy - 12, gx + lean, gy - 20);
      ctx.stroke();
    }
  }
}

function paintCourt(ctx, x, seed) {
  paintSky(ctx, x, '#d8e4d2', '#f2ecd8');
  ctx.fillStyle = '#e3dcc4';
  ctx.fillRect(x, PANEL.y + PANEL.h * 0.52, PANEL.w, PANEL.h * 0.48);
  const rng = gardenStream(seed, 2, 'gravel');
  ctx.strokeStyle = 'rgba(120,110,80,.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(x + PANEL.w * 0.5, PANEL.y + PANEL.h * (0.6 + i * 0.06), 60 + i * 44, 10 + i * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 26; i++) circle(ctx, x + range(rng, 16, PANEL.w - 16), PANEL.y + range(rng, PANEL.h * 0.55, PANEL.h - 14), 2.5, 'rgba(120,110,80,.4)');
  ellipse(ctx, x + 80, PANEL.y + 56, 76, 28, '#6f9d63');
  ellipse(ctx, x + PANEL.w - 80, PANEL.y + 50, 76, 28, '#5d8a5a');
  ellipse(ctx, x + 130, PANEL.y + 78, 44, 17, '#7fae7a');
  ellipse(ctx, x + PANEL.w - 130, PANEL.y + 72, 44, 17, '#6f9d63');
}

function paintBridge(ctx, x, seed) {
  paintSky(ctx, x, '#f3d9b8', '#f7ecd2');
  ctx.fillStyle = '#8fc3bd';
  ctx.fillRect(x, PANEL.y + PANEL.h * 0.66, PANEL.w, PANEL.h * 0.34);
  ctx.fillStyle = '#a8724a';
  ctx.beginPath();
  ctx.moveTo(x + 20, PANEL.y + PANEL.h * 0.72);
  ctx.quadraticCurveTo(x + PANEL.w * 0.5, PANEL.y + PANEL.h * 0.4, x + PANEL.w - 20, PANEL.y + PANEL.h * 0.72);
  ctx.lineTo(x + PANEL.w - 20, PANEL.y + PANEL.h * 0.78);
  ctx.quadraticCurveTo(x + PANEL.w * 0.5, PANEL.y + PANEL.h * 0.48, x + 20, PANEL.y + PANEL.h * 0.78);
  ctx.closePath();
  ctx.fill();
  const rng = gardenStream(seed, 3, 'maples');
  for (let i = 0; i < 5; i++) {
    const mx = x + range(rng, 40, PANEL.w - 40);
    const my = PANEL.y + range(rng, 30, 110);
    circle(ctx, mx, my, range(rng, 26, 42), i % 2 ? '#c94f36' : '#d96a3c');
    circle(ctx, mx + 22, my + 12, 20, '#e08a3c');
  }
}

function paintSnow(ctx, x, seed) {
  paintSky(ctx, x, '#dfe9ee', '#f7f5ee');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, PANEL.y + PANEL.h * 0.55, PANEL.w, PANEL.h * 0.45);
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(x + PANEL.w * 0.36, PANEL.y + PANEL.h * 0.3, PANEL.w * 0.28, PANEL.h * 0.28);
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.moveTo(x + PANEL.w * 0.32, PANEL.y + PANEL.h * 0.3);
  ctx.lineTo(x + PANEL.w * 0.5, PANEL.y + PANEL.h * 0.16);
  ctx.lineTo(x + PANEL.w * 0.68, PANEL.y + PANEL.h * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x + PANEL.w * 0.32, PANEL.y + PANEL.h * 0.3);
  ctx.lineTo(x + PANEL.w * 0.5, PANEL.y + PANEL.h * 0.16);
  ctx.lineTo(x + PANEL.w * 0.68, PANEL.y + PANEL.h * 0.3);
  ctx.lineTo(x + PANEL.w * 0.62, PANEL.y + PANEL.h * 0.3);
  ctx.lineTo(x + PANEL.w * 0.5, PANEL.y + PANEL.h * 0.2);
  ctx.lineTo(x + PANEL.w * 0.38, PANEL.y + PANEL.h * 0.3);
  ctx.closePath();
  ctx.fill();
  const rng = gardenStream(seed, 4, 'flakes');
  for (let i = 0; i < 40; i++) circle(ctx, x + range(rng, 8, PANEL.w - 8), PANEL.y + range(rng, 8, PANEL.h - 8), range(rng, 1.6, 3.4), 'rgba(255,255,255,.9)');
}

const BACKDROPS = { pond: paintPond, bamboo: paintBamboo, court: paintCourt, bridge: paintBridge, snow: paintSnow };

// ---- difference objects ------------------------------------------------
// Each painter receives the value for its side: a colour, a count, a
// scale, a pattern name or 1/0 for presence. `s` is the base size in px.

function drawKoi(ctx, x, y, s, color) {
  ellipse(ctx, x, y, s * 0.9, s * 0.42, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.85, y);
  ctx.lineTo(x - s * 1.35, y - s * 0.4);
  ctx.lineTo(x - s * 1.35, y + s * 0.4);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x + s * 0.55, y - s * 0.1, 3, '#1d2b21');
  circle(ctx, x + s * 0.1, y + s * 0.08, s * 0.16, 'rgba(255,255,255,.75)');
}

function drawCrane(ctx, x, y, s) {
  ctx.fillStyle = '#fdfbf4';
  ctx.beginPath();
  ctx.moveTo(x - s, y + s * 0.3);
  ctx.lineTo(x, y - s * 0.7);
  ctx.lineTo(x + s * 0.4, y + s * 0.1);
  ctx.lineTo(x + s * 1.1, y - s * 0.5);
  ctx.lineTo(x + s * 0.55, y + s * 0.45);
  ctx.lineTo(x - s * 0.2, y + s * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9bfa5';
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, x + s * 0.95, y - s * 0.42, 3.5, '#d64533');
}

function drawLotus(ctx, x, y, s) {
  ellipse(ctx, x, y + s * 0.3, s * 0.9, s * 0.3, '#5d8a5a');
  for (let i = -1; i <= 1; i++) ellipse(ctx, x + i * s * 0.42, y + Math.abs(i) * s * 0.12, s * 0.3, s * 0.5, i === 0 ? '#e79ec0' : '#f2c4d8');
  circle(ctx, x, y, s * 0.18, '#e8b64c');
}

function drawStone(ctx, x, y, s, count) {
  const offsets = [[0, 0], [-s * 1.1, s * 0.25], [s * 1.05, s * 0.3]];
  for (let i = 0; i < count; i++) {
    const [ox, oy] = offsets[i % offsets.length];
    ellipse(ctx, x + ox, y + oy, s * 0.62, s * 0.42, '#9aa39b');
    ellipse(ctx, x + ox - s * 0.18, y + oy - s * 0.12, s * 0.3, s * 0.16, '#c3cbc2');
  }
}

function drawReed(ctx, x, y, s, count) {
  for (let i = 0; i < count; i++) {
    const rx = x + (i - (count - 1) / 2) * s * 0.5;
    ctx.strokeStyle = '#4d7a4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rx, y + s);
    ctx.quadraticCurveTo(rx + 6, y, rx - 4, y - s);
    ctx.stroke();
    ellipse(ctx, rx - 4, y - s * 0.9, 6, 14, '#8a6a4a');
  }
}

function patternFill(ctx, x, y, s, pattern, base) {
  ctx.fillStyle = base;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(29,43,33,.55)';
  if (pattern === 'dots') {
    for (let i = 0; i < 5; i++) circle(ctx, x - s * 0.5 + (i % 3) * s * 0.5, y - s * 0.3 + Math.floor(i / 3) * s * 0.55, 3.5, 'rgba(29,43,33,.55)');
  } else if (pattern === 'stripes') {
    for (let i = 0; i < 3; i++) ctx.fillRect(x - s, y - s * 0.5 + i * s * 0.45, s * 2, 5);
  } else if (pattern === 'rings') {
    ctx.strokeStyle = 'rgba(29,43,33,.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.58, s * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.3, s * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (pattern === 'waves') {
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(x - s * 0.3, y + i * s * 0.4, s * 0.3, Math.PI, 0);
      ctx.arc(x + s * 0.3, y + i * s * 0.4, s * 0.3, Math.PI, 0);
      ctx.stroke();
    }
  } else if (pattern === 'crane') {
    ctx.fillStyle = '#fdfbf4';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.5, y + s * 0.2);
    ctx.lineTo(x, y - s * 0.35);
    ctx.lineTo(x + s * 0.5, y + s * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawLantern(ctx, x, y, s, value) {
  const isColor = typeof value === 'string' && value.startsWith('#');
  const scale = typeof value === 'number' ? value : 1;
  const w = s * 0.85 * scale;
  const h = s * 1.1 * scale;
  ctx.fillStyle = '#6b5a44';
  ctx.fillRect(x - 3, y + h * 0.5, 6, s * 0.5);
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
  patternFill(ctx, x, y, s * scale, isColor ? 'plain' : value, isColor ? value : '#f2c14e');
  ctx.fillStyle = '#6b5a44';
  ctx.fillRect(x - w * 0.62, y - h / 2 - 7, w * 1.24, 8);
  ctx.fillRect(x - w * 0.62, y + h / 2 - 1, w * 1.24, 8);
}

function drawFrog(ctx, x, y, s, scale) {
  const r = s * 0.55 * (typeof scale === 'number' ? scale : 1);
  ellipse(ctx, x, y, r, r * 0.75, '#6fae5f');
  circle(ctx, x - r * 0.45, y - r * 0.6, r * 0.3, '#6fae5f');
  circle(ctx, x + r * 0.45, y - r * 0.6, r * 0.3, '#6fae5f');
  circle(ctx, x - r * 0.45, y - r * 0.62, 3, '#1d2b21');
  circle(ctx, x + r * 0.45, y - r * 0.62, 3, '#1d2b21');
  ellipse(ctx, x, y + r * 0.25, r * 0.5, r * 0.3, '#dff0cf');
}

function drawShoot(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.4, y + s);
  ctx.quadraticCurveTo(x, y - s * 1.2, x + s * 0.4, y + s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(29,43,33,.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.28, y + s * 0.4);
  ctx.lineTo(x + s * 0.28, y + s * 0.4);
  ctx.stroke();
}

function drawBell(ctx, x, y, s, pattern) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y + s * 0.5);
  ctx.quadraticCurveTo(x, y - s * 0.9, x + s * 0.5, y + s * 0.5);
  ctx.closePath();
  patternFill(ctx, x, y, s * 0.8, typeof pattern === 'string' ? pattern : 'plain', '#e8b64c');
  circle(ctx, x, y + s * 0.62, 5, '#8a6a2a');
  ctx.strokeStyle = '#d64533';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.7);
  ctx.lineTo(x, y - s * 1.1);
  ctx.stroke();
}

function drawMushroom(ctx, x, y, s) {
  ctx.fillStyle = '#f4efe2';
  ctx.fillRect(x - s * 0.18, y, s * 0.36, s * 0.7);
  ctx.fillStyle = '#d64533';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.75, s * 0.45, 0, Math.PI, 0);
  ctx.fill();
  circle(ctx, x - s * 0.3, y - s * 0.18, 4, '#fdfbf4');
  circle(ctx, x + s * 0.22, y - s * 0.3, 5, '#fdfbf4');
}

function drawSign(ctx, x, y, s) {
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(x - 3, y, 6, s);
  ctx.fillStyle = '#a8724a';
  ctx.beginPath();
  ctx.roundRect(x - s * 0.7, y - s * 0.55, s * 1.4, s * 0.62, 5);
  ctx.fill();
  ctx.fillStyle = '#f4efe2';
  ctx.font = `bold ${Math.round(s * 0.42)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('茶', x, y - s * 0.24);
}

function drawLeaf(ctx, x, y, s, count) {
  for (let i = 0; i < count; i++) {
    const lx = x + (i - (count - 1) / 2) * s * 0.9;
    ctx.fillStyle = '#c94f36';
    ctx.beginPath();
    ctx.moveTo(lx, y - s * 0.7);
    ctx.lineTo(lx + s * 0.5, y);
    ctx.lineTo(lx, y + s * 0.7);
    ctx.lineTo(lx - s * 0.5, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a3a28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, y - s * 0.7);
    ctx.lineTo(lx, y + s * 0.85);
    ctx.stroke();
  }
}

function drawCup(ctx, x, y, s, pattern) {
  ctx.beginPath();
  ctx.moveTo(x - s * 0.6, y - s * 0.35);
  ctx.lineTo(x + s * 0.6, y - s * 0.35);
  ctx.quadraticCurveTo(x + s * 0.45, y + s * 0.5, x, y + s * 0.5);
  ctx.quadraticCurveTo(x - s * 0.45, y + s * 0.5, x - s * 0.6, y - s * 0.35);
  ctx.closePath();
  patternFill(ctx, x, y, s * 0.7, pattern, '#fdfbf4');
  ellipse(ctx, x, y - s * 0.35, s * 0.6, s * 0.14, '#7fae5f');
}

function drawButterfly(ctx, x, y, s, value) {
  const color = typeof value === 'string' ? value : PALETTE.plum;
  const scale = typeof value === 'number' ? value : 1;
  const w = s * scale;
  ellipse(ctx, x - w * 0.5, y - w * 0.2, w * 0.5, w * 0.32, color);
  ellipse(ctx, x + w * 0.5, y - w * 0.2, w * 0.5, w * 0.32, color);
  ellipse(ctx, x - w * 0.4, y + w * 0.25, w * 0.36, w * 0.24, color);
  ellipse(ctx, x + w * 0.4, y + w * 0.25, w * 0.36, w * 0.24, color);
  ellipse(ctx, x, y, 4, w * 0.4, '#1d2b21');
}

function drawRibbon(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - s, y - s * 0.45);
  ctx.lineTo(x - s * 0.8, y + s * 0.45);
  ctx.closePath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + s, y - s * 0.45);
  ctx.lineTo(x + s * 0.8, y + s * 0.45);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x, y, 6, '#f4efe2');
}

function drawPine(ctx, x, y, s) {
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 4, y + s * 0.4, 8, s * 0.7);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i % 2 ? '#3f6b4f' : '#4d7a58';
    ctx.beginPath();
    ctx.moveTo(x - s * (0.9 - i * 0.18), y + s * (0.45 - i * 0.42));
    ctx.lineTo(x, y - s * (0.5 + i * 0.35));
    ctx.lineTo(x + s * (0.9 - i * 0.18), y + s * (0.45 - i * 0.42));
    ctx.closePath();
    ctx.fill();
  }
}

function drawTeapot(ctx, x, y, s, scale) {
  const k = typeof scale === 'number' ? scale : 1;
  ellipse(ctx, x, y, s * 0.75 * k, s * 0.55 * k, '#2e7f86');
  ctx.strokeStyle = '#2e7f86';
  ctx.lineWidth = 6 * k;
  ctx.beginPath();
  ctx.arc(x + s * 0.75 * k, y, s * 0.3 * k, -1.2, 1.2);
  ctx.stroke();
  ctx.fillStyle = '#2e7f86';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.7 * k, y - s * 0.1 * k);
  ctx.lineTo(x - s * 1.05 * k, y - s * 0.35 * k);
  ctx.lineTo(x - s * 0.62 * k, y + s * 0.2 * k);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x, y - s * 0.55 * k, 5 * k, '#1d2b21');
}

function drawBasin(ctx, x, y, s) {
  ellipse(ctx, x, y, s * 0.8, s * 0.4, '#9aa39b');
  ellipse(ctx, x, y - s * 0.08, s * 0.62, s * 0.28, '#7fb8ad');
  ctx.strokeStyle = '#7fb8ad';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.1);
  ctx.lineTo(x, y - s * 0.8);
  ctx.stroke();
}

function drawBanner(ctx, x, y, s, pattern) {
  ctx.strokeStyle = '#6b5a44';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.8, y - s * 0.7);
  ctx.lineTo(x + s * 0.8, y - s * 0.7);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - s * 0.55, y - s * 0.7, s * 1.1, s * 1.3, 4);
  patternFill(ctx, x, y, s * 0.8, pattern, '#2e7f86');
}

function drawFlower(ctx, x, y, s, color) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42, s * 0.34, color);
  }
  circle(ctx, x, y, s * 0.3, '#e8b64c');
}

function drawMaple(ctx, x, y, s, color) {
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 4, y + s * 0.5, 8, s * 0.8);
  circle(ctx, x, y, s * 0.8, color);
  circle(ctx, x - s * 0.55, y + s * 0.3, s * 0.5, color);
  circle(ctx, x + s * 0.55, y + s * 0.3, s * 0.5, color);
}

function drawUmbrella(ctx, x, y, s) {
  ctx.fillStyle = '#d64533';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 1.05, s * 0.5, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#8a3a28';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.45);
    ctx.lineTo(x + i * s * 0.45, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + s * 0.8);
  ctx.stroke();
}

function drawDuck(ctx, x, y, s) {
  ellipse(ctx, x, y, s * 0.7, s * 0.45, '#f2c14e');
  circle(ctx, x + s * 0.55, y - s * 0.35, s * 0.32, '#f2c14e');
  ctx.fillStyle = '#e08a3c';
  ctx.beginPath();
  ctx.moveTo(x + s * 0.8, y - s * 0.35);
  ctx.lineTo(x + s * 1.15, y - s * 0.22);
  ctx.lineTo(x + s * 0.8, y - s * 0.12);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x + s * 0.62, y - s * 0.42, 3, '#1d2b21');
}

function drawPlank(ctx, x, y, s) {
  ctx.fillStyle = '#c9a06a';
  ctx.beginPath();
  ctx.roundRect(x - s * 0.9, y - s * 0.22, s * 1.8, s * 0.44, 4);
  ctx.fill();
  ctx.strokeStyle = '#8a6a44';
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, x - s * 0.65, y, 3, '#6b4a2f');
  circle(ctx, x + s * 0.65, y, 3, '#6b4a2f');
}

function drawKite(ctx, x, y, s, pattern) {
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.8);
  ctx.lineTo(x + s * 0.55, y);
  ctx.lineTo(x, y + s * 0.8);
  ctx.lineTo(x - s * 0.55, y);
  ctx.closePath();
  patternFill(ctx, x, y, s * 0.7, pattern, '#c96f9e');
  ctx.strokeStyle = '#6b5a44';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.8);
  ctx.quadraticCurveTo(x + s * 0.3, y + s * 1.2, x - s * 0.1, y + s * 1.5);
  ctx.stroke();
}

function drawScarf(ctx, x, y, s, color) {
  // Rimmed snowman body so the figure reads against the snowfield and
  // the scarf colour change sits on a visible snowman, not thin air.
  for (const [cy, r] of [[y + s * 0.45, s * 0.62], [y - s * 0.35, s * 0.42]]) {
    circle(ctx, x, cy, r, '#eef4f8');
    ctx.strokeStyle = '#a8c4d4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x - s * 0.45, y - s * 0.05, s * 0.9, s * 0.22, 6);
  ctx.fill();
  ctx.fillRect(x + s * 0.25, y + s * 0.12, s * 0.2, s * 0.5);
  circle(ctx, x - s * 0.14, y - s * 0.42, 3, '#1d2b21');
  circle(ctx, x + s * 0.14, y - s * 0.42, 3, '#1d2b21');
}

function drawSnowball(ctx, x, y, s, count) {
  const offsets = [[0, 0], [-s * 1.15, s * 0.15], [s * 1.1, s * 0.2]];
  for (let i = 0; i < count; i++) {
    const [ox, oy] = offsets[i % offsets.length];
    // Blue-grey rim and a soft shadow: a plain white ball vanishes on
    // the white snowfield, which would hide the count difference.
    ellipse(ctx, x + ox, y + oy + s * 0.42, s * 0.46, s * 0.14, 'rgba(120,150,170,.35)');
    circle(ctx, x + ox, y + oy, s * 0.5, '#e8f1f7');
    ctx.strokeStyle = '#8fb4c9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + ox, y + oy, s * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, x + ox - s * 0.16, y + oy - s * 0.16, s * 0.16, '#ffffff');
  }
}

const PAINTERS = {
  koi: drawKoi, crane: drawCrane, lotus: drawLotus, stone: drawStone,
  reed: drawReed, lantern: drawLantern, frog: drawFrog, shoot: drawShoot,
  bell: drawBell, mushroom: drawMushroom, sign: drawSign, leaf: drawLeaf,
  cup: drawCup, butterfly: drawButterfly, ribbon: drawRibbon, pine: drawPine,
  teapot: drawTeapot, basin: drawBasin, banner: drawBanner, flower: drawFlower,
  maple: drawMaple, umbrella: drawUmbrella, duck: drawDuck, plank: drawPlank,
  kite: drawKite, scarf: drawScarf, snowball: drawSnowball,
};

// Draw one difference object into one garden copy. Presence differences
// (vanish/extra) draw nothing when their side value is 0; every other
// type passes its side value to the painter.
export function drawDifference(ctx, diff, side) {
  const value = side === 0 ? diff.a : diff.b;
  if ((diff.type === 'vanish' || diff.type === 'extra') && !value) return;
  const pos = diffPosition(diff, side);
  const x = panelX(side) + pos.x * PANEL.w;
  const y = PANEL.y + pos.y * PANEL.h;
  const painter = PAINTERS[diff.kind];
  if (painter) painter(ctx, x, y, 26, value);
}

// Paint a whole garden copy: backdrop, then its differences in table
// order. Called by render.js for both panels and again inside the
// magnifier lens, so the lens can never disagree with the panel.
export function paintGarden(ctx, garden, side, seed) {
  const x = panelX(side);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.clip();
  BACKDROPS[garden.theme](ctx, x, seed);
  for (const diff of garden.differences) drawDifference(ctx, diff, side);
  ctx.restore();
  ctx.strokeStyle = '#2c4433';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.stroke();
}
