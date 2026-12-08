import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutCast, placeProps, occlusionList, rectInside, boxesOverlap, STAGE_SIZES, torsoPoint } from './layout.js';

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

test('player spawn slot is inside the stage on the cave', () => {
  for (const stage of STAGE_SIZES) {
    const { slots } = layoutCast(5, stage.w, stage.h);
    const player = slots[0];
    assert.ok(rectInside(player, stage.w, stage.h, 0));
    assert.ok(player.w >= 64 && player.h >= 64);
  }
});
