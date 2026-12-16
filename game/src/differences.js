// differences.js — the authored difference tables for the five tea
// gardens. Each entry names a drawn object (kind), where it sits in panel
// fractions, and how the right-hand garden changes it. The ledger the UI
// shows is computed from this data, never typed in by hand.
//
// type meanings:
//   color   — same object, different colour
//   vanish  — present in the left garden, gone in the right
//   extra   — absent in the left garden, present in the right
//   move    — same object, shifted position
//   count   — one object becomes two (or two become one)
//   pattern — same object, different surface pattern
//   size    — same object, clearly larger or smaller

const d = (id, type, kind, x, y, a, b) => ({ id, type, kind, x, y, a, b });

export const GARDENS = [
  {
    name: 'Pond of Koi',
    theme: 'pond',
    blurb: 'Warm up among the koi.',
    differences: [
      d('koi-red', 'color', 'koi', 0.30, 0.62, '#e2603f', '#e8b64c'),
      d('crane-gone', 'vanish', 'crane', 0.72, 0.24, 1, 0),
      d('lotus-extra', 'extra', 'lotus', 0.52, 0.74, 0, 1),
      d('stone-move', 'move', 'stone', 0.16, 0.84, 0, 0.09),
      d('reed-count', 'count', 'reed', 0.86, 0.66, 1, 2),
      d('lantern-pattern', 'pattern', 'lantern', 0.12, 0.30, 'dots', 'stripes'),
      d('frog-size', 'size', 'frog', 0.62, 0.44, 1, 1.55),
    ],
  },
  {
    name: 'Bamboo Path',
    theme: 'bamboo',
    blurb: 'Shoots hide the changes.',
    differences: [
      d('shoot-color', 'color', 'shoot', 0.22, 0.78, '#7fae5f', '#c9a44a'),
      d('bell-vanish', 'vanish', 'bell', 0.80, 0.20, 1, 0),
      d('mushroom-extra', 'extra', 'mushroom', 0.44, 0.86, 0, 1),
      d('sign-move', 'move', 'sign', 0.64, 0.52, 0, -0.08),
      d('leaf-count', 'count', 'leaf', 0.36, 0.30, 2, 1),
      d('cup-pattern', 'pattern', 'cup', 0.90, 0.58, 'rings', 'plain'),
      d('butterfly-size', 'size', 'butterfly', 0.54, 0.16, 1, 0.6),
      d('ribbon-color', 'color', 'ribbon', 0.10, 0.48, '#d64533', '#2e7f86'),
    ],
  },
  {
    name: 'Stone Lantern Court',
    theme: 'court',
    blurb: 'Gravel, moss, lanterns.',
    differences: [
      d('lantern-color', 'color', 'lantern', 0.18, 0.36, '#e8b64c', '#d64533'),
      d('pine-vanish', 'vanish', 'pine', 0.84, 0.28, 1, 0),
      d('teapot-extra', 'extra', 'teapot', 0.48, 0.80, 0, 1),
      d('basin-move', 'move', 'basin', 0.68, 0.66, 0, 0.08),
      d('stone-count', 'count', 'stone', 0.30, 0.88, 1, 3),
      d('banner-pattern', 'pattern', 'banner', 0.56, 0.18, 'crane', 'waves'),
      d('lantern-size', 'size', 'lantern', 0.38, 0.52, 1, 0.62),
      d('flower-color', 'color', 'flower', 0.90, 0.74, '#c96f9e', '#7a4a6e'),
      d('crane-move', 'move', 'crane', 0.08, 0.14, 0, 0.07),
    ],
  },
  {
    name: 'Maple Bridge',
    theme: 'bridge',
    blurb: 'Red maples, slow stream.',
    differences: [
      d('maple-color', 'color', 'maple', 0.16, 0.26, '#c94f36', '#e08a3c'),
      d('umbrella-vanish', 'vanish', 'umbrella', 0.76, 0.40, 1, 0),
      d('duck-extra', 'extra', 'duck', 0.40, 0.82, 0, 1),
      d('plank-move', 'move', 'plank', 0.58, 0.58, 0, -0.07),
      d('leaf-count2', 'count', 'leaf', 0.88, 0.18, 1, 2),
      d('kite-pattern', 'pattern', 'kite', 0.30, 0.14, 'stripes', 'dots'),
      d('bridge-lantern-size', 'size', 'lantern', 0.68, 0.74, 1, 1.5),
      d('koi-color2', 'color', 'koi', 0.12, 0.70, '#e8b64c', '#e2603f'),
      d('ribbon-move', 'move', 'ribbon', 0.48, 0.34, 0, 0.08),
      d('bell-pattern', 'pattern', 'bell', 0.92, 0.56, 'plain', 'rings'),
    ],
  },
  {
    name: 'Snow Pavilion',
    theme: 'snow',
    blurb: 'The quietest garden.',
    differences: [
      d('snowman-color', 'color', 'scarf', 0.24, 0.58, '#d64533', '#2e7f86'),
      d('crane-vanish2', 'vanish', 'crane', 0.66, 0.16, 1, 0),
      d('lantern-extra2', 'extra', 'lantern', 0.86, 0.44, 0, 1),
      d('pine-move', 'move', 'pine', 0.12, 0.30, 0, 0.08),
      d('snowball-count', 'count', 'snowball', 0.44, 0.84, 2, 3),
      d('cup-pattern2', 'pattern', 'cup', 0.56, 0.66, 'plain', 'dots'),
      d('teapot-size', 'size', 'teapot', 0.72, 0.82, 1, 0.6),
      d('flower-color2', 'color', 'flower', 0.34, 0.38, '#eef3df', '#c96f9e'),
      d('sign-move2', 'move', 'sign', 0.90, 0.68, 0, -0.08),
      d('banner-pattern2', 'pattern', 'banner', 0.50, 0.20, 'waves', 'crane'),
      d('frog-vanish', 'vanish', 'frog', 0.08, 0.80, 1, 0),
      d('butterfly-color', 'color', 'butterfly', 0.62, 0.32, '#7a4a6e', '#e8b64c'),
    ],
  },
];

export const TYPE_LABELS = {
  color: 'Colour',
  vanish: 'Vanishing',
  extra: 'Appearing',
  move: 'Moved',
  count: 'Count',
  pattern: 'Pattern',
  size: 'Size',
};

// The Difference Ledger: every number the UI prints about the whole
// game is derived here from the tables above, so a reader can recompute
// each total from the type counts and find the same answer.
export function ledgerTypeCounts(gardenIndex = null) {
  const byType = {};
  const gardens = gardenIndex === null ? GARDENS : [GARDENS[gardenIndex]];
  for (const garden of gardens) {
    for (const diff of garden.differences) byType[diff.type] = (byType[diff.type] || 0) + 1;
  }
  return byType;
}

export function buildDifferenceLedger() {
  const byType = ledgerTypeCounts();
  const total = GARDENS.reduce((sum, g) => sum + g.differences.length, 0);
  return { total, types: Object.keys(byType).length, gardens: GARDENS.length, byType };
}

// Kept as the short alias the render layer reads best with.
export const differenceLedger = buildDifferenceLedger;

// A four-hex-digit checksum over the ledger's shape (garden sizes and
// type counts). The settlement screen prints it next to its recheck
// line; recomputing it from the tables always gives the same digits.
export function recomputeLedgerChecksum() {
  const ledger = buildDifferenceLedger();
  let h = 0x811c9dc5;
  const mix = (n) => {
    h ^= n & 0xff;
    h = Math.imul(h, 0x01000193);
  };
  for (const g of GARDENS) mix(g.differences.length);
  for (const [type, n] of Object.entries(ledger.byType)) {
    for (let i = 0; i < type.length; i++) mix(type.charCodeAt(i));
    mix(n);
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 4);
}

// True exactly when the ledger's three views of the game agree: the
// grand total, the sum of the type counts, and the sum of the garden
// sizes. The UI only prints its ✓ when this holds.
export function verifyLedgerTotals() {
  const ledger = buildDifferenceLedger();
  const typeSum = Object.values(ledger.byType).reduce((a, b) => a + b, 0);
  const gardenSum = GARDENS.reduce((sum, g) => sum + g.differences.length, 0);
  return ledger.total === typeSum && ledger.total === gardenSum;
}

// Fairness audit: the closest pair of differences in any garden, as a
// fraction of panel width, measured on each garden copy separately —
// a 'move' difference sits at a different x in the right copy, and the
// click test only ever compares positions within one copy, so the
// floor is the worst same-copy spacing. The level screen prints this
// floor so the claim can be checked against the tables.
export function minPairSpacing() {
  let min = Infinity;
  for (const g of GARDENS) {
    const ds = g.differences;
    for (let i = 0; i < ds.length; i++) {
      for (let j = i + 1; j < ds.length; j++) {
        for (const side of [0, 1]) {
          const p = diffPosition(ds[i], side);
          const q = diffPosition(ds[j], side);
          const dist = Math.hypot(p.x - q.x, (p.y - q.y) * 0.79);
          if (dist < min) min = dist;
        }
      }
    }
  }
  return min;
}

export function auditDifferenceFairness() {
  const spacing = minPairSpacing();
  const edge = Math.min(
    ...GARDENS.flatMap((g) => g.differences.map((d) => Math.min(d.x, 1 - d.x, d.y, 1 - d.y))),
  );
  return {
    minSpacingPct: Math.round(spacing * 100),
    minEdgePct: Math.round(edge * 100),
    fair: spacing >= 0.12 && edge >= 0.05,
  };
}

// The panel-fraction position of a difference in one garden copy: a
// 'move' difference sits at x in the left copy and x + b in the right.
export function diffPosition(diff, side) {
  if (diff.type === 'move' && side === 1) return { x: diff.x + diff.b, y: diff.y };
  return { x: diff.x, y: diff.y };
}
