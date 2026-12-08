import test from 'node:test';
import assert from 'node:assert/strict';
import { applyOutcome, missResponse, createSkill, rung, maxLevel, packCount, countSlots, recordAnswer, createSkills } from './difficulty.js';

test('three successes in a row step the level up and reset the streak', () => {
  let s = createSkill();
  s = applyOutcome(s, true, 3).state;
  s = applyOutcome(s, true, 3).state;
  const r = applyOutcome(s, true, 3);
  assert.equal(r.change, 'up');
  assert.equal(r.state.level, 1);
  assert.equal(r.state.streak, 0);
  assert.equal(r.state.misses, 0);
});

test('a success before three does not change level', () => {
  const r = applyOutcome(createSkill(), true, 3);
  assert.equal(r.change, 'same');
  assert.equal(r.state.level, 0);
  assert.equal(r.state.streak, 1);
});

test('level never passes the top rung', () => {
  let s = { level: 2, streak: 2, misses: 0 };
  const r = applyOutcome(s, true, 2);
  assert.equal(r.change, 'same');
  assert.equal(r.state.level, 2);
});

test('one miss does not step back', () => {
  const r = applyOutcome({ level: 1, streak: 2, misses: 0 }, false, 3);
  assert.equal(r.change, 'same');
  assert.equal(r.state.level, 1);
  assert.equal(r.state.misses, 1);
  assert.equal(r.state.streak, 0);
});

test('two misses step back quietly and clear the miss count', () => {
  let s = { level: 2, streak: 0, misses: 1 };
  const r = applyOutcome(s, false, 3);
  assert.equal(r.change, 'down');
  assert.equal(r.state.level, 1);
  assert.equal(r.state.misses, 0);
});

test('misses at the first rung stay on that rung', () => {
  let s = createSkill();
  s = applyOutcome(s, false, 3).state;
  const r = applyOutcome(s, false, 3);
  assert.equal(r.change, 'same');
  assert.equal(r.state.level, 0);
});

test('a correct answer after a miss clears misses and can still build a streak', () => {
  let s = applyOutcome(createSkill(), false, 3).state;
  s = applyOutcome(s, true, 3).state;
  assert.equal(s.misses, 0);
  assert.equal(s.streak, 1);
});

test('first miss hints and the second miss reveals', () => {
  assert.equal(missResponse(1), 'hint');
  assert.equal(missResponse(2), 'reveal');
  assert.equal(missResponse(3), 'reveal');
});

test('counting starts just above 10 and adding starts at one plus one', () => {
  assert.equal(rung('counting', 0).n, 12);
  assert.equal(rung('counting', 1).n, 15);
  assert.equal(rung('counting', 2).n, 20);
  assert.equal(rung('adding', 0).a, 1);
  assert.equal(rung('adding', 0).b, 1);
  assert.equal(maxLevel('counting'), 2);
});

test('recordAnswer stores the new skill snapshot', () => {
  const skills = createSkills();
  const a = recordAnswer(skills, 'counting', true);
  assert.equal(a.skills.counting.streak, 1);
  assert.equal(skills.counting.streak, 0);
  const b = recordAnswer(a.skills, 'counting', false);
  assert.equal(b.response, 'hint');
  assert.equal(b.skills.counting.misses, 1);
});

test('packCount prefers one object per tap when they fit', () => {
  assert.deepEqual(packCount(5, 8), [1, 1, 1, 1, 1]);
});

test('packCount groups when there are more objects than slots', () => {
  const g = packCount(12, 4);
  assert.equal(g.length, 4);
  assert.equal(g.reduce((a, b) => a + b, 0), 12);
  assert.ok(g.every((n) => n >= 1));
});

test('count slots follow the tray size at a 64px-or-larger cell', () => {
  assert.equal(countSlots(280, 200, 68), 4 * 2);
  assert.equal(countSlots(40, 40, 68), 1);
});
