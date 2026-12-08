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
};

function resolveName(name, area) {
  const areaMap = AREA_ALIAS[area] || {};
  return areaMap[name] || ALIAS[name] || name;
}

export function kitMeta(name, area) {
  return meta.get(resolveName(name, area)) || null;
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
  school: ['grass_a', 'path_flagstone', 'path_strip_v', 'floor_wood', 'school_building', 'hedge_school', 'table', 'bench', 'flowerbed', 'crystals', 'tree_round', 'bush'],
  cave: ['cave_floor', 'cave_wall', 'tide_pool', 'crystals', 'coral_shell', 'stalagmite', 'glow_teal', 'glow_pink', 'rocks'],
  meadow: ['meadow_grass', 'pond', 'sunflowers', 'hay_bales', 'tree_blossom_field', 'flowerbed', 'bench', 'table', 'rug'],
  play: ['playground_grass', 'woodchip_sand', 'slide', 'sandbox', 'swing_pg', 'seesaw', 'bench', 'flowerbed'],
  bus: ['floor_wood', 'bench', 'meadow_grass'],
};

export function loadKitArea(area) {
  const key = area === 'home' ? 'home' : area;
  return loadKitNames(AREA_FILES[key] || AREA_FILES.home, area === 'night' ? 'night' : area);
}

export function drawKit(ctx, name, footX, footY, tile, area) {
  const key = resolveName(name, area);
  const asset = meta.get(key);
  const img = imgs.get(key);
  if (!asset || !img) return false;
  const w = asset.size_tiles[0] * tile;
  const h = asset.size_tiles[1] * tile;
  ctx.drawImage(img, footX - w * asset.anchor[0], footY - h * asset.anchor[1], w, h);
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

/** Painted ground. Returns false when the tiles are not loaded yet. */
export function drawKitGround(ctx, area, rows, tile) {
  const cols = rows[0].length;
  const nRows = rows.length;
  const skin = area === 'night' ? 'night' : area === 'meadow' ? 'meadow' : area === 'play' ? 'play' : area === 'cave' ? 'cave' : area === 'bus' ? 'bus' : 'home';
  const grass = skin === 'night' ? 'night_grass' : skin === 'meadow' ? 'meadow_grass' : skin === 'play' ? 'playground_grass' : skin === 'cave' ? 'cave_floor' : skin === 'bus' ? 'floor_wood' : 'grass_a';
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
  if (kitHas('floor_wood') && (area === 'school' || area === 'bus' || area === 'night')) {
    stampRepeat(ctx, 'floor_wood', 0, 0, tile, cols, nRows, (c, r) => 'iD'.includes(rows[r][c]) || (area === 'bus' && '.S'.includes(rows[r][c])));
  }
  if (area === 'cave' && kitHas('cave_wall')) {
    stampRepeat(ctx, 'cave_wall', 0, 0, tile, cols, nRows, (c, r) => rows[r][c] === 't');
  }
  drawPathStrips(ctx, rows, tile, area);
  drawWallBands(ctx, rows, tile);
  drawGrain(ctx, rows, tile, area);
  if (area === 'bus') drawBusSeats(ctx, rows, tile);
  return true;
}

function drawBusSeats(ctx, rows, tile) {
  ctx.save();
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[0].length; c++) {
      if (rows[r][c] !== 'S') continue;
      const x = c * tile + 7;
      const y = r * tile + 8;
      const w = tile - 14;
      const h = tile * 0.58;
      ctx.fillStyle = 'rgba(58, 42, 34, .16)';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h + 2, w * 0.42, 4, 0, 0, 7);
      ctx.fill();
      roundSeat(ctx, x, y + h * 0.28, w, h * 0.72);
      ctx.fillStyle = '#e7c27a';
      ctx.fill();
      ctx.strokeStyle = '#6a4a32';
      ctx.lineWidth = 2;
      ctx.stroke();
      roundSeat(ctx, x + 2, y, w - 4, h * 0.42);
      ctx.fillStyle = '#c4844a';
      ctx.fill();
      ctx.stroke();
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
  if (!img) return;
  const cols = rows[0].length;
  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows.length) {
      if (rows[r][c] !== 'p') { r++; continue; }
      const start = r;
      while (r < rows.length && rows[r][c] === 'p') r++;
      const x = c * tile;
      const y = start * tile;
      const h = (r - start) * tile;
      const w = tile * 0.9;
      ctx.drawImage(img, x + (tile - w) / 2, y, w, h);
      const below = rows[r] && rows[r][c];
      if (below && 'sLb'.includes(below) && imgs.get('path_flagstone')) {
        const stone = imgs.get('path_flagstone');
        ctx.drawImage(stone, 0, 0, stone.width / 4, stone.height / 4, x - tile * 0.15, (r - 0.35) * tile, tile * 1.3, tile * 0.7);
      }
    }
  }
  if (area === 'home' || area === 'night') {
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#c4a574';
    ctx.restore();
  }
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
