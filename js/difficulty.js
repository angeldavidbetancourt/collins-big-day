/** Adaptive per-skill levels. Local only. No timers, no fail state. */

export const SKILLS = ['counting', 'adding', 'letters', 'sounds', 'words'];

/** Counting starts just past 10. Newer skills start on a gentle first rung. */
export const LADDERS = {
  counting: [
    { n: 12, label: 'to 12' },
    { n: 15, label: 'to 15' },
    { n: 20, label: 'to 20' },
  ],
  adding: [
    { a: 1, b: 1, label: '1 + 1' },
    { a: 2, b: 1, label: '2 + 1' },
    { a: 3, b: 2, label: '3 + 2' },
    { a: 4, b: 3, label: '4 + 3' },
  ],
  letters: [
    { focus: 'A', options: ['A', 'M', 'S'], label: 'A for apple' },
    { focus: 'M', options: ['A', 'M', 'S', 'T'], label: 'four letters' },
    { focus: 'D', options: ['D', 'A', 'H', 'M'], label: 'D for dog' },
    { focus: 'T', options: ['M', 'S', 'T', 'P', 'B'], label: 'five letters' },
    { focus: 'E', options: ['E', 'F', 'H', 'A'], label: 'E for egg' },
    { focus: 'F', options: ['F', 'D', 'E', 'H'], label: 'F for fish' },
    { focus: 'H', options: ['H', 'A', 'F', 'E'], label: 'H for hat' },
  ],
  sounds: [
    { focus: 'M', phrase: 'ph_m', options: ['M', 'S', 'A'], label: 'mmm' },
    { focus: 'S', phrase: 'ph_s', options: ['M', 'S', 'T', 'A'], label: 'sss' },
    { focus: 'A', phrase: 'ph_a', options: ['A', 'M', 'S', 'P'], label: 'a' },
  ],
  words: [
    { focus: 'school', line: 'c_schoolw', options: ['school', 'bus', 'tree'], label: 'school' },
    { focus: 'bus', line: 'w_bus', options: ['bus', 'sun', 'cat', 'map'], label: 'bus' },
    { focus: 'sun', line: 'w_sun', options: ['sun', 'cat', 'bus', 'map', 'pot'], label: 'sun' },
  ],
};

export function createSkill() {
  return { level: 0, streak: 0, misses: 0 };
}

export function createSkills() {
  return Object.fromEntries(SKILLS.map((s) => [s, createSkill()]));
}

export function maxLevel(skill) {
  return LADDERS[skill].length - 1;
}

export function rung(skill, level) {
  const ladder = LADDERS[skill];
  const i = Math.max(0, Math.min(level | 0, ladder.length - 1));
  return ladder[i];
}

/**
 * 3 successes in a row step up. 2 misses step back. Never below 0 or above max.
 * A correct answer clears the miss streak. A miss clears the success streak.
 */
export function applyOutcome(skillState, correct, max) {
  const s = {
    level: skillState.level | 0,
    streak: skillState.streak | 0,
    misses: skillState.misses | 0,
  };
  if (correct) {
    s.misses = 0;
    s.streak += 1;
    if (s.streak >= 3 && s.level < max) {
      s.level += 1;
      s.streak = 0;
      return { state: s, change: 'up' };
    }
    return { state: s, change: 'same' };
  }
  s.streak = 0;
  s.misses += 1;
  if (s.misses >= 2 && s.level > 0) {
    s.level -= 1;
    s.misses = 0;
    return { state: s, change: 'down' };
  }
  return { state: s, change: 'same' };
}

/** missesSoFar counts this miss. First miss hints. Second reveals and moves on. */
export function missResponse(missesSoFar) {
  return missesSoFar >= 2 ? 'reveal' : 'hint';
}

export function recordAnswer(skills, skill, correct) {
  const cur = skills[skill] || createSkill();
  const result = applyOutcome(cur, correct, maxLevel(skill));
  return {
    skills: { ...skills, [skill]: result.state },
    change: result.change,
    response: correct ? 'ok' : missResponse(correct ? 0 : (cur.misses + 1)),
  };
}

/** Split n into tappable groups that fit on screen. Prefer one-by-one. */
export function packCount(n, maxSlots) {
  const slots = Math.max(1, maxSlots | 0);
  const total = Math.max(1, n | 0);
  if (total <= slots) return Array.from({ length: total }, () => 1);
  const base = Math.floor(total / slots);
  const rem = total % slots;
  const out = [];
  for (let i = 0; i < slots; i++) out.push(base + (i < rem ? 1 : 0));
  return out.filter((x) => x > 0);
}

export function countSlots(trayW, trayH, cell = 68) {
  const cols = Math.max(1, Math.floor(trayW / cell));
  const rows = Math.max(1, Math.floor(trayH / cell));
  return cols * rows;
}

export const ONES = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];

export function numberLine(n) {
  const word = ONES[n] || String(n);
  return { id: 'n' + n, text: word + '.' };
}
