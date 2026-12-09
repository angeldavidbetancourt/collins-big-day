/** Screen-space layout so cast, props, and trays stay fully visible and unoccluded. */

export function boxesOverlap(a, b) {
  const ax = a.x - a.w / 2;
  const ay = a.y - a.h;
  const bx = b.x - b.w / 2;
  const by = b.y - b.h;
  return ax < bx + b.w && ax + a.w > bx && ay < by + b.h && ay + a.h > by;
}

export function torsoPoint(slot) {
  return { x: slot.x, y: slot.y - slot.h * 0.55 };
}

export function pointInRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function rectInside(slot, w, h, pad = 0) {
  const left = slot.x - slot.w / 2;
  const top = slot.y - slot.h;
  return left >= pad && top >= pad && slot.x + slot.w / 2 <= w - pad && slot.y <= h - pad;
}

/**
 * Place n actors so each is at least 64px, inside the stage, and not overlapping.
 * Slots use foot-center x,y and box size w,h (box sits above the foot).
 */
export function layoutCast(n, stageW, stageH) {
  const m = 8;
  const gap = 12;
  const availW = Math.max(64, stageW - m * 2);
  const availH = Math.max(64, stageH - m * 2);
  const perRow = (count) => {
    const byW = Math.floor((availW - gap * (count - 1)) / count);
    return byW;
  };
  let rows = 1;
  let cols = n;
  let sprite = Math.min(200, perRow(n), Math.floor(availH * 0.62));
  if (n > 1 && sprite < 64) {
    rows = 2;
    cols = Math.ceil(n / 2);
    const byW = perRow(cols);
    const byH = Math.floor((availH - gap) / 2);
    sprite = Math.min(200, byW, byH);
  }
  if (sprite < 64) sprite = 64;

  const slots = [];
  const rowCounts = rows === 1 ? [n] : [Math.ceil(n / 2), n - Math.ceil(n / 2)];
  const blockH = rows * sprite + (rows - 1) * gap;
  let yFoot = m + Math.max(sprite, (availH - blockH) / 2 + sprite);
  // Keep feet above a 36px road/foreground strip so she can step down without starting in it.
  const maxFoot = stageH - m - 28;
  if (yFoot > maxFoot) yFoot = Math.max(m + sprite, maxFoot);

  let index = 0;
  for (let r = 0; r < rowCounts.length; r++) {
    const c = rowCounts[r];
    const total = c * sprite + (c - 1) * gap;
    let x0 = m + (availW - total) / 2;
    if (x0 < m) x0 = m;
    const yy = yFoot + r * (sprite + gap);
    for (let i = 0; i < c; i++) {
      slots.push({
        x: x0 + i * (sprite + gap) + sprite / 2,
        y: yy,
        w: sprite,
        h: sprite,
        i: index++,
      });
    }
  }

  for (const s of slots) {
    const left = s.x - s.w / 2;
    const top = s.y - s.h;
    if (left < m) s.x += m - left;
    if (top < m) s.y += m - top;
    if (s.x + s.w / 2 > stageW - m) s.x = stageW - m - s.w / 2;
    if (s.y > stageH - m) s.y = stageH - m;
  }
  return { sprite, slots, rows };
}

/** Scenery is painted in art.js behind the cast, so props no longer sit in a thin strip. */
const DECOR = {
  home: [],
  school: [],
  cave: [],
  meadow: [],
  play: [],
  night: [],
  bus: [],
};

/**
 * Background props stay in the band ABOVE the cast. Anything that would
 * cover a torso or overlap a character is dropped.
 */
export function placeProps(area, stageW, stageH, slots) {
  const specs = DECOR[area] || [];
  if (!slots.length) return [];
  const bandBottom = Math.min(...slots.map((s) => s.y - s.h)) - 8;
  if (bandBottom < 28) return [];
  const props = [];
  for (const spec of specs) {
    let h = spec.h;
    const maxH = bandBottom - 6;
    if (maxH < 22) continue;
    h = Math.min(h, maxH);
    let w = spec.w;
    if (w > stageW - 16) w = stageW - 16;
    let x = 8 + spec.fx * Math.max(0, stageW - w - 16);
    let y = 6;
    if (y + h > bandBottom) y = Math.max(4, bandBottom - h);
    const rect = { id: spec.id, kind: spec.kind, x, y, w, h };
    if (rect.x < 0 || rect.y < 0 || rect.x + rect.w > stageW + 0.5) continue;
    if (rect.y + rect.h > bandBottom + 0.5) continue;
    const hits = slots.some((sl) => {
      const torso = torsoPoint(sl);
      if (pointInRect(torso, rect)) return true;
      const slotRect = { x: sl.x - sl.w / 2, y: sl.y - sl.h, w: sl.w, h: sl.h };
      return !(rect.x + rect.w < slotRect.x || slotRect.x + slotRect.w < rect.x || rect.y + rect.h < slotRect.y || slotRect.y + slotRect.h < rect.y);
    });
    if (!hits) props.push(rect);
  }
  return props;
}

export function occlusionList(slots, props) {
  const hits = [];
  for (const sl of slots) {
    const t = torsoPoint(sl);
    for (const p of props) {
      if (pointInRect(t, p)) hits.push({ id: sl.id || sl.i, by: p.id });
    }
  }
  return hits;
}

const FINDS = {
  home: [
    { id: 'flower', line: 'find_flower', label: 'Flower', fx: 0.08, fy: 0.8 },
    { id: 'mail', line: 'find_letter_me', label: 'Letter', fx: 0.8, fy: 0.72 },
    { id: 'bear', line: 'f_hug', label: 'Bear', fx: 0.94, fy: 0.9 },
  ],
  bus: [
    { id: 'cow', line: 'd_moo', label: 'Cow', fx: 0.18, fy: 0.04 },
  ],
  school: [
    { id: 'flower', line: 'find_flower', label: 'Flower', fx: 0.1, fy: 0.8 },
  ],
  cave: [
    { id: 'shell', line: 'find_shell', label: 'Shell', fx: 0.74, fy: 0.78 },
  ],
  meadow: [
    { id: 'flower', line: 'find_flower', label: 'Flower', fx: 0.5, fy: 0.88 },
    { id: 'cat', line: 'w_cat', label: 'Cat', fx: 0.32, fy: 0.94 },
    { id: 'puppy', line: 's_share', label: 'Puppy', fx: 0.7, fy: 0.94 },
  ],
  play: [
    { id: 'ball', line: 'find_ball', label: 'Ball', fx: 0.22, fy: 0.78 },
  ],
  night: [
    { id: 'moon', line: 'find_moon', label: 'Moon', fx: 0.86, fy: 0.05 },
    { id: 'bear', line: 'f_hug', label: 'Bear', fx: 0.46, fy: 0.96 },
  ],
};

function topLeftOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function tryFind(spec, size, stageW, stageH, bodies, placed) {
  const high = spec.fy < 0.35;
  const tries = high
    ? [[spec.fx, spec.fy], [0.2, 0.06], [0.72, 0.08], [spec.fx, 0.12]]
    : [[spec.fx, spec.fy], [0.02, 0.9], [0.98, 0.9], [0.08, 0.88], [0.9, 0.88], [0.5, 0.92], [0.28, 0.86], [spec.fx, 0.78]];
  for (const [fx, fy] of tries) {
    const x = Math.round(Math.max(4, Math.min(stageW - size - 4, fx * Math.max(0, stageW - size))));
    const y = Math.round(Math.max(4, Math.min(stageH - size - 4, fy * Math.max(0, stageH - size))));
    const rect = { id: spec.id, line: spec.line, label: spec.label, x, y, w: size, h: size };
    if (x < 0 || y < 0 || x + size > stageW || y + size > stageH) continue;
    if (bodies.some((b) => topLeftOverlap(rect, b))) continue;
    if (placed.some((p) => topLeftOverlap(rect, p))) continue;
    placed.push(rect);
    return true;
  }
  return false;
}

/** Big tappable things in the open part of a scene. Skip any that would cover a friend. */
export function placeFinds(area, stageW, stageH, slots) {
  const size = Math.round(Math.max(64, Math.min(104, Math.min(stageW, stageH) * 0.11)));
  const placed = [];
  const bodies = (slots || []).map((sl) => ({
    x: sl.x - sl.w / 2 - 8,
    y: sl.y - sl.h - 8,
    w: sl.w + 16,
    h: sl.h + 16,
  }));
  for (const spec of FINDS[area] || []) {
    const roomy = spec.id === 'bear' || spec.id === 'cat' || spec.id === 'puppy';
    const big = roomy ? Math.round(Math.max(size, Math.min(136, stageH * 0.18))) : size;
    if (big !== size && tryFind(spec, big, stageW, stageH, bodies, placed)) continue;
    tryFind(spec, size, stageW, stageH, bodies, placed);
  }
  return placed;
}

/** Stage sizes we promise to support (chrome already removed). */
export const STAGE_SIZES = [
  { name: 'iphone', w: 390, h: 620 },
  { name: 'iphone-land', w: 844, h: 210 },
  { name: 'ipad', w: 820, h: 960 },
  { name: 'ipad-land', w: 1180, h: 560 },
];
