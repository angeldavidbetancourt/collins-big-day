import { createSkills } from './difficulty.js';

export const KEY = 'collins-big-day-v2';

export function freshState() {
  return {
    v: 2,
    sound: true,
    voice: 1,
    music: 0.5,
    effects: 0.35,
    calm: false,
    skills: createSkills(),
    stickers: [],
    placed: [],
    heard: [],
    visited: [],
    plays: 0,
    lastArea: 'home',
  };
}

export function loadState() {
  const base = freshState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const j = JSON.parse(raw);
    if (!j || typeof j !== 'object') return base;
    base.sound = j.sound !== false;
    base.voice = clampUnit(j.voice, 1);
    base.music = clampUnit(j.music, 0.5);
    base.effects = clampUnit(j.effects, 0.35);
    base.calm = j.calm === true;
    base.visited = Array.isArray(j.visited) ? j.visited.filter((id) => typeof id === 'string').slice(0, 8) : [];
    base.plays = clampInt(j.plays, 0, 9999);
    base.stickers = Array.isArray(j.stickers) ? j.stickers.slice(0, 40) : [];
    base.placed = Array.isArray(j.placed) ? j.placed.slice(0, 40) : [];
    base.heard = Array.isArray(j.heard) ? j.heard.slice(0, 80) : [];
    base.lastArea = typeof j.lastArea === 'string' ? j.lastArea : 'home';
    if (j.skills && typeof j.skills === 'object') {
      for (const k of Object.keys(base.skills)) {
        const s = j.skills[k];
        if (!s) continue;
        base.skills[k] = {
          level: clampInt(s.level, 0, 6),
          streak: clampInt(s.streak, 0, 6),
          misses: clampInt(s.misses, 0, 6),
        };
      }
    }
  } catch (e) { /* ignore broken storage */ }
  return base;
}

function clampUnit(n, fallback) {
  const x = Number(n);
  if (!Number.isFinite(x)) return fallback;
  if (x < 0) return 0;
  if (x > 1) return 1;
  return x;
}

function clampInt(n, a, b) {
  n = n | 0;
  if (n < a) return a;
  if (n > b) return b;
  return n;
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) { /* private mode */ }
}

export function resetState() {
  const next = freshState();
  try {
    localStorage.removeItem(KEY);
    localStorage.removeItem('collins-big-day-3d-1');
  } catch (e) { /* ignore */ }
  saveState(next);
  return next;
}
