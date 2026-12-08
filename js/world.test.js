import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAPS, findPath, isBlocked, marker, metricsFor, planParty, spriteBlocked, swimShape, swimSnug, tileChar } from './world.js';
import { rememberVisuals } from './kit.js';
import { boxesOverlap } from './layout.js';

rememberVisuals(JSON.parse(readFileSync(new URL('../assets/art/world/manifest.json', import.meta.url), 'utf8')).assets);

const SIZES = [
  [390, 620],
  [390, 480],
  [844, 180],
  [844, 210],
  [820, 900],
  [1180, 520],
  [1024, 1000],
  [1180, 700],
];
const COUNTS = { home: 3, bus: 3, school: 5, cave: 5, meadow: 4, play: 4, night: 2 };

test('maps are rectangular and markers sit on the right tiles', () => {
  for (const [area, map] of Object.entries(MAPS)) {
    const width = map.rows[0].length;
    for (const row of map.rows) assert.equal(row.length, width, area);
  }
  const door = marker('home', 'door');
  assert.equal(tileChar('home', door.c, door.r), 'D');
  const road = marker('home', 'road');
  assert.equal(tileChar('home', road.c, road.r), '=');
  const line = marker('home', 'line');
  assert.equal(tileChar('home', line.c, line.r), 'L');
  const bus = marker('home', 'bus');
  assert.equal(tileChar('home', bus.c, bus.r), 'b');
  assert.equal(isBlocked('home', door.c, door.r, { doorOpen: false }), true);
  assert.equal(isBlocked('home', door.c, door.r, { doorOpen: true }), false);
});

test('the closed door blocks the path out, and the open door lets her through', () => {
  const m = metricsFor('home', 390, 620);
  const wake = marker('home', 'wake');
  const out = marker('home', 'out');
  const from = { x: (wake.c + 0.5) * m.tile, y: (wake.r + 0.5) * m.tile };
  const to = { x: (out.c + 0.5) * m.tile, y: (out.r + 0.5) * m.tile };
  const shut = findPath('home', from.x, from.y, to.x, to.y, m.tile, { doorOpen: false });
  const open = findPath('home', from.x, from.y, to.x, to.y, m.tile, { doorOpen: true });
  assert.equal(shut.length, 0);
  assert.ok(open.length > 2);
});

test('the dolphin swims in a pool that stays on screen', () => {
  const sizes = [[390, 620], [390, 844], [844, 390], [820, 1180], [1180, 820], [1024, 1366]];
  const problems = [];
  for (const [vw, vh] of sizes) {
    const plan = planParty('cave', 5, vw, vh);
    const d = plan.actors[1];
    const tile = plan.metrics.tile;
    const shape = swimShape(tile, swimSnug(vw, vh));
    const cy = d.wy - shape.lift;
    const left = d.wx - shape.rx - plan.cam.x;
    const right = d.wx + shape.rx - plan.cam.x;
    const top = cy - shape.ry - plan.cam.y;
    const bot = cy + shape.ry - plan.cam.y;
    if (left < -1 || top < -1 || right > vw + 1 || bot > vh + 1) {
      problems.push(`${vw}x${vh} pool ${Math.round(left)},${Math.round(top)} ${Math.round(right)},${Math.round(bot)}`);
    }
    if (isBlocked('cave', d.col, d.row, { doorOpen: true })) problems.push(`${vw}x${vh} dolphin blocked`);
    if (swimSnug(vw, vh)) problems.push(`${vw}x${vh} used the small pool`);
  }
  assert.deepEqual(problems, []);
});

test('standing spots stay clear of tall prop sprites', () => {
  const problems = [];
  for (const [area, n] of Object.entries(COUNTS)) {
    for (const [vw, vh] of SIZES) {
      const plan = planParty(area, n, vw, vh);
      plan.actors.forEach((a, i) => {
        const hit = spriteBlocked(area, a.wx, a.wy, plan.metrics.tile);
        if (hit) problems.push(`${area} ${vw}x${vh} #${i} under ${hit.name} at ${a.col},${a.row}`);
      });
    }
  }
  assert.deepEqual(problems, []);
});

test('every cast fits on stage, uncrossed, on walkable ground', () => {
  const problems = [];
  for (const [area, n] of Object.entries(COUNTS)) {
    for (const [vw, vh] of SIZES) {
      const plan = planParty(area, n, vw, vh);
      for (const a of plan.actors) {
        const left = a.sx - a.w / 2;
        const top = a.sy - a.h;
        if (left < -1 || top < -1 || a.sx + a.w / 2 > vw + 1 || a.sy > vh + 1) {
          problems.push(`${area} ${vw}x${vh} off ${a.col},${a.row} ${a.ch}`);
        }
        if (isBlocked(area, a.col, a.row, { doorOpen: true })) {
          problems.push(`${area} ${vw}x${vh} blocked ${a.col},${a.row} ${a.ch}`);
        }
      }
      for (let i = 0; i < plan.actors.length; i++) {
        for (let j = i + 1; j < plan.actors.length; j++) {
          const A = plan.actors[i];
          const B = plan.actors[j];
          if (boxesOverlap({ x: A.sx, y: A.sy, w: A.w, h: A.h }, { x: B.sx, y: B.sy, w: B.w, h: B.h })) {
            problems.push(`${area} ${vw}x${vh} overlap`);
          }
        }
      }
    }
  }
  assert.deepEqual(problems, []);
});
