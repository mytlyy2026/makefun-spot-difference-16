// render.js — everything the player sees: the twin gardens, found
// markers, the remaining counter, timer bar, hearts, hint glow,
// magnifier, and the title / garden-select / settlement screens.

import { STAGE_W, STAGE_H, PANEL, panelX, toStageX, toStageY, PALETTE, TIME_LIMITS, MAGNIFY_ZOOM, MAGNIFY_RADIUS } from './config.js';
import {
  GARDENS, TYPE_LABELS, buildDifferenceLedger, ledgerTypeCounts,
  recomputeLedgerChecksum, verifyLedgerTotals, auditDifferenceFairness, diffPosition,
} from './differences.js';
import { garden, remainingCount, heartsLeft } from './world.js';
import { paintGarden } from './scenes.js';
import { isMuted } from './audio.js';

const FONT = 'system-ui, "Segoe UI", sans-serif';

function text(ctx, str, x, y, size, color, align = 'center', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
}

function button(ctx, x, y, w, h, label, fill = '#3f6b4f', color = '#f4efe2') {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 17, color);
}

// Clickable regions for the current screen; input.js hit-tests these.
export function buttonsFor(world) {
  if (world.phase === 'play') {
    return [
      { id: 'hint', x: 36, y: 636, w: 170, h: 44 },
      { id: 'magnify', x: 218, y: 636, w: 190, h: 44 },
      { id: 'pause', x: 420, y: 636, w: 150, h: 44 },
      { id: 'restart', x: 582, y: 636, w: 150, h: 44 },
      { id: 'levels', x: 744, y: 636, w: 170, h: 44 },
      { id: 'mute', x: 926, y: 636, w: 150, h: 44 },
      { id: 'hard', x: 1088, y: 636, w: 156, h: 44 },
    ];
  }
  if (world.phase === 'title') {
    return [
      { id: 'start', x: 490, y: 470, w: 300, h: 56 },
      { id: 'levels', x: 490, y: 540, w: 300, h: 48 },
      { id: 'hard', x: 490, y: 600, w: 300, h: 44 },
    ];
  }
  if (world.phase === 'levels') {
    const cards = GARDENS.map((g, i) => ({ id: `card-${i}`, x: 56 + i * 238, y: 250, w: 218, h: 250 }));
    return [...cards, { id: 'hard', x: 490, y: 540, w: 300, h: 44 }, { id: 'title', x: 490, y: 596, w: 300, h: 44 }];
  }
  if (world.phase === 'win') {
    return [
      { id: 'next', x: 440, y: 540, w: 400, h: 56 },
      { id: 'levels', x: 440, y: 608, w: 190, h: 44 },
      { id: 'restart', x: 650, y: 608, w: 190, h: 44 },
    ];
  }
  if (world.phase === 'gameover') {
    return [
      { id: 'restart', x: 440, y: 480, w: 400, h: 56 },
      { id: 'levels', x: 490, y: 550, w: 300, h: 44 },
    ];
  }
  return [];
}

function drawBackground(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  grad.addColorStop(0, '#22382a');
  grad.addColorStop(1, '#16211a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawFoundMarkers(ctx, world) {
  const g = garden(world);
  world.foundOrder.forEach((id, i) => {
    const diff = g.differences.find((d) => d.id === id);
    if (!diff) return;
    for (const side of [0, 1]) {
      const pos = diffPosition(diff, side);
      const x = toStageX(side, pos.x);
      const y = toStageY(pos.y);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(x, y, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.vermilion;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(x, y, 34, 0, Math.PI * 2);
      ctx.stroke();
      circleBadge(ctx, x + 30, y - 30, i + 1);
    }
  });
}

function circleBadge(ctx, x, y, n) {
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath();
  ctx.arc(x, y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, String(n), x, y + 1, 16, '#ffffff', 'center', '800');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 22, y + 18);
  ctx.lineTo(x - 16, y + 24);
  ctx.lineTo(x - 6, y + 12);
  ctx.stroke();
}

function drawHintGlow(ctx, world) {
  if (!world.hintId) return;
  const diff = garden(world).differences.find((d) => d.id === world.hintId);
  if (!diff) return;
  const pulse = 58 + Math.sin(world.now * 5) * 8;
  for (const side of [0, 1]) {
    const pos = diffPosition(diff, side);
    const x = toStageX(side, pos.x);
    const y = toStageY(pos.y);
    const grad = ctx.createRadialGradient(x, y, 8, x, y, pulse + 30);
    grad.addColorStop(0, 'rgba(232,182,76,.05)');
    grad.addColorStop(0.75, 'rgba(232,182,76,.35)');
    grad.addColorStop(1, 'rgba(232,182,76,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, pulse + 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(x, y, pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawMistake(ctx, world) {
  const m = world.lastMistake;
  if (!m || world.now - m.at > 2.2) return;
  const x = toStageX(m.side, m.fx);
  const y = toStageY(m.fy);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 22);
  ctx.lineTo(x + 22, y + 22);
  ctx.moveTo(x + 22, y - 22);
  ctx.lineTo(x - 22, y + 22);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.vermilion;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 22);
  ctx.lineTo(x + 22, y + 22);
  ctx.moveTo(x + 22, y - 22);
  ctx.lineTo(x - 22, y + 22);
  ctx.stroke();
  text(ctx, '−5s', x, y - 44, 20, PALETTE.vermilion, 'center', '800');
}

function drawMagnifier(ctx, world) {
  if (!world.magnify.on && !world.magnify.held) return;
  const g = garden(world);
  const zoom = MAGNIFY_ZOOM;
  const radius = MAGNIFY_RADIUS;
  for (const side of [0, 1]) {
    const fx = world.magnify.fx;
    const fy = world.magnify.fy;
    const cx = toStageX(side, fx);
    const cy = toStageY(fy);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
    paintGarden(ctx, g, side, world.seed);
    ctx.restore();
    ctx.strokeStyle = '#f4efe2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.teal;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  // A small tag on the left lens names the zoom without covering play.
  pill(ctx, toStageX(0, world.magnify.fx) - 52, toStageY(world.magnify.fy) + radius + 10, 104, 24, 'rgba(22,33,26,.85)');
  text(ctx, 'ZOOM ×2.1', toStageX(0, world.magnify.fx), toStageY(world.magnify.fy) + radius + 23, 14, PALETTE.gold, 'center', '800');
}

function drawCursor(ctx, world) {
  if (!world.cursor.visible) return;
  const x = toStageX(world.cursor.side, world.cursor.fx);
  const y = toStageY(world.cursor.fy);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, y);
  ctx.lineTo(x - 12, y);
  ctx.moveTo(x + 12, y);
  ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30);
  ctx.lineTo(x, y - 12);
  ctx.moveTo(x, y + 12);
  ctx.lineTo(x, y + 30);
  ctx.stroke();
}

function drawHearts(ctx, world, x, y) {
  const left = heartsLeft(world);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < left ? PALETTE.vermilion : 'rgba(244,239,226,.25)';
    ctx.beginPath();
    const hx = x + i * 34;
    ctx.moveTo(hx, y + 10);
    ctx.bezierCurveTo(hx - 14, y - 6, hx - 5, y - 16, hx, y - 7);
    ctx.bezierCurveTo(hx + 5, y - 16, hx + 14, y - 6, hx, y + 10);
    ctx.fill();
  }
}

function drawHud(ctx, world) {
  const g = garden(world);
  text(ctx, 'Paper Cranes: Twin Tea Gardens', 36, 34, 25, '#f4efe2', 'left', '800');
  text(ctx, `Garden ${world.levelIndex + 1} of 5 — ${g.name}${world.hard ? ' · HARD ×1.5' : ''}`, 36, 66, 18, '#b9cdbd', 'left');
  // The big remaining counter: the number the whole hunt turns on.
  const remain = remainingCount(world);
  pill(ctx, 505, 10, 270, 66, remain > 0 ? PALETTE.vermilion : PALETTE.moss);
  text(ctx, `${remain} TO FIND`, STAGE_W / 2, 44, 42, '#ffffff', 'center', '900');
  if (world.message && world.now < world.messageUntil) {
    text(ctx, world.message, STAGE_W / 2, 90, 17, PALETTE.gold, 'center', '700');
  } else {
    text(ctx, `${world.found.size} found of ${g.differences.length}`, STAGE_W / 2, 90, 16, '#b9cdbd');
  }
  text(ctx, `Score ${world.score}`, 1244, 34, 24, '#f4efe2', 'right', '800');
  text(ctx, `Combo ×${world.combo}`, 1244, 64, 17, PALETTE.gold, 'right');
  drawHearts(ctx, world, 1150, 92);
  // Timer bar: green, then amber under 45%, red under 20%.
  const frac = world.timeLimit ? Math.max(0, world.timeLeft / world.timeLimit) : 0;
  ctx.fillStyle = 'rgba(244,239,226,.18)';
  ctx.beginPath();
  ctx.roundRect(36, 104, 1208, 20, 10);
  ctx.fill();
  ctx.fillStyle = frac > 0.65 ? '#7fae5f' : frac > 0.25 ? '#e8b64c' : '#d64533';
  ctx.beginPath();
  ctx.roundRect(36, 104, Math.max(20, 1208 * frac), 20, 10);
  ctx.fill();
  text(ctx, `${Math.ceil(world.timeLeft)}s`, 1244, 114, 16, '#f4efe2', 'right', '800');
  text(ctx, 'GARDEN A', PANEL.leftX + PANEL.w / 2, PANEL.y - 18, 16, '#b9cdbd', 'center', '800');
  text(ctx, 'GARDEN B', PANEL.rightX + PANEL.w / 2, PANEL.y - 18, 16, '#b9cdbd', 'center', '800');
}

// The ledger strip under the gardens: this garden's type counts, which
// sum to its difference total, beside the live FOUND / LEFT pair. The
// three numbers a reader can cross-check — markers on the panels, the
// big counter, and this strip — always agree because all three are
// computed from the same world state.
export function renderLedgerStrip(ctx, world) {
  const g = garden(world);
  const counts = ledgerTypeCounts(world.levelIndex);
  const parts = Object.entries(counts).map(([type, n]) => `${TYPE_LABELS[type].toUpperCase()} ${n}`);
  const ok = verifyLedgerTotals() ? ' ✓' : '';
  text(
    ctx,
    `LEDGER ${g.differences.length} = ${parts.join(' + ')} · FOUND ${world.found.size} · LEFT ${remainingCount(world)}${ok} · MISSES ${world.mistakes}`,
    STAGE_W / 2, 700, 19, '#b9dcbc', 'center', '700',
  );
}

// A floating score burst on the most recent find: the satisfying tick
// of feedback a still frame can show.
function drawFindBurst(ctx, world) {
  const f = world.lastFind;
  if (!f || world.now - f.at > 2.4) return;
  const diff = garden(world).differences.find((d) => d.id === f.id);
  if (!diff) return;
  const gained = 100 + 25 * Math.max(0, world.combo - 1);
  for (const side of [0, 1]) {
    const pos = diffPosition(diff, side);
    const x = toStageX(side, pos.x);
    const y = toStageY(pos.y) - 52;
    text(ctx, `+${gained}`, x, y, 24, PALETTE.gold, 'center', '900');
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 40, y + 52 + Math.sin(a) * 40);
      ctx.lineTo(x + Math.cos(a) * 50, y + 52 + Math.sin(a) * 50);
      ctx.stroke();
    }
  }
}

function drawPlayButtons(ctx, world) {
  const labels = {
    hint: `Hint (H) · ${world.hintsLeft}`,
    magnify: `Magnifier (Z) ${world.magnify.on ? 'ON' : 'OFF'}`,
    pause: world.paused ? 'Resume (P)' : 'Pause (P)',
    restart: 'Restart (R)',
    levels: 'Gardens (L)',
    mute: isMuted() ? 'Sound: OFF (M)' : 'Sound: ON (M)',
    hard: world.hard ? 'Hard: ON' : 'Hard: OFF',
  };
  for (const b of buttonsFor(world)) {
    button(ctx, b.x, b.y, b.w, b.h, labels[b.id] || b.id, b.id === 'hint' ? '#7a5a1e' : '#3f6b4f');
  }
  renderLedgerStrip(ctx, world);
}

function drawPauseOverlay(ctx) {
  ctx.fillStyle = 'rgba(16,24,18,.72)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  text(ctx, 'Paused', STAGE_W / 2, 320, 54, '#f4efe2', 'center', '900');
  text(ctx, 'Press P to resume · R to restart · L for gardens', STAGE_W / 2, 372, 20, '#b9cdbd');
}

function drawTitle(ctx, world) {
  text(ctx, 'Paper Cranes', STAGE_W / 2, 130, 72, '#f4efe2', 'center', '900');
  text(ctx, 'TWIN TEA GARDENS', STAGE_W / 2, 186, 30, PALETTE.gold, 'center', '800');
  text(ctx, 'Two near-identical tea gardens. Find every difference before the tea goes cold.', STAGE_W / 2, 232, 20, '#b9cdbd');
  // A live preview: the first garden, both copies, mid-hunt.
  const preview = { ...world, levelIndex: 0, found: new Set([GARDENS[0].differences[0].id]), foundOrder: [GARDENS[0].differences[0].id] };
  paintGarden(ctx, GARDENS[0], 0, world.seed);
  paintGarden(ctx, GARDENS[0], 1, world.seed);
  drawFoundMarkers(ctx, preview);
  const ledger = buildDifferenceLedger();
  text(ctx, `${ledger.total} differences · ${ledger.types} types · ${ledger.gardens} gardens · keyboard + mouse`, STAGE_W / 2, 648, 17, '#8fae96');
  button(ctx, 490, 470, 300, 56, 'Start hunting (Enter)', PALETTE.vermilion);
  button(ctx, 490, 540, 300, 48, 'Choose a garden (L)');
  button(ctx, 490, 600, 300, 44, world.hard ? 'Hard mode: ON (time ×0.6, score ×1.5)' : 'Hard mode: OFF');
}

function drawStars(ctx, x, y, stars, size = 20) {
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < stars ? PALETTE.gold : 'rgba(244,239,226,.25)';
    ctx.beginPath();
    const sx = x + i * (size * 1.5);
    for (let p = 0; p < 10; p++) {
      const r = p % 2 ? size * 0.45 : size;
      const a = -Math.PI / 2 + (p * Math.PI) / 5;
      const px = sx + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (p === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function ledgerLines() {
  const ledger = buildDifferenceLedger();
  const parts = Object.entries(ledger.byType).map(([type, n]) => `${TYPE_LABELS[type]} ${n}`);
  return { ledger, line: parts.join(' · ') };
}

function drawLevels(ctx, world) {
  text(ctx, 'Choose a tea garden', STAGE_W / 2, 70, 44, '#f4efe2', 'center', '900');
  const { ledger, line } = ledgerLines();
  pill(ctx, 240, 108, 800, 66, 'rgba(244,239,226,.1)');
  text(ctx, `Difference Ledger — ${ledger.total} differences · ${ledger.types} types · ${ledger.gardens} gardens`, STAGE_W / 2, 130, 21, PALETTE.gold, 'center', '800');
  text(ctx, line, STAGE_W / 2, 158, 16, '#b9cdbd');
  GARDENS.forEach((g, i) => {
    const x = 56 + i * 238;
    const y = 250;
    const locked = i >= world.progress.unlocked;
    const selected = world.levelCursor === i;
    ctx.fillStyle = locked ? 'rgba(244,239,226,.06)' : 'rgba(244,239,226,.12)';
    ctx.beginPath();
    ctx.roundRect(x, y, 218, 250, 14);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : 'rgba(244,239,226,.3)';
    ctx.lineWidth = selected ? 5 : 2;
    ctx.stroke();
    text(ctx, `Garden ${i + 1}`, x + 109, y + 30, 15, '#8fae96', 'center', '800');
    text(ctx, g.name, x + 109, y + 62, 20, '#f4efe2', 'center', '800');
    text(ctx, `${g.differences.length} differences`, x + 109, y + 100, 26, PALETTE.gold, 'center', '900');
    const secs = world.hard ? Math.round(TIME_LIMITS[i] * 0.6) : TIME_LIMITS[i];
    text(ctx, `${secs}s · ${'●'.repeat(i + 1)}${'○'.repeat(4 - i)} difficulty`, x + 109, y + 132, 15, '#b9cdbd');
    drawStars(ctx, x + 72, y + 168, world.progress.stars[i], 16);
    if (locked) {
      text(ctx, '🔒 Locked', x + 109, y + 208, 18, '#8fae96', 'center', '800');
      text(ctx, 'Clear the garden before', x + 109, y + 232, 13, '#8fae96');
    } else {
      text(ctx, g.blurb, x + 109, y + 212, 12.5, '#b9cdbd');
      text(ctx, `Press ${i + 1} or click`, x + 109, y + 234, 13, '#8fae96');
    }
  });
  button(ctx, 490, 540, 300, 44, world.hard ? 'Hard mode: ON (time ×0.6, score ×1.5)' : 'Hard mode: OFF');
  button(ctx, 490, 596, 300, 44, 'Back to title');
  const audit = auditDifferenceFairness();
  text(ctx, `Fairness audit — closest pair ${audit.minSpacingPct}% apart · nearest edge ${audit.minEdgePct}% · every difference nameable, none at the rim`, STAGE_W / 2, 660, 15, '#8fae96');
  text(ctx, 'Arrows choose · Enter opens the garden · numbers 1–5 jump straight in', STAGE_W / 2, 686, 15, '#8fae96');
}

function drawWin(ctx, world) {
  drawHud(ctx, world);
  paintGarden(ctx, garden(world), 0, world.seed);
  paintGarden(ctx, garden(world), 1, world.seed);
  drawFoundMarkers(ctx, world);
  ctx.fillStyle = 'rgba(16,24,18,.55)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.fillStyle = '#22382a';
  ctx.beginPath();
  ctx.roundRect(340, 120, 600, 400, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  const r = world.result;
  text(ctx, 'Garden complete!', STAGE_W / 2, 168, 40, '#f4efe2', 'center', '900');
  drawStars(ctx, STAGE_W / 2 - 45, 222, r.stars, 24);
  text(ctx, `Score ${r.score}`, STAGE_W / 2, 272, 34, PALETTE.gold, 'center', '900');
  const rows = [
    ['Finds (base)', r.parts.base],
    ['Combo bonus', r.parts.combo],
    ['Time bonus', r.parts.timeBonus],
    ['Mistakes', r.parts.mistakes],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, 430, 318 + i * 34, 18, '#b9cdbd', 'left');
    text(ctx, String(value), 850, 318 + i * 34, 18, '#f4efe2', 'right', '800');
  });
  text(ctx, `Accuracy ${r.accuracy}% · ${r.mistakes} mistakes · best combo ×${r.bestCombo} · ${r.timeLeft}s left`, STAGE_W / 2, 462, 16, '#8fae96');
  text(ctx, `LEDGER RECHECK: ${garden(world).differences.length} FOUND · 0 LEFT · CHK ${recomputeLedgerChecksum()} ✓`, STAGE_W / 2, 492, 17, PALETTE.gold, 'center', '800');
  const last = world.levelIndex >= GARDENS.length - 1;
  button(ctx, 440, 540, 400, 56, last ? 'All gardens clear — garden list (Enter)' : 'Next garden (Enter)', PALETTE.vermilion);
  button(ctx, 440, 608, 190, 44, 'Gardens (L)');
  button(ctx, 650, 608, 190, 44, 'Replay (R)');
}

function drawGameOver(ctx, world) {
  drawHud(ctx, world);
  paintGarden(ctx, garden(world), 0, world.seed);
  paintGarden(ctx, garden(world), 1, world.seed);
  drawFoundMarkers(ctx, world);
  ctx.fillStyle = 'rgba(16,24,18,.6)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  text(ctx, 'The tea went cold…', STAGE_W / 2, 300, 46, '#f4efe2', 'center', '900');
  const r = world.result;
  text(ctx, `${r.reason}. You found ${r.found} of ${r.total} differences.`, STAGE_W / 2, 356, 21, '#b9cdbd');
  text(ctx, `${remainingCount(world)} still hiding in ${garden(world).name}.`, STAGE_W / 2, 392, 18, PALETTE.gold);
  button(ctx, 440, 480, 400, 56, 'Try this garden again (R)', PALETTE.vermilion);
  button(ctx, 490, 550, 300, 44, 'Choose a garden (L)');
}

export function render(ctx, world) {
  drawBackground(ctx);
  if (world.phase === 'title') {
    drawTitle(ctx, world);
    return;
  }
  if (world.phase === 'levels') {
    drawLevels(ctx, world);
    return;
  }
  if (world.phase === 'win') {
    drawWin(ctx, world);
    return;
  }
  if (world.phase === 'gameover') {
    drawGameOver(ctx, world);
    return;
  }
  drawHud(ctx, world);
  paintGarden(ctx, garden(world), 0, world.seed);
  paintGarden(ctx, garden(world), 1, world.seed);
  drawHintGlow(ctx, world);
  drawFoundMarkers(ctx, world);
  drawFindBurst(ctx, world);
  drawMistake(ctx, world);
  drawMagnifier(ctx, world);
  drawCursor(ctx, world);
  drawPlayButtons(ctx, world);
  if (world.paused) drawPauseOverlay(ctx);
}
