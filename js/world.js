/** Top-down toy world. One connected map per place, camera, collision, and y-sorted props. */

import { drawCharacter } from './art.js';

const HOME = [
  'hhhhhhhhhhhhhhhhhhhhhh',
  'tttttttttttttttttttttt',
  '..WWWWW...............',
  '..WiiiW...............',
  '..WiiiW...............',
  '..WWWDW...............',
  '.....p................',
  '.....p................',
  '......................',
  ',,,,,,,,,,,,,,,,,,,,,,',
  'ssssssssLsbsssssssssss',
  '======================',
  '======================',
  '......................',
  '......................',
  ',,,,,,,,,,,,,,,,,,,,,,',
  '......................',
  'tttttttttttttttttttttt',
];

/** Props sit on the map in tile units. x,y is the foot point. footprint is the collision box. */
const HOME_PROPS = [
  { name: 'tree', x: 1.1, y: 3.4, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'tree', x: 9.4, y: 2.8, footprint: { w: 0.85, h: 0.5 }, blocks: true },
  { name: 'tree', x: 13.6, y: 3.2, footprint: { w: 0.75, h: 0.45 }, blocks: true },
  { name: 'tree', x: 18.4, y: 4.2, footprint: { w: 0.9, h: 0.5 }, blocks: true },
  { name: 'tree', x: 20.2, y: 7.4, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'bush', x: 1.3, y: 6.7, footprint: { w: 0.7, h: 0.4 }, blocks: true },
  { name: 'bush', x: 8.6, y: 6.5, footprint: { w: 0.65, h: 0.35 }, blocks: true },
  { name: 'bush', x: 11.4, y: 7.3, footprint: { w: 0.6, h: 0.35 }, blocks: true },
  { name: 'bush', x: 17.2, y: 7.5, footprint: { w: 0.7, h: 0.4 }, blocks: true },
  { name: 'fence', x: 1.3, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'fence', x: 3.2, y: 7.2, footprint: { w: 1.4, h: 0.28 }, blocks: true },
  { name: 'fence', x: 7.6, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'fence', x: 9.8, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'fence', x: 12.4, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'fence', x: 15.2, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'mailbox', id: 'mail', x: 7.4, y: 6.4, footprint: { w: 0.45, h: 0.32 }, blocks: true, line: 'find_letter', label: 'Mailbox' },
  { name: 'cat', id: 'cat', x: 8.6, y: 6.7, footprint: { w: 0.55, h: 0.35 }, blocks: true, line: 'w_cat', label: 'Cat' },
  { name: 'flowers', id: 'flower', x: 3.4, y: 9.45, footprint: { w: 0.7, h: 0.35 }, blocks: false, line: 'find_flower', label: 'Flower' },
  { name: 'bear', id: 'bear', x: 4.2, y: 3.55, footprint: { w: 0.5, h: 0.35 }, blocks: false, line: 'f_hug', label: 'Bear' },
];

const BUS = [
  'WWWWWWWWWWWWWWWW',
  'WNNNWWWWWWWWWNNW',
  'WSSSWWWWWWWWWSSW',
  'WSSSWWWWWWWWWSSW',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W..............W',
  'W......DD......W',
  'WWWWWWWWWWWWWWWW',
];

const SCHOOL = [
  'WWWWWWWWWWWWWWWWWW',
  'WTTT..........TTTW',
  'WTTT..........TTTW',
  'W................W',
  'W................W',
  'W................W',
  'W................W',
  'W................W',
  'W................W',
  'W................W',
  'W......DDDD......W',
  'WWWWWWWWWWWWWWWWWW',
];

const CAVE = [
  '~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~',
  '..................',
  '..................',
  '..................',
  '.....oooo.........',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  'tttttttttttttttttt',
];

const MEADOW = [
  'tttttttttttttttttt',
  't................t',
  't..c......o......t',
  't................t',
  't................t',
  't................t',
  't................t',
  't................t',
  't................t',
  't................t',
  't................t',
  'tttttttttttttttttt',
];

const PLAY = [
  'tttttttttttttttttt',
  'tUUU..........UUUt',
  't................t',
  't................t',
  't................t',
  't................t',
  't................t',
  't................t',
  't................t',
  't.......o........t',
  'tUUU..........UUUt',
  'tttttttttttttttttt',
];

export const ACTOR_TILES = 1.2;

export const MAPS = {
  home: { rows: HOME, props: HOME_PROPS, plaza: { c: 6, r: 8 }, skin: 'day' },
  night: { rows: HOME, props: HOME_PROPS, plaza: { c: 6, r: 8 }, skin: 'night' },
  bus: { rows: BUS, plaza: { c: 8, r: 7 }, skin: 'bus' },
  school: { rows: SCHOOL, plaza: { c: 9, r: 6 }, skin: 'school' },
  cave: { rows: CAVE, plaza: { c: 9, r: 7 }, skin: 'cave' },
  meadow: { rows: MEADOW, plaza: { c: 9, r: 7 }, skin: 'meadow' },
  play: { rows: PLAY, plaza: { c: 9, r: 6 }, skin: 'play' },
};

const MARKERS = {
  home: {
    wake: { c: 4, r: 4 },
    pack: { c: 3, r: 4 },
    door: { c: 5, r: 5 },
    out: { c: 5, r: 6 },
    path: { c: 5, r: 8 },
    line: { c: 8, r: 10 },
    road: { c: 10, r: 11 },
    bus: { c: 10, r: 10 },
    yard: { c: 12, r: 8 },
  },
};

export function propsFor(area) {
  const map = MAPS[area];
  return (map && map.props) || [];
}

export function hasWorld(area) {
  return !!MAPS[area];
}

export function marker(area, name) {
  const table = MARKERS[area] || (area === 'night' ? MARKERS.home : null);
  return table ? table[name] : null;
}

export function axisClamp(map, view) {
  if (map <= view) {
    const c = (map - view) / 2;
    return { min: c, max: c };
  }
  return { min: 0, max: map - view };
}

export function metricsFor(area, vw, vh) {
  const map = MAPS[area];
  const cols = map.rows[0].length;
  const rows = map.rows.length;
  let tile = Math.round(Math.min(vw, vh) / 7.2);
  tile = Math.max(54, Math.min(tile, 72));
  const actor = Math.ceil(tile * ACTOR_TILES);
  return { tile, actor, vw, vh, cols, rows, mapW: cols * tile, mapH: rows * tile };
}

export function tileChar(area, col, row) {
  const rows = MAPS[area].rows;
  if (row < 0 || col < 0 || row >= rows.length || col >= rows[0].length) return '#';
  return rows[row][col];
}

function propCoversTile(area, col, row) {
  for (const prop of propsFor(area)) {
    if (!prop.blocks) continue;
    const hw = (prop.footprint && prop.footprint.w ? prop.footprint.w : 0.5) / 2;
    const hh = (prop.footprint && prop.footprint.h ? prop.footprint.h : 0.4) / 2;
    if (Math.abs(col + 0.5 - prop.x) < hw && Math.abs(row + 0.5 - prop.y) < hh) return true;
  }
  return false;
}

export function isBlocked(area, col, row, flags) {
  const ch = tileChar(area, col, row);
  if (ch === '#' || ch === 'h' || ch === 't' || ch === 'W' || ch === 'S' || ch === 'N' || ch === 'U' || ch === '~' || ch === 'm' || ch === 'c') return true;
  if (ch === 'D' && (area === 'home' || area === 'night') && !(flags && flags.doorOpen)) return true;
  if (propCoversTile(area, col, row)) return true;
  return false;
}

function tileOf(x, y, tile) {
  return { c: Math.floor(x / tile), r: Math.floor(y / tile) };
}

export function feetBlocked(area, x, y, tile, flags) {
  const t = tileOf(x, y, tile);
  return isBlocked(area, t.c, t.r, flags);
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

/** Place the cast in a row that fits the stage, each about 1.2 tiles tall. */
export function planParty(area, n, vw, vh) {
  const m = metricsFor(area, vw, vh);
  const sprite = Math.max(64, m.actor);
  const gap = 8;
  const total = n * sprite + (n - 1) * gap;
  const x0 = Math.max(4, (vw - total) / 2) + sprite / 2;
  const y = Math.max(sprite + 4, Math.min(vh - 8, vh * 0.62));
  const slots = [];
  for (let i = 0; i < n; i++) {
    slots.push({ x: x0 + i * (sprite + gap), y, w: sprite, h: sprite });
  }
  let cx = 0;
  let cy = 0;
  for (const s of slots) { cx += s.x; cy += s.y; }
  cx /= n;
  cy /= n;
  const plaza = MAPS[area].plaza;
  const ox = (plaza.c + 0.5) * m.tile;
  const oy = (plaza.r + 0.72) * m.tile;
  const rx = axisClamp(m.mapW, m.vw);
  const ry = axisClamp(m.mapH, m.vh);
  const cam = {
    x: clamp(ox - cx, rx.min, rx.max),
    y: clamp(oy - cy, ry.min, ry.max),
  };
  const actors = slots.map((s) => {
    const wx = s.x + cam.x;
    const wy = s.y + cam.y;
    const cell = tileOf(wx, wy, m.tile);
    return {
      wx, wy, w: s.w, h: s.h,
      sx: s.x, sy: s.y,
      col: cell.c, row: cell.r, ch: tileChar(area, cell.c, cell.r),
    };
  });
  return { metrics: m, cam, actors };
}

export function followCam(wx, wy, spriteW, spriteH, m, guide, look) {
  const aheadX = look && look.x ? look.x : 0;
  const aheadY = look && look.y ? look.y : 0;
  let aimX = wx + aheadX;
  let aimY = wy - spriteH * 0.42 + aheadY;
  if (guide) {
    aimX = wx * 0.55 + guide.x * 0.45;
    aimY = (wy - spriteH * 0.3) * 0.55 + guide.y * 0.45;
  }
  const rx = axisClamp(m.mapW, m.vw);
  const ry = axisClamp(m.mapH, m.vh);
  const cam = {
    x: clamp(aimX - m.vw / 2, rx.min, rx.max),
    y: clamp(aimY - m.vh / 2, ry.min, ry.max),
  };
  const left = wx - spriteW / 2 - cam.x;
  const top = wy - spriteH - cam.y;
  const right = wx + spriteW / 2 - cam.x;
  const bot = wy - cam.y;
  if (left < 4) cam.x -= 4 - left;
  if (top < 4) cam.y -= 4 - top;
  if (right > m.vw - 4) cam.x += right - (m.vw - 4);
  if (bot > m.vh - 4) cam.y += bot - (m.vh - 4);
  cam.x = clamp(cam.x, rx.min, rx.max);
  cam.y = clamp(cam.y, ry.min, ry.max);
  return cam;
}

export function screenToWorld(sx, sy, cam) {
  return { x: sx + cam.x, y: sy + cam.y };
}

/** Walk to the goal, or to the nearest open tile if the tap landed on a tree or wall. */
export function findPath(area, x0, y0, x1, y1, tile, flags) {
  const cols = MAPS[area].rows[0].length;
  const rows = MAPS[area].rows.length;
  const start = tileOf(x0, y0, tile);
  let goal = tileOf(x1, y1, tile);
  if (isBlocked(area, goal.c, goal.r, flags)) {
    let best = null;
    let bestD = 1e9;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (isBlocked(area, c, r, flags)) continue;
        const d = Math.abs(c - goal.c) + Math.abs(r - goal.r);
        if (d < bestD && d <= 6) { bestD = d; best = { c, r }; }
      }
    }
    if (!best) return [];
    goal = best;
  }
  if (start.c === goal.c && start.r === goal.r) return [{ x: (goal.c + 0.5) * tile, y: (goal.r + 0.72) * tile }];
  const key = (c, r) => r * cols + c;
  const q = [start];
  const prev = new Map();
  prev.set(key(start.c, start.r), null);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (q.length) {
    const cur = q.shift();
    if (cur.c === goal.c && cur.r === goal.r) break;
    for (const [dc, dr] of dirs) {
      const c = cur.c + dc;
      const r = cur.r + dr;
      const k = key(c, r);
      if (prev.has(k) || isBlocked(area, c, r, flags)) continue;
      prev.set(k, cur);
      q.push({ c, r });
    }
  }
  if (!prev.has(key(goal.c, goal.r))) return [];
  const cells = [];
  let cur = goal;
  while (cur) {
    cells.push(cur);
    cur = prev.get(key(cur.c, cur.r));
  }
  cells.pop();
  cells.reverse();
  return cells.map((cell) => ({ x: (cell.c + 0.5) * tile, y: (cell.r + 0.72) * tile }));
}

export function slide(area, x, y, dx, dy, tile, flags, pad) {
  let nx = x + dx;
  let ny = y + dy;
  const minX = (pad && pad.left) || tile * 0.4;
  const maxX = (pad && pad.right) || (MAPS[area].rows[0].length * tile - tile * 0.4);
  const minY = (pad && pad.top) || tile * 0.8;
  const maxY = (pad && pad.bottom) || (MAPS[area].rows.length * tile - tile * 0.3);
  nx = clamp(nx, minX, maxX);
  ny = clamp(ny, minY, maxY);
  if (!feetBlocked(area, nx, ny, tile, flags)) return { x: nx, y: ny };
  if (!feetBlocked(area, nx, y, tile, flags)) return { x: nx, y };
  if (!feetBlocked(area, x, ny, tile, flags)) return { x, y: ny };
  return { x, y };
}

function round(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function skinOf(area) {
  return (MAPS[area] && MAPS[area].skin) || 'day';
}

function drawGround(ctx, area, m, t, calm) {
  const skin = skinOf(area);
  const night = skin === 'night';
  const grass = night ? ['#1c4d3c', '#246349'] : ['#7dce6b', '#91db7c'];
  const rows = MAPS[area].rows;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < m.cols; c++) {
      const ch = rows[r][c];
      const x = c * m.tile;
      const y = r * m.tile;
      const indoor = skin === 'school' || skin === 'bus';
      let fill = grass[0];
      if (ch === '.' && indoor) fill = skin === 'bus' ? '#e7d3a4' : '#f3ddb8';
      if (ch === '.' && skin === 'cave') fill = '#f6e3c4';
      if (ch === '.' && skin === 'play') fill = '#ead7a4';
      if (ch === 'h') fill = night ? '#16324a' : '#9ed4f4';
      else if (ch === 'i' || ch === 'D') fill = night ? '#c9a36a' : '#f0d2a4';
      else if (ch === 'p') fill = '#e4c48a';
      else if (ch === 's' || ch === 'L' || ch === 'b') fill = night ? '#d9d0c4' : '#f4efe4';
      else if (ch === '=') fill = '#5d6778';
      else if (ch === '~') fill = '#7ec8ea';
      else if (ch === 'W' || ch === 'S' || ch === 'N') fill = skin === 'bus' ? '#f0c84a' : '#f6e2c4';
      else if (ch === 'T') fill = '#f3ddb8';
      else if (ch === 'U') fill = '#ead7a4';
      else if (ch === 'o') fill = skin === 'play' ? '#ead7a4' : skin === 'cave' ? '#f6e3c4' : grass[0];
      else if (ch === ',') fill = grass[0];
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, m.tile + 0.5, m.tile + 0.5);
      if (ch === 'p' && (c + r) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,.28)';
        round(ctx, x + 6, y + 6, m.tile - 12, m.tile - 14, 8);
        ctx.fill();
      }
      if (ch === '=' && c % 2 === 0) {
        ctx.fillStyle = '#f2d15a';
        ctx.fillRect(x + m.tile * 0.25, y + m.tile * 0.42, m.tile * 0.45, 4);
      }
      if (ch === 'L') {
        ctx.strokeStyle = '#e25b4a';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(x + 4, y + m.tile * 0.45);
        ctx.lineTo(x + m.tile - 4, y + m.tile * 0.45);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (ch === '~' && !calm) {
        ctx.strokeStyle = 'rgba(255,255,255,.45)';
        ctx.beginPath();
        ctx.moveTo(x + 4, y + m.tile * 0.5 + Math.sin(t * 1.4 + c) * 2);
        ctx.quadraticCurveTo(x + m.tile * 0.5, y + m.tile * 0.3, x + m.tile - 4, y + m.tile * 0.55);
        ctx.stroke();
      }
      if (ch === 'S' && skin === 'bus') {
        ctx.fillStyle = '#e2b34a';
        round(ctx, x + 5, y + 5, m.tile - 10, m.tile - 10, 8);
        ctx.fill();
        ctx.strokeStyle = '#3a2a22';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (ch === 'T') {
        ctx.fillStyle = '#e0b56a';
        ctx.beginPath();
        ctx.ellipse(x + m.tile * 0.5, y + m.tile * 0.55, m.tile * 0.34, m.tile * 0.26, 0, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#3a2a22';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (ch === 'o' && skin === 'cave') {
        ctx.fillStyle = '#f7f1e4';
        ctx.beginPath();
        ctx.ellipse(x + m.tile * 0.5, y + m.tile * 0.55, m.tile * 0.28, m.tile * 0.18, 0, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#d7b48a';
        ctx.stroke();
      }
      if ((ch === '.' || ch === ',') && !night && skin !== 'school' && skin !== 'bus' && skin !== 'cave' && (c * 5 + r) % 7 === 0 && !calm) {
        const sway = Math.sin(t * 1.5 + c) * 2;
        ctx.strokeStyle = '#3e9a45';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + m.tile * 0.5, y + m.tile * 0.8);
        ctx.quadraticCurveTo(x + m.tile * 0.5 + sway, y + m.tile * 0.4, x + m.tile * 0.35 + sway, y + m.tile * 0.25);
        ctx.stroke();
      }
      if (ch === ',') drawFlower(ctx, x + m.tile * 0.5, y + m.tile * 0.62, m.tile * 0.28, t, calm);
    }
  }
}

function drawFlower(ctx, x, y, s, t, calm) {
  const sway = calm ? 0 : Math.sin(t * 1.3 + x) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = '#3e9a45';
  ctx.fillRect(-2, 0, 4, s * 0.7);
  ctx.fillStyle = '#ffd1e4';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * s * 0.28, Math.sin(a) * s * 0.2 - s * 0.15, s * 0.18, s * 0.14, a, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath();
  ctx.arc(0, -s * 0.15, s * 0.12, 0, 7);
  ctx.fill();
  ctx.restore();
}

function drawWalk(ctx, area, m) {
  if (area !== 'home' && area !== 'night') return;
  const door = marker('home', 'door');
  if (!door) return;
  const rows = MAPS[area].rows;
  const side = rows.findIndex((row) => row.includes('L'));
  if (side < 0) return;
  const x = (door.c + 0.5) * m.tile;
  const y0 = (door.r + 0.85) * m.tile;
  const y1 = (side + 0.55) * m.tile;
  ctx.fillStyle = '#e4c48a';
  ctx.beginPath();
  ctx.moveTo(x - m.tile * 0.42, y0);
  ctx.lineTo(x + m.tile * 0.42, y0);
  ctx.lineTo(x + m.tile * 0.55, y1);
  ctx.lineTo(x - m.tile * 0.55, y1);
  ctx.closePath();
  ctx.fill();
  const bus = marker('home', 'bus');
  if (bus) {
    const x2 = (bus.c + 0.5) * m.tile;
    ctx.beginPath();
    ctx.moveTo(x - m.tile * 0.4, y1 - 4);
    ctx.lineTo(x + m.tile * 0.4, y1 - 4);
    ctx.lineTo(x2 + m.tile * 0.2, y1 + m.tile * 0.15);
    ctx.lineTo(x2 - m.tile * 0.35, y1 + m.tile * 0.15);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(120, 80, 40, .28)';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(x, y0 + (y1 - y0) * ((i + 0.5) / 6), m.tile * 0.22, 5, 0, 0, 7);
    ctx.fill();
  }
}

function footShadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(50, 35, 20, .18)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 7);
  ctx.fill();
}

function drawFenceProp(ctx, x, y, s) {
  footShadow(ctx, x, y, s * 0.42, 5);
  ctx.fillStyle = '#c4a574';
  ctx.fillRect(x - s * 0.46, y - s * 0.42, 6, s * 0.42);
  ctx.fillRect(x + s * 0.34, y - s * 0.42, 6, s * 0.42);
  ctx.fillStyle = '#f0e2c4';
  ctx.fillRect(x - s * 0.48, y - s * 0.34, s * 0.96, 5);
  ctx.fillRect(x - s * 0.48, y - s * 0.16, s * 0.96, 5);
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - s * 0.48, y - s * 0.34, s * 0.96, 5);
}

function drawBush(ctx, x, y, s) {
  footShadow(ctx, x, y, s * 0.36, 5);
  ctx.fillStyle = '#2f8f4e';
  ctx.beginPath();
  ctx.arc(x, y - s * 0.22, s * 0.28, 0, 7);
  ctx.arc(x - s * 0.18, y - s * 0.1, s * 0.2, 0, 7);
  ctx.arc(x + s * 0.18, y - s * 0.12, s * 0.18, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#67c36a';
  ctx.beginPath();
  ctx.arc(x - s * 0.06, y - s * 0.28, s * 0.12, 0, 7);
  ctx.fill();
}

function drawMapProp(ctx, prop, m, t, calm) {
  const x = prop.x * m.tile;
  const y = prop.y * m.tile;
  const s = m.tile * 0.95;
  const painted = null;
  if (painted) return;
  if (prop.name === 'tree') drawTree(ctx, x, y, s * (0.85 + (prop.x % 1) * 0.2), t, calm);
  else if (prop.name === 'bush') drawBush(ctx, x, y, s * 0.7);
  else if (prop.name === 'fence') drawFenceProp(ctx, x, y, s);
  else if (prop.name === 'flowers') drawFlower(ctx, x, y - 4, s * 0.28, t, calm);
}

function drawTree(ctx, x, y, s, t, calm) {
  const sway = calm ? 0 : Math.sin(t * 1.1 + x * 0.02) * 3;
  ctx.fillStyle = 'rgba(50, 35, 20, .18)';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.34, s * 0.1, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#8d5a3c';
  round(ctx, x - s * 0.07, y - s * 0.35, s * 0.14, s * 0.4, 4);
  ctx.fill();
  ctx.fillStyle = '#2f8f4e';
  ctx.beginPath();
  ctx.arc(x + sway, y - s * 0.48, s * 0.34, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#67c36a';
  ctx.beginPath();
  ctx.arc(x - s * 0.16 + sway, y - s * 0.32, s * 0.22, 0, 7);
  ctx.fill();
}

function houseBounds(area, m) {
  const rows = MAPS[area].rows;
  let x0 = 1e9;
  let y0 = 1e9;
  let x1 = 0;
  let y1 = 0;
  let door = null;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < m.cols; c++) {
      const ch = rows[r][c];
      if (ch === 'W' || ch === 'i' || ch === 'D') {
        x0 = Math.min(x0, c * m.tile);
        y0 = Math.min(y0, r * m.tile);
        x1 = Math.max(x1, (c + 1) * m.tile);
        y1 = Math.max(y1, (r + 1) * m.tile);
      }
      if (ch === 'D') door = { x: c * m.tile, y: r * m.tile };
    }
  }
  if (x0 > x1) return null;
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, door };
}

function drawHouse(ctx, area, m, t, calm, flags) {
  const b = houseBounds(area, m);
  if (!b) return;
  const night = skinOf(area) === 'night';
  ctx.fillStyle = 'rgba(60, 40, 20, .16)';
  ctx.beginPath();
  ctx.ellipse(b.x + b.w / 2, b.y + b.h + 6, b.w * 0.46, 10, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = night ? '#c9a36a' : '#f3d7ae';
  ctx.fillRect(b.x + 8, b.y + 8, b.w - 16, b.h - 12);
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  ctx.fillRect(b.x + b.w * 0.35, b.y + b.h * 0.45, b.w * 0.3, b.h * 0.22);
  ctx.fillStyle = night ? '#6a5038' : '#f6e2c4';
  ctx.fillRect(b.x, b.y, b.w, m.tile * 0.55);
  ctx.fillRect(b.x, b.y, m.tile * 0.55, b.h);
  ctx.fillRect(b.x + b.w - m.tile * 0.55, b.y, m.tile * 0.55, b.h);
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 3;
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = night ? '#8a4038' : '#d4654a';
  ctx.beginPath();
  ctx.moveTo(b.x - 6, b.y + 10);
  ctx.lineTo(b.x + b.w / 2, b.y - m.tile * 0.22);
  ctx.lineTo(b.x + b.w + 6, b.y + 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const win = (wx, wy) => {
    ctx.fillStyle = night ? '#f6e29a' : '#b9e4ff';
    round(ctx, wx, wy, m.tile * 0.55, m.tile * 0.48, 6);
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.stroke();
    if (night) {
      ctx.fillStyle = 'rgba(255, 220, 140, .35)';
      ctx.beginPath();
      ctx.arc(wx + m.tile * 0.28, wy + m.tile * 0.7, m.tile * 0.45, 0, 7);
      ctx.fill();
    }
  };
  win(b.x + m.tile * 0.8, b.y + m.tile * 0.9);
  win(b.x + b.w - m.tile * 1.5, b.y + m.tile * 0.9);
  if (b.door) {
    const open = flags && flags.doorOpen;
    ctx.fillStyle = open ? '#fff4d6' : '#f0c14a';
    const dw = open ? m.tile * 0.35 : m.tile * 0.62;
    round(ctx, b.door.x + (open ? m.tile * 0.4 : m.tile * 0.16), b.door.y + 4, dw, m.tile - 8, 6);
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.stroke();
    ctx.fillStyle = '#6a4a32';
    ctx.beginPath();
    ctx.arc(b.door.x + m.tile * 0.62, b.door.y + m.tile * 0.55, 3.5, 0, 7);
    ctx.fill();
  }
  const chimX = b.x + b.w - m.tile * 0.9;
  ctx.fillStyle = '#c9b49a';
  ctx.fillRect(chimX, b.y - m.tile * 0.15, m.tile * 0.28, m.tile * 0.45);
  if (!calm) {
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(chimX + 8 + Math.sin(t + i) * 4, b.y - ((t * 18 + i * 14) % 36), 5 + i, 0, 7);
      ctx.fill();
    }
  }
}

function drawTreeProps(area, m, t, calm) {
  const props = [];
  const rows = MAPS[area].rows;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < m.cols; c++) {
      if (rows[r][c] !== 't') continue;
      if ((c * 2 + r) % 3 === 1) continue;
      const x = (c + 0.5) * m.tile;
      const y = (r + 0.78) * m.tile;
      const s = m.tile * (0.72 + ((c * 5 + r) % 4) * 0.08);
      props.push({
        sort: y - s * 0.5,
        draw: (ctx) => drawTree(ctx, x, y, s, t, calm),
      });
    }
  }
  return props;
}

function drawMailbox(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(40,30,20,.18)';
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.28, 5, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#8d5a3c';
  ctx.fillRect(x - 3, y - s * 0.55, 6, s * 0.55);
  round(ctx, x - s * 0.28, y - s * 0.78, s * 0.56, s * 0.32, 5);
  ctx.fillStyle = '#e25b4a';
  ctx.fill();
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawSign(ctx, x, y, s) {
  ctx.fillStyle = '#8d8a84';
  ctx.fillRect(x - 3, y - s, 6, s);
  round(ctx, x - s * 0.42, y - s - s * 0.28, s * 0.84, s * 0.36, 6);
  ctx.fillStyle = '#ffd45a';
  ctx.fill();
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2a22';
  ctx.font = '700 12px sans-serif';
  ctx.fillText('BUS', x - 14, y - s - 4);
}

function drawBusBody(ctx, x, y, w, h, t, calm, open) {
  ctx.fillStyle = 'rgba(40,30,20,.2)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h, w * 0.42, 8, 0, 0, 7);
  ctx.fill();
  round(ctx, x, y, w, h, 16);
  ctx.fillStyle = '#ffd45a';
  ctx.fill();
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const glow = calm ? 0.85 : 0.45 + 0.5 * Math.abs(Math.sin(t * 2 + i));
    ctx.fillStyle = `rgba(186, 228, 255, ${glow})`;
    round(ctx, x + 16 + i * (w * 0.2), y + 12, w * 0.14, h * 0.36, 5);
    ctx.fill();
    ctx.stroke();
  }
  if (open) {
    ctx.fillStyle = '#6a5438';
    ctx.fillRect(x + w * 0.72, y + h * 0.35, w * 0.14, h * 0.55);
  }
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath();
  ctx.arc(x + 22, y + h - 4, 8, 0, 7);
  ctx.arc(x + w - 22, y + h - 4, 8, 0, 7);
  ctx.fill();
}

function drawCar(ctx, x, y, w, h) {
  round(ctx, x, y, w, h, 10);
  ctx.fillStyle = '#f07a6a';
  ctx.fill();
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  round(ctx, x + w * 0.18, y + 6, w * 0.28, h * 0.4, 4);
  ctx.fillStyle = '#d7f1ff';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2a241c';
  ctx.beginPath();
  ctx.arc(x + 16, y + h - 2, 6, 0, 7);
  ctx.arc(x + w - 16, y + h - 2, 6, 0, 7);
  ctx.fill();
}

export function critterSpots(area, m, t, calm) {
  const skin = skinOf(area);
  if (skin === 'bus' || skin === 'school') return [];
  const speed = calm ? 0 : t;
  const list = [];
  const n = skin === 'night' ? 4 : 2;
  for (let i = 0; i < n; i++) {
    const x = m.tile * (4 + ((i * 5 + speed * 0.35) % Math.max(4, m.cols - 6)));
    const y = m.tile * (8.2 + Math.sin(speed * 0.6 + i) * 0.8);
    list.push({
      id: skin === 'night' ? 'firefly-' + i : 'butterfly-' + i,
      x, y,
      line: 'c_sparkle',
      label: skin === 'night' ? 'Firefly' : 'Butterfly',
      kind: skin === 'night' ? 'firefly' : 'butterfly',
    });
  }
  return list;
}

export function propSpots(area, m, flags) {
  const rows = MAPS[area].rows;
  const spots = [];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < m.cols; c++) {
      const ch = rows[r][c];
      const x = (c + 0.5) * m.tile;
      const y = (r + 0.7) * m.tile;
      if (ch === 'm') spots.push({ id: 'mail', x, y, line: 'find_letter', label: 'Mailbox', kind: 'mail' });
      if (ch === 'c') spots.push({ id: 'cat', x, y, line: 'w_cat', label: 'Cat', kind: 'cat' });
      if (ch === ',' || ch === 'o') {
        const shell = area === 'cave';
        const ball = area === 'play';
        spots.push({
          id: ch === 'o' ? (ball ? 'ball' : 'shell') : 'flower',
          x, y,
          line: ch === 'o' ? (ball ? 'find_ball' : shell ? 'find_shell' : 'find_flower') : 'find_flower',
          label: ch === 'o' ? (ball ? 'Ball' : 'Shell') : 'Flower',
          kind: ch === 'o' ? (ball ? 'ball' : shell ? 'shell' : 'flower') : 'flower',
        });
      }
      if (ch === 'N') spots.push({ id: 'cow', x, y: y - m.tile * 0.2, line: 'd_moo', label: 'Cow', kind: 'cow' });
    }
  }
  for (const prop of propsFor(area)) {
    if (!prop.line) continue;
    spots.push({
      id: prop.id || prop.name,
      x: prop.x * m.tile,
      y: prop.y * m.tile,
      line: prop.line,
      label: prop.label || prop.name,
      kind: prop.name === 'mailbox' ? 'mail' : prop.name,
    });
  }
  if (area === 'night') {
    spots.push({ id: 'moon', x: m.tile * 16.2, y: m.tile * 0.6, line: 'find_moon', label: 'Moon', kind: 'moon' });
  }
  if (area === 'meadow' && flags && flags.puppy) {
    spots.push({ id: 'puppy', x: m.tile * 12.5, y: m.tile * 3.2, line: 's_share', label: 'Puppy', kind: 'puppy' });
  }
  const seen = new Set();
  return spots.filter((s) => {
    if (s.id === 'cow' && seen.has('cow')) return false;
    if (s.id === 'flower' && seen.has('flower')) return false;
    if (s.id === 'shell' && seen.has('shell')) return false;
    seen.add(s.id);
    return true;
  });
}

function drawCritter(ctx, spot, t, calm) {
  if (spot.kind === 'firefly') {
    const a = calm ? 0.7 : 0.35 + 0.55 * Math.abs(Math.sin(t * 2 + spot.x));
    ctx.fillStyle = `rgba(255, 236, 170, ${a})`;
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 4, 0, 7);
    ctx.fill();
    return;
  }
  const wing = calm ? 0.3 : Math.sin(t * 6 + spot.x) * 0.6;
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.fillStyle = 'rgba(186, 220, 255, .85)';
  ctx.beginPath();
  ctx.ellipse(-8, wing * 6, 10, 6, -0.4, 0, 7);
  ctx.ellipse(8, -wing * 6, 10, 6, 0.4, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#ff9ec4';
  ctx.beginPath();
  ctx.ellipse(0, 0, 4, 8, 0, 0, 7);
  ctx.fill();
  ctx.restore();
}

function drawPropArt(ctx, spot, t, calm) {
  if (spot.kind === 'mail') drawMailbox(ctx, spot.x, spot.y, 36);
  else if (spot.kind === 'cat') drawCharacter(ctx, 'cat', spot.x, spot.y, 58, { t, reduced: calm, mood: 'happy' });
  else if (spot.kind === 'bear') drawCharacter(ctx, 'bear', spot.x, spot.y, 64, { t, reduced: calm, mood: 'happy' });
  else if (spot.kind === 'puppy') drawCharacter(ctx, 'puppy', spot.x, spot.y, 60, { t, reduced: calm, mood: 'happy' });
  else if (spot.kind === 'shell') {
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, 16, 11, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#d7b48a';
    ctx.stroke();
  } else if (spot.kind === 'flower' || spot.kind === 'ball') drawFlower(ctx, spot.x, spot.y, 22, t, calm);
  else if (spot.kind === 'moon') {
    ctx.fillStyle = 'rgba(255, 244, 200, .35)';
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 28, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fff6d2';
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 16, 0, 7);
    ctx.fill();
  }
}

export function drawWorld(ctx, spec) {
  const { area, cam, metrics: m, t, calm, flags, actors, guide } = spec;
  const skin = skinOf(area);
  const lawn = skin === 'night' ? '#1c4d3c' : skin === 'cave' ? '#f6e3c4' : skin === 'school' || skin === 'bus' ? '#f3ddb8' : '#7dce6b';
  ctx.fillStyle = lawn;
  ctx.fillRect(0, 0, m.vw, m.vh);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const sky = ctx.createLinearGradient(0, 0, 0, m.mapH);
  if (skin === 'night') {
    sky.addColorStop(0, '#1c2a4a');
    sky.addColorStop(1, '#24382e');
  } else if (skin === 'cave') {
    sky.addColorStop(0, '#8fd4c8');
    sky.addColorStop(1, '#f3e2c4');
  } else {
    sky.addColorStop(0, '#8ec8ef');
    sky.addColorStop(0.25, '#c5e6b0');
    sky.addColorStop(1, '#b7e39a');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, m.mapW, m.mapH);
  if (!calm && skin !== 'night' && skin !== 'bus') {
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 3; i++) {
      const x = ((i * 220 + t * 10) % (m.mapW + 80)) - 40;
      const y = m.tile * (0.4 + i * 0.35);
      ctx.beginPath();
      ctx.ellipse(x, y, 34, 14, 0, 0, 7);
      ctx.ellipse(x + 22, y + 2, 22, 11, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(70, 90, 50, .08)';
      ctx.beginPath();
      ctx.ellipse(x + 10, y + m.tile * 2.2, 40, 8, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)';
    }
  }
  drawGround(ctx, area, m, t, calm);
  drawWalk(ctx, area, m);
  const props = drawTreeProps(area, m, t, calm);
  if (area === 'home' || area === 'night') {
    const b = houseBounds(area, m);
    if (b) props.push({ sort: b.y + m.tile, draw: (c) => drawHouse(c, area, m, t, calm, flags) });
  }
  for (const spot of propSpots(area, m, flags)) {
    props.push({ sort: spot.y, draw: (c) => drawPropArt(c, spot, t, calm) });
  }
  for (const prop of propsFor(area)) {
    if (prop.line) continue;
    props.push({
      sort: prop.y * m.tile,
      draw: (c) => drawMapProp(c, prop, m, t, calm),
    });
  }
  if (skin === 'bus') {
    const rows = MAPS[area].rows;
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < m.cols; c++) {
        if (rows[r][c] !== 'N') continue;
        const x = (c + 0.5) * m.tile;
        const y = (r + 0.75) * m.tile;
        props.push({
          sort: y,
          draw: (ctx2) => drawCharacter(ctx2, 'cow', x, y, m.tile * 0.85, { t, reduced: calm, mood: 'happy' }),
        });
      }
    }
  }
  const rows = MAPS[area].rows;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < m.cols; c++) {
      if (rows[r][c] !== 'b') continue;
      const x = (c + 0.5) * m.tile;
      const y = (r + 0.85) * m.tile;
      props.push({ sort: y, draw: (ctx2) => drawSign(ctx2, x, y, m.tile * 0.7) });
    }
  }
  if (flags && typeof flags.carX === 'number') {
    const y = marker('home', 'road').r * m.tile + 6;
    const x = flags.carX * m.mapW;
    props.push({ sort: y + 20, draw: (c) => drawCar(c, x, y, Math.min(92, m.tile * 2.1), m.tile * 0.7) });
  }
  if (flags && typeof flags.busX === 'number') {
    const stop = marker('home', 'bus');
    const w = Math.min(210, m.tile * 4.2);
    const h = m.tile * 1.5;
    const x = stop.c * m.tile - w * 0.2 + flags.busX;
    const y = stop.r * m.tile - h * 0.15;
    props.push({
      sort: y + 8,
      draw: (c) => drawBusBody(c, x, y, w, h, t, calm, !!flags.doorOpenBus),
    });
  }
  for (const spot of critterSpots(area, m, t, calm)) {
    props.push({ sort: spot.y, draw: (c) => drawCritter(c, spot, t, calm) });
  }
  for (const a of actors || []) props.push({ sort: a.y, draw: a.draw });
  props.sort((p, q) => p.sort - q.sort);
  for (const p of props) p.draw(ctx);
  if (guide) {
    const pulse = calm ? 0.45 : 0.35 + 0.25 * Math.sin(t * 3);
    ctx.fillStyle = `rgba(255, 214, 90, ${pulse})`;
    ctx.beginPath();
    ctx.arc(guide.x, guide.y, 28, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 207, 63, .95)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  if (flags && flags.sparkles) {
    for (const s of flags.sparkles) {
      ctx.fillStyle = 'rgba(255, 236, 170, .85)';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 3, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
  const light = ctx.createLinearGradient(0, 0, m.vw, m.vh);
  light.addColorStop(0, skin === 'night' ? 'rgba(80, 110, 180, .08)' : 'rgba(255, 244, 220, .2)');
  light.addColorStop(1, 'rgba(80, 50, 30, 0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, m.vw, m.vh);
  const vig = ctx.createRadialGradient(m.vw / 2, m.vh * 0.45, m.vw * 0.2, m.vw / 2, m.vh * 0.5, m.vw * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, skin === 'night' ? 'rgba(10, 16, 40, .28)' : 'rgba(80, 50, 30, .14)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, m.vw, m.vh);
}
