/** Top-down toy world. One connected map per place, camera, collision, and y-sorted props. */

import { drawCharacter, drawLoosePack } from './art.js';
import { drawKit, drawKitGround, kitHas, propVisual } from './kit.js';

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
  { name: 'tree_round', x: 1.1, y: 3.4, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'tree_round', x: 9.4, y: 2.8, footprint: { w: 0.85, h: 0.5 }, blocks: true },
  { name: 'tree_round', x: 13.6, y: 3.2, footprint: { w: 0.75, h: 0.45 }, blocks: true },
  { name: 'tree_round', x: 18.4, y: 4.2, footprint: { w: 0.9, h: 0.5 }, blocks: true },
  { name: 'tree_round', x: 20.2, y: 7.4, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'bush', x: 1.3, y: 6.7, footprint: { w: 0.7, h: 0.4 }, blocks: true },
  { name: 'bush', x: 8.6, y: 6.5, footprint: { w: 0.65, h: 0.35 }, blocks: true },
  { name: 'bush', x: 11.4, y: 7.3, footprint: { w: 0.6, h: 0.35 }, blocks: true },
  { name: 'bush', x: 17.2, y: 7.5, footprint: { w: 0.7, h: 0.4 }, blocks: true },
  { name: 'fence_corner', x: 1.3, y: 7.2, footprint: { w: 0.7, h: 0.7 }, blocks: true },
  { name: 'fence_straight', x: 3.2, y: 7.2, footprint: { w: 1.4, h: 0.28 }, blocks: true },
  { name: 'fence_straight', x: 7.6, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'fence_straight', x: 9.8, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'fence_straight', x: 12.4, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'fence_straight', x: 15.2, y: 7.2, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'path_stone', x: 5.5, y: 7.4, footprint: { w: 0.4, h: 0.3 }, blocks: false },
  { name: 'path_stone', x: 5.5, y: 8.6, footprint: { w: 0.4, h: 0.3 }, blocks: false },
  { name: 'bus_stop', x: 8.15, y: 9.55, footprint: { w: 0.5, h: 0.4 }, blocks: false },
  { name: 'car', x: 12.4, y: 11.65, footprint: { w: 1.4, h: 0.7 }, blocks: true },
  { name: 'house', x: 5.0, y: 6.15, footprint: { w: 4.2, h: 0.4 }, blocks: false },
  { name: 'tree_blossom', x: 8.6, y: 4.4, footprint: { w: 0.9, h: 0.45 }, blocks: true },
  { name: 'tree_pine', x: 1.6, y: 5.2, footprint: { w: 0.7, h: 0.4 }, blocks: true },
  { name: 'hedge', x: 7.8, y: 6.55, footprint: { w: 1.6, h: 0.35 }, blocks: true },
  { name: 'gnome', x: 2.6, y: 7.55, footprint: { w: 0.4, h: 0.3 }, blocks: false, line: 'c_hi', label: 'Gnome', id: 'gnome' },
  { name: 'butterfly', x: 4.2, y: 7.2, footprint: { w: 0.3, h: 0.2 }, blocks: false, line: 'c_sparkle', label: 'Butterfly', id: 'butterfly' },
  { name: 'mailbox', id: 'mail', x: 7.4, y: 6.4, footprint: { w: 0.45, h: 0.32 }, blocks: true, line: 'find_letter_me', label: 'Mailbox' },
  { name: 'cat', id: 'cat', x: 8.6, y: 6.7, footprint: { w: 0.55, h: 0.35 }, blocks: true, line: 'w_cat', label: 'Cat' },
  { name: 'flower_bed', id: 'flower', x: 3.4, y: 9.45, footprint: { w: 0.7, h: 0.35 }, blocks: false, line: 'find_flower', label: 'Flower' },
  { name: 'bear', id: 'bear', x: 3.3, y: 7.75, footprint: { w: 0.7, h: 0.45 }, blocks: false, line: 'word_bear', label: 'Bear', find: true },
  { name: 'toy_ball', id: 'ball', x: 6.6, y: 8.55, footprint: { w: 0.7, h: 0.5 }, blocks: false, line: 'word_ball', label: 'Ball', find: true },
  { name: 'toy_bucket', id: 'bucket', x: 2.4, y: 9.5, footprint: { w: 0.7, h: 0.5 }, blocks: false, line: 'word_bucket', label: 'Bucket', find: true },
  { name: 'toy_flower', id: 'decoy-flower', x: 8.4, y: 9.6, footprint: { w: 0.6, h: 0.4 }, blocks: false, label: 'Flower', find: true },
];

const BUS = [
  'WWWWWWWW',
  'WNNNNNNW',
  'WNNNNNNW',
  'W......W',
  'W......W',
  'Woo..ooW',
  'W......W',
  'Woo..ooW',
  'W......W',
  'Woo..ooW',
  'WWWWWWWW',
];

const BUS_PROPS = [
  { name: 'bus_wall_windows', x: 3.9, y: 2.15, footprint: { w: 5.4, h: 0.35 }, blocks: false, seat: true },
  { name: 'bus_driver_seat', x: 1.85, y: 3.45, footprint: { w: 1.5, h: 0.55 }, blocks: false, seat: true },
  { name: 'bus_door', x: 6.05, y: 3.55, footprint: { w: 1.15, h: 0.5 }, blocks: false, seat: true },
  { name: 'bus_handrail_bell', x: 5.15, y: 4.15, footprint: { w: 0.35, h: 0.3 }, blocks: false, seat: true },
  { name: 'bus_bench', x: 1.55, y: 5.85, footprint: { w: 1.5, h: 0.4 }, blocks: false, seat: true },
  { name: 'bus_bench', x: 6.15, y: 5.85, footprint: { w: 1.5, h: 0.4 }, blocks: false, seat: true, flip: true },
  { name: 'bus_bench', x: 1.55, y: 7.85, footprint: { w: 1.5, h: 0.4 }, blocks: false, seat: true },
  { name: 'bus_bench', x: 6.15, y: 7.85, footprint: { w: 1.5, h: 0.4 }, blocks: false, seat: true, flip: true },
  { name: 'bus_bench', x: 1.55, y: 9.85, footprint: { w: 1.5, h: 0.4 }, blocks: false, seat: true },
  { name: 'bus_bench', x: 6.15, y: 9.85, footprint: { w: 1.5, h: 0.4 }, blocks: false, seat: true, flip: true },
  { name: 'bench', id: 'seat', x: 1.5, y: 7.45, footprint: { w: 0.5, h: 0.3 }, blocks: false, seat: true, line: 's_sit', label: 'Seat' },
];

const SCHOOL = [
  'WWWWWWWW',
  '........',
  '........',
  '........',
  '........',
  '........',
  '........',
  'WWWDDWWW',
  'WWWWWWWW',
];

const SCHOOL_PROPS = [
  { name: 'hall_cubby_wall', x: 3.9, y: 1.2, footprint: { w: 6.2, h: 0.35 }, blocks: false, seat: true },
  { name: 'coat_hooks', x: 1.7, y: 1.4, footprint: { w: 1.4, h: 0.3 }, blocks: false, seat: true },
  { name: 'toy_pack', id: 'hookpack', x: 6.4, y: 1.25, footprint: { w: 0.7, h: 0.5 }, blocks: false, label: 'Backpack', find: true },
  { name: 'rainbow_rug', x: 3.9, y: 4.05, footprint: { w: 2.2, h: 1.1 }, blocks: false, decal: true },
  { name: 'cave_door', id: 'cave-door', x: 3.9, y: 8.35, footprint: { w: 1.3, h: 0.45 }, blocks: false, seat: true, glow: true, line: 'u_magic', label: 'Magic door' },
];

const CAVE = [
  'tttttttttttttttttttt',
  '....................',
  '~~~~............~~~~',
  '~~~~..p.........~~~~',
  '~~....p...........~~',
  '.....p.pp...........',
  '........p...........',
  '.......p.p..........',
  '......p...p.........',
  '.....p....pp,,,,,,,,',
  '....p...............',
  '~~.p..............~~',
  '....................',
  'tttttttttttttttttttt',
];

const CAVE_PROPS = [
  { name: 'cave_arch', x: 9.2, y: 2.6, footprint: { w: 2.4, h: 0.5 }, blocks: true },
  { name: 'pool', x: 5.6, y: 3.5, footprint: { w: 1.8, h: 1.2 }, blocks: true },
  { name: 'pool', x: 13.2, y: 3.6, footprint: { w: 1.7, h: 1.1 }, blocks: true },
  { name: 'seaweed_a', x: 4.2, y: 4.6, footprint: { w: 0.5, h: 0.35 }, blocks: true },
  { name: 'seaweed_b', x: 14.4, y: 4.8, footprint: { w: 0.5, h: 0.35 }, blocks: true },
  { name: 'seaweed_c', x: 14.6, y: 8.4, footprint: { w: 0.5, h: 0.35 }, blocks: false },
  { name: 'starfish_a', x: 6.8, y: 5.2, footprint: { w: 0.4, h: 0.3 }, blocks: false, decal: true },
  { name: 'starfish_b', x: 12.2, y: 8.8, footprint: { w: 0.4, h: 0.3 }, blocks: false, decal: true },
  { name: 'starfish_c', id: 'star', x: 5.2, y: 9.2, footprint: { w: 0.8, h: 0.6 }, blocks: false, label: 'Starfish', find: true },
  { name: 'toy_shell', id: 'count-shell-1', x: 7.2, y: 8.4, footprint: { w: 0.7, h: 0.5 }, blocks: false, label: 'Shell', find: true },
  { name: 'toy_shell', id: 'count-shell-2', x: 7.9, y: 8.4, footprint: { w: 0.7, h: 0.5 }, blocks: false, label: 'Shell', find: true },
  { name: 'toy_shell', id: 'count-shell-3', x: 8.6, y: 8.4, footprint: { w: 0.7, h: 0.5 }, blocks: false, label: 'Shell', find: true },
  { name: 'coral', x: 6.4, y: 7.6, footprint: { w: 0.6, h: 0.4 }, blocks: true },
  { name: 'coral', x: 12.6, y: 6.6, footprint: { w: 0.6, h: 0.4 }, blocks: true },
  { name: 'crystal', x: 15.4, y: 7.2, footprint: { w: 0.4, h: 0.35 }, blocks: true, line: 'c_sparkle', label: 'Crystal', id: 'crystal' },
  { name: 'crystal', x: 12.4, y: 9.6, footprint: { w: 0.4, h: 0.35 }, blocks: false },
  { name: 'shell', x: 6.6, y: 9.8, footprint: { w: 0.4, h: 0.3 }, blocks: false, line: 'find_shell', label: 'Shell', id: 'shell' },
  { name: 'mermaid_rock_seat', x: 9.6, y: 10.35, footprint: { w: 1.4, h: 0.6 }, blocks: true },
  { name: 'mermaid', id: 'mermaid', x: 9.6, y: 10.55, footprint: { w: 0.6, h: 0.4 }, blocks: false, line: 'mermaid_hello', label: 'Mermaid' },
];

const MEADOW = [
  'tttttttttttttttttttt',
  '....................',
  '....................',
  '..............~~~~..',
  '...........p..~~~~..',
  '..........p.........',
  '.........p..........',
  '........p...........',
  '.......p............',
  ',,,,,,p,,,,,,,,,,,,,',
  '....................',
  '....................',
  'tttttttttttttttttttt',
  '....................',
];

const MEADOW_PROPS = [
  { name: 'tree_round', x: 2.2, y: 2.4, footprint: { w: 0.85, h: 0.5 }, blocks: true },
  { name: 'tree_round', x: 12.4, y: 2.2, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'tree_round', x: 2.4, y: 12.2, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'bush', x: 3.4, y: 6.4, footprint: { w: 0.6, h: 0.35 }, blocks: true },
  { name: 'bush', x: 14.2, y: 7.4, footprint: { w: 0.6, h: 0.35 }, blocks: true },
  { name: 'flower_bed', x: 4.5, y: 9.5, footprint: { w: 0.8, h: 0.4 }, blocks: false, line: 'find_flower', label: 'Flower', id: 'flower' },
  { name: 'flower_bed', x: 12.2, y: 9.6, footprint: { w: 0.8, h: 0.4 }, blocks: false },
  { name: 'pool', x: 12.4, y: 4.4, footprint: { w: 2.2, h: 1.4 }, blocks: true },
  { name: 'rug', x: 5.2, y: 5.6, footprint: { w: 1.6, h: 1.0 }, blocks: false },
  { name: 'table', x: 5.2, y: 5.2, footprint: { w: 0.8, h: 0.55 }, blocks: true },
  { name: 'bench', x: 5.2, y: 6.3, footprint: { w: 0.9, h: 0.35 }, blocks: true },
  { name: 'rock', x: 15.2, y: 5.6, footprint: { w: 0.5, h: 0.35 }, blocks: true },
];

const PLAY = [
  'tttttttttttttttttttt',
  '....................',
  '....................',
  '.....p..............',
  '......p.............',
  '.......p............',
  '........pp..........',
  '..........p.........',
  '...........p........',
  ',,,,,,,,,,,,,,,,,,,,',
  '....................',
  '....................',
  'tttttttttttttttttttt',
  '....................',
];

const PLAY_PROPS = [
  { name: 'tree_round', x: 1.6, y: 2.2, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'tree_round', x: 17.8, y: 2.4, footprint: { w: 0.85, h: 0.5 }, blocks: true },
  { name: 'swing', x: 6.1, y: 4.6, footprint: { w: 1.1, h: 0.7 }, blocks: true, line: 's_play', label: 'Swing', id: 'swing' },
  { name: 'swing', x: 6.1, y: 6.4, footprint: { w: 1.1, h: 0.7 }, blocks: true },
  { name: 'slide', x: 9.5, y: 4.3, footprint: { w: 1.4, h: 1.1 }, blocks: true },
  { name: 'sandbox', x: 9.7, y: 6.7, footprint: { w: 1.5, h: 1.0 }, blocks: true },
  { name: 'flower_bed', x: 6.2, y: 9.5, footprint: { w: 0.7, h: 0.35 }, blocks: false, line: 'find_flower', label: 'Flower', id: 'flower' },
  { name: 'rock', x: 10.4, y: 10.6, footprint: { w: 0.4, h: 0.3 }, blocks: false, line: 'find_ball', label: 'Ball', id: 'ball' },
  { name: 'path_stone', x: 7.4, y: 8.2, footprint: { w: 0.35, h: 0.25 }, blocks: false },
  { name: 'bush', x: 18.2, y: 8.4, footprint: { w: 0.6, h: 0.35 }, blocks: true },
];

const NIGHT = [
  'WWWWWWWWWWWWWWWWWW',
  'WiiiiiiiiiiiiiiiiW',
  'WiiiiiiiiiiiiiiiiW',
  'WiiiiiiiiiiiiiiiiW',
  'WiiiiiiiiiiiiiiiiW',
  'WiiiiiiiiiiiiiiiiW',
  'WiiiiiiiiiiiiiiiiW',
  'WiiiiiiiiiiiiiiiiW',
  'WWWWWWWDWWWWWWWWWW',
  '..................',
];

const NIGHT_PROPS = [
  { name: 'bed', x: 5.2, y: 2.6, footprint: { w: 1.6, h: 1.0 }, blocks: true },
  { name: 'rug', x: 9.2, y: 5.2, footprint: { w: 2.2, h: 1.4 }, blocks: false },
  { name: 'table', x: 14.2, y: 3.2, footprint: { w: 0.8, h: 0.55 }, blocks: true },
  { name: 'bench', x: 14.2, y: 4.1, footprint: { w: 0.7, h: 0.3 }, blocks: true },
  { name: 'crystal', id: 'moon', x: 14.5, y: 1.35, footprint: { w: 0.5, h: 0.4 }, blocks: false, line: 'find_moon', label: 'Moon' },
  { name: 'bear', id: 'bear', x: 5.2, y: 2.15, footprint: { w: 0.45, h: 0.35 }, blocks: false, line: 'f_hug', label: 'Bear' },
];

const NIGHT_YARD = [
  { name: 'house', x: 5.0, y: 6.15, footprint: { w: 4.2, h: 0.4 }, blocks: false },
  { name: 'tree_round', x: 1.2, y: 4.2, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'tree_round', x: 8.8, y: 4.2, footprint: { w: 0.8, h: 0.45 }, blocks: true },
  { name: 'bush', x: 3.2, y: 6.6, footprint: { w: 0.6, h: 0.35 }, blocks: true },
  { name: 'fence_straight', x: 8.2, y: 7.3, footprint: { w: 1.5, h: 0.28 }, blocks: true },
  { name: 'mailbox', id: 'mail', x: 7.2, y: 7.5, footprint: { w: 0.45, h: 0.32 }, blocks: true, line: 'find_letter_me', label: 'Mailbox' },
  { name: 'flower_bed', id: 'flower', x: 3.6, y: 7.6, footprint: { w: 0.8, h: 0.35 }, blocks: false, line: 'find_flower', label: 'Flower' },
  { name: 'moon', id: 'moon', x: 2.4, y: 1.5, footprint: { w: 0.6, h: 0.5 }, blocks: false, line: 'find_moon', label: 'Moon' },
  { name: 'window_glow', x: 4.2, y: 4.6, footprint: { w: 0.4, h: 0.3 }, blocks: false },
  { name: 'lantern_glow', x: 5.0, y: 6.4, footprint: { w: 0.5, h: 0.4 }, blocks: false },
  { name: 'bear', id: 'bear', x: 3.4, y: 7.7, footprint: { w: 0.45, h: 0.35 }, blocks: false, line: 'f_hug', label: 'Bear' },
];

export const ACTOR_TILES = 1.2;

export const MAPS = {
  home: { rows: HOME, props: HOME_PROPS, plaza: { c: 6, r: 8 }, skin: 'day' },
  night: { rows: HOME, props: NIGHT_YARD, plaza: { c: 6, r: 8 }, skin: 'night' },
  bus: { rows: BUS, props: BUS_PROPS, plaza: { c: 3, r: 8 }, skin: 'bus' },
  school: { rows: SCHOOL, props: SCHOOL_PROPS, plaza: { c: 3, r: 4 }, skin: 'school' },
  cave: { rows: CAVE, props: CAVE_PROPS, plaza: { c: 9, r: 8 }, skin: 'cave' },
  meadow: { rows: MEADOW, props: MEADOW_PROPS, plaza: { c: 8, r: 8 }, skin: 'meadow' },
  play: { rows: PLAY, props: PLAY_PROPS, plaza: { c: 8, r: 8 }, skin: 'play' },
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
  bus: { exit: { c: 6, r: 3 } },
  school: { exit: { c: 3, r: 7 } },
  cave: { exit: { c: 13, r: 6 } },
  meadow: { exit: { c: 4, r: 9 } },
  play: { exit: { c: 7, r: 8 } },
  night: { bed: { c: 5, r: 2 }, window: { c: 14, r: 1 } },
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
  if (area === 'school') {
    const fit = Math.floor(Math.min(vw / cols, vh / rows));
    if (fit > tile) tile = Math.min(fit, 108);
  }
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

/** Where each friend stands, in tile feet, when the screen is tall enough to show them apart. */
const SPREAD = {
  home: [
    { x: 4.7, y: 8.7 },
    { x: 6.35, y: 9.2 },
    { x: 3.15, y: 8.05 },
  ],
  bus: [
    { x: 3.6, y: 8.45 },
    { x: 1.9, y: 4.05 },
    { x: 1.5, y: 7.42 },
  ],
  school: [
    { x: 3.9, y: 4.55 },
    { x: 5.7, y: 3.7 },
    { x: 2.15, y: 5.15 },
    { x: 5.55, y: 5.35 },
    { x: 2.05, y: 2.45 },
  ],
  cave: [
    { x: 6.0, y: 8.55 },
    { x: 9.0, y: 7.0 },
    { x: 11.15, y: 8.7 },
    { x: 11.7, y: 5.7 },
    { x: 8.15, y: 9.35 },
  ],
  meadow: [
    { x: 7.6, y: 8.75 },
    { x: 10.8, y: 7.5 },
    { x: 5.6, y: 7.4 },
    { x: 11.2, y: 9.2 },
  ],
  play: [
    { x: 7.8, y: 8.75 },
    { x: 5.6, y: 8.3 },
    { x: 10.6, y: 7.6 },
    { x: 9.5, y: 9.6 },
  ],
  night: [
    { x: 5.15, y: 8.7 },
    { x: 7.15, y: 9.25 },
  ],
};

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** The body of a standing character, in world pixels. Tall props must miss this box. */
export function actorBody(wx, wy, tile) {
  const h = tile * 1.35;
  const w = tile * 0.72;
  return { x: wx - w / 2, y: wy - h, w, h };
}

export function propSpriteRect(prop, tile, area) {
  const vis = propVisual(prop.name, area);
  const fx = prop.x * tile;
  const fy = prop.y * tile;
  if (!vis) {
    const w = ((prop.footprint && prop.footprint.w) || 0.8) * tile;
    const h = ((prop.footprint && prop.footprint.h) || 0.5) * tile;
    return { x: fx - w / 2, y: fy - h, w, h, foot: fy };
  }
  const w = vis.w * tile;
  const h = vis.h * tile;
  return { x: fx - w * vis.ax, y: fy - h * vis.ay, w, h, foot: fy };
}

/** A prop whose picture covers her body and draws in front of her feet. */
export function spriteBlocked(area, wx, wy, tile) {
  const body = actorBody(wx, wy, tile);
  for (const prop of propsFor(area)) {
    if (prop.seat || prop.decal) continue;
    const rect = propSpriteRect(prop, tile, area);
    if (rect.h < tile * 0.9) continue;
    if (rectsOverlap(body, rect)) return prop;
  }
  return null;
}

function onStage(wx, wy, cam, m, sprite) {
  const sx = wx - cam.x;
  const sy = wy - cam.y;
  return sx - sprite / 2 >= 2 && sx + sprite / 2 <= m.vw - 2 && sy - sprite >= 2 && sy <= m.vh - 2;
}

function clearFeet(area, wx, wy, tile, m, cam, sprite, taken) {
  const flags = { doorOpen: true };
  const free = (x, y) => !taken.some((p) => Math.abs(p.wx - x) < sprite * 1.05 && Math.abs(p.wy - y) < sprite * 1.05);
  const ok = (x, y) => {
    const cell = tileOf(x, y, tile);
    if (isBlocked(area, cell.c, cell.r, flags)) return false;
    if (!onStage(x, y, cam, m, sprite)) return false;
    if (spriteBlocked(area, x, y, tile)) return false;
    if (!free(x, y)) return false;
    return true;
  };
  if (ok(wx, wy)) return { wx, wy };
  const step = tile * 0.4;
  for (let ring = 1; ring <= 10; ring++) {
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2 + ring;
      const x = wx + Math.cos(ang) * step * ring;
      const y = wy + Math.sin(ang) * step * ring * 0.65;
      if (ok(x, y)) return { wx: x, wy: y };
    }
  }
  return { wx, wy };
}

/** Water around the dolphin. Snug fits a short screen; the large pool is the one she swims in. */
export function swimShape(tile, snug) {
  const scale = snug ? 0.42 : 1;
  return { rx: tile * 1.62 * scale, ry: tile * 1.19 * scale, lift: tile * 0.24 * scale, scale };
}

export function swimSnug(vw, vh) {
  return vh < 250 || vw < 360;
}

function spreadFrame(area, n, m, sprite) {
  const spots = (SPREAD[area] || []).slice(0, n);
  if (spots.length < n) return null;
  const pts = spots.map((s) => ({ wx: s.x * m.tile, wy: s.y * m.tile }));
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const pool = area === 'cave' ? swimShape(m.tile, false) : null;
  pts.forEach((p, i) => {
    const side = pool && i === 1 ? Math.max(0, pool.rx - sprite / 2) : 0;
    const above = pool && i === 1 ? Math.max(0, pool.lift + pool.ry - sprite) : 0;
    const below = pool && i === 1 ? Math.max(0, pool.ry - pool.lift) : 0;
    minX = Math.min(minX, p.wx - sprite / 2 - side);
    maxX = Math.max(maxX, p.wx + sprite / 2 + side);
    minY = Math.min(minY, p.wy - sprite - above);
    maxY = Math.max(maxY, p.wy + below);
  });
  if (maxX - minX > m.vw - 8 || maxY - minY > m.vh - 8) return null;
  const rx = axisClamp(m.mapW, m.vw);
  const ry = axisClamp(m.mapH, m.vh);
  const cam = {
    x: clamp((minX + maxX) / 2 - m.vw / 2, rx.min, rx.max),
    y: clamp((minY + maxY) / 2 - m.vh / 2, ry.min, ry.max),
  };
  if (pts.some((p) => !onStage(p.wx, p.wy, cam, m, sprite))) return null;
  if (pool && pts[1]) {
    const cy = pts[1].wy - pool.lift;
    const left = pts[1].wx - pool.rx - cam.x;
    const right = pts[1].wx + pool.rx - cam.x;
    const top = cy - pool.ry - cam.y;
    const bot = cy + pool.ry - cam.y;
    if (left < 2 || top < 2 || right > m.vw - 2 || bot > m.vh - 2) return null;
  }
  return { cam, pts };
}

function rowFrame(area, n, m, sprite) {
  const gap = 8;
  const total = n * sprite + (n - 1) * gap;
  const left = Math.max(4, (m.vw - total) / 2);
  const y = Math.max(sprite + 4, Math.min(m.vh - 8, m.vh * 0.62));
  const slots = [];
  for (let i = 0; i < n; i++) slots.push({ x: left + sprite / 2 + i * (sprite + gap), y });
  let cx = 0;
  for (const s of slots) cx += s.x;
  cx /= n;
  const plaza = MAPS[area].plaza;
  const ox = (plaza.c + 0.5) * m.tile;
  const oy = (plaza.r + 0.72) * m.tile;
  const rx = axisClamp(m.mapW, m.vw);
  const ry = axisClamp(m.mapH, m.vh);
  const cam = {
    x: clamp(ox - cx, rx.min, rx.max),
    y: clamp(oy - y, ry.min, ry.max),
  };
  return { cam, pts: slots.map((s) => ({ wx: s.x + cam.x, wy: s.y + cam.y })) };
}

/** Place the cast on walkable ground, clear of tall prop pictures. */
export function planParty(area, n, vw, vh) {
  const m = metricsFor(area, vw, vh);
  const sprite = Math.max(64, m.actor);
  const framed = spreadFrame(area, n, m, sprite) || rowFrame(area, n, m, sprite);
  const cam = framed.cam;
  const taken = [];
  const actors = framed.pts.map((p) => {
    const spot = clearFeet(area, p.wx, p.wy, m.tile, m, cam, sprite, taken);
    taken.push(spot);
    const cell = tileOf(spot.wx, spot.wy, m.tile);
    return {
      wx: spot.wx, wy: spot.wy, w: sprite, h: sprite,
      sx: spot.wx - cam.x, sy: spot.wy - cam.y,
      col: cell.c, row: cell.r, ch: tileChar(area, cell.c, cell.r),
    };
  });
  return { metrics: m, cam, actors };
}

export function followCam(wx, wy, spriteW, spriteH, m, guide, look, bottomExtra = 0) {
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
  if (guide) {
    const short = m.vh < 520;
    const reach = short ? 20 : 42;
    const safeL = 16;
    const safeR = m.vw - (short ? 56 : 80);
    const safeT = short ? 48 : 72;
    const safeB = m.vh - (short ? 84 : 112) - (bottomExtra || 0);
    const sx = guide.x - cam.x;
    const sy = guide.y - cam.y;
    if (sx < safeL + reach) cam.x -= (safeL + reach) - sx;
    if (sx > safeR - reach) cam.x += sx - (safeR - reach);
    if (sy < safeT + reach) cam.y -= (safeT + reach) - sy;
    if (sy > safeB - reach) cam.y += sy - (safeB - reach);
    cam.x = clamp(cam.x, rx.min, rx.max);
    cam.y = clamp(cam.y, ry.min, ry.max);
  }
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
  if (drawKitGround(ctx, area, MAPS[area].rows, m.tile)) return;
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
      if (ch === '.' && skin === 'play') fill = grass[0];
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

function drawToy(ctx, name, x, y, tile) {
  const s = Math.max(64, tile * 1.15);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(40, 28, 20, .2)';
  ctx.beginPath();
  ctx.ellipse(0, 4, s * 0.28, 6, 0, 0, 7);
  ctx.fill();
  if (name === 'toy_ball') {
    const r = s * 0.34;
    const cy = -r - 6;
    ctx.fillStyle = '#f7f4ee';
    ctx.beginPath();
    ctx.arc(0, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e23d4a';
    ctx.beginPath();
    ctx.ellipse(0, cy, r * 0.98, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2f62d6';
    ctx.beginPath();
    ctx.ellipse(0, cy, r * 0.22, r * 0.98, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241433';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, cy, r * 0.55, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (name === 'toy_bucket') {
    ctx.fillStyle = '#3b6fd6';
    ctx.beginPath();
    ctx.moveTo(-s * 0.28, -s * 0.55);
    ctx.lineTo(s * 0.28, -s * 0.55);
    ctx.lineTo(s * 0.2, -s * 0.05);
    ctx.lineTo(-s * 0.2, -s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#241433';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -s * 0.55, s * 0.16, Math.PI, 0);
    ctx.stroke();
  } else if (name === 'toy_flower') {
    ctx.fillStyle = '#3e9a45';
    ctx.fillRect(-3, -s * 0.45, 6, s * 0.45);
    ctx.fillStyle = '#e25b4a';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.16, -s * 0.5 + Math.sin(a) * s * 0.12, s * 0.12, s * 0.09, a, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = '#ffcf3f';
    ctx.beginPath();
    ctx.arc(0, -s * 0.5, s * 0.08, 0, 7);
    ctx.fill();
  } else if (name === 'toy_shell') {
    ctx.fillStyle = '#f4d7a1';
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.22, s * 0.28, s * 0.2, -0.4, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#241433';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (name === 'toy_star') {
    ctx.fillStyle = '#f0a43a';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      const r = i % 2 === 0 ? s * 0.34 : s * 0.34;
      ctx.lineTo(Math.cos(a) * r, -s * 0.28 + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#241433';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (name === 'toy_pack') {
    ctx.fillStyle = '#2f62d6';
    round(ctx, -s * 0.22, -s * 0.62, s * 0.44, s * 0.4, 8);
    ctx.fill();
    ctx.strokeStyle = '#241433';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffd45a';
    ctx.fillRect(-s * 0.08, -s * 0.5, s * 0.16, s * 0.12);
  }
  ctx.restore();
}

function propGlows(prop, m, flags) {
  if (!flags || !flags.guide || !prop.find) return false;
  const x = prop.x * m.tile;
  const y = prop.y * m.tile;
  return Math.hypot(flags.guide.x - x, flags.guide.y - y) < m.tile * 0.85;
}

function drawMapProp(ctx, prop, m, t, calm, area, flags) {
  const x = prop.x * m.tile;
  const y = prop.y * m.tile;
  const s = m.tile * 0.95;
  if (prop.name === 'toy_shell') {
    if (!drawKit(ctx, 'coral_shell', x, y, m.tile, area, { scale: 0.4 })) drawToy(ctx, prop.name, x, y, m.tile);
    if (propGlows(prop, m, flags)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 208, 70, .95)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y - m.tile * 0.2, m.tile * 0.32, m.tile * 0.28, 0, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  if (prop.name === 'toy_pack') {
    drawLoosePack(ctx, x, y, m.tile * 0.72);
    if (propGlows(prop, m, flags)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 208, 70, .95)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y - m.tile * 0.35, m.tile * 0.42, m.tile * 0.48, 0, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  if (prop.find && String(prop.name).startsWith('toy_')) {
    drawToy(ctx, prop.name, x, y, m.tile);
    if (propGlows(prop, m, flags)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 208, 70, .95)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, y - 28, 36, 30, 0, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  const name = prop.name === 'tree' ? 'tree_round' : prop.name === 'fence' ? 'fence_straight' : prop.name === 'flowers' ? 'flower_bed' : prop.name;
  if (name === 'car' && flags && typeof flags.busX === 'number') return;
  if (name === 'bus_wall_windows') drawBusGlass(ctx, m, t, calm);
  if (drawKit(ctx, name, x, y, m.tile, area, { flip: !!prop.flip })) {
    if (prop.glow || propGlows(prop, m, flags)) {
      const pulse = calm ? 0.35 : 0.28 + 0.12 * Math.sin(t * 2);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#b7f0ff';
      ctx.beginPath();
      ctx.ellipse(x, y - m.tile * 0.7, m.tile * 0.7, m.tile * 0.9, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    }
    return;
  }
  if (!kitHas(name, area) && kitHas('blob_shadow')) drawKit(ctx, 'blob_shadow', x, y, m.tile, area);
  if (name === 'tree_round') drawTree(ctx, x, y, s * (0.85 + (prop.x % 1) * 0.2), t, calm);
  else if (name === 'bush') drawBush(ctx, x, y, s * 0.7);
  else if (name === 'fence_straight') drawFenceProp(ctx, x, y, s);
  else if (name === 'fence_corner') {
    drawFenceProp(ctx, x, y, s * 0.8);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);
    drawFenceProp(ctx, 0, 0, s * 0.8);
    ctx.restore();
  } else if (name === 'flower_bed') {
    drawFlower(ctx, x - 8, y, s * 0.22, t, calm);
    drawFlower(ctx, x + 8, y - 2, s * 0.2, t + 1, calm);
    drawFlower(ctx, x, y - 8, s * 0.18, t + 2, calm);
  } else if (name === 'path_stone') {
    ctx.fillStyle = '#e7d3a8';
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.16, s * 0.1, 0.4, 0, 7);
    ctx.fill();
  } else if (name === 'mailbox') drawMailbox(ctx, x, y, s * 0.7);
  else if (name === 'bus_stop') drawSign(ctx, x, y, s * 0.7);
  else if (name === 'car') drawCar(ctx, x - s * 0.45, y - s * 0.28, s * 0.9, s * 0.42);
  else if (name === 'bench') {
    if (area === 'bus' && !prop.id) return;
    footShadow(ctx, x, y, s * 0.42, 5);
    ctx.fillStyle = '#8d5a3c';
    ctx.fillRect(x - s * 0.36, y - s * 0.08, 5, s * 0.16);
    ctx.fillRect(x + s * 0.28, y - s * 0.08, 5, s * 0.16);
    round(ctx, x - s * 0.42, y - s * 0.16, s * 0.84, s * 0.14, 4);
    ctx.fillStyle = '#e0b56a';
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.lineWidth = 2;
    ctx.stroke();
    round(ctx, x - s * 0.38, y - s * 0.42, s * 0.76, s * 0.28, 4);
    ctx.fillStyle = '#c4844a';
    ctx.fill();
    ctx.stroke();
  } else if (name === 'table') {
    footShadow(ctx, x, y, s * 0.32, 5);
    ctx.fillStyle = '#e0b56a';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.12, s * 0.32, s * 0.2, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.stroke();
  } else if (name === 'rug') {
    ctx.fillStyle = 'rgba(226, 91, 74, .45)';
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.7, s * 0.4, 0, 0, 7);
    ctx.fill();
  } else if (prop.id === 'moon') {
    round(ctx, x - s * 0.35, y - s * 0.7, s * 0.7, s * 0.55, 8);
    ctx.fillStyle = '#1c3a66';
    ctx.fill();
    ctx.strokeStyle = '#f6e2c4';
    ctx.stroke();
    ctx.fillStyle = '#fff6d2';
    ctx.beginPath();
    ctx.arc(x, y - s * 0.42, s * 0.16, 0, 7);
    ctx.fill();
  } else if (name === 'bed') {
    footShadow(ctx, x, y, s * 0.7, 7);
    round(ctx, x - s * 0.85, y - s * 1.05, s * 1.7, s * 1.05, 10);
    ctx.fillStyle = '#f4f0fa';
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.stroke();
    ctx.fillStyle = '#d7c4ff';
    ctx.fillRect(x - s * 0.42, y - s * 0.62, s * 0.84, s * 0.22);
  } else if (name === 'pool') {
    ctx.fillStyle = '#7ec8ea';
    ctx.beginPath();
    ctx.ellipse(x, y - 4, s * 0.7, s * 0.38, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.stroke();
  } else if (name === 'rock') {
    footShadow(ctx, x, y, s * 0.22, 4);
    ctx.fillStyle = '#b7b1a8';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.12, s * 0.22, s * 0.14, 0, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.stroke();
  } else if (name === 'shell') {
    ctx.fillStyle = '#fff8ee';
    ctx.beginPath();
    ctx.ellipse(x, y, 14, 9, 0.3, 0, 7);
    ctx.fill();
    ctx.strokeStyle = '#d7b48a';
    ctx.stroke();
  } else if (name === 'coral') {
    ctx.strokeStyle = '#e25b4a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 8, y - 16);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 6, y - 18);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y - 12);
    ctx.stroke();
  } else if (name === 'crystal') {
    ctx.fillStyle = '#b7ecff';
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.45);
    ctx.lineTo(x + s * 0.16, y);
    ctx.lineTo(x, y + 4);
    ctx.lineTo(x - s * 0.16, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.stroke();
  } else if (name === 'swing') {
    ctx.strokeStyle = '#8d5a3c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.3, y);
    ctx.lineTo(x - s * 0.3, y - s * 0.7);
    ctx.lineTo(x + s * 0.3, y - s * 0.7);
    ctx.lineTo(x + s * 0.3, y);
    ctx.stroke();
    ctx.strokeStyle = '#241433';
    ctx.beginPath();
    ctx.moveTo(x - 8, y - s * 0.55);
    ctx.lineTo(x - 8, y - s * 0.2);
    ctx.moveTo(x + 8, y - s * 0.55);
    ctx.lineTo(x + 8, y - s * 0.2);
    ctx.stroke();
    ctx.fillStyle = '#e25b4a';
    ctx.fillRect(x - 12, y - s * 0.24, 24, 6);
  } else if (name === 'slide') {
    ctx.fillStyle = '#f0c84a';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.15, y - s * 0.7);
    ctx.lineTo(x + s * 0.35, y);
    ctx.lineTo(x + s * 0.15, y);
    ctx.lineTo(x - s * 0.35, y - s * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2a22';
    ctx.stroke();
    ctx.fillStyle = '#e25b4a';
    ctx.fillRect(x - s * 0.4, y - s * 0.85, s * 0.3, s * 0.2);
  } else if (name === 'sandbox') {
    round(ctx, x - s * 0.45, y - s * 0.3, s * 0.9, s * 0.4, 6);
    ctx.fillStyle = '#f0d7a4';
    ctx.fill();
    ctx.strokeStyle = '#c4844a';
    ctx.stroke();
  } else if (name === 'cat') drawCharacter(ctx, 'cat', x, y, s * 0.7, { t, reduced: calm, mood: 'happy' });
  else if (name === 'bear') drawCharacter(ctx, 'bear', x, y, s * 0.75, { t, reduced: calm, mood: 'happy' });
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
  if (kitHas('grass_a') || kitHas('night_grass', area) || kitHas('meadow_grass', area) || kitHas('cave_floor', area) || kitHas('playground_grass', area)) return [];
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

function drawFrontDoor(ctx, m, amt) {
  const door = marker('home', 'door');
  if (!door) return;
  const open = Math.max(0, Math.min(1, amt));
  const x = door.c * m.tile + m.tile * 0.18;
  const y = door.r * m.tile + 2;
  const w = m.tile * 0.7;
  const h = m.tile * 0.92;
  ctx.save();
  ctx.fillStyle = '#fff6e4';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e7b84a';
  const dw = Math.max(6, w * (1 - open * 0.75));
  ctx.fillRect(x + w * open * 0.7, y, dw, h);
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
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
      if (ch === 'm') spots.push({ id: 'mail', x, y, line: 'find_letter_me', label: 'Mailbox', kind: 'mail' });
      if (ch === 'c') spots.push({ id: 'cat', x, y, line: 'w_cat', label: 'Cat', kind: 'cat' });
      if ((ch === ',' || ch === 'o') && area !== 'bus') {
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

function drawGodrays(ctx, m, calm) {
  if (!kitHas('godrays')) return;
  const img = propVisual('godrays');
  ctx.save();
  ctx.globalAlpha = calm ? 0.62 : 0.72;
  const span = Math.max(m.cols, m.rows);
  drawKit(ctx, 'godrays', 0, 0, m.tile * (span / (img ? img.w : 4)), 'cave');
  ctx.restore();
}

function drawBusGlass(ctx, m, t, calm) {
  const prop = propsFor('bus').find((p) => p.name === 'bus_wall_windows');
  const vis = propVisual('bus_wall_windows', 'bus');
  if (!prop || !vis) return;
  const footX = prop.x * m.tile;
  const footY = prop.y * m.tile;
  const w = vis.w * m.tile;
  const h = vis.h * m.tile;
  const left = footX - w * vis.ax;
  const top = footY - h * vis.ay;
  const gx = left + w * 0.035;
  const gy = top + h * 0.15;
  const gw = w * 0.93;
  const gh = h * 0.48;
  ctx.save();
  ctx.beginPath();
  ctx.rect(gx, gy, gw, gh);
  ctx.clip();
  const scroll = calm ? 24 : t * 34;
  ctx.fillStyle = '#8ec8ef';
  ctx.fillRect(gx - 2, gy - 2, gw + 4, gh + 4);
  ctx.fillStyle = '#8fd07a';
  ctx.fillRect(gx, gy + gh * 0.52, gw, gh * 0.5);
  ctx.fillStyle = '#6a7482';
  ctx.fillRect(gx, gy + gh * 0.7, gw, gh * 0.11);
  const span = gw + 90;
  for (let i = 0; i < 6; i++) {
    const px = gx + ((i * gw * 0.32 - scroll) % span);
    ctx.fillStyle = '#2f8f4e';
    ctx.beginPath();
    ctx.moveTo(px, gy + gh * 0.78);
    ctx.lineTo(px + gh * 0.16, gy + gh * 0.22);
    ctx.lineTo(px + gh * 0.32, gy + gh * 0.78);
    ctx.fill();
    ctx.fillStyle = '#f0d7a8';
    ctx.fillRect(px + gh * 0.4, gy + gh * 0.46, gh * 0.34, gh * 0.32);
    ctx.fillStyle = '#d4654a';
    ctx.beginPath();
    ctx.moveTo(px + gh * 0.34, gy + gh * 0.48);
    ctx.lineTo(px + gh * 0.56, gy + gh * 0.24);
    ctx.lineTo(px + gh * 0.8, gy + gh * 0.48);
    ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    const px = gx + ((i * gw * 0.42 - scroll * 1.2) % (gw + 70));
    drawCharacter(ctx, 'cow', px, gy + gh * 0.98, gh * 0.72, { t, reduced: calm, mood: 'happy' });
  }
  ctx.restore();
}

function drawCaveLife(ctx, area, m, t, calm) {
  ctx.save();
  for (const prop of propsFor(area)) {
    if (prop.name !== 'pool' && prop.name !== 'crystal') continue;
    const x = prop.x * m.tile;
    const y = prop.y * m.tile;
    if (prop.name === 'pool') {
      const pulse = calm ? 0.35 : (t * 0.7) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.28 - pulse * 0.2})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - 6, m.tile * (0.35 + pulse * 0.55), m.tile * (0.18 + pulse * 0.22), 0, 0, 7);
      ctx.stroke();
    } else {
      const glow = calm ? 0.22 : 0.16 + 0.12 * Math.sin(t * 1.4 + prop.x);
      ctx.fillStyle = `rgba(190, 230, 255, ${glow})`;
      ctx.beginPath();
      ctx.ellipse(x, y - m.tile * 0.7, m.tile * 0.55, m.tile * 0.85, 0, 0, 7);
      ctx.fill();
    }
  }
  const bubbles = calm ? 4 : 7;
  for (let i = 0; i < bubbles; i++) {
    const rise = calm ? 0.4 : (t * 0.15 + i * 0.17) % 1;
    const x = m.tile * (4 + (i * 2.3) % 12);
    const y = m.tile * (10 - rise * 7);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.35 * (1 - rise)})`;
    ctx.beginPath();
    ctx.arc(x, y, 3 + (i % 3), 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

/** The pool the dolphin swims in. front redraws the near rocks after she is painted. */
export function drawSwimPool(ctx, x, y, tile, t, calm, opt) {
  const snug = !!(opt && opt.snug);
  const front = !!(opt && opt.front);
  const shape = swimShape(tile, snug);
  const scale = shape.scale;
  if (!front) {
    if (!drawKit(ctx, 'pool', x, y, tile * scale, 'cave')) {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y - shape.lift, shape.rx, shape.ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7ec8c2';
      ctx.fill();
      ctx.restore();
    }
    if (!calm) {
      const cy = y - shape.lift;
      const ripple = (t * 0.7) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(255,255,255,${0.28 - ripple * 0.16})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, cy, shape.rx * (0.28 + ripple * 0.22), shape.ry * (0.22 + ripple * 0.16), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    return;
  }
  const cy = y - shape.lift;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - shape.rx, cy + shape.ry * 0.18, shape.rx * 2, shape.ry * 0.9);
  ctx.clip();
  drawKit(ctx, 'pool', x, y, tile * scale, 'cave');
  ctx.restore();
}

function roundBox(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function hallWindow(ctx, x, y, w, h) {
  roundBox(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#9fd4f2';
  ctx.fill();
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = '#f4efe4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 4);
  ctx.lineTo(x + w / 2, y + h - 4);
  ctx.moveTo(x + 4, y + h * 0.42);
  ctx.lineTo(x + w - 4, y + h * 0.42);
  ctx.stroke();
  ctx.fillStyle = '#7dce6b';
  ctx.fillRect(x + 3, y + h * 0.62, w - 6, h * 0.38 - 3);
}

function hallDrawing(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#fffdf8';
  roundBox(ctx, -s * 0.55, -s * 0.42, s * 1.1, s * 0.84, 4);
  ctx.fill();
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (kind === 'sun') {
    ctx.fillStyle = '#ffd45a';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.16, 0, 7);
    ctx.fill();
  } else if (kind === 'house') {
    ctx.fillStyle = '#f0b429';
    ctx.fillRect(-s * 0.16, -s * 0.02, s * 0.32, s * 0.22);
    ctx.fillStyle = '#d4654a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 0.02);
    ctx.lineTo(0, -s * 0.2);
    ctx.lineTo(s * 0.22, -s * 0.02);
    ctx.fill();
  } else if (kind === 'heart') {
    ctx.fillStyle = '#e25b4a';
    ctx.beginPath();
    ctx.arc(-s * 0.08, -s * 0.02, s * 0.1, 0, 7);
    ctx.arc(s * 0.08, -s * 0.02, s * 0.1, 0, 7);
    ctx.fill();
  } else if (kind === 'cat') {
    ctx.fillStyle = '#e7a15a';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.14, 0, 7);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e25b4a';
    ctx.beginPath();
    ctx.arc(0, -s * 0.02, s * 0.1, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#3aa06a';
    ctx.fillRect(-s * 0.03, s * 0.06, s * 0.06, s * 0.16);
  }
  ctx.restore();
}

function hallPlant(ctx, x, y, s) {
  ctx.fillStyle = '#c9842a';
  roundBox(ctx, x - s * 0.22, y - s * 0.28, s * 0.44, s * 0.28, 4);
  ctx.fill();
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#2f8f4e';
  ctx.beginPath();
  ctx.arc(x, y - s * 0.42, s * 0.22, 0, 7);
  ctx.arc(x - s * 0.16, y - s * 0.3, s * 0.16, 0, 7);
  ctx.arc(x + s * 0.16, y - s * 0.3, s * 0.16, 0, 7);
  ctx.fill();
  ctx.stroke();
}

/** Windows, a wordless bulletin board, plants, and another cubby row around the hall. */
function corkBoard(ctx, x, y, w, h, tile) {
  roundBox(ctx, x, y, w, h, 8);
  ctx.fillStyle = '#c9842a';
  ctx.fill();
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = 3;
  ctx.stroke();
  const kinds = ['sun', 'house', 'heart', 'flower'];
  kinds.forEach((kind, i) => {
    hallDrawing(ctx, kind, x + w * (0.28 + (i % 2) * 0.44), y + h * (0.32 + Math.floor(i / 2) * 0.4), Math.min(tile * 0.38, w * 0.28));
  });
}

function cubbyBand(ctx, x, y, w, h) {
  ctx.fillStyle = '#c9d7b4';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8d6a45';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  const n = 5;
  const gap = w / n;
  const bags = ['#e25b4a', '#f0b429', '#3aa06a', '#5b8def', '#c46bd6'];
  for (let i = 0; i < n; i++) {
    const bx = x + i * gap + gap * 0.12;
    ctx.fillStyle = '#efe6d2';
    ctx.fillRect(bx, y + h * 0.18, gap * 0.76, h * 0.64);
    ctx.strokeStyle = '#241433';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, y + h * 0.18, gap * 0.76, h * 0.64);
    ctx.fillStyle = bags[i];
    roundBox(ctx, bx + gap * 0.16, y + h * 0.32, gap * 0.44, h * 0.34, 4);
    ctx.fill();
    ctx.stroke();
  }
}

function drawHallWings(ctx, m, cam) {
  const tile = m.tile;
  const view = cam || { x: 0, y: 0 };
  ctx.save();
  if (view.y < -40) {
    const y = view.y + 18;
    const h = Math.min(tile * 0.9, -12 - y);
    const width = Math.max(tile * 3, m.mapW - tile * 0.7 - 150);
    if (h > 36) cubbyBand(ctx, tile * 0.35, y, width, h);
  }
  const winH = Math.min(tile * 1.35, 110);
  const winW = Math.min(tile * 1.05, 84);
  if (view.x < -winW - 16) {
    hallWindow(ctx, view.x + 16, tile * 2.3, winW, winH);
    hallWindow(ctx, view.x + 16, tile * 4.4, winW, winH);
  }
  if (view.x + m.vw > m.mapW + winW + 24) {
    const x = m.mapW + 16;
    hallWindow(ctx, x, tile * 1.8, winW, winH);
    corkBoard(ctx, x, tile * 3.7, Math.min(tile * 1.8, m.vw - (x - view.x) - 16), tile * 2.2, tile);
  }
  const wall = tile * 6.45;
  hallWindow(ctx, tile * 0.35, wall, tile * 1.35, tile * 1.15);
  corkBoard(ctx, tile * 5.15, wall, tile * 2.45, tile * 1.7, tile);
  hallPlant(ctx, tile * 2.15, tile * 8.15, tile * 0.85);
  hallPlant(ctx, tile * 5.7, tile * 8.15, tile * 0.85);
  ctx.restore();
}

function drawWayGate(ctx, x, y, tile, kind) {
  if (kind === 'cave') {
    drawKit(ctx, 'glow_teal', x, y - tile * 0.15, tile, 'cave');
    drawKit(ctx, 'starfish_c', x, y + tile * 0.15, tile, 'cave');
  } else if (kind === 'meadow') {
    drawKit(ctx, 'sunflowers', x, y, tile, 'meadow');
  } else {
    drawKit(ctx, 'flowerbed', x, y, tile, 'play');
  }
}

export function drawWorld(ctx, spec) {
  const { area, cam, metrics: m, t, calm, flags, actors, guide } = spec;
  const skin = skinOf(area);
  const lawn = skin === 'night' ? '#1c4d3c' : skin === 'cave' ? '#f6e3c4' : skin === 'school' ? '#cbb892' : skin === 'bus' ? '#f3ddb8' : '#7dce6b';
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
  if (!calm && (skin === 'home' || skin === 'meadow' || skin === 'play')) {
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
  if (skin === 'bus' && !calm) ctx.translate(0, Math.sin(t * 1.3) * 2.2);
  drawGround(ctx, area, m, t, calm);
  if (area === 'school' && kitHas('hall_floor')) {
    ctx.fillStyle = '#c9d7b4';
    ctx.fillRect(0, 0, m.mapW, m.tile * 0.55);
    const end = m.tile * 5.85;
    ctx.fillStyle = '#cbb892';
    ctx.fillRect(0, end, m.mapW, m.mapH - end + m.tile);
    ctx.fillStyle = '#b7c99a';
    ctx.fillRect(0, end, m.mapW, m.tile * 0.32);
    drawHallWings(ctx, m, cam);
  }
  drawWalk(ctx, area, m);
  const props = drawTreeProps(area, m, t, calm);
  const building = area === 'school' ? 'school_building' : area === 'night' ? 'house_night' : 'house';
  if ((area === 'home' || area === 'night' || (area === 'school' && !kitHas('hall_floor'))) && !kitHas(building, area)) {
    const b = houseBounds(area, m);
    if (b) props.push({ sort: b.y + m.tile, draw: (c) => drawHouse(c, area, m, t, calm, flags) });
  }
  if (skin === 'cave') drawCaveLife(ctx, area, m, t, calm);
  const drawnIds = new Set(propsFor(area).map((p) => p.id || p.name));
  for (const spot of propSpots(area, m, flags)) {
    if (drawnIds.has(spot.id) || spot.kind === 'cow') continue;
    props.push({ sort: spot.y, draw: (c) => drawPropArt(c, spot, t, calm) });
  }
  for (const prop of propsFor(area)) {
    const seat = /bench|seat|bus_driver|bus_door|bus_handrail/.test(prop.name);
    props.push({
      sort: prop.y * m.tile - (seat ? m.tile * 2.4 : 0),
      draw: (c) => drawMapProp(c, prop, m, t, calm, area, flags),
    });
  }
  const rows = MAPS[area].rows;
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < m.cols; c++) {
      if (rows[r][c] !== 'b' || kitHas('bus_stop', area)) continue;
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
      draw: (c) => {
        const footX = (stop.c + 0.5) * m.tile + (flags.busX || 0) - m.tile * 3.75;
        const footY = (stop.r + 2.9) * m.tile;
        if (!drawKit(c, 'school_bus', footX, footY, m.tile, 'home')) drawBusBody(c, x, y, w, h, t, calm, !!flags.doorOpenBus);
        else if (flags.doorOpenBus) {
          const dw = m.tile * 0.38;
          const dh = m.tile * 0.95;
          const dx = footX + m.tile * 1.4 - dw / 2;
          const dy = footY - m.tile * 1.0 - dh / 2;
          c.fillStyle = '#3a2a22';
          c.fillRect(dx, dy, dw, dh);
          c.strokeStyle = '#f0c14a';
          c.lineWidth = 3;
          c.strokeRect(dx, dy, dw, dh);
        }
      },
    });
  }
  const exitMark = marker(area, 'exit');
  if (exitMark && (area === 'cave' || area === 'meadow' || area === 'play')) {
    const gx = (exitMark.c + 0.5) * m.tile;
    const gy = (exitMark.r + 0.72) * m.tile;
    props.push({ sort: gy + 8, draw: (c) => drawWayGate(c, gx, gy, m.tile, area) });
  }
  for (const spot of critterSpots(area, m, t, calm)) {
    props.push({ sort: spot.y, draw: (c) => drawCritter(c, spot, t, calm) });
  }
  for (const a of actors || []) props.push({ sort: a.y + 2, draw: a.draw });
  if (flags && flags.doorAmt > 0 && (area === 'home' || area === 'night')) {
    const door = marker('home', 'door');
    if (door) {
      props.push({
        sort: (door.r + 1.2) * m.tile,
        draw: (c) => drawFrontDoor(c, m, flags.doorAmt),
      });
    }
  }
  props.sort((p, q) => p.sort - q.sort);
  for (const p of props) p.draw(ctx);
  if (skin === 'cave') drawGodrays(ctx, m, calm);
  if (guide) {
    const bob = calm ? 0 : Math.sin(t * 2.1) * 7;
    ctx.save();
    ctx.translate(guide.x, guide.y - 34 + bob);
    ctx.fillStyle = 'rgba(255, 212, 84, .95)';
    ctx.strokeStyle = '#241433';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(-11, -4);
    ctx.lineTo(-4, -4);
    ctx.lineTo(-4, -16);
    ctx.lineTo(4, -16);
    ctx.lineTo(4, -4);
    ctx.lineTo(11, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 207, 63, .9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(guide.x, guide.y, 22, 0, Math.PI * 2);
    ctx.stroke();
    if (guide.hand) {
      ctx.save();
      ctx.translate(guide.x + 16, guide.y - 52 + bob);
      ctx.fillStyle = '#ffe08a';
      ctx.strokeStyle = '#241433';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 8, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-3, -14, 6, 16);
      ctx.strokeRect(-3, -14, 6, 16);
      ctx.restore();
    }
    if (guide.trail && guide.fromX != null) {
      const steps = 6;
      for (let i = 1; i <= steps; i++) {
        const u = i / (steps + 1);
        const x = guide.fromX + (guide.x - guide.fromX) * u;
        const y = guide.fromY + (guide.y - guide.fromY) * u;
        const alpha = calm ? 0.45 : 0.32 + 0.18 * Math.sin(t * 1.2 + i);
        ctx.fillStyle = `rgba(255, 214, 120, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(x, y, 7, 4, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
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
