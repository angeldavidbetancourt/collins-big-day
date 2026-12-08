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
  meadow: ['meadow_grass', 'pond', 'sunflowers', 'hay_bales', 'tree_blossom_field', 'flowerbed', 'bench', 'table', 'rug'],
  play: ['playground_grass', 'woodchip_sand', 'slide', 'sandbox', 'swing_pg', 'seesaw', 'bench', 'flowerbed'],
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
  const w = asset.size_tiles[0] * tile;
  const h = asset.size_tiles[1] * tile;
  ctx.save();
  ctx.translate(footX, footY);
  if (opt && opt.flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -w * asset.anchor[0], -h * asset.anchor[1], w, h);
  ctx.restore();
  return true;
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

function drawSandPath(ctx, rows, tile) {
  const img = imgs.get('cave_sand');
  if (!img || typeof document === 'undefined') {
    stampRepeat(ctx, 'cave_sand', 0, 0, tile, rows[0].length, rows.length, (c, r) => rows[r][c] === 'p');
    return;
  }
  const cols = rows[0].length;
  const off = document.createElement('canvas');
  off.width = Math.ceil(cols * tile);
  off.height = Math.ceil(rows.length * tile);
  const o = off.getContext('2d');
  const cells = Math.round(img.width / 128) || 1;
  const cell = img.width / cells;
  const isP = (c, r) => r >= 0 && c >= 0 && r < rows.length && c < cols && rows[r][c] === 'p';
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      if (!isP(c, r)) continue;
      const sx = (c % cells) * cell;
      const sy = (r % cells) * cell;
      o.drawImage(img, sx, sy, cell, cell, c * tile - tile * 0.2, r * tile - tile * 0.2, tile * 1.4, tile * 1.4);
    }
  }
  o.globalCompositeOperation = 'destination-in';
  o.strokeStyle = '#000';
  o.lineWidth = tile * 0.95;
  o.lineCap = 'round';
  o.lineJoin = 'round';
  o.beginPath();
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      if (!isP(c, r)) continue;
      const x = (c + 0.5) * tile;
      const y = (r + 0.5) * tile;
      for (const [dc, dr] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        if (!isP(c + dc, r + dr)) continue;
        o.moveTo(x, y);
        o.lineTo((c + dc + 0.5) * tile, (r + dr + 0.5) * tile);
      }
    }
  }
  o.stroke();
  ctx.drawImage(off, 0, 0);
}

function drawShoreline(ctx, rows, tile) {
  const img = imgs.get('shoreline_h');
  if (!img) return;
  const cols = rows[0].length;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      if (rows[r][c] !== '~') continue;
      const below = rows[r + 1] && rows[r + 1][c];
      if (below === '~') continue;
      ctx.drawImage(img, c * tile - tile * 0.4, (r + 0.62) * tile, tile * 1.8, tile * 0.55);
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
  stampRepeat(ctx, resolveName(grass, area), 0, 0, tile, cols, nRows);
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
  }
  if (area === 'cave' && kitHas('cave_floor_rich')) {
    stampRepeat(ctx, 'cave_floor_rich', 0, 0, tile, cols, nRows, (c, r) => rows[r][c] === '~');
  }
  if (area === 'cave' && kitHas('shoreline_h')) drawShoreline(ctx, rows, tile);
  if (area === 'cave' && kitHas('cave_sand')) drawSandPath(ctx, rows, tile);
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
