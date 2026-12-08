import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutCast, placeProps, placeFinds, occlusionList, rectInside, boxesOverlap, STAGE_SIZES, torsoPoint } from './layout.js';

const AREAS = ['home', 'school', 'cave', 'meadow', 'play', 'night'];

test('cast fits every supported stage with 64px sprites inside the screen', () => {
  for (const stage of STAGE_SIZES) {
    for (const n of [1, 3, 4, 5]) {
      const { sprite, slots } = layoutCast(n, stage.w, stage.h);
      assert.ok(sprite >= 64, `${stage.name} n=${n} sprite ${sprite}`);
      assert.equal(slots.length, n);
      for (const s of slots) {
        assert.ok(rectInside(s, stage.w, stage.h, 0), `${stage.name} slot outside ${JSON.stringify(s)}`);
      }
      for (let i = 0; i < slots.length; i++) {
        for (let j = i + 1; j < slots.length; j++) {
          assert.equal(boxesOverlap(slots[i], slots[j]), false, `${stage.name} overlap ${i} ${j}`);
        }
      }
    }
  }
});

test('cave pillars and other props never cover a character torso', () => {
  for (const stage of STAGE_SIZES) {
    for (const area of AREAS) {
      const { slots } = layoutCast(area === 'cave' ? 5 : 4, stage.w, stage.h);
      const named = slots.map((s, i) => ({ ...s, id: area + '-' + i }));
      const props = placeProps(area, stage.w, stage.h, named);
      const hits = occlusionList(named, props);
      assert.deepEqual(hits, [], `${area} ${stage.name} ${JSON.stringify(hits)}`);
      for (const p of props) {
        assert.ok(p.y + p.h <= Math.min(...named.map((s) => s.y - s.h)) + 0.6);
        for (const s of named) {
          const t = torsoPoint(s);
          assert.ok(!(t.x >= p.x && t.x <= p.x + p.w && t.y >= p.y && t.y <= p.y + p.h));
        }
      }
    }
  }
});

test('finds stay on screen and off the cast', () => {
  const areas = ['home', 'bus', 'school', 'cave', 'meadow', 'play', 'night'];
  const counts = { home: 3, bus: 3, school: 4, cave: 5, meadow: 4, play: 4, night: 2 };
  for (const stage of STAGE_SIZES) {
    for (const area of areas) {
      const { slots } = layoutCast(counts[area], stage.w, stage.h);
      const finds = placeFinds(area, stage.w, stage.h, slots);
      for (const f of finds) {
        assert.ok(f.w >= 64 && f.h >= 64, `${area} ${stage.name} ${f.id}`);
        assert.ok(f.x >= 0 && f.y >= 0 && f.x + f.w <= stage.w && f.y + f.h <= stage.h, `${area} ${f.id} off`);
        for (const s of slots) {
          const body = { x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h };
          const hit = f.x < body.x + body.w && f.x + f.w > body.x && f.y < body.y + body.h && f.y + f.h > body.y;
          assert.equal(hit, false, `${area} ${stage.name} ${f.id} covers a friend`);
        }
      }
    }
  }
});

test('player spawn slot is inside the stage on the cave', () => {
  for (const stage of STAGE_SIZES) {
    const { slots } = layoutCast(5, stage.w, stage.h);
    const player = slots[0];
    assert.ok(rectInside(player, stage.w, stage.h, 0));
    assert.ok(player.w >= 64 && player.h >= 64);
  }
});
