/** Painted world kit. Art is 2x: 1 tile = 64 css px, files are 128 px per tile. */

import { setSprite } from './art.js';

const ALIAS = {
  flower_bed: 'flowerbed',
  flowers: 'flowerbed',
  tree: 'tree_round',
  fence: 'fence_straight',
  rock: 'rocks',
  crystal: 'crystals',
  coral: 'coral_shell',
  shell: 'coral_shell',
  pool: 'tide_pool',
  pond: 'pond',
};

const AREA_ALIAS = {
  play: { swing: 'swing_pg', pool: 'sandbox' },
  school: { hedge: 'hedge_school' },
  meadow: { pool: 'pond', tree_round: 'tree_blossom_field' },
  cave: { pool: 'tide_pool' },
  night: { tree_round: 'tree_round_night', house: 'house_night' },
};

const meta = new Map();
const imgs = new Map();
let manifestReady = null;

const CHAR_KEYS = {
  'char:collins:front:0': 'collins_front',
  'char:collins:front:1': 'collins_front_step',
  'char:collins:back:0': 'collins_back',
  'char:collins:back:1': 'collins_back_step',
  'char:collins:left:0': 'collins_left',
  'char:collins:left:1': 'collins_left_step',
  'char:collins:right:0': 'collins_right',
  'char:collins:right:1': 'collins_right_step',
  'char:zebra': 'zebra',
  'char:mia': 'mia',
  'char:bear': 'bear',
  'char:cat': 'cat',
  'char:driver': 'bus_driver',
  'char:collins:sit': 'collins_sit',
  'char:unicorn:sit': 'unicorn_sit',
  'char:mermaid': 'mermaid',
  'char:teacher': 'teacher',
};

function resolveName(name, area) {
  const areaMap = AREA_ALIAS[area] || {};
  return areaMap[name] || ALIAS[name] || name;
}

export function kitMeta(name, area) {
  return meta.get(resolveName(name, area)) || null;
}

/** Foot-anchored sprite size in tiles. Tests can fill this before the pictures load. */
export function rememberVisuals(assets) {
  for (const asset of assets || []) meta.set(asset.name, asset);
}

export function propVisual(name, area) {
  const asset = meta.get(resolveName(name, area));
  if (!asset || !asset.size_tiles) return null;
  return {
    w: asset.size_tiles[0],
    h: asset.size_tiles[1],
    ax: asset.anchor[0],
    ay: asset.anchor[1],
  };
}

export function kitHas(name, area) {
  const key = resolveName(name, area);
  const img = imgs.get(key);
  return !!(img && img.complete && img.naturalWidth);
}

function loadImage(file) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = 'assets/art/world/' + file;
  });
}

export function loadKitManifest() {
  if (!manifestReady) {
    manifestReady = fetch('assets/art/world/manifest.json')
      .then((res) => res.json())
      .then((data) => {
        for (const asset of data.assets) meta.set(asset.name, asset);
      })
      .catch(() => {});
  }
  return manifestReady;
}

export async function loadKitNames(names, area) {
  await loadKitManifest();
  await Promise.all(names.map(async (name) => {
    const key = resolveName(name, area);
    if (imgs.has(key)) return;
    const asset = meta.get(key);
    if (!asset) return;
    const img = await loadImage(asset.file);
    if (img) imgs.set(key, img);
  }));
}

export async function loadKitCharacters() {
  await loadKitManifest();
  await Promise.all(Object.entries(CHAR_KEYS).map(async ([key, name]) => {
    const asset = meta.get(name);
    if (!asset) return;
    const img = await loadImage(asset.file);
    if (img) {
      setSprite(key, img);
      imgs.set(name, img);
    }
  }));
}

const AREA_FILES = {
  home: ['grass_a', 'grass_b', 'grass_c', 'path_flagstone', 'path_strip_v', 'road_asphalt', 'road_dash_h', 'sidewalk', 'curb_h', 'blob_shadow', 'house', 'tree_round', 'tree_blossom', 'tree_pine', 'bush', 'flowerbed', 'flowers_decal', 'fence_straight', 'fence_corner', 'hedge', 'mailbox', 'bus_stop', 'school_bus', 'car', 'rocks', 'gnome', 'butterfly', 'swing'],
  night: ['night_grass', 'night_road', 'house_night', 'tree_round_night', 'moon', 'window_glow', 'lantern_glow', 'firefly', 'blob_shadow', 'bush', 'fence_straight', 'mailbox', 'flowerbed'],
  school: ['hall_floor', 'hall_cubby_wall', 'coat_hooks', 'rainbow_rug', 'cave_door', 'teacher'],
  cave: ['cave_floor', 'cave_floor_rich', 'cave_sand', 'shoreline_h', 'cave_wall', 'tide_pool', 'crystals', 'coral_shell', 'stalagmite', 'glow_teal', 'glow_pink', 'rocks', 'cave_arch', 'seaweed_a', 'seaweed_b', 'seaweed_c', 'starfish_a', 'starfish_b', 'starfish_c', 'mermaid_rock_seat', 'mermaid', 'godrays'],
  meadow: ['meadow_grass', 'pond', 'sunflowers', 'hay_bales', 'tree_blossom_field', 'flowerbed', 'bench', 'table', 'rug', 'path_flagstone'],
  play: ['playground_grass', 'woodchip_sand', 'slide', 'sandbox', 'swing_pg', 'seesaw', 'bench', 'flowerbed', 'path_flagstone'],
  bus: ['bus_floor_aisle', 'bus_floor_side', 'bus_bench', 'bus_wall_windows', 'bus_driver_seat', 'bus_door', 'bus_handrail_bell', 'collins_sit', 'unicorn_sit'],
};

export function loadKitArea(area) {
  const key = area === 'home' ? 'home' : area;
  return loadKitNames(AREA_FILES[key] || AREA_FILES.home, area === 'night' ? 'night' : area);
}

export function drawKit(ctx, name, footX, footY, tile, area, opt) {
  const key = resolveName(name, area);
  const asset = meta.get(key);
  const img = imgs.get(key);
  if (!asset || !img) return false;
  const scale = opt && opt.scale ? opt.scale : 1;
  const w = asset.size_tiles[0] * tile * scale;
  const h = asset.size_tiles[1] * tile * scale;
  ctx.save();
  ctx.translate(footX, footY);
  if (opt && opt.flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -w * asset.anchor[0], -h * asset.anchor[1], w, h);
  ctx.restore();
  return true;
}

const floorCache = new Map();

function fillTiled(ctx, img, width, height, tile) {
  if (!img) return;
  const scale = tile / 128;
  ctx.save();
  ctx.scale(scale, scale);
  ctx.fillStyle = ctx.createPattern(img, 'repeat');
  ctx.fillRect(0, 0, width / scale, height / scale);
  ctx.restore();
}

/** One soft copy of the cave floor so the tile repeat does not draw a grid. */
function fillCaveFloor(ctx, img, width, height, tile) {
  if (!img || typeof document === 'undefined') {
    fillTiled(ctx, img, width, height, tile);
    return;
  }
  const key = tile + ':' + Math.ceil(width) + 'x' + Math.ceil(height);
  let off = floorCache.get(key);
  if (!off) {
    off = document.createElement('canvas');
    off.width = Math.max(1, Math.ceil(width));
    off.height = Math.max(1, Math.ceil(height));
    const o = off.getContext('2d');
    const scale = tile / 128;
    o.save();
    o.scale(scale, scale);
    o.fillStyle = o.createPattern(img, 'repeat');
    o.fillRect(-4, -4, width / scale + 8, height / scale + 8);
    o.restore();
    const soft = document.createElement('canvas');
    soft.width = off.width;
    soft.height = off.height;
    const s = soft.getContext('2d');
    s.filter = 'blur(5px)';
    s.drawImage(off, 0, 0);
    o.drawImage(soft, 0, 0);
    floorCache.set(key, off);
  }
  ctx.drawImage(off, 0, 0);
}

function stampRepeat(ctx, name, originX, originY, tile, cols, rows, pick) {
  const img = imgs.get(name);
  if (!img) return false;
  const cells = Math.round((img.width / 128) ) || 1;
  const cell = img.width / cells;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (pick && !pick(c, r)) continue;
      const sx = (c % cells) * cell;
      const sy = (r % cells) * cell;
      ctx.drawImage(img, sx, sy, cell, cell, originX + c * tile, originY + r * tile, tile + 0.5, tile + 0.5);
    }
  }
  return true;
}

function nearPool(rows, c, r) {
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const row = rows[r + dr];
      if (row && row[c + dc] === '~') return true;
    }
  }
  return false;
}

function drawBusAisle(ctx, rows, tile) {
  const img = imgs.get('bus_floor_aisle');
  if (!img) return;
  const cols = rows[0].length;
  const sideCol = [];
  for (let c = 0; c < cols; c++) {
    let seat = false;
    for (const row of rows) if (row[c] === 'S' || row[c] === 'o') seat = true;
    sideCol[c] = seat;
  }
  const cells = Math.round(img.width / 128) || 1;
  const cell = img.width / cells;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      if (sideCol[c] || rows[r][c] === 'W' || rows[r][c] === 'N') continue;
      const sx = (c % cells) * cell;
      const sy = (r % cells) * cell;
      ctx.save();
      ctx.translate(c * tile + tile / 2, r * tile + tile / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, sx, sy, cell, cell, -tile / 2, -tile / 2, tile + 0.5, tile + 0.5);
      ctx.restore();
    }
  }
}

function orderedCenters(rows, tile, mark) {
  const cols = rows[0].length;
  const cells = [];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) if (rows[r][c] === mark) cells.push({ c, r });
  }
  if (!cells.length) return [];
  const key = (p) => p.r + ',' + p.c;
  const used = new Set();
  cells.sort((a, b) => a.r - b.r || a.c - b.c);
  const ordered = [];
  let cur = cells[0];
  while (cur && ordered.length < cells.length) {
    ordered.push(cur);
    used.add(key(cur));
    let best = null;
    let bestD = 1e9;
    for (const n of cells) {
      if (used.has(key(n))) continue;
      const d = Math.hypot(n.c - cur.c, n.r - cur.r);
      if (d < bestD) { best = n; bestD = d; }
    }
    cur = best;
  }
  return ordered.map((p) => ({ x: (p.c + 0.5) * tile, y: (p.r + 0.5) * tile }));
}

function traceSmooth(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  if (pts.length === 1) {
    ctx.lineTo(pts[0].x + 0.2, pts[0].y);
    return;
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
  }
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
}

function drawTexturedRibbon(ctx, rows, tile, img, width, blur) {
  const pts = orderedCenters(rows, tile, 'p');
  if (!pts.length || !img || typeof document === 'undefined') return false;
  const cols = rows[0].length;
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.ceil(cols * tile));
  off.height = Math.max(1, Math.ceil(rows.length * tile));
  const o = off.getContext('2d');
  const scale = tile / 128;
  o.save();
  o.scale(scale, scale);
  o.fillStyle = o.createPattern(img, 'repeat');
  o.fillRect(0, 0, off.width / scale, off.height / scale);
  o.restore();
  o.globalCompositeOperation = 'destination-in';
  o.strokeStyle = '#000';
  o.lineWidth = width;
  o.lineCap = 'round';
  o.lineJoin = 'round';
  traceSmooth(o, pts);
  o.stroke();
  const soft = document.createElement('canvas');
  soft.width = off.width;
  soft.height = off.height;
  const s = soft.getContext('2d');
  if (blur) s.filter = 'blur(' + blur + 'px)';
  s.drawImage(off, 0, 0);
  ctx.drawImage(soft, 0, 0);
  return true;
}

function poolClusters(rows) {
  const cols = rows[0].length;
  const seen = new Set();
  const groups = [];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      const k = r + ',' + c;
      if (rows[r][c] !== '~' || seen.has(k)) continue;
      const stack = [{ c, r }];
      const cells = [];
      seen.add(k);
      while (stack.length) {
        const cur = stack.pop();
        cells.push(cur);
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nc = cur.c + dc;
          const nr = cur.r + dr;
          const nk = nr + ',' + nc;
          if (nr < 0 || nc < 0 || nr >= rows.length || nc >= cols) continue;
          if (rows[nr][nc] !== '~' || seen.has(nk)) continue;
          seen.add(nk);
          stack.push({ c: nc, r: nr });
        }
      }
      groups.push(cells);
    }
  }
  return groups;
}

function drawSoftPools(ctx, rows, tile) {
  const rich = imgs.get('cave_floor_rich');
  const shore = imgs.get('shoreline_h');
  if (!rich || typeof document === 'undefined') return;
  const cols = rows[0].length;
  for (const cells of poolClusters(rows)) {
    let sx = 0;
    let sy = 0;
    let minC = 99;
    let maxC = 0;
    let minR = 99;
    let maxR = 0;
    for (const p of cells) {
      sx += p.c + 0.5;
      sy += p.r + 0.5;
      minC = Math.min(minC, p.c);
      maxC = Math.max(maxC, p.c);
      minR = Math.min(minR, p.r);
      maxR = Math.max(maxR, p.r);
    }
    const cx = (sx / cells.length) * tile;
    const cy = (sy / cells.length) * tile;
    const rx = ((maxC - minC + 1.35) * tile) / 2;
    const ry = ((maxR - minR + 1.35) * tile) / 2;
    const off = document.createElement('canvas');
    off.width = Math.ceil(cols * tile);
    off.height = Math.ceil(rows.length * tile);
    const o = off.getContext('2d');
    const cellsN = Math.round(rich.width / 128) || 1;
    const cell = rich.width / cellsN;
    o.beginPath();
    o.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    o.clip();
    for (let r = minR - 1; r <= maxR + 1; r++) {
      for (let c = minC - 1; c <= maxC + 1; c++) {
        if (r < 0 || c < 0) continue;
        o.drawImage(rich, (c % cellsN) * cell, (r % cellsN) * cell, cell, cell, c * tile, r * tile, tile + 1, tile + 1);
      }
    }
    const soft = document.createElement('canvas');
    soft.width = off.width;
    soft.height = off.height;
    const s = soft.getContext('2d');
    s.filter = 'blur(8px)';
    s.drawImage(off, 0, 0);
    ctx.drawImage(soft, 0, 0);
  }
}

function blendWallRun(ctx, floor, x, y, w, h, tile, fadeDown) {
  if (!floor || w < 2 || h < 2 || typeof document === 'undefined') return;
  const off = document.createElement('canvas');
  off.width = Math.max(1, Math.ceil(w));
  off.height = Math.max(1, Math.ceil(h));
  const o = off.getContext('2d');
  const scale = tile / 128;
  o.save();
  o.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
  o.fillStyle = o.createPattern(floor, 'repeat');
  o.fillRect(x - 4, y - 4, (w + 8) / scale, (h + 8) / scale);
  o.restore();
  o.globalCompositeOperation = 'destination-in';
  const g = o.createLinearGradient(0, 0, 0, off.height);
  g.addColorStop(0, fadeDown ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
  g.addColorStop(1, fadeDown ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0)');
  o.fillStyle = g;
  o.fillRect(0, 0, off.width, off.height);
  ctx.drawImage(off, x, y);
}

function fadeCaveWall(ctx, rows, tile) {
  const cols = rows[0].length;
  const floor = imgs.get('cave_floor');
  if (!floor) return;
  for (let r = 0; r < rows.length; r++) {
    let c = 0;
    while (c < cols) {
      const below = rows[r + 1] && rows[r + 1][c];
      const above = rows[r - 1] && rows[r - 1][c];
      const edgeDown = rows[r][c] === 't' && below && below !== 't';
      const edgeUp = rows[r][c] === 't' && above && above !== 't';
      if (!edgeDown && !edgeUp) { c++; continue; }
      const start = c;
      while (c < cols) {
        const b = rows[r + 1] && rows[r + 1][c];
        const a = rows[r - 1] && rows[r - 1][c];
        const same = rows[r][c] === 't' && (edgeDown ? b && b !== 't' : a && a !== 't');
        if (!same) break;
        c++;
      }
      const x = start * tile - 1;
      const w = (c - start) * tile + 2;
      if (edgeDown) blendWallRun(ctx, floor, x, (r + 1) * tile - tile * 0.72, w, tile * 0.72, tile, true);
      else blendWallRun(ctx, floor, x, r * tile, w, tile * 0.72, tile, false);
    }
  }
}

/** Painted ground. Returns false when the tiles are not loaded yet. */
export function drawKitGround(ctx, area, rows, tile) {
  const cols = rows[0].length;
  const nRows = rows.length;
  const skin = area === 'night' ? 'night' : area === 'meadow' ? 'meadow' : area === 'play' ? 'play' : area === 'cave' ? 'cave' : area === 'bus' ? 'bus' : area === 'school' ? 'school' : 'home';
  const grass = skin === 'night' ? 'night_grass' : skin === 'meadow' ? 'meadow_grass' : skin === 'play' ? 'playground_grass' : skin === 'cave' ? 'cave_floor' : skin === 'bus' ? (kitHas('bus_floor_side') ? 'bus_floor_side' : 'floor_wood') : skin === 'school' && kitHas('hall_floor') ? 'hall_floor' : 'grass_a';
  if (!kitHas(grass, area)) return false;
  if (area === 'cave') fillCaveFloor(ctx, imgs.get('cave_floor'), cols * tile, nRows * tile, tile);
  else if (area === 'school') stampRepeat(ctx, resolveName(grass, area), 0, 0, tile, cols, nRows, (c, r) => rows[r][c] !== 'W');
  else stampRepeat(ctx, resolveName(grass, area), 0, 0, tile, cols, nRows);
  if (skin === 'home' && kitHas('grass_b')) {
    stampRepeat(ctx, 'grass_b', 0, 0, tile, cols, nRows, (c, r) => (c * 3 + r * 5) % 11 === 0);
  }
  const roadName = skin === 'night' ? 'night_road' : 'road_asphalt';
  stampRepeat(ctx, roadName, 0, 0, tile, cols, nRows, (c, r) => rows[r][c] === '=');
  if (skin !== 'night') {
    stampRepeat(ctx, 'road_dash_h', 0, 0, tile, cols, nRows, (c, r) => rows[r][c] === '=' && r > 0 && rows[r - 1][c] === '=');
  }
  stampRepeat(ctx, 'sidewalk', 0, 0, tile, cols, nRows, (c, r) => 'sLb'.includes(rows[r][c]));
  stampRepeat(ctx, 'curb_h', 0, 0, tile, cols, nRows, (c, r) => rows[r][c] === '=' && r > 0 && 'sLb'.includes(rows[r - 1][c]));
  if (kitHas('floor_wood') && area === 'night') {
    stampRepeat(ctx, 'floor_wood', 0, 0, tile, cols, nRows, (c, r) => 'iD'.includes(rows[r][c]));
  }
  if (area === 'bus' && kitHas('bus_floor_aisle')) drawBusAisle(ctx, rows, tile);
  if (area === 'cave' && kitHas('cave_wall')) {
    stampRepeat(ctx, 'cave_wall', 0, 0, tile, cols, nRows, (c, r) => rows[r][c] === 't');
    fadeCaveWall(ctx, rows, tile);
  }
  if (area === 'cave') drawSoftPools(ctx, rows, tile);
  if (area === 'cave' && kitHas('cave_sand')) drawTexturedRibbon(ctx, rows, tile, imgs.get('cave_sand'), tile * 1.85, Math.max(10, tile * 0.16));
  else if ((area === 'meadow' || area === 'play') && (imgs.get('path_flagstone') || imgs.get('path_strip_v'))) {
    drawTexturedRibbon(ctx, rows, tile, imgs.get('path_flagstone') || imgs.get('path_strip_v'), tile * 0.78, 1);
  }
  else drawPathStrips(ctx, rows, tile, area);
  drawWallBands(ctx, rows, tile);
  drawGrain(ctx, rows, tile, area);
  if (area === 'bus' && !kitHas('bus_bench')) drawBusSeats(ctx, rows, tile);
  return true;
}

function drawBusSeats(ctx, rows, tile) {
  ctx.save();
  for (let r = 0; r < rows.length; r++) {
    let c = 0;
    while (c < rows[0].length) {
      if (!'So'.includes(rows[r][c])) { c++; continue; }
      const start = c;
      while (c < rows[0].length && 'So'.includes(rows[r][c])) c++;
      const x = start * tile + 5;
      const w = (c - start) * tile - 10;
      const y = r * tile + tile * 0.16;
      const h = tile * 0.72;
      ctx.fillStyle = 'rgba(58, 42, 34, .18)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h + 3, w * 0.4, 5, 0, 0, 7);
      ctx.fill();
      roundSeat(ctx, x, y, w, h * 0.4);
      ctx.fillStyle = '#8d5a3c';
      ctx.fill();
      ctx.strokeStyle = '#3a2a22';
      ctx.lineWidth = 2;
      ctx.stroke();
      roundSeat(ctx, x + 3, y + h * 0.32, w - 6, h * 0.64);
      ctx.fillStyle = '#e7c27a';
      ctx.fill();
      ctx.stroke();
      if (c - start >= 2) {
        const mid = x + w / 2;
        ctx.beginPath();
        ctx.moveTo(mid, y + h * 0.38);
        ctx.lineTo(mid, y + h * 0.9);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function roundSeat(ctx, x, y, w, h) {
  const r = Math.min(8, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPathStrips(ctx, rows, tile, area) {
  const img = imgs.get('path_strip_v') || imgs.get('path_flagstone');
  const sand = area === 'cave' ? '#e7d3a8' : '#d9c095';
  const cols = rows[0].length;
  const isP = (c, r) => r >= 0 && c >= 0 && r < rows.length && c < cols && rows[r][c] === 'p';
  ctx.save();
  ctx.strokeStyle = sand;
  ctx.lineWidth = tile * 0.72;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      if (!isP(c, r)) continue;
      const x = (c + 0.5) * tile;
      const y = (r + 0.5) * tile;
      for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        if (!isP(c + dc, r + dr)) continue;
        ctx.moveTo(x, y);
        ctx.lineTo((c + dc + 0.5) * tile, (r + dr + 0.5) * tile);
      }
    }
  }
  ctx.stroke();
  if (img) {
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < cols; c++) {
        if (!isP(c, r)) continue;
        ctx.drawImage(img, c * tile + tile * 0.12, r * tile, tile * 0.76, tile);
      }
    }
  }
  ctx.restore();
}

function drawWallBands(ctx, rows, tile) {
  ctx.save();
  ctx.fillStyle = 'rgba(90, 60, 40, .28)';
  const cols = rows[0].length;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      if (rows[r][c] !== 'W') continue;
      const x = c * tile;
      const y = r * tile;
      const south = rows[r + 1] && 'iD.'.includes(rows[r + 1][c]);
      if (south) ctx.fillRect(x, y + tile - 8, tile, 8);
      else ctx.fillRect(x, y, tile, 6);
    }
  }
  ctx.restore();
}

function drawGrain(ctx, rows, tile, area) {
  if (area === 'cave' || area === 'home' || area === 'meadow' || area === 'play') return;
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = '#8a5a3c';
  ctx.lineWidth = 1;
  const cols = rows[0].length;
  for (let r = 0; r < rows.length; r += 2) {
    for (let c = 0; c < cols; c += 2) {
      if (!'iD.S'.includes(rows[r][c])) continue;
      ctx.beginPath();
      ctx.moveTo(c * tile + 4, r * tile + tile * 0.4);
      ctx.lineTo(c * tile + tile - 4, r * tile + tile * 0.45);
      ctx.stroke();
    }
  }
  ctx.restore();
}
