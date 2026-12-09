import { DAYS, FEELINGS, LINES, NUM_IDS, SCRIPTS, WORD_LINES, lineText } from './phrases.js';
import { countSlots, packCount, recordAnswer, rung } from './difficulty.js';
import { boxesOverlap, layoutCast, occlusionList, placeFinds, placeProps, rectInside, torsoPoint } from './layout.js';
import { loadState, resetState, saveState } from './state.js';
import * as audio from './audio.js';
import { butterfly, busCowSpot, drawBackground, drawCharacter, drawLoosePack, drawProp, drawPropPicture, drawWorldFind, nightMoonSpot, setSchoolPackImage, setSprite } from './art.js';
import {
  critterSpots, drawSwimPool, drawWorld, feetBlocked, findPath, followCam, hasWorld, marker, metricsFor,
  planParty, propSpots, screenToWorld, slide,
} from './world.js';
import { loadKitArea, loadKitCharacters } from './kit.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const view = $('view');
const ctx = view.getContext('2d');
const hotspots = $('hotspots');
const choices = $('choices');
const caption = $('caption');
const countLayer = $('count-layer');
const shellTray = $('shell-tray');
const countPortrait = $('count-portrait');
const fast = new URLSearchParams(location.search).has('fast');
audio.setFast(fast);

let paused = false;
let inBreakVoice = false;
let breakGen = 0;
const pauseWaiters = [];
function waitIfPaused() {
  if (!paused || inBreakVoice) return Promise.resolve();
  return new Promise((resolve) => pauseWaiters.push(resolve));
}
function releasePause() {
  paused = false;
  inBreakVoice = false;
  const list = pauseWaiters.splice(0);
  list.forEach((fn) => fn());
}
const DAY_SAY = {
  home: 'day_home_m', bus: 'day_bus', school: 'day_school', cave: 'day_cave',
  meadow: 'day_meadow', play: 'day_play', night: 'day_night',
};
const NEXT_LINE = {
  bus: 'next_bus', school: 'next_school', cave: 'next_cave',
  meadow: 'next_meadow', play: 'next_play', night: 'next_night',
};
const DAY_ICON = {
  home: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 16 L16 6 L26 16 V26 H6Z" fill="#f4d7a1" stroke="#241433" stroke-width="2"/></svg>',
  bus: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="8" width="24" height="14" rx="3" fill="#ffd45a" stroke="#241433" stroke-width="2"/><circle cx="10" cy="24" r="2" fill="#241433"/><circle cx="22" cy="24" r="2" fill="#241433"/></svg>',
  school: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 14 L16 6 L28 14 V26 H4Z" fill="#f4e2b0" stroke="#241433" stroke-width="2"/><rect x="13" y="18" width="6" height="8" fill="#8a5a3c"/></svg>',
  cave: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 24 Q16 6 24 24" fill="none" stroke="#1a7a8c" stroke-width="3"/><circle cx="16" cy="20" r="3" fill="#f4d7a1" stroke="#241433"/></svg>',
  meadow: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 22 A10 10 0 0 1 26 22" fill="none" stroke="#e25b4a" stroke-width="2"/><path d="M8 22 A8 8 0 0 1 24 22" fill="none" stroke="#2f8f4e" stroke-width="2"/></svg>',
  play: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 6 V26 M24 6 V26 M8 8 H24" fill="none" stroke="#241433" stroke-width="2"/><rect x="12" y="16" width="8" height="3" fill="#e25b4a"/></svg>',
  night: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M18 6 A10 10 0 1 0 26 18 A8 8 0 0 1 18 6Z" fill="#f4f0c8" stroke="#241433" stroke-width="2"/></svg>',
};

const CAST = {
  home: [['collins', 'collins'], ['zebra', 'zebra'], ['mia', 'mia']],
  bus: [['collins', 'collins'], ['driver', 'driver'], ['unicorn', 'unicorn']],
  school: [['collins', 'collins'], ['unicorn', 'unicorn'], ['mia', 'mia'], ['sam', 'sam'], ['teacher', 'teacher']],
  cave: [['collins', 'collins'], ['dolphin', 'dolphin'], ['elephant', 'elephant'], ['unicorn', 'unicorn'], ['lion', 'lion']],
  meadow: [['collins', 'collins'], ['zebra', 'zebra'], ['jo', 'jo'], ['rio', 'rio']],
  play: [['collins', 'collins'], ['mia', 'mia'], ['sam', 'sam'], ['jo', 'jo']],
  night: [['collins', 'collins'], ['zebra', 'zebra']],
};
const NAMES = {
  collins: 'Collins', zebra: 'Zebra', unicorn: 'Unicorn', dolphin: 'Dolphin', elephant: 'Elephant',
  lion: 'Lion', driver: 'Bus driver', mia: 'Mia', sam: 'Sam', jo: 'Jo', rio: 'Rio', teacher: 'Teacher', mermaid: 'Mermaid',
};
const ADD = [
  { q: 'e_sum_2', say: 'c_two', sum: 2 },
  { q: 'e_sum_3', say: 'c_three', sum: 3 },
  { q: 'e_sum_32', say: 'c_five', sum: 5 },
  { q: 'e_sum_43', say: 'c_seven', sum: 7 },
];

let state = loadState();
let area = 'home';
let mode = 'title';
let actors = [];
const away = new Set();
let morning = null;
let wearingPack = false;
let guideSpot = null;
let extraGoals = [];
let seatShift = false;
let worldOn = false;
let cameraMode = 'fit';
const cam = { x: 0, y: 0 };
let route = [];
let walkLocked = false;
let fromOpening = false;
let props = [];
let finds = [];
let activeEpoch = 0;
let currentDemo = null;
let demoing = false;
let joy = { dx: 0, dy: 0, pid: null };
let walk = null;
let safetyAt = 0;
let reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let breathTimer = 0;
let missNote = '';

const params = { t: 0 };
function reducedMotion() { return reduce; }

function save() { saveState(state); }
let swReloadPending = false;

function setMode(m) {
  mode = m;
  document.body.dataset.mode = m;
  document.body.dataset.area = area;
  document.body.dataset.miss = missNote;
  if (swReloadPending && m === 'title') {
    swReloadPending = false;
    location.reload();
  }
}

function sleep(ms) {
  return waitIfPaused().then(() => new Promise((res) => setTimeout(res, fast ? Math.min(30, ms) : ms)));
}

function clearWaits() {
  document.querySelectorAll('[data-wait]').forEach((el) => el.removeAttribute('data-wait'));
}

async function say(id, speaker) {
  await waitIfPaused();
  caption.textContent = lineText(id);
  const log = (window.__lineLog = window.__lineLog || []);
  log.push(id);
  if (log.length > 80) log.shift();
  if (SCRIPTS.some((s) => s.id === id) && !state.heard.includes(id)) {
    state.heard.push(id);
    save();
  }
  await audio.speak(id, speaker || (LINES[id] && LINES[id].speaker));
}

function setDemo(fn) {
  currentDemo = fn || null;
  const b = $('btn-activity-show');
  if (b) b.hidden = !currentDemo;
}

function armStep(id) {
  setDemo(async () => {
    await say(id);
    const g = currentGuide();
    if (g) {
      g.hand = true;
      g.trail = true;
    }
  });
}

function motionMs() {
  return (reducedMotion() || state.calm || fast) ? 0 : 600;
}

async function showChange(apply) {
  const ms = motionMs();
  if (!ms) { apply(1); return; }
  const t0 = performance.now();
  await new Promise((resolve) => {
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / ms);
      apply(p);
      if (p < 1) requestAnimationFrame(tick);
      else resolve();
    };
    tick();
  });
}

function openMore(on) {
  const row = $('more-row');
  const btn = $('btn-more');
  if (!row || !btn) return;
  row.hidden = !on;
  btn.setAttribute('aria-expanded', on ? 'true' : 'false');
}

async function runDemo() {
  if (!currentDemo || demoing) return;
  demoing = true;
  try { await currentDemo(); } finally { demoing = false; }
}

function celebrate(id, sticker) {
  const el = $('praise');
  el.hidden = false;
  el.textContent = lineText(id);
  if (sticker && !state.stickers.includes(sticker)) {
    state.stickers.push(sticker);
    save();
  }
  if (!state.calm && !reduce) {
    const kid = actor('collins');
    if (kid) {
      kid.oy -= 10;
      setTimeout(() => { kid.oy += 10; }, fast ? 20 : 320);
    }
    el.classList.add('spark');
  }
  audio.chime();
  clearTimeout(celebrate.t);
  celebrate.t = setTimeout(() => { el.hidden = true; el.classList.remove('spark'); }, fast ? 80 : 1600);
}

function actor(id) { return actors.find((a) => a.id === id); }

function glow(id, on) {
  const a = actor(id);
  if (a) a.glow = on;
}

function buildDaypath(peek) {
  const nav = $('daypath');
  nav.innerHTML = '';
  for (const d of DAYS) {
    const b = document.createElement('button');
    b.type = 'button';
    const here = d.id === area && mode !== 'title';
    const done = state.visited.includes(d.id) && !here;
    b.className = 'day' + (here ? ' on' : '') + (done ? ' done' : '') + (d.id === peek ? ' next' : '');
    b.dataset.hit = '';
    b.dataset.hitId = 'day-' + d.id;
    b.setAttribute('aria-label', lineText(DAY_SAY[d.id]) || d.label);
    b.innerHTML = `${DAY_ICON[d.id] || ''}<span>${d.label}</span>`;
    b.addEventListener('click', () => jumpTo(d.id));
    nav.appendChild(b);
  }
}

function jumpTo(next) {
  const line = DAY_SAY[next];
  say(line).then(async () => {
    if (paused) return;
    const main = $('main');
    main.classList.add('fade');
    await sleep(fast ? 40 : 650);
    enter(next);
    main.classList.remove('fade');
  });
}

const SCENIC = {
  home: [[0.34, 0.84], [0.5, 0.68], [0.66, 0.8]],
  bus: [[0.38, 0.82], [0.5, 0.7], [0.62, 0.8]],
  school: [[0.22, 0.82], [0.4, 0.66], [0.58, 0.82], [0.76, 0.68]],
  cave: [[0.16, 0.84], [0.34, 0.66], [0.5, 0.82], [0.66, 0.64], [0.84, 0.78]],
  meadow: [[0.22, 0.82], [0.4, 0.66], [0.58, 0.82], [0.76, 0.7]],
  play: [[0.2, 0.84], [0.4, 0.66], [0.58, 0.82], [0.78, 0.7]],
  night: [[0.24, 0.94], [0.68, 0.84]],
};

function scenicSlots(count, lay, w, h) {
  const spec = SCENIC[area];
  if (!spec || h < 430 || spec.length < count) return lay.slots;
  const sprite = lay.sprite;
  const slots = [];
  for (let i = 0; i < count; i++) {
    let x = spec[i][0] * w;
    let y = spec[i][1] * h;
    x = Math.max(sprite / 2 + 4, Math.min(w - sprite / 2 - 4, x));
    y = Math.max(sprite + 4, Math.min(h - 6, y));
    slots.push({ x, y, w: sprite, h: sprite, i });
  }
  for (let i = 0; i < slots.length; i++) {
    if (!rectInside(slots[i], w, h, 0)) return lay.slots;
    for (let j = i + 1; j < slots.length; j++) {
      if (boxesOverlap(slots[i], slots[j])) return lay.slots;
    }
  }
  return slots;
}

function worldFlags() {
  return {
    doorOpen: area !== 'home' || !morning || !!morning.doorOpen,
    doorAmt: morning ? morning.doorAmt || 0 : 0,
    doorOpenBus: !!(morning && morning.doorOpenBus),
    guide: (() => {
      const g = (morning && morning.guide) || guideSpot;
      return g ? { x: g.x, y: g.y } : null;
    })(),
    carX: morning ? morning.carX : null,
    busX: morning ? morning.busX : null,
    puppy: area === 'meadow' && away.has('rio'),
    sparkles: morning ? morning.sparkles : null,
  };
}

function worldMetrics() {
  return metricsFor(area, stage.clientWidth || 300, stage.clientHeight || 200);
}

function rememberParks() {
  const w = stage.clientWidth || 300;
  const h = stage.clientHeight || 200;
  for (const a of actors) {
    const s = footSlot(a);
    const left = s.x - s.w / 2;
    const top = s.y - s.h;
    if (left >= -1 && top >= -1 && left + s.w <= w + 1 && s.y <= h + 1) {
      a.park = { x: s.x, y: s.y, w: s.w, h: s.h };
    }
  }
}

let frameMoon = false;
let gift = null;

function clampCam(x, y, m) {
  const minX = m.mapW <= m.vw ? (m.mapW - m.vw) / 2 : 0;
  const maxX = m.mapW <= m.vw ? minX : m.mapW - m.vw;
  const minY = m.mapH <= m.vh ? (m.mapH - m.vh) / 2 : 0;
  const maxY = m.mapH <= m.vh ? minY : m.mapH - m.vh;
  return {
    x: Math.max(minX, Math.min(maxX, x)),
    y: Math.max(minY, Math.min(maxY, y)),
  };
}

const MOON_ZOOM = 0.72;

function moonZoomOn(m) {
  return frameMoon && m.vh < 520;
}

function choiceLiftOn() {
  return worldMetrics().vh < 520 && choices && choices.childElementCount > 0 && !frameMoon;
}

function worldToScreen(wx, wy) {
  const m = worldMetrics();
  let sx = wx - cam.x;
  let sy = wy - cam.y;
  if (moonZoomOn(m)) {
    const ox = m.vw * 0.5;
    const oy = m.vh * 0.42;
    sx = ox + (sx - ox) * MOON_ZOOM;
    sy = oy + (sy - oy) * MOON_ZOOM;
  }
  if (choiceLiftOn()) sy -= 64;
  return { x: sx, y: sy };
}

/** On a short landscape, shrink the view so Collins and the moon share the middle. */
function moonFrame(a, g, m) {
  const focusX = (a.wx + g.x) / 2;
  const top = Math.min(g.y, a.wy - a.h);
  const focusY = top * 0.78 + a.wy * 0.22;
  return clampCam(focusX - m.vw * 0.5, focusY - m.vh * 0.4, m);
}

function fitCam(x, y, m) {
  const minX = m.mapW <= m.vw ? (m.mapW - m.vw) / 2 : 0;
  const maxX = m.mapW <= m.vw ? minX : m.mapW - m.vw;
  const minY = m.mapH <= m.vh ? (m.mapH - m.vh) / 2 : 0;
  const maxY = m.mapH <= m.vh ? minY : m.mapH - m.vh;
  return {
    x: Math.max(minX, Math.min(maxX, x - m.vw / 2)),
    y: Math.max(minY, Math.min(maxY, y - m.vh / 2)),
  };
}

function updateCamera() {
  if (!worldOn) return;
  const m = worldMetrics();
  if (cameraMode === 'arrival') {
    const stop = marker('home', 'bus');
    if (stop) {
      const footX = (stop.c + 0.5) * m.tile + ((morning && morning.busX) || 0) - m.tile * 3.75;
      const cx = footX;
      const cy = (stop.r + (m.vh < 520 ? 2.2 : 1.55)) * m.tile;
      const next = fitCam(cx, cy, m);
      cam.x = next.x;
      cam.y = next.y;
      return;
    }
  }
  if (cameraMode === 'follow') {
    const a = actor('collins');
    if (!a) return;
    const g = (morning && morning.guide) || guideSpot;
    const stepsOpen = $('steps') && !$('steps').hidden;
    const choiceOpen = choices && choices.childElementCount > 0;
    const extra = m.vh < 520 ? (choiceOpen ? 72 : (stepsOpen ? 58 : 0)) : 0;
    const next = frameMoon && m.vh < 520 && g
      ? moonFrame(a, g, m)
      : followCam(a.wx, a.wy, a.w, a.h, m, g ? { x: g.x, y: g.y } : null, a.look, extra);
    const snap = reducedMotion() || state.calm || fast;
    if (snap) {
      cam.x = next.x;
      cam.y = next.y;
    } else {
      cam.x += (next.x - cam.x) * 0.18;
      cam.y += (next.y - cam.y) * 0.18;
      const left = a.wx - a.w / 2 - cam.x;
      const top = a.wy - a.h - cam.y;
      const right = a.wx + a.w / 2 - cam.x;
      const bot = a.wy - cam.y;
      if (left < 6 || top < 6 || right > m.vw - 6 || bot > m.vh - 6) {
        cam.x = next.x;
        cam.y = next.y;
      }
    }
  }
  rememberParks();
}

function layoutWorld() {
  worldOn = true;
  const w = stage.clientWidth || 300;
  const h = stage.clientHeight || 200;
  const cast = CAST[area] || CAST.home;
  const prev = actors;
  const plan = planParty(area, cast.length, w, h);
  const keep = cameraMode === 'follow' && prev.length === cast.length && prev.every((a, i) => a.id === cast[i][0] && a.wx != null);
  actors = cast.map(([id, kind], i) => {
    const old = prev.find((a) => a.id === id);
    const p = plan.actors[i];
    return {
      id, kind,
      wx: seatShift && id === 'unicorn' ? worldMetrics().tile * 6.15 : (keep && old ? old.wx : p.wx),
      wy: seatShift && id === 'unicorn' ? worldMetrics().tile * 7.85 : (keep && old ? old.wy : p.wy),
      w: p.w, h: p.h,
      baseX: p.sx, baseY: p.sy, ox: 0, oy: 0,
      dir: old && old.dir ? old.dir : 1,
      facing: old && old.facing ? old.facing : (area === 'bus' && id === 'unicorn' ? 'right' : 'front'),
      seated: area === 'bus' && (id === 'unicorn' || (old && old.seated) || (seatShift && id === 'unicorn')),
      step: 0,
      look: old && old.look ? old.look : { x: 0, y: 0 },
      mood: old ? old.mood : 'happy',
      glow: false,
      hold: old ? old.hold : null,
      holdN: old ? old.holdN || 0 : 0,
      away: away.has(id),
      park: old ? old.park : null,
    };
  });
  if (!keep) {
    cam.x = plan.cam.x;
    cam.y = plan.cam.y;
    cameraMode = 'fit';
  }
  props = [];
  finds = [];
  placeHotspots();
  updateCamera();
}

function layout() {
  if (hasWorld(area) && mode !== 'shells') {
    layoutWorld();
    return;
  }
  worldOn = false;
  const w = stage.clientWidth || 300;
  const h = stage.clientHeight || 200;
  const cast = CAST[area] || CAST.home;
  const lay = layoutCast(cast.length, w, h);
  const placed = scenicSlots(cast.length, lay, w, h);
  const next = [];
  cast.forEach(([id, kind], i) => {
    const sl = placed[i];
    const prev = actors.find((a) => a.id === id);
    next.push({
      id, kind,
      baseX: sl.x, baseY: sl.y, w: sl.w, h: sl.h,
      ox: prev ? prev.ox : 0,
      oy: prev ? prev.oy : 0,
      dir: prev && prev.dir ? prev.dir : 1,
      mood: prev ? prev.mood : 'happy',
      glow: false,
      away: away.has(id),
    });
  });
  actors = next;
  clampPlayer();
  const slots = actors.filter((a) => !a.away).map((a) => ({ x: a.baseX, y: a.baseY, w: a.w, h: a.h }));
  props = placeProps(area, w, h, slots);
  finds = placeFinds(area, w, h, slots);
  if (away.has('rio') && area === 'meadow' && !finds.some((f) => f.id === 'puppy')) {
    const rio = actors.find((a) => a.id === 'rio');
    if (rio) finds.push(puppyFrom(rio));
  }
  placeHotspots();
}

function puppyFrom(rio) {
  const size = Math.round(Math.min(rio.w, rio.h));
  return {
    id: 'puppy',
    line: 's_share',
    label: 'Puppy',
    x: Math.round(rio.baseX - size / 2),
    y: Math.round(rio.baseY - size),
    w: size,
    h: size,
  };
}

/** On a short meadow the puppy waits. When Rio's turn is over, Rio steps away and the puppy stands where he stood. */
function revealPuppy() {
  if (area !== 'meadow' || away.has('rio')) return;
  if (finds.some((f) => f.id === 'puppy')) return;
  if (!actors.some((a) => a.id === 'rio')) return;
  away.add('rio');
  layout();
}

function footSlot(a) {
  if (worldOn && a.wx != null) return { id: a.id, x: a.wx - cam.x, y: a.wy - cam.y, w: a.w, h: a.h };
  return { id: a.id, x: a.baseX + a.ox, y: a.baseY + a.oy, w: a.w, h: a.h };
}

function actorOnStage(a) {
  const s = footSlot(a);
  const w = stage.clientWidth || 0;
  const h = stage.clientHeight || 0;
  const left = s.x - s.w / 2;
  const top = s.y - s.h;
  return left >= -1 && top >= -1 && left + s.w <= w + 1 && s.y <= h + 1;
}

function edgePoint(sx, sy, sw, sh, size) {
  const cx = sw / 2;
  const cy = sh / 2;
  const ang = Math.atan2(sy - cy, sx - cx);
  const pad = size / 2 + 8;
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  const tx = dx === 0 ? 1e9 : ((dx > 0 ? sw - pad : pad) - cx) / dx;
  const ty = dy === 0 ? 1e9 : ((dy > 0 ? sh - pad : pad) - cy) / dy;
  const dist = Math.min(Math.abs(tx), Math.abs(ty));
  return {
    x: Math.max(4, Math.min(sw - size - 4, cx + dx * dist - size / 2)),
    y: Math.max(4, Math.min(sh - size - 4, cy + dy * dist - size / 2)),
    aim: ang + Math.PI / 2,
  };
}

function syncActors() {
  if (!worldOn) return;
  for (const a of actors) {
    const b = hotspots.querySelector('[data-actor="' + a.id + '"]');
    if (!b) continue;
    const s = footSlot(a);
    const x = s.x - s.w / 2;
    const y = s.y - s.h;
    const on = !a.away && boxInside(x, y, s.w, s.h);
    const waiting = b.dataset.wait === '1';
    if (!on && waiting) {
      const edge = edgePoint(s.x, s.y, stage.clientWidth, stage.clientHeight, s.w);
      b.hidden = false;
      b.classList.add('edge');
      b.style.left = edge.x + 'px';
      b.style.top = edge.y + 'px';
      b.style.width = s.w + 'px';
      b.style.height = s.h + 'px';
      b.style.setProperty('--aim', edge.aim + 'rad');
      continue;
    }
    b.classList.remove('edge');
    b.hidden = !on;
    if (!on) continue;
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    b.style.width = s.w + 'px';
    b.style.height = s.h + 'px';
  }
}

function clampPlayer() {
  const a = actor('collins');
  if (!a) return;
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const x = a.baseX + a.ox;
  const y = a.baseY + a.oy;
  const minX = a.w / 2 + 4;
  const maxX = w - a.w / 2 - 4;
  const minY = a.h + 4;
  const maxY = h - 4;
  const cx = Math.max(minX, Math.min(maxX, x));
  const cy = Math.max(minY, Math.min(maxY, y));
  a.ox = cx - a.baseX;
  a.oy = cy - a.baseY;
}

function placeHotspots() {
  if (mode === 'shells') {
    hotspots.hidden = true;
    return;
  }
  hotspots.hidden = false;
  hotspots.innerHTML = '';
  for (const a of actors) {
    if (a.away) continue;
    const s = footSlot(a);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hot';
    b.dataset.hit = '';
    b.dataset.hitId = 'actor-' + a.id;
    b.dataset.actor = a.id;
    b.style.left = (s.x - s.w / 2) + 'px';
    b.style.top = (s.y - s.h) + 'px';
    b.style.width = s.w + 'px';
    b.style.height = s.h + 'px';
    b.setAttribute('aria-label', NAMES[a.id] || a.id);
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      onActor(a.id);
    });
    if (actorWait && actorWait.id === a.id) {
      b.dataset.wait = '1';
      b.classList.add('wait');
    }
    hotspots.appendChild(b);
  }
  if (!morning) for (const f of finds) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hot find';
    b.dataset.hit = '';
    b.dataset.hitId = 'find-' + f.id;
    b.style.left = f.x + 'px';
    b.style.top = f.y + 'px';
    b.style.width = f.w + 'px';
    b.style.height = f.h + 'px';
    b.setAttribute('aria-label', f.label);
    if (f.id === 'moon') b.dataset.find = 'moon';
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      say(f.line);
    });
    hotspots.appendChild(b);
  }
  if ((morning && morning.guide) || guideSpot) syncGuide();
  for (const s of extraGoals) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hot wait glow-next hand';
    b.dataset.wait = '1';
    b.dataset.hit = '';
    b.dataset.hitId = s.id;
    b.dataset.goal = '1';
    b.setAttribute('aria-label', s.label);
    const size = 72;
    b.style.left = (s.x - cam.x - size / 2) + 'px';
    b.style.top = (s.y - cam.y - size / 2) + 'px';
    b.style.width = size + 'px';
    b.style.height = size + 'px';
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      finishGuide();
    });
    hotspots.appendChild(b);
  }
  if (decoyPoint) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hot decoy';
    b.dataset.hit = '';
    b.dataset.hitId = 'decoy';
    b.setAttribute('aria-label', "Let's try this one.");
    b.style.left = (decoyPoint.x - cam.x - 32) + 'px';
    b.style.top = (decoyPoint.y - cam.y - 32) + 'px';
    b.style.width = '64px';
    b.style.height = '64px';
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      say('try_this');
    });
    hotspots.appendChild(b);
  }
  if (worldOn) placeDiscoveries();
}

function boxInside(x, y, w, h) {
  const sw = stage.clientWidth;
  const sh = stage.clientHeight;
  return x >= 2 && y >= 2 && x + w <= sw - 2 && y + h <= sh - 2;
}

function actorScreen(a) {
  const s = footSlot(a);
  return { x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h };
}

function overlapsChrome(rect) {
  const stageBox = stage.getBoundingClientRect();
  const box = { x: stageBox.left + rect.x, y: stageBox.top + rect.y, w: rect.w, h: rect.h };
  for (const el of document.querySelectorAll('#tools .tool, #btn-activity-show, #joy')) {
    if (el.closest('[hidden]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2) continue;
    if (box.x < r.right && box.x + box.w > r.left && box.y < r.bottom && box.y + box.h > r.top) return true;
  }
  return false;
}

function overlapsAnyActor(rect) {
  return actors.some((a) => {
    if (a.away) return false;
    const b = actorScreen(a);
    return rect.x < b.x + b.w && rect.x + rect.w > b.x && rect.y < b.y + b.h && rect.y + rect.h > b.y;
  });
}

function placeDiscoveries() {
  const m = worldMetrics();
  const flags = worldFlags();
  const calm = reducedMotion() || state.calm;
  const spots = propSpots(area, m, flags).concat(critterSpots(area, m, params.t || 0, calm));
  for (const spot of spots) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hot find';
    b.dataset.hit = '';
    b.dataset.hitId = 'find-' + spot.id;
    b.dataset.world = '1';
    b.setAttribute('aria-label', spot.label);
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (!demoing && choices.childElementCount === 0) say(spot.line);
    });
    hotspots.appendChild(b);
  }
  syncDiscoveries();
}

function syncDiscoveries() {
  if (!worldOn) return;
  const m = worldMetrics();
  const flags = worldFlags();
  const calm = reducedMotion() || state.calm;
  const spots = propSpots(area, m, flags).concat(critterSpots(area, m, params.t || 0, calm));
  const size = 64;
  const shown = [];
  for (const spot of spots) {
    const b = hotspots.querySelector('[data-hit-id="find-' + spot.id + '"]');
    if (!b) continue;
    const sx = spot.x - cam.x;
    const sy = spot.y - cam.y;
    const x = sx - size / 2;
    const y = sy - size * 0.75;
    const rect = { x, y, w: size, h: size };
    const crowded = shown.some((s) => s.x < rect.x + rect.w && rect.x < s.x + s.w && s.y < rect.y + rect.h && rect.y < s.y + s.h);
    const show = boxInside(x, y, size, size) && !overlapsAnyActor(rect) && !crowded && !overlapsChrome(rect);
    if (show) shown.push(rect);
    b.hidden = !show;
    if (!show) continue;
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    b.style.width = size + 'px';
    b.style.height = size + 'px';
  }
}

/** Idle help. The hand and the glow come on together, the line is said once more, then it stays quiet. */
const HINT = {
  handMs: 4000,
  againMs: 10000,
};

function currentGuide() {
  return (morning && morning.guide) || guideSpot;
}

function tickHints() {
  const g = currentGuide();
  if (!g || !g.since || fast) return;
  const idle = performance.now() - g.since;
  if (idle >= HINT.handMs) {
    g.hand = true;
    g.trail = true;
  }
  if (idle >= HINT.againMs && !g.saidAgain && g.hint) {
    g.saidAgain = true;
    say(g.hint);
  }
}

function syncGuide() {
  tickHints();
  const g = currentGuide();
  let b = hotspots.querySelector('.glow-next');
  if (!g) {
    if (b) b.remove();
    return;
  }
  if (!b) {
    b = document.createElement('button');
    b.type = 'button';
    b.className = 'hot wait glow-next';
    b.dataset.wait = '1';
    b.dataset.hit = '';
    b.dataset.goal = '1';
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      finishGuide();
    });
    hotspots.appendChild(b);
  }
  b.dataset.hitId = g.id;
  b.dataset.goal = '1';
  b.setAttribute('aria-label', g.label);
  b.classList.toggle('hand', !!g.hand);
  const size = 72;
  const sw = stage.clientWidth;
  const sh = stage.clientHeight;
  const at = g.screen ? { x: g.x, y: g.y } : worldToScreen(g.x, g.y);
  const sx = at.x;
  const sy = at.y;
  const onScreen = sx > size && sy > size && sx < sw - size && sy < sh - size;
  let x = sx - size / 2;
  let y = sy - size / 2;
  if (!onScreen) {
    const edge = edgePoint(sx, sy, sw, sh, size);
    x = edge.x;
    y = edge.y;
    b.classList.add('edge');
    b.style.setProperty('--aim', edge.aim + 'rad');
  } else {
    b.classList.remove('edge');
    b.style.removeProperty('--aim');
  }
  x = Math.max(4, Math.min(sw - size - 4, x));
  y = Math.max(4, Math.min(sh - size - 4, y));
  b.hidden = false;
  b.style.left = x + 'px';
  b.style.top = y + 'px';
  b.style.width = size + 'px';
  b.style.height = size + 'px';
}

function clearGuide() {
  if (morning) morning.guide = null;
  guideSpot = null;
  extraGoals = [];
  hotspots.querySelectorAll('.glow-next').forEach((b) => b.remove());
}

function finishGuide() {
  const g = currentGuide();
  if (!g) return;
  const done = g.resolve;
  if (morning) morning.guide = null;
  guideSpot = null;
  extraGoals = [];
  hotspots.querySelectorAll('.glow-next').forEach((b) => b.remove());
  done();
}

function waitGuide(id, label, point, opt) {
  return new Promise((resolve) => {
    const slot = {
      id, label, x: point.x, y: point.y,
      tapOnly: !!(opt && opt.tapOnly),
      hint: opt && opt.hint,
      screen: !!(opt && opt.screen),
      since: performance.now(),
      hand: false,
      trail: false,
      saidAgain: false,
      resolve,
    };
    if (morning) morning.guide = slot;
    else guideSpot = slot;
    syncGuide();
    placeHotspots();
  });
}

function tileXY(x, y) {
  const tile = worldMetrics().tile;
  return { x: x * tile, y: y * tile };
}

const AREA_GOAL = {
  home: { x: 5.2, y: 5.2, label: 'Door', hint: 'c_door' },
  bus: { x: 6.15, y: 7.85, label: 'Seat', hint: 'goal_seat' },
  school: { x: 6.4, y: 1.25, label: 'Hook', hint: 'goal_hook' },
  cave: { x: 4.4, y: 6.4, label: 'Shell', hint: 'goal_shells' },
  meadow: { x: 5.2, y: 5.2, label: 'Share', hint: 'goal_share' },
  play: { x: 3.4, y: 3.2, label: 'Swing', hint: 'goal_swing' },
  night: { x: 4.6, y: 4.8, label: 'Moon', hint: 'goal_moon' },
};

function placeAreaGoal(which) {
  const spot = AREA_GOAL[which];
  if (!spot || !worldOn) return;
  const p = tileXY(spot.x, spot.y);
  guideSpot = {
    id: 'goal-' + which,
    label: spot.label,
    x: p.x,
    y: p.y,
    hint: spot.hint,
    since: performance.now(),
    hand: false,
    trail: false,
    saidAgain: false,
    resolve: () => {},
  };
  syncGuide();
}

function learnN() {
  return state.visited.includes(area) ? 10 : 5;
}

function showMark(text) {
  const el = $('learn-big');
  if (!el) return;
  el.hidden = false;
  el.textContent = text;
}

function hideMark() {
  const el = $('learn-big');
  if (el) { el.hidden = true; el.textContent = ''; }
}

let decoyPoint = null;

function showDecoy(point) {
  decoyPoint = point;
  placeHotspots();
}

function clearDecoy() {
  decoyPoint = null;
}

async function learnCount(ok, n, pointAt, hint, voice) {
  cameraMode = 'follow';
  for (let i = 1; i <= n; i++) {
    if (ok && !ok()) return;
    showMark(String(i));
    await waitGuide('count-' + area + '-' + i, String(i), pointAt(i), { hint });
    if (i === n && n > 1) await sleep(fast ? 40 : 1500);
    await say(voice === 'dolphin' ? 'dolphin_' + i : NUM_IDS[i]);
    if (voice === 'dolphin') await say('d_splash');
    hideMark();
  }
  await say(voice === 'dolphin' ? 'p_shells_i' : 'i_did_it');
}

async function learnLetters(ok, spec) {
  cameraMode = 'follow';
  showMark(spec.mark);
  if (spec.decoy) showDecoy(tileXY(spec.decoy.x, spec.decoy.y));
  const first = waitGuide('letter-' + spec.steps[0].line, spec.mark, tileXY(spec.steps[0].x, spec.steps[0].y), { hint: spec.hint });
  await say(spec.hint);
  armStep(spec.hint);
  await first;
  if (ok && !ok()) return;
  await say(spec.steps[0].line);
  if (spec.sound) await say(spec.sound);
  for (let i = 1; i < spec.steps.length; i++) {
    const step = spec.steps[i];
    if (ok && !ok()) return;
    await waitGuide('letter-' + step.line, spec.mark, tileXY(step.x, step.y), { hint: spec.hint });
    await say(step.line);
  }
  clearDecoy();
  hideMark();
  await say('i_did_it');
}

function applyFacing(actor, vx, vy, moving) {
  if (!actor.look) actor.look = { x: 0, y: 0 };
  if (moving) {
    if (Math.abs(vy) > Math.abs(vx) + 0.08) actor.facing = vy < 0 ? 'back' : 'front';
    else if (vx < -0.12) actor.facing = 'left';
    else if (vx > 0.12) actor.facing = 'right';
    actor.dir = actor.facing === 'left' ? -1 : 1;
    actor.step = Math.floor((params.t || 0) * 5) % 2;
    actor.look.x = vx * 36;
    actor.look.y = vy * 28;
  } else {
    actor.step = 0;
    actor.look.x *= 0.82;
    actor.look.y *= 0.82;
  }
}

async function walkTo(id, point) {
  const a = actor(id);
  if (!a || point == null) return;
  route = [];
  const m = worldMetrics();
  const calm = reducedMotion() || state.calm || fast;
  a.dir = point.x < a.wx ? -1 : 1;
  if (calm) {
    a.wx = point.x;
    a.wy = point.y;
    updateCamera();
    return;
  }
  const path = findPath(area, a.wx, a.wy, point.x, point.y, m.tile, worldFlags());
  const steps = path.length ? path : [point];
  if (morning) morning.walkingId = id;
  for (const stepPoint of steps) {
    const x0 = a.wx;
    const y0 = a.wy;
    applyFacing(a, stepPoint.x - x0, stepPoint.y - y0, true);
    const frames = 7;
    for (let i = 1; i <= frames; i++) {
      a.wx = x0 + (stepPoint.x - x0) * (i / frames);
      a.wy = y0 + (stepPoint.y - y0) * (i / frames);
      if (morning && id === 'collins') {
        morning.sparkles.push({ x: a.wx, y: a.wy - 8 });
        if (morning.sparkles.length > 14) morning.sparkles.shift();
      }
      updateCamera();
      await sleep(16);
    }
  }
  if (morning) morning.walkingId = '';
}

function setWalkLocked(on) {
  walkLocked = !!on;
  document.body.classList.toggle('walk-locked', walkLocked);
  if (!walkLocked) return;
  route = [];
  joy.dx = 0;
  joy.dy = 0;
  joy.pid = null;
  const knob = $('knob');
  if (knob) { knob.style.left = '19px'; knob.style.top = '19px'; }
}

function stepWorld(dt) {
  const a = actor('collins');
  if (!a || mode === 'shells' || mode === 'title' || mode === 'break') return;
  const m = worldMetrics();
  if (walkLocked) { route = []; joy.dx = 0; joy.dy = 0; }
  let vx = walkLocked ? 0 : joy.dx;
  let vy = walkLocked ? 0 : joy.dy;
  const speed = (fast ? 640 : 165) * ((reducedMotion() || state.calm) ? 1.15 : 1);
  let moved = false;
  if (vx || vy) {
    route = [];
    const len = Math.hypot(vx, vy) || 1;
    vx /= len;
    vy /= len;
    moved = true;
  } else if (!walkLocked && route.length) {
    const p = route[0];
    const dx = p.x - a.wx;
    const dy = p.y - a.wy;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) route.shift();
    else { vx = dx / dist; vy = dy / dist; moved = true; }
  }
  applyFacing(a, vx, vy, moved && !!(vx || vy));
  if (moved && (vx || vy)) {
    const pad = { left: a.w / 2 + 4, right: m.mapW - a.w / 2 - 4, top: a.h + 4, bottom: m.mapH - 8 };
    const next = slide(area, a.wx, a.wy, vx * speed * dt, vy * speed * dt, m.tile, worldFlags(), pad);
    a.wx = next.x;
    a.wy = next.y;
    cameraMode = 'follow';
    if (morning) {
      morning.sparkles.push({ x: a.wx, y: a.wy - 6 });
      if (morning.sparkles.length > 14) morning.sparkles.shift();
    }
  }
  const g = currentGuide();
  if (g && !g.tapOnly && !g.screen && Math.hypot(a.wx - g.x, a.wy - g.y) < Math.max(46, m.tile * 0.75)) finishGuide();
  if (actorWait) {
    const other = actor(actorWait.id);
    if (other && Math.hypot(a.wx - other.wx, a.wy - other.wy) < 42) {
      const done = actorWait.resolve;
      other.glow = false;
      actorWait = null;
      clearWaits();
      done();
    }
  }
  updateCamera();
}

function propIcon(name) {
  return `<img src="assets/art/props/${name}.webp" alt="" width="40" height="40">`;
}

const WORD_ICON = {
  school: propIcon('school'),
  bus: propIcon('bus'),
  tree: propIcon('tree'),
  sun: propIcon('sun'),
  cat: '<img src="assets/art/characters/cat.webp" alt="" width="40" height="40">',
  dolphin: '<img src="assets/art/characters/dolphin.webp" alt="" width="40" height="40">',
  unicorn: '<img src="assets/art/characters/unicorn.webp" alt="" width="40" height="40">',
  elephant: '<img src="assets/art/characters/elephant.webp" alt="" width="40" height="40">',
  lion: '<img src="assets/art/characters/lion.webp" alt="" width="40" height="40">',
  zebra: '<img src="assets/art/characters/zebra.webp" alt="" width="40" height="40">',
  map: propIcon('map'),
  pot: propIcon('pot'),
};

function wordHtml(word) {
  return `<span class="pic-card">${WORD_ICON[word] || ''}<strong>${word}</strong></span>`;
}

const HEART_CARD = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 54 C8 36 6 22 16 14 C24 8 32 16 32 16 C32 16 40 8 48 14 C58 22 56 36 32 54Z" fill="#e25b4a" stroke="#241433" stroke-width="3"/></svg>';

const CRAYON_CARD = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="26" y="16" width="12" height="32" rx="3" fill="#f2c14e" stroke="#241433" stroke-width="3"/><path d="M26 16 L32 6 L38 16Z" fill="#e25b4a" stroke="#241433" stroke-width="3"/><rect x="26" y="30" width="12" height="7" fill="#fff6e4" stroke="#241433" stroke-width="3"/></svg>';

function stickerCard(name) {
  if (name === 'heart') return `<span class="pic-card">${HEART_CARD}<strong>heart</strong></span>`;
  if (name === 'crayon') return `<span class="pic-card">${CRAYON_CARD}<strong>crayon</strong></span>`;
  const file = name === 'star' ? 'star_sticker' : name;
  const pic = WORD_ICON[name] || propIcon(file);
  return `<span class="pic-card">${pic}<strong>${name}</strong></span>`;
}

function countCard(n) {
  const apples = Array.from({ length: Math.min(n, 7) }, () => propIcon('apple')).join('');
  return `<span class="pic-card"><span class="pic-row">${apples}</span><strong>${n}</strong></span>`;
}

function drawCrayon(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.45);
  ctx.fillStyle = '#f2c14e';
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-5, -14, 10, 24, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e25b4a';
  ctx.beginPath();
  ctx.moveTo(-5, -14);
  ctx.lineTo(5, -14);
  ctx.lineTo(0, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6e4';
  ctx.fillRect(-5, -2, 10, 6);
  ctx.strokeRect(-5, -2, 10, 6);
  ctx.restore();
}

function drawShareThing(ctx, x, y, kind, n) {
  const count = Math.max(1, Math.min(3, n || 1));
  for (let i = 0; i < count; i++) {
    const ox = (i - (count - 1) / 2) * 14;
    const oy = -i * 8;
    if (kind === 'crayon') drawCrayon(ctx, x + ox, y + oy);
    else if (!drawPropPicture(ctx, kind === 'star' ? 'star_sticker' : kind, x + ox, y + oy, 36)) {
      drawCrayon(ctx, x + ox, y + oy);
    }
  }
}

function paintHold(ctx, a) {
  if (!a.hold) return;
  drawShareThing(ctx, a.wx + 16, a.wy - a.h * 0.42, a.hold, a.holdN);
}

async function passItem(toId, kind) {
  const from = actor('collins');
  const to = actor(toId);
  if (!to) return;
  if (from) { from.hold = kind; from.holdN = 1; }
  const frames = (reducedMotion() || state.calm) ? 1 : (fast ? 6 : 12);
  const x0 = from ? from.wx + 16 : to.wx;
  const y0 = from ? from.wy - from.h * 0.42 : to.wy - to.h * 0.42;
  const x1 = to.wx + 16;
  const y1 = to.wy - to.h * 0.42;
  for (let i = 1; i <= frames; i++) {
    const t = i / frames;
    gift = {
      kind,
      n: 1,
      x: x0 + (x1 - x0) * t,
      y: y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 34,
    };
    await sleep(36);
  }
  gift = null;
  if (from && from.hold === kind) { from.hold = null; from.holdN = 0; }
  if (to.hold === kind) to.holdN = (to.holdN || 1) + 1;
  else { to.hold = kind; to.holdN = 1; }
}

const GREET = {
  zebra: ['z_gm', 'c_gm'],
  mia: ['g_turns_lets', 's_play'],
  sam: ['hello_sam_lets', 's_play'],
  jo: ['hello_jo', 's_thanks'],
  rio: ['hello_rio', 's_turns'],
  unicorn: ['u_sit', 's_sit'],
  dolphin: ['d_hi', 'c_hi'],
  elephant: ['hello_elephant_lets', 's_help'],
  lion: ['l_hi', 'c_lion'],
  driver: ['d_gm', 'c_hidrv'],
  teacher: ['teacher_hello', 'c_hi'],
};

let actorWait = null;
function onActor(id) {
  if (actorWait && actorWait.id === id) {
    const done = actorWait.resolve;
    actorWait = null;
    clearWaits();
    done(id);
    return;
  }
  if (!demoing && choices.childElementCount === 0) {
    const pair = GREET[id];
    if (pair) {
      (async () => {
        for (const line of pair) await say(line);
        if (id === 'rio' && area === 'meadow') revealPuppy();
      })();
      return;
    }
  }
  const last = onActor.last && onActor.last[id];
  if (last) say(last);
}

async function approach(id) {
  clearGuide();
  const who = actor(id);
  const me = actor('collins');
  if (!who || !worldOn) return;
  const tile = worldMetrics().tile;
  if (me && Math.hypot(who.wx - me.wx, who.wy - me.wy) > tile * 1.15) {
    const flags = worldFlags();
    const options = [
      { x: who.wx - tile * 0.95, y: who.wy },
      { x: who.wx + tile * 0.95, y: who.wy },
      { x: who.wx, y: who.wy + tile * 0.8 },
      { x: who.wx, y: who.wy - tile * 0.8 },
    ];
    const spot = options.find((p) => !feetBlocked(area, p.x, p.y, tile, flags));
    if (spot) {
      cameraMode = 'follow';
      await walkTo('collins', spot);
      if (area === 'bus' && id === 'unicorn') {
        me.seated = true;
        me.facing = 'left';
      }
    }
  }
  if (me) {
    who.facing = who.wx < me.wx ? 'right' : 'left';
    who.dir = who.facing === 'left' ? -1 : 1;
  }
  who.glow = true;
  cameraMode = 'follow';
  updateCamera();
  placeHotspots();
  await waitActor(id);
  who.glow = false;
  placeHotspots();
}

function waitActor(id) {
  return new Promise((resolve) => {
    actorWait = { id, resolve };
    clearWaits();
    const btn = hotspots.querySelector(`[data-actor="${id}"]`);
    if (btn) {
      btn.dataset.wait = '1';
      btn.classList.add('wait');
    }
  });
}

function askButtons(items) {
  return new Promise((resolve) => {
    choices.innerHTML = '';
    clearWaits();
    const waitOn = items.find((i) => i.wait) || items.find((i) => i.correct) || items[0];
    for (const item of items) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice' + (item.card ? ' card' : '') + (item.glow ? ' glow' : '');
      b.dataset.hit = '';
      b.dataset.hitId = item.id;
      if (item.wrong) b.dataset.wrong = '1';
      if (item === waitOn) b.dataset.wait = '1';
      b.setAttribute('aria-label', item.label);
      b.innerHTML = item.html || item.label;
      b.addEventListener('click', () => {
        choices.innerHTML = '';
        clearWaits();
        resolve(item);
      });
      choices.appendChild(b);
    }
  });
}

function faceButton(f) {
  const mouths = {
    happy: 'M6 14 Q16 24 26 14', sad: 'M6 20 Q16 12 26 20', mad: 'M6 16 H26',
    scared: 'M11 14 H21 M16 14 V20', tummy: 'M6 16 Q16 22 26 16', notgood: 'M6 18 Q16 12 26 18',
  };
  const cues = {
    arms: '<path d="M8 40 L3 34 M24 40 L29 34" fill="none" stroke="#241433" stroke-width="2"/>',
    shoulders: '<path d="M6 38 Q16 44 26 38" fill="none" stroke="#241433" stroke-width="2"/>',
    fists: '<circle cx="7" cy="40" r="2.2" fill="#241433"/><circle cx="25" cy="40" r="2.2" fill="#241433"/>',
    hands: '<path d="M10 38 L7 31 M22 38 L25 31" fill="none" stroke="#241433" stroke-width="2"/>',
    tummy: '<ellipse cx="16" cy="40" rx="6" ry="3.5" fill="none" stroke="#241433" stroke-width="2"/>',
  };
  const cue = cues[f.cue] || cues.shoulders;
  return `<svg viewBox="0 0 32 48" aria-hidden="true"><circle cx="16" cy="14" r="12" fill="#ffe08a" stroke="#241433" stroke-width="2"/><circle cx="12" cy="13" r="1.6" fill="#241433"/><circle cx="20" cy="13" r="1.6" fill="#241433"/><path d="${mouths[f.id]}" fill="none" stroke="#241433" stroke-width="2" stroke-linecap="round"/>${cue}</svg>`;
}

async function feelingsCheck(friend) {
  glow(friend, true);
  const a = actor(friend); if (a) a.mood = 'happy';
  await say('f_happy', NAMES[friend] ? friendSpeaker(friend) : 'Zebra');
  glow(friend, false);
  await say('g_how');
  const items = FEELINGS.map((f, i) => ({
    id: 'feel-' + f.id,
    label: lineText(f.line),
    html: faceButton(f),
    correct: true,
    wait: i === 0,
    feel: f,
  }));
  const pick = await askButtons(items);
  const f = pick.feel;
  const who = actor(friend);
  if (who) who.mood = f.id === 'notgood' ? 'sad' : f.id === 'tummy' ? 'sad' : f.id;
  await say(f.line);
  if (f.next) await say(f.next);
  if (f.next === 's_break') {
    inviteBreak(true);
    await openBreak(true, friend);
    inviteBreak(false);
    if (who) who.mood = 'happy';
    await say('f_happy');
  } else if (f.next === 'f_hug') {
    await say('p_kind_i');
    celebrate('p_kind_i', 'heart');
  } else {
    await say(f.praise === 'p_feel' ? 'p_feel_i' : (f.praise || 'p_feel_i'));
    celebrate('p_feel_i', 'heart');
  }
  if (who) who.mood = 'happy';
}

function friendSpeaker(id) {
  const map = { dolphin: 'Dolphin', zebra: 'Zebra', unicorn: 'Unicorn', elephant: 'Elephant', lion: 'Lion', mia: 'Mia', sam: 'Sam', jo: 'Jo', rio: 'Rio', driver: 'Driver' };
  return map[id] || 'Collins';
}

async function practiceChoice(skill, items, modelLines, praiseLine, sticker) {
  armStep(modelLines[0]);
  for (let n = 0; n < 3; n++) {
    const pending = askButtons(items);
    await say(modelLines[0]);
    const pick = await pending;
    if (pick.correct) {
      const r = recordAnswer(state.skills, skill, true);
      state.skills = r.skills; save();
      await say(praiseLine);
      celebrate(praiseLine, sticker);
      return true;
    }
    const r = recordAnswer(state.skills, skill, false);
    state.skills = r.skills; save();
    missNote = r.response;
    setMode(mode);
    const hinted = items.map((it) => ({ ...it, glow: !!it.correct && r.response !== 'ok' }));
    choices.innerHTML = '';
    for (const item of hinted.filter((it) => it.glow)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice' + (item.card ? ' card' : '') + ' glow';
      b.dataset.hit = '';
      b.dataset.hitId = item.id;
      b.setAttribute('aria-label', item.label);
      b.innerHTML = item.html || item.label;
      choices.appendChild(b);
    }
    await say(modelLines[modelLines.length - 1]);
    await sleep(350);
    choices.innerHTML = '';
    if (r.response === 'reveal') {
      await say('try_again_lets');
      celebrate('try_again_lets');
      return false;
    }
  }
  return false;
}

function renderShellButtons(groups, nextIndex, glyph) {
  shellTray.innerHTML = '';
  let total = 0;
  groups.forEach((g, i) => {
    total += g;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'shell' + (i < nextIndex ? ' got' : '');
    b.dataset.hit = '';
    b.dataset.hitId = 'shell-' + i;
    const one = glyph === 'cow' ? 'Cow' : glyph === 'tree' ? 'Tree' : 'Shell';
    b.setAttribute('aria-label', g === 1 ? one : g + ' ' + one.toLowerCase() + 's');
    b.textContent = g === 1 ? (glyph === 'cow' ? '🐄' : glyph === 'tree' ? '🌳' : '🐚') : String(g);
    if (i === nextIndex) b.dataset.wait = '1';
    shellTray.appendChild(b);
  });
  return total;
}

async function countActivity(n, praise, sticker, glyph) {
  countLayer.hidden = false;
  hotspots.hidden = true;
  setMode('shells');
  await sleep(40);
  const slots = countSlots(shellTray.clientWidth || 200, shellTray.clientHeight || 160, 80);
  const groups = packCount(Math.min(20, n), Math.max(1, slots));
  renderShellButtons(groups, -1, glyph);
  armStep('g_count');
  await say('g_count');
  let run = 0;
  for (let i = 0; i < groups.length; i++) {
    renderShellButtons(groups, i, glyph);
    await new Promise((resolve) => {
      shellTray.querySelector(`[data-hit-id="shell-${i}"]`).addEventListener('click', () => resolve(), { once: true });
    });
    run += groups[i];
    const id = NUM_IDS[run];
    if (id) await say(id);
  }
  renderShellButtons(groups, groups.length, glyph);
  await say(praise);
  celebrate(praise, sticker);
  const sum = groups.reduce((a, b) => a + b, 0);
  const opts = numberChoices(sum);
  await practiceChoice('counting', opts, [NUM_IDS[sum] || 'n10'], 'p_count_i', null);
  countLayer.hidden = true;
  hotspots.hidden = false;
  setMode('play');
  placeHotspots();
}

function numberChoices(sum) {
  const nums = [sum, Math.max(1, sum - 1), Math.min(20, sum + 1)];
  const uniq = [...new Set(nums)];
  return uniq.map((n) => ({
    id: 'num-' + n,
    label: String(n),
    html: `<strong>${n}</strong>`,
    correct: n === sum,
    wrong: n !== sum,
  }));
}

async function addingActivity() {
  const level = state.skills.adding.level;
  const spec = ADD[Math.min(level, ADD.length - 1)];
  const r = rung('adding', level);
  const dots = '●'.repeat(r.a) + ' + ' + '●'.repeat(r.b);
  caption.textContent = dots + '  ' + lineText(spec.q);
  const opts = numberChoices(spec.sum).map((o) => ({
    ...o,
    html: countCard(Number(o.label)),
    card: true,
  }));
  await practiceChoice('adding', opts, [spec.q, spec.say], 'i_did_it', 'star');
}

const LETTER_PIC = {
  A: { word: 'apple', file: 'apple', line: 'let_apple' },
  D: { word: 'dog', file: 'dog', line: 'let_dog' },
  E: { word: 'egg', file: 'egg', line: 'let_egg' },
  F: { word: 'fish', file: 'fish', line: 'let_fish' },
  H: { word: 'hat', file: 'hat', line: 'let_hat' },
};
const LETTER_SOUND = { A: 'ph_a', M: 'ph_m', S: 'ph_s', T: 'ph_t', P: 'ph_p', B: 'ph_b' };

function letterHtml(letter) {
  const pic = LETTER_PIC[letter];
  if (!pic) return `<strong style="font-size:32px">${letter}</strong>`;
  return `<span class="word-pic">${propIcon(pic.file)}<strong>${letter}</strong> <strong>${pic.word}</strong></span>`;
}

function letterDemo(focus) {
  const lines = ['chant_abc'];
  if (LETTER_SOUND[focus]) lines.push(LETTER_SOUND[focus]);
  if (LETTER_PIC[focus]) lines.push(LETTER_PIC[focus].line);
  return lines;
}

async function letterRound(focus, options) {
  const items = options.map((letter) => {
    const pic = LETTER_PIC[letter];
    return {
      id: 'letter-' + letter,
      label: pic ? `${letter} ${pic.word}` : letter,
      html: letterHtml(letter),
      correct: letter === focus,
      wrong: letter !== focus,
    };
  });
  await practiceChoice('letters', items, letterDemo(focus), 'p_letters_i', 'letter');
}

async function letterActivity() {
  const token = activeEpoch;
  const level = state.skills.letters.level;
  const row = rung('letters', level);
  await letterRound(row.focus, row.options);
  if (token !== activeEpoch) return;
  const extra = [
    { focus: 'D', options: ['D', 'E', 'F', 'H'] },
    { focus: 'E', options: ['E', 'H', 'A', 'D'] },
    { focus: 'F', options: ['F', 'D', 'H', 'E'] },
    { focus: 'H', options: ['H', 'A', 'F', 'E'] },
  ][Math.min(level, 3)];
  if (extra.focus === row.focus) return;
  await letterRound(extra.focus, extra.options);
}

async function wordActivity(focus, promptLine) {
  const row = focus
    ? { focus, options: [focus, 'bus', 'tree'].filter((v, i, a) => a.indexOf(v) === i) }
    : rung('words', state.skills.words.level);
  const answer = WORD_LINES[row.focus] || 'c_schoolw';
  const items = row.options.map((word) => ({
    id: 'word-' + word,
    label: word,
    html: wordHtml(word),
    card: true,
    correct: word === row.focus,
    wrong: word !== row.focus,
  }));
  const ask = { school: 'u_word_lets', cat: 'u_cat_lets', unicorn: 'u_word2_lets', elephant: 'e_word_lets' };
  await practiceChoice('words', items, [promptLine || ask[row.focus] || 'u_word_lets', answer], 'p_word_i', 'star');
}

async function shareChoice(friendName) {
  glow(friendName, true);
  const pending = askButtons([
    { id: 'share-yes', label: "Let's share!", html: '🍎 Let\'s share!', correct: true, wait: true },
    { id: 'share-later', label: "I'm still using it. You can have it next.", html: '🧸 Next turn', correct: true },
  ]);
  await say('s_share');
  const pick = await pending;
  glow(friendName, false);
  return pick;
}

async function giveItems(label, count, sticker, friends, kind) {
  for (let i = 0; i < count; i++) {
    const item = await askButtons([{
      id: 'give-' + i,
      label: label,
      html: kind ? stickerCard(kind) : label,
      card: !!kind,
      correct: true,
      wait: true,
    }]);
    if (!item) return;
    if (kind && friends && friends.length) await passItem(friends[i % friends.length], kind);
    if (i % 2 === 0) await say('s_oneeach');
  }
  await say('p_share_i');
  celebrate('p_share_i', sticker);
}

function inviteBreak(on) {
  $('btn-break').classList.toggle('invite', !!on);
}

async function modeledBreak(friend, ok) {
  inviteBreak(true);
  const a0 = actor(friend);
  if (a0) a0.mood = 'sad';
  glow(friend, true);
  if (ok && !ok()) { inviteBreak(false); glow(friend, false); return; }
  await openBreak(true, friend);
  inviteBreak(false);
  const a = actor(friend);
  if (a) a.mood = 'happy';
  await say('f_happy', friendSpeaker(friend));
}

async function offerLeave(ok, next, label) {
  const exit = marker(area, 'exit');
  const line = NEXT_LINE[next];
  if (line) await say(line);
  if (exit && worldOn) {
    const tile = worldMetrics().tile;
    const footY = (exit.r + 0.72) * tile;
    const point = area === 'bus'
      ? { x: 6.05 * tile, y: (worldMetrics().vh < 520 ? 4.15 : 3.35) * tile }
      : area === 'school'
        ? { x: 3.9 * tile, y: 7.15 * tile }
      : area === 'meadow'
        ? { x: (exit.c + 0.5) * tile, y: footY - tile * 0.7 }
        : area === 'play'
          ? { x: (exit.c + 0.5) * tile, y: footY - tile * 0.3 }
          : { x: (exit.c + 0.5) * tile, y: footY - tile * 0.15 };
    await waitGuide('go-' + next, label, point, { hint: line, tapOnly: walkLocked });
  }
  if (!ok()) return;
  if (!state.visited.includes(area)) {
    state.visited.push(area);
    save();
  }
  buildDaypath(next);
  const main = $('main');
  main.classList.add('fade');
  await sleep(fast ? 40 : 650);
  if (!ok()) return;
  enter(next);
  main.classList.remove('fade');
}

const MORNING_STEPS = [
  { id: 'wake', label: 'Morning', icon: DAY_ICON.home },
  { id: 'pack', label: 'Backpack', icon: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 12 V9 Q11 5 16 5 Q21 5 21 9 V12" fill="none" stroke="#7a4ea8" stroke-width="2"/><rect x="8" y="12" width="16" height="14" rx="3" fill="#b07ad4" stroke="#241433" stroke-width="2"/><rect x="11" y="18" width="10" height="5" rx="1.5" fill="#f3a0c0" stroke="#241433" stroke-width="1.5"/></svg>' },
  { id: 'door', label: 'Door', icon: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 28 V12 Q16 4 24 12 V28Z" fill="#3d8f98" stroke="#241433" stroke-width="2"/><circle cx="16" cy="14" r="3" fill="#fff6e4" stroke="#241433" stroke-width="1.5"/><circle cx="20" cy="20" r="1.4" fill="#e2b04a"/></svg>' },
  { id: 'path', label: 'Path', icon: '<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="10" cy="22" rx="5" ry="3" fill="#e7d3a1" stroke="#241433" stroke-width="1.5"/><ellipse cx="18" cy="16" rx="5" ry="3" fill="#f4e2b0" stroke="#241433" stroke-width="1.5"/><ellipse cx="14" cy="10" rx="4" ry="2.4" fill="#fff6e4" stroke="#241433" stroke-width="1.5"/></svg>' },
  { id: 'road', label: 'Road', icon: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="8" width="20" height="16" rx="2" fill="#6a7482" stroke="#241433" stroke-width="2"/><rect x="14" y="11" width="4" height="3" fill="#ffcf3f"/><rect x="14" y="18" width="4" height="3" fill="#ffcf3f"/></svg>' },
  { id: 'wait', label: 'Wait', icon: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="6" y="20" width="20" height="4" rx="1" fill="#ffcf3f" stroke="#241433" stroke-width="2"/></svg>' },
  { id: 'bus', label: 'Bus', icon: DAY_ICON.bus },
  { id: 'steps', label: 'Steps', icon: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 26 H14 V20 H22 V14 H28" fill="none" stroke="#241433" stroke-width="3" stroke-linejoin="round"/></svg>' },
];

const BUS_STEPS = [
  { id: 'climb', label: 'Climb', icon: MORNING_STEPS.find((s) => s.id === 'steps').icon },
  { id: 'seat', label: 'Seat', icon: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 12 H26 V22 H6Z" fill="#3aa06a" stroke="#241433" stroke-width="2"/><path d="M8 12 V8 H24 V12" fill="none" stroke="#241433" stroke-width="2"/></svg>' },
  { id: 'ride', label: 'Ride', icon: DAY_ICON.bus },
  { id: 'off', label: 'Off', icon: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 16 H22 M16 10 L24 16 L16 22" fill="none" stroke="#241433" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
];

function showStepCards(steps, id) {
  const list = $('steps');
  if (!list) return;
  list.hidden = false;
  const idx = Math.max(0, steps.findIndex((step) => step.id === id));
  const paint = (radius) => {
    const start = Math.max(0, idx - radius);
    const end = Math.min(steps.length, idx + radius + 1);
    list.replaceChildren();
    for (let i = start; i < end; i++) {
      const step = steps[i];
      const li = document.createElement('li');
      if (i < idx) li.className = 'done';
      else if (i === idx) li.className = 'on';
      li.dataset.step = step.id;
      li.innerHTML = `${step.icon || ''}<span>${step.label}</span>`;
      list.appendChild(li);
    }
  };
  let radius = steps.length;
  paint(radius);
  while (radius > 0 && list.clientWidth > 0 && list.scrollWidth > list.clientWidth + 1) {
    radius -= 1;
    paint(radius);
  }
}

function showMorningSteps(id) {
  showStepCards(MORNING_STEPS, id);
}

function showBusSteps(id) {
  showStepCards(BUS_STEPS, id);
}

function hideMorningSteps() {
  const list = $('steps');
  if (list) { list.hidden = true; list.innerHTML = ''; }
}

function dayKind() {
  const n = state.plays | 0;
  if (n > 0 && n % 3 === 0) return 'seat';
  if (n % 3 === 2) return 'cow';
  return 'song';
}

function newSeatToday() {
  return dayKind() === 'seat';
}

async function sitCollins(point) {
  const me = actor('collins');
  if (!me || !point) return;
  const x0 = me.wx;
  const y0 = me.wy;
  me.facing = 'front';
  me.pose = '';
  await showChange((p) => {
    me.wx = x0 + (point.x - x0) * p;
    me.wy = y0 + (point.y - y0) * p;
  });
  me.wx = point.x;
  me.wy = point.y;
  me.seated = true;
}

async function chooseSeat(ok) {
  const fresh = newSeatToday();
  const seat = fresh ? tileXY(1.55, 7.55) : tileXY(6.15, 7.55);
  if (fresh) {
    seatShift = true;
    const tile = worldMetrics().tile;
    const uni = actor('unicorn');
    if (uni) {
      uni.wx = 6.15 * tile;
      uni.wy = 7.85 * tile;
      uni.seated = true;
    }
    await say('d_newseat');
    await say('mia_sit');
  } else seatShift = false;
  await say('goal_seat');
  setDemo(async () => { await say('goal_seat'); });
  await waitGuide('goal-seat', 'Seat', seat, { hint: fresh ? 'c_newseat' : 'goal_seat', tapOnly: true });
  if (ok && !ok()) return null;
  if (fresh) {
    await say('c_newseat');
    seatShift = false;
  } else await say('goal_sit');
  return seat;
}

async function playHome(ok) {
  state.plays = (state.plays | 0) + 1;
  save();
  cameraMode = 'follow';
  const at = (name) => {
    const mk = marker('home', name);
    const tile = worldMetrics().tile;
    const down = name === 'door' ? 0.38 : 0.72;
    return { x: (mk.c + 0.5) * tile, y: (mk.r + down) * tile };
  };
  const put = (id, name) => {
    const a = actor(id);
    const p = at(name);
    if (a) { a.wx = p.x; a.wy = p.y; }
  };
  morning = {
    guide: null, pack: false, doorOpen: false, doorAmt: 0, doorOpenBus: false,
    carX: null, busX: null, sparkles: [], walkingId: '',
  };
  clearGuide();
  const still = () => ok() && morning;
  put('zebra', 'yard');
  morning.inside = true;
  wearingPack = false;
  showMorningSteps('wake');
  const me0 = actor('collins');
  if (me0) { me0.pose = 'bed'; me0.packAmt = 0; }
  const lay0 = roomLayout();
  morning.spot = { ...lay0.wake };
  const wakeTap = waitGuide('step-wake', 'Good morning', lay0.wake, { tapOnly: true, hint: 'c_gm', screen: true });
  await sleep(fast ? 40 : 500);
  if (!still()) return;
  if (me0) me0.pose = 'wave';
  morning.spot = { ...lay0.sit };
  if (morning.guide) {
    morning.guide.x = lay0.stretch.x;
    morning.guide.y = lay0.stretch.y;
  }
  await say('c_gm');
  armStep('c_gm');
  await wakeTap; if (!ok()) return;
  if (me0) me0.pose = '';
  showMorningSteps('pack');
  const lay1 = roomLayout();
  const packTap = waitGuide('step-pack', 'Put the backpack on', lay1.hook, { hint: 'c_school', screen: true });
  await say('c_school');
  armStep('c_school');
  await packTap; if (!ok()) return;
  await showChange((p) => {
    morning.spot = {
      x: lay1.sit.x + (lay1.hook.x - lay1.sit.x) * p,
      y: lay1.sit.y + (lay1.hook.y - lay1.sit.y) * p,
    };
  });
  morning.pack = true;
  wearingPack = true;
  if (me0) me0.packAmt = 0;
  await showChange((p) => { if (me0) me0.packAmt = p; });
  if (me0) me0.packAmt = 1;
  await say('c_pack');
  showMorningSteps('door');
  const lay2 = roomLayout();
  const roomDoor = waitGuide('step-door', 'Open the door', lay2.door, { hint: 'goal_door', screen: true });
  await say('goal_door');
  armStep('goal_door');
  await roomDoor; if (!still()) return;
  morning.doorOpen = true;
  morning.doorAmt = 0;
  await showChange((p) => { morning.doorAmt = p; });
  morning.inside = false;
  put('collins', 'out');
  if (me0) me0.pose = '';
  cameraMode = 'follow';
  updateCamera();
  await say('c_door');
  await say('c_hi');
  await learnLetters(still, {
    hint: 'goal_b',
    mark: 'B',
    name: 'letter_b',
    sound: 'b_says_b',
    steps: [
      { x: 3.3, y: 7.75, line: 'word_bear' },
      { x: 6.6, y: 8.55, line: 'word_ball' },
      { x: 2.4, y: 9.5, line: 'word_bucket' },
    ],
    decoy: { x: 8.4, y: 9.6 },
  });
  if (!still()) return;
  showMorningSteps('path');

  const pathTap = waitGuide('step-path', 'Walk down the path', at('path'), { hint: 'goal_path' });
  await say('goal_path');
  armStep('goal_path');
  await pathTap; if (!ok()) return;
  await walkTo('collins', at('path'));
  await say('c_path');
  showMorningSteps('road');

  await walkTo('zebra', at('road'));
  if (!still()) return;
  morning.carX = 1.15;
  const hops = fast ? 1 : 12;
  for (let i = 0; i < hops; i++) {
    if (!still()) return;
    morning.carX = 1.15 - (1.45 * (i + 1)) / hops;
    await sleep(fast ? 12 : 60);
  }
  if (!still()) return;
  morning.carX = null;
  await say('z_gm');
  await say('c_gm');
  const roadTap = waitGuide('step-road', 'Help the zebra step back', at('road'), { hint: 'goal_help' });
  await say('goal_help');
  armStep('goal_help');
  await roadTap; if (!ok()) return;
  await say('c_close');
  await say('c_wait');
  await walkTo('zebra', at('yard'));
  await say('z_ok');
  await say('p_help_i');
  showMorningSteps('wait');

  const lineTap = waitGuide('step-line', 'Wait behind the line', at('line'), { hint: 'goal_behind' });
  await say('goal_behind');
  armStep('goal_behind');
  await lineTap; if (!ok()) return;
  await walkTo('collins', at('line'));
  await say('c_line');
  showMorningSteps('bus');

  morning.doorOpenBus = false;
  const m = worldMetrics();
  const sign = { x: 8.15 * m.tile, y: 10.12 * m.tile };
  await walkTo('collins', sign);
  if (!ok()) return;
  const startX = m.tile * 4.6;
  morning.busX = startX;
  cameraMode = 'arrival';
  updateCamera();
  await say('c_bus');
  armStep('c_bus');
  const arrive = (reducedMotion() || state.calm || fast) ? 1 : 18;
  for (let i = 0; i < arrive; i++) {
    if (!still()) return;
    const t = (i + 1) / arrive;
    const ease = 1 - (1 - t) * (1 - t) * (1 - t);
    morning.busX = startX * (1 - ease);
    await sleep(fast ? 16 : 70);
  }
  if (!still()) return;
  morning.busX = 0;
  morning.doorOpenBus = true;
  await sleep(fast ? 20 : 500);
  if (!(reducedMotion() || state.calm) && state.sound) audio.lullaby(true);
  const driveTap = waitGuide('step-bus', 'The bus stopped. My turn', sign, { hint: 'c_myturn' });
  await say('c_myturn');
  armStep('c_myturn');
  await driveTap; if (!ok()) return;
  cameraMode = 'follow';
  const climber = actor('collins');
  for (let i = 1; i <= 3; i++) {
    const stand = { x: sign.x + 8, y: sign.y + i * 10 };
    if (climber) {
      const x0 = climber.wx;
      const y0 = climber.wy;
      climber.pose = 'step';
      await showChange((p) => {
        climber.wx = x0 + (stand.x - x0) * p;
        climber.wy = y0 + (stand.y - y0) * p;
      });
    }
    if (i === 3) await sleep(1400);
    await say(NUM_IDS[i]);
  }
  if (climber) climber.pose = 'rail';
  await say('c_rail_safe');
  await say('d_gm');
  await say('c_hidrv');
  if (climber) climber.pose = '';
  audio.lullaby(false);
  hideMorningSteps();
  morning = null;
  route = [];
  fromOpening = true;
  if (!state.visited.includes('home')) { state.visited.push('home'); save(); }
  await say('day_bus');
  const main = $('main');
  main.classList.add('fade');
  await sleep(fast ? 40 : 650);
  if (!ok()) return;
  enter('bus');
  main.classList.remove('fade');
}

async function playBus(ok) {
  setWalkLocked(true);
  clearGuide();
  cameraMode = 'follow';
  try {
    if (fromOpening) {
      fromOpening = false;
      showBusSteps('seat');
    } else {
      showBusSteps('climb');
      await say('c_myturn');
      if (!ok()) return;
      const steps = tileXY(6.05, worldMetrics().vh < 520 ? 4.15 : 3.35);
      await waitGuide('bus-climb', 'Steps', steps, { hint: 'c_myturn', tapOnly: true });
      if (!ok()) return;
      const climber = actor('collins');
      if (climber) {
        climber.pose = 'step';
        const x0 = climber.wx;
        const y0 = climber.wy;
        await showChange((p) => {
          climber.wx = x0 + (steps.x - x0) * p * 0.45;
          climber.wy = y0 + (steps.y - y0) * p * 0.45;
        });
        climber.pose = 'rail';
      }
      await say('c_rail_safe');
      await say('d_gm');
      await say('c_hidrv');
      if (climber) climber.pose = '';
      if (!ok()) return;
      showBusSteps('seat');
    }
    const seatPoint = await chooseSeat(ok);
    if (!seatPoint || !ok()) return;
    await sitCollins(seatPoint);
    showBusSteps('ride');
    if (dayKind() === 'song') {
      await say('today_song');
      await say('song_star');
    } else if (dayKind() === 'cow') {
      await say('today_cow');
      await say('d_moo');
      await say('song_wheels');
    } else {
      await say('song_wheels');
    }
    if (!ok()) return;
    showMark('1');
    await say('n1');
    showMark('2');
    await say('n2');
    showMark('3');
    await say('n3');
    hideMark();
    await say('c_arrive');
    if (!ok()) return;
    showBusSteps('off');
    await offerLeave(ok, 'school', 'School');
  } finally {
    if (!ok()) setWalkLocked(false);
  }
}

async function playSchool(ok) {
  cameraMode = 'follow';
  await approach('teacher'); if (!ok()) return;
  await say('teacher_hello'); if (!ok()) return;
  await say('goal_hook');
  armStep('goal_hook');
  showMark('C');
  await say('letter_c');
  await waitGuide('hook', 'Hook', tileXY(6.4, 1.25), { hint: 'goal_hook' });
  if (!ok()) return;
  await say('c_says_k');
  hideMark();
  await say('goal_share');
  await waitGuide('share-mia', 'Mia', tileXY(2.15, 5.15), { hint: 'goal_share' });
  if (!ok()) return;
  await passItem('mia', 'crayon');
  await say('s_oneeach');
  await say('n1');
  await waitGuide('share-sam', 'Sam', tileXY(5.55, 5.35), { hint: 'goal_share' });
  if (!ok()) return;
  await passItem('sam', 'crayon');
  await say('s_oneeach');
  await say('n2');
  await say('i_did_it');
  await giveItems('🖍️', 2, 'star', ['mia', 'sam'], 'crayon');
  await say('c_door2');
  await say('u_magic');
  await say('c_sparkle');
  await offerLeave(ok, 'cave', 'Go inside');
}

async function playCave(ok) {
  cameraMode = 'follow';
  await approach('dolphin'); if (!ok()) return;
  await say('c_cave'); if (!ok()) return;
  await say('mermaid_hello'); if (!ok()) return;
  await say('goal_shells');
  armStep('goal_shells');
  await walkTo('collins', tileXY(6.0, 8.7));
  {
    await learnCount(ok, 3, (i) => tileXY(7.2 + (i - 1) * 0.7, 8.4), 'goal_shells', 'dolphin');
  }
  if (!ok()) return;
  await say('goal_star');
  showMark('S');
  await say('letter_s');
  await say('s_says_s');
  await waitGuide('starfish', 'Starfish', tileXY(5.2, 9.2), { hint: 'goal_star' });
  if (!ok()) return;
  await say('word_star');
  hideMark();
  await say('i_did_it');
  await giveItems('🪨', 2, 'star', ['dolphin', 'lion'], 'shell');
  await say('c_portal');
  await say('u_portal_lets');
  await offerLeave(ok, 'meadow', 'Magic door');
}

async function playMeadow(ok) {
  cameraMode = 'follow';
  await approach('zebra'); if (!ok()) return;
  await say('c_meadow'); if (!ok()) return;
  await say('u_welcome');
  await say('c_fairies');
  await say('goal_share');
  armStep('goal_share');
  showMark('1');
  await waitGuide('share-jo', 'Jo', tileXY(5.6, 7.4), { hint: 'goal_share' });
  if (!ok()) return;
  await passItem('jo', 'apple');
  await say('s_oneeach');
  await say('n1');
  showMark('2');
  await waitGuide('share-rio', 'Rio', tileXY(11.2, 9.2), { hint: 'goal_share' });
  if (!ok()) return;
  await passItem('rio', 'apple');
  await say('s_oneeach');
  await say('n2');
  hideMark();
  revealPuppy();
  await say('i_did_it');
  await giveItems('🍎', 6, 'apple', ['jo', 'rio'], 'apple');
  await say('day_play');
  await offerLeave(ok, 'play', 'Playground');
}

async function playGround(ok) {
  cameraMode = 'follow';
  await say('goal_swing');
  armStep('goal_swing');
  await waitGuide('swing', 'Swing', tileXY(6.1, 4.6), { hint: 'goal_swing' });
  if (!ok()) return;
  await say('s_myturn');
  await waitGuide('turn-mia', 'Mia', tileXY(5.6, 8.3), { hint: 'goal_swing' });
  if (!ok()) return;
  await walkTo('collins', tileXY(6.1, 5.5));
  await say('s_turnyou');
  await say('s_turns');
  await say('p_turns_i');
  celebrate('p_turns_i', 'flower');
  if (!ok()) return;
  const sam = actor('sam');
  if (sam) sam.mood = 'mad';
  await approach('sam'); if (!ok()) return;
  await say('s_stop');
  await say('p_brave_i');
  celebrate('p_brave_i');
  if (!ok()) return;
  await modeledBreak('mia', ok); if (!ok()) return;
  await say('s_fair');
  await say('s_share');
  await giveItems('⚽', 2, 'star', ['mia', 'sam'], 'ball');
  if (!ok()) return;
  await addingActivity();
  await say('c_done');
  await offerLeave(ok, 'night', 'Home');
}

async function playNight(ok) {
  cameraMode = 'follow';
  await say('goal_moon');
  armStep('goal_moon');
  if (worldMetrics().vh < 520) await walkTo('collins', tileXY(4.0, 6.5));
  frameMoon = worldMetrics().vh < 520;
  await waitGuide('moon', 'Moon', tileXY(2.4, 1.5), { hint: 'goal_moon' });
  frameMoon = false;
  if (!ok()) return;
  await say('find_moon');
  await say('i_did_it');
  await approach('zebra'); if (!ok()) return;
  await say('f_happy');
  await say('s_bigday');
  await say('s_love');
  await say('c_yay');
  await say('c_night');
  await say('c_done');
  celebrate('i_did_it', 'moon');
  if (state.stickers.length) {
    const items = state.stickers.map((id, i) => ({
      id: 'place-' + id,
      label: 'Place ' + id,
      html: stickerCard(id),
      card: true,
      correct: true,
      wait: i === 0,
    }));
    const pick = await askButtons(items);
    if (pick && !state.placed.includes(pick.id)) state.placed.push(pick.id);
    save();
  }
  if (!ok()) return;
  showDone();
}

const STORIES = {
  home: playHome, bus: playBus, school: playSchool, cave: playCave,
  meadow: playMeadow, play: playGround, night: playNight,
};

function enter(next, quiet) {
  preloadArea(next);
  loadKitArea(next);
  activeEpoch++;
  breakGen++;
  if (breakResolve) { const fn = breakResolve; breakResolve = null; fn(); }
  releasePause();
  const token = activeEpoch;
  const ok = () => token === activeEpoch;
  away.clear();
  morning = null;
  guideSpot = null;
  extraGoals = [];
  seatShift = false;
  openMore(false);
  setDemo(null);
  route = [];
  setWalkLocked(false);
  cameraMode = 'fit';
  hideMorningSteps();
  area = CAST[next] ? next : 'home';
  state.lastArea = area;
  save();
  audio.stop();
  choices.innerHTML = '';
  caption.textContent = '';
  countLayer.hidden = true;
  actorWait = null;
  inviteBreak(false);
  $('title').hidden = true;
  $('break').hidden = true;
  $('words').hidden = true;
  $('stickers').hidden = true;
  $('settings').hidden = true;
  $('card').hidden = true;
  $('done').hidden = true;
  audio.lullaby(false);
  setMode('play');
  actors = [];
  layout();
  buildDaypath();
  placeAreaGoal(area);
  if (!quiet) {
    const run = STORIES[area] || playHome;
    run(ok).catch((err) => console.error(err));
  }
}

function showDone() {
  setMode('done');
  openMore(true);
  $('praise').hidden = true;
  $('done').hidden = false;
  $('done-line').textContent = lineText('c_done');
  const box = $('done-replay');
  box.innerHTML = '';
  for (const d of DAYS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'big';
    b.dataset.hit = '';
    b.dataset.hitId = 'replay-' + d.id;
    b.textContent = d.label;
    b.setAttribute('aria-label', 'Play ' + d.label + ' again');
    b.addEventListener('click', () => enter(d.id));
    box.appendChild(b);
  }
}

let breakResolve = null;
let breakPal = 'zebra';
function comfortFriend() {
  const map = { cave: 'dolphin', bus: 'unicorn', school: 'mia', play: 'mia', meadow: 'zebra', night: 'zebra', home: 'zebra' };
  return map[area] || 'zebra';
}
async function openBreak(fromStory, friend) {
  breakPal = friend || comfortFriend();
  const gen = ++breakGen;
  paused = true;
  inBreakVoice = true;
  setMode('break');
  $('break').hidden = false;
  $('break-line').textContent = lineText('s_break');
  await say('s_break', 'Collins');
  await say('p_care_i', 'Collins');
  celebrate('p_care_i', 'heart');
  inBreakVoice = false;
  audio.lullaby(true);
  const breath = $('breath');
  let phase = 0;
  clearInterval(breathTimer);
  breathTimer = setInterval(() => {
    phase ^= 1;
    breath.textContent = phase ? 'In' : 'Out';
  }, fast ? 200 : 4000);
  await new Promise((resolve) => {
    breakResolve = resolve;
    clearWaits();
    $('ready').dataset.wait = '1';
  });
  if (gen !== breakGen) return;
  $('ready').removeAttribute('data-wait');
  clearInterval(breathTimer);
  $('break').hidden = true;
  audio.lullaby(false);
  releasePause();
  if (!fromStory) setMode(area ? 'play' : 'title');
  await say('g_ready');
}

function showWords() {
  $('words').hidden = false;
  $('title').hidden = true;
  const box = $('word-cards');
  box.innerHTML = '';
  for (const s of SCRIPTS) {
    const heard = state.heard.includes(s.id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card' + (heard ? '' : ' off');
    b.dataset.hit = '';
    b.dataset.hitId = 'word-' + s.id;
    b.setAttribute('aria-label', heard ? s.text : 'Not yet');
    b.innerHTML = `<small>${s.place}</small>${s.text}`;
    b.addEventListener('click', () => say(s.id, 'Collins'));
    box.appendChild(b);
  }
}

function showStickers() {
  $('stickers').hidden = false;
  $('title').hidden = true;
  const box = $('sticker-book');
  box.innerHTML = '';
  const all = ['heart', 'apple', 'bus', 'shell', 'star', 'letter', 'flower', 'moon'];
  for (const id of all) {
    const have = state.stickers.includes(id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card' + (have ? '' : ' off');
    b.dataset.hit = '';
    b.dataset.hitId = 'book-' + id;
    b.setAttribute('aria-label', have ? id + ' sticker' : 'Sticker not yet');
    const faces = { heart: '❤️', apple: '🍎', bus: '🚌', shell: '🐚', star: '⭐', letter: 'A', flower: '🌸', moon: '🌙' };
    b.innerHTML = have ? `<span class="sticker-face">${faces[id] || '⭐'}</span>` : '···';
    box.appendChild(b);
  }
}

function showSettings() {
  $('settings').hidden = false;
  $('title').hidden = true;
  const skills = state.skills;
  $('skill-list').textContent = Object.keys(skills).map((k) => `${k}: ${rung(k, skills[k].level).label}`).join(' · ');
  $('vol-voice').value = String(Math.round(state.voice * 100));
  $('vol-music').value = String(Math.round(state.music * 100));
  $('vol-effects').value = String(Math.round(state.effects * 100));
  $('btn-calm').setAttribute('aria-pressed', state.calm ? 'true' : 'false');
  $('btn-calm').textContent = state.calm ? 'Calm colors on' : 'Calm colors';
}

function showCard() {
  $('card').hidden = false;
  $('settings').hidden = true;
  const box = $('card-list');
  box.innerHTML = '';
  const groups = new Map();
  for (const s of SCRIPTS) {
    if (!groups.has(s.place)) groups.set(s.place, []);
    groups.get(s.place).push(s.text);
  }
  groups.set('Moving through the day', ['next_bus', 'next_school', 'next_cave', 'next_meadow', 'next_play', 'next_night', 'g_onemore'].map((id) => lineText(id)));
  groups.set('Words that stay single', ['One.', 'Two.', 'Three.', 'School!', 'Bus!', 'Sun!']);
  for (const [place, lines] of groups) {
    const h = document.createElement('h3');
    h.textContent = place;
    box.appendChild(h);
    const ul = document.createElement('ul');
    for (const text of lines) {
      const li = document.createElement('li');
      li.textContent = text;
      ul.appendChild(li);
    }
    box.appendChild(ul);
  }
}

function applyLook() {
  document.body.classList.toggle('calm', !!state.calm);
  document.body.classList.toggle('motion', !reduce && !state.calm);
  audio.setMix({ voice: state.voice, music: state.music, effects: state.effects, calm: state.calm });
}

function setLevel(key, value) {
  state[key] = Math.max(0, Math.min(1, value));
  save();
  applyLook();
}

const roomArt = {};
function loadRoomArt() {
  for (const name of ['bed', 'rug', 'table', 'doormat', 'backpack_hook']) {
    const img = new Image();
    img.src = 'assets/art/world/interior/' + name + '.webp';
    roomArt[name] = img;
  }
}
loadRoomArt();
setSchoolPackImage(roomArt.backpack_hook);

function blitArt(img, x, y, w, h) {
  if (!img || !img.complete || !img.naturalWidth) return;
  ctx.drawImage(img, x - w / 2, y - h, w, h);
}

function roomLayout() {
  const w = stage.clientWidth || 390;
  const h = stage.clientHeight || 800;
  const short = h < 520;
  const top = 6;
  const bot = short ? 96 : Math.min(156, Math.max(118, h * 0.16));
  const packW = Math.min(short ? 110 : 160, w * 0.24);
  const bedW = Math.min(w * (short ? 0.38 : 0.7), (h - top - bot) * (short ? 0.78 : 0.58));
  const bedH = bedW * (318 / 332);
  const bed = {
    x: short ? w * 0.28 : w * 0.34,
    y: h - bot - (short ? 6 : 10),
  };
  const floorTop = Math.max(top + (short ? 70 : 120), bed.y - bedH - (short ? 8 : 18));
  const wallH = floorTop - top;
  const floorH = h - bot - floorTop;
  const wake = { x: bed.x - bedW * 0.02, y: bed.y - bedH * 0.52 };
  const sit = { x: bed.x - bedW * 0.02, y: bed.y - bedH * 0.02 };
  const stretch = { x: sit.x, y: sit.y - Math.min(120, bedH * 0.42) };
  const rugW = Math.min(w * 0.92, bedW * 1.55);
  const rug = { x: bed.x + bedW * 0.16, y: Math.min(h - bot + 6, bed.y + rugW * 0.02) };
  const winW = Math.min(short ? w * 0.2 : w * 0.34, Math.max(110, wallH * 0.7));
  const winH = Math.max(short ? 64 : 120, Math.min(wallH * 0.55, short ? 88 : wallH - 96));
  const window = {
    x: Math.min(w * (short ? 0.52 : 0.42), w - packW - 56),
    y: top + (short ? 36 : 78) + winH / 2,
    w: winW,
    h: winH,
  };
  const hook = {
    x: Math.min(w - packW * 0.55, window.x + winW * 0.85),
    y: 84 + packW,
    w: packW,
  };
  const doorW = Math.min(short ? 84 : 120, w * 0.2);
  const door = {
    x: Math.min(w - doorW * 0.62, w * (short ? 0.88 : 0.84)),
    y: Math.min(h - bot - 4, bed.y - bedH * 0.15),
    w: doorW,
  };
  const tableW = Math.min(w * 0.32, doorW * 1.7, short ? 130 : 220);
  const table = {
    x: Math.max(bed.x + bedW * 0.55, door.x - tableW * 0.15),
    y: Math.min(h - bot - 2, door.y + 6),
  };
  return {
    top, bot, wallH, floorTop, floorH, w, h,
    window, rug, rugW, bed, bedW, bedH, table, tableW, hook, door, wake, sit, stretch,
  };
}

function bedFrame(lay) {
  const bedW = lay.bedW;
  const bedH = lay.bedH;
  const left = lay.bed.x - bedW / 2;
  const top = lay.bed.y + bedH * 0.08 - bedH;
  return {
    left,
    top,
    pillow: { x: left + bedW * 0.3, y: top + bedH * 0.36 },
  };
}

function coverBedBunny(ctx, lay) {
  const img = roomArt.bed;
  if (!img || !img.complete || !img.naturalWidth) return;
  const bedW = lay.bedW;
  const bedH = lay.bedH;
  const frame = bedFrame(lay);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(frame.left + bedW * 0.56, frame.top + bedH * 0.34, bedW * 0.14, bedH * 0.13, 0.15, 0, 7);
  ctx.clip();
  ctx.drawImage(img, 150, 165, 90, 45, frame.left + bedW * 0.42, frame.top + bedH * 0.2, bedW * 0.28, bedH * 0.26);
  ctx.restore();
}

function drawSmallBunny(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f4efe6';
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = Math.max(2, s * 0.045);
  ctx.beginPath();
  ctx.ellipse(-s * 0.18, -s * 0.42, s * 0.1, s * 0.2, -0.25, 0, 7);
  ctx.ellipse(s * 0.18, -s * 0.42, s * 0.1, s * 0.2, 0.25, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f6c3d2';
  ctx.beginPath();
  ctx.ellipse(-s * 0.18, -s * 0.4, s * 0.04, s * 0.1, -0.25, 0, 7);
  ctx.ellipse(s * 0.18, -s * 0.4, s * 0.04, s * 0.1, 0.25, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#f4efe6';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.05, s * 0.26, s * 0.24, 0, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#241433';
  ctx.beginPath();
  ctx.arc(-s * 0.08, -s * 0.02, Math.max(1.5, s * 0.035), 0, 7);
  ctx.arc(s * 0.08, -s * 0.02, Math.max(1.5, s * 0.035), 0, 7);
  ctx.fill();
  ctx.restore();
}

function roundBox(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawRoomWindow(ctx, lay) {
  const win = lay.window;
  const ww = win.w;
  const wh = win.h;
  const x = win.x - ww / 2;
  const y = win.y - wh / 2;
  ctx.fillStyle = 'rgba(255, 214, 120, .42)';
  ctx.beginPath();
  ctx.ellipse(win.x, lay.floorTop + 10, ww * 0.85, Math.max(18, wh * 0.16), 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#c9845a';
  roundBox(ctx, x - 8, y - 8, ww + 16, wh + 22, 16);
  ctx.fill();
  ctx.strokeStyle = '#8a4e28';
  ctx.lineWidth = 3;
  ctx.stroke();
  const grd = ctx.createLinearGradient(x, y, x, y + wh);
  grd.addColorStop(0, '#fff1b8');
  grd.addColorStop(0.45, '#c5e6f8');
  grd.addColorStop(1, '#8ec8ee');
  ctx.fillStyle = grd;
  roundBox(ctx, x, y, ww, wh, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a4e28';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(win.x, y + 4);
  ctx.lineTo(win.x, y + wh - 4);
  ctx.moveTo(x + 4, win.y);
  ctx.lineTo(x + ww - 4, win.y);
  ctx.stroke();
  ctx.fillStyle = '#fff6ea';
  ctx.strokeStyle = '#e7c2b0';
  ctx.lineWidth = 2;
  const curtain = (side) => {
    const cx = side < 0 ? x - 2 : x + ww + 2;
    ctx.beginPath();
    ctx.moveTo(cx, y - 4);
    ctx.quadraticCurveTo(cx + side * ww * 0.22, y + wh * 0.2, cx + side * ww * 0.08, y + wh * 0.92);
    ctx.quadraticCurveTo(cx + side * ww * 0.02, y + wh * 0.4, cx, y - 4);
    ctx.fill();
    ctx.stroke();
  };
  curtain(-1);
  curtain(1);
  ctx.fillStyle = '#e7b08a';
  ctx.fillRect(x - 6, y + wh - 2, ww + 12, 10);
  ctx.strokeStyle = '#8a4e28';
  ctx.strokeRect(x - 6, y + wh - 2, ww + 12, 10);
}

function drawTinyBear(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c4844a';
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = Math.max(1.5, s * 0.06);
  ctx.beginPath();
  ctx.arc(-s * 0.22, -s * 0.18, s * 0.16, 0, 7);
  ctx.arc(s * 0.22, -s * 0.18, s * 0.16, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, s * 0.08, s * 0.28, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f3d2b0';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.14, s * 0.12, s * 0.1, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#241433';
  ctx.beginPath();
  ctx.arc(-s * 0.08, s * 0.02, Math.max(1.2, s * 0.035), 0, 7);
  ctx.arc(s * 0.08, s * 0.02, Math.max(1.2, s * 0.035), 0, 7);
  ctx.fill();
  ctx.restore();
}

function drawRoomPicture(ctx, px, py, pic) {
  ctx.fillStyle = '#c9845a';
  roundBox(ctx, px - pic / 2, py - pic * 0.42, pic, pic * 0.84, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a4e28';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff8ee';
  roundBox(ctx, px - pic * 0.38, py - pic * 0.3, pic * 0.76, pic * 0.6, 4);
  ctx.fill();
  drawTinyBear(ctx, px, py + pic * 0.02, pic * 0.32);
}

function drawRoomKeepsakes(ctx, lay) {
  const winTop = lay.window.y - lay.window.h / 2;
  const winLeft = lay.window.x - lay.window.w / 2;
  const pic = Math.max(42, Math.min(68, lay.w * 0.13));
  let px = Math.max(pic * 0.6 + 6, Math.min(lay.w * 0.16, winLeft - pic * 0.65));
  let py = Math.max(lay.top + pic * 0.5, Math.min(winTop - pic * 0.2, lay.top + 48));
  if (px + pic / 2 > winLeft - 4 || py + pic * 0.42 > winTop - 2) {
    if (winTop - lay.top < 52) return;
    px = Math.min(lay.window.x, winLeft - pic * 0.2);
    py = lay.top + (winTop - lay.top) * 0.5;
    if (py + pic * 0.45 > winTop) return;
  }
  drawRoomPicture(ctx, px, py, pic);
  const shelfW = Math.min(78, lay.w * 0.16);
  const sx = px + pic * 0.55 + 8;
  const sy = py + pic * 0.05;
  const under = lay.window.y + lay.window.h / 2 + 18;
  if (under + 20 < lay.floorTop) {
    const ux = Math.max(16, lay.window.x - lay.window.w * 0.35);
    ctx.fillStyle = '#c9845a';
    roundBox(ctx, ux, under, shelfW, 8, 3);
    ctx.fill();
    ctx.strokeStyle = '#8a4e28';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawTinyBear(ctx, ux + shelfW * 0.5, under - 4, shelfW * 0.34);
  }
}

function drawRoomDoor(ctx, lay) {
  const open = (morning && morning.doorAmt) || 0;
  const doorW = lay.door.w;
  const doorH = doorW * 1.7;
  const dx = lay.door.x;
  const dy = lay.door.y;
  const x = dx - doorW / 2;
  const y = dy - doorH;
  ctx.fillStyle = '#c9845a';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + doorH * 0.42);
  ctx.arc(dx, y + doorH * 0.42, doorW * 0.62, Math.PI, 0);
  ctx.lineTo(x + doorW + 10, y + doorH + 6);
  ctx.lineTo(x - 10, y + doorH + 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a4e28';
  ctx.lineWidth = 3;
  ctx.stroke();
  const leaf = Math.max(doorW * 0.22, doorW * (1 - open * 0.78));
  const lx = x + open * doorW * 0.55;
  ctx.fillStyle = '#3d8f98';
  ctx.beginPath();
  ctx.moveTo(lx, y + doorH * 0.46);
  ctx.arc(lx + leaf / 2, y + doorH * 0.46, leaf / 2, Math.PI, 0);
  ctx.lineTo(lx + leaf, y + doorH);
  ctx.lineTo(lx, y + doorH);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#7ec8d0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lx + leaf * 0.5, y + doorH * 0.34, doorW * 0.1, 0, 7);
  ctx.moveTo(lx + leaf * 0.5 - doorW * 0.1, y + doorH * 0.34);
  ctx.lineTo(lx + leaf * 0.5 + doorW * 0.1, y + doorH * 0.34);
  ctx.moveTo(lx + leaf * 0.5, y + doorH * 0.34 - doorW * 0.1);
  ctx.lineTo(lx + leaf * 0.5, y + doorH * 0.34 + doorW * 0.1);
  ctx.stroke();
  ctx.fillStyle = '#e2b04a';
  ctx.beginPath();
  ctx.arc(lx + leaf - doorW * 0.12, y + doorH * 0.62, Math.max(3, doorW * 0.06), 0, 7);
  ctx.fill();
  ctx.strokeStyle = '#241433';
  ctx.lineWidth = 2;
  ctx.stroke();
  blitArt(roomArt.doormat, dx, dy + 6, doorW * 0.95, doorW * 0.42);
}

function drawBedroom(ctx, w, h) {
  const calm = reducedMotion() || state.calm;
  const lay = roomLayout();
  ctx.fillStyle = '#f6d7a8';
  ctx.fillRect(0, lay.floorTop, w, h - lay.floorTop);
  ctx.fillStyle = '#f3e6cf';
  ctx.fillRect(0, 0, w, lay.floorTop);
  ctx.fillStyle = '#e7d3b0';
  ctx.fillRect(0, lay.floorTop - 10, w, 14);
  drawRoomWindow(ctx, lay);
  drawRoomKeepsakes(ctx, lay);
  const rugW = lay.rugW;
  blitArt(roomArt.rug, lay.rug.x, lay.rug.y + rugW * 0.16, rugW, rugW * 0.55);
  const bedW = lay.bedW;
  const bedH = lay.bedH;
  blitArt(roomArt.bed, lay.bed.x, lay.bed.y + bedH * 0.08, bedW, bedH);
  coverBedBunny(ctx, lay);
  const frame = bedFrame(lay);
  const tableW = lay.tableW;
  blitArt(roomArt.table, lay.table.x, lay.table.y, tableW, tableW * (200 / 220));
  const me = actor('collins');
  if (me) {
    const lying = me.pose === 'bed';
    const spot = morning.spot || lay.bed;
    if (lying) {
      const drawn = Math.min(bedW * 0.5, bedH * 0.58);
      const head = { x: frame.left + bedW * 0.4, y: frame.top + bedH * 0.28 };
      ctx.save();
      ctx.translate(head.x, head.y);
      ctx.rotate(-0.7);
      drawCharacter(ctx, 'collins', 0, drawn, drawn, {
        mood: 'happy', t: params.t, reduced: calm, facing: 'front', worldTile: drawn / 1.4, pose: '',
      });
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(frame.left + bedW * 0.58, frame.top + bedH * 0.5, bedW * 0.36, bedH * 0.26);
      ctx.clip();
      blitArt(roomArt.bed, lay.bed.x, lay.bed.y + bedH * 0.08, bedW, bedH);
      ctx.restore();
    } else if (me.pose === 'wave') {
      const tile = Math.max(64, Math.min(bedW * 0.28, 130));
      const drawn = tile * 1.4;
      drawCharacter(ctx, 'collins', spot.x, spot.y, drawn, {
        mood: 'happy', t: params.t, reduced: calm, facing: 'front', worldTile: tile, pose: '',
      });
      ctx.strokeStyle = '#c47a5a';
      ctx.lineWidth = Math.max(6, drawn * 0.07);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(spot.x - drawn * 0.16, spot.y - drawn * 0.55);
      ctx.quadraticCurveTo(spot.x - drawn * 0.42, spot.y - drawn * 0.95, spot.x - drawn * 0.04, spot.y - drawn * 1.02);
      ctx.moveTo(spot.x + drawn * 0.16, spot.y - drawn * 0.55);
      ctx.quadraticCurveTo(spot.x + drawn * 0.42, spot.y - drawn * 0.95, spot.x + drawn * 0.04, spot.y - drawn * 1.02);
      ctx.stroke();
    } else {
      drawCharacter(ctx, 'collins', spot.x, spot.y, Math.max(84, bedW * 0.36), {
        mood: 'happy', t: params.t, reduced: calm, facing: 'front', worldTile: 68,
        pose: '',
        pack: wearingPack || !!(morning && morning.pack),
        packAmt: me.packAmt == null ? 1 : me.packAmt,
      });
    }
  }
  drawSmallBunny(ctx, frame.left + bedW * 0.8, frame.top + bedH * 0.62, Math.max(20, bedW * 0.1));
  if (!wearingPack) {
    const hw = lay.hook.w;
    blitArt(roomArt.backpack_hook, lay.hook.x, lay.hook.y, hw, hw * 1.15);
  }
  drawRoomDoor(ctx, lay);
  const g = morning.guide;
  if (g && g.screen) {
    ctx.strokeStyle = '#ffcf3f';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(g.x, g.y - 24, 40, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function paint(now) {
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const dpr = Math.min(2, devicePixelRatio || 1);
  if (view.width !== Math.floor(w * dpr) || view.height !== Math.floor(h * dpr)) {
    view.width = Math.floor(w * dpr);
    view.height = Math.floor(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  params.t = now / 1000;
  window.__collinsStickers = state.placed.map((id) => id.replace('place-', ''));
  const calm = reducedMotion() || state.calm;
  if (mode === 'title') {
    const m = metricsFor('home', w, h);
    const camX = Math.max(m.mapW <= w ? (m.mapW - w) / 2 : 0, Math.min(4.6 * m.tile - w * 0.42, Math.max(0, m.mapW - w)));
    const camY = Math.max(m.mapH <= h ? (m.mapH - h) / 2 : 0, Math.min(2.4 * m.tile, Math.max(0, m.mapH - h)));
    const pals = [
      ['collins', 5.15, 8.65],
      ['zebra', 6.55, 9.15],
      ['mia', 3.45, 8.25],
    ];
    drawWorld(ctx, {
      area: 'home', cam: { x: camX, y: camY }, metrics: m, t: params.t, calm,
      flags: { doorOpen: true },
      actors: pals.map(([kind, tx, ty]) => ({
        y: ty * m.tile,
        draw: () => drawCharacter(ctx, kind, tx * m.tile, ty * m.tile, m.tile * 1.35, {
          mood: 'happy', t: params.t, reduced: calm, worldTile: m.tile, facing: 'front',
        }),
      })),
    });
    return;
  }
  if (worldOn && morning && morning.inside) {
    drawBedroom(ctx, w, h);
    return;
  }
  if (worldOn) {
    const drawActors = mode === 'shells' ? [] : actors.filter((a) => !a.away).map((a) => ({
      y: a.seated ? a.wy + 70 : a.wy,
      draw: () => {
        const tile = worldMetrics().tile;
        const stageBox = worldMetrics();
        const swimming = a.kind === 'dolphin' && area === 'cave';
        const snug = stageBox.vh < 250 || stageBox.vw < 360;
        if (swimming) drawSwimPool(ctx, a.wx, a.wy, tile, params.t, calm, { snug });
        drawCharacter(ctx, a.kind, a.wx, a.wy, a.h, {
          mood: a.mood, glow: a.glow, t: params.t, reduced: calm, dir: a.dir || 1,
          facing: a.facing, step: a.step, worldTile: tile,
          moving: (a.id === 'collins' && (joy.dx || joy.dy || route.length || (morning && morning.walkingId === 'collins')))
            || (morning && morning.walkingId === a.id),
          pack: a.id === 'collins' && (wearingPack || !!(morning && morning.pack)),
          packAmt: a.packAmt == null ? 1 : a.packAmt,
          pose: a.pose || '',
          seated: !!a.seated,
          swim: swimming,
        });
        paintHold(ctx, a);
        if (swimming) drawSwimPool(ctx, a.wx, a.wy, tile, params.t, calm, { front: true, snug });
      },
    }));
    if (gift) {
      drawActors.push({
        y: gift.y + 40,
        draw: () => drawShareThing(ctx, gift.x, gift.y, gift.kind, gift.n),
      });
    }
    const g = (morning && morning.guide) || guideSpot;
    const me = actor('collins');
    const zoom = moonZoomOn(worldMetrics());
    const lift = choiceLiftOn();
    if (zoom || lift) ctx.save();
    if (zoom) {
      const box = worldMetrics();
      ctx.translate(box.vw * 0.5, box.vh * 0.42);
      ctx.scale(MOON_ZOOM, MOON_ZOOM);
      ctx.translate(-box.vw * 0.5, -box.vh * 0.42);
    } else if (lift) ctx.translate(0, -64);
    drawWorld(ctx, {
      area, cam, metrics: worldMetrics(), t: params.t, calm, flags: worldFlags(),
      actors: drawActors,
      guide: g ? {
        x: g.x, y: g.y, hand: !!g.hand, trail: !!g.trail,
        fromX: me ? me.wx : g.x, fromY: me ? me.wy : g.y,
      } : null,
    });
    if (zoom || lift) ctx.restore();
    drawPortrait();
    drawBreakPal();
    return;
  }
  drawBackground(ctx, area, w, h, params.t, calm);
  for (const p of props) drawProp(ctx, p);
  for (const f of finds) drawWorldFind(ctx, f);
  if (!calm && (area === 'meadow' || area === 'home')) {
    butterfly(ctx, w * 0.3, h * 0.22, params.t, false);
    butterfly(ctx, w * 0.72, h * 0.16, params.t + 1, false);
  }
  if (mode !== 'shells') {
    const drawList = actors.filter((a) => !a.away).map((a) => ({ a, s: footSlot(a) })).sort((p, q) => p.s.y - q.s.y);
    for (const item of drawList) {
      const a = item.a;
      drawCharacter(ctx, a.kind, item.s.x, item.s.y, a.h, {
        mood: a.mood, glow: a.glow, t: params.t, reduced: calm, dir: a.dir || 1,
        facing: a.facing, step: a.step,
        moving: (a.id === 'collins' && (joy.dx || joy.dy || walk || (morning && morning.walking))) || (morning && morning.walkingId === a.id),
        pack: a.id === 'collins' && (wearingPack || (morning && morning.pack)),
        packAmt: a.packAmt == null ? 1 : a.packAmt,
        pose: a.pose || '',
      });
      paintHold(ctx, a);
    }
  }
  drawPortrait();
  drawBreakPal();
}

function drawBreakPal() {
  const face = $('break-face');
  const layer = $('break');
  if (!face || !layer || layer.hidden) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = face.clientWidth || 180;
  const h = face.clientHeight || 140;
  const pw = Math.floor(w * dpr);
  const ph = Math.floor(h * dpr);
  if (face.width !== pw || face.height !== ph) {
    face.width = pw;
    face.height = ph;
  }
  const c = face.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  drawCharacter(c, breakPal, w / 2, h - 6, Math.min(h * 0.92, 130), {
    mood: 'calm', t: params.t, reduced: reducedMotion() || state.calm,
  });
}

function drawPortrait() {
  const face = $('count-face');
  if (!face || countLayer.hidden) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const w = face.clientWidth || 88;
  const h = face.clientHeight || 112;
  const pw = Math.floor(w * dpr);
  const ph = Math.floor(h * dpr);
  if (face.width !== pw || face.height !== ph) {
    face.width = pw;
    face.height = ph;
  }
  const c = face.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  const s = Math.min(w * 0.9, h * 0.78);
  drawCharacter(c, 'collins', w / 2, h - 3, s, { mood: 'happy', t: params.t, reduced: reducedMotion() || state.calm });
}

function step(dt) {
  if (worldOn) {
    stepWorld(dt);
    return;
  }
  const a = actor('collins');
  if (!a || mode === 'shells' || mode === 'title' || mode === 'break') return;
  let vx = joy.dx;
  let vy = joy.dy;
  if (walk) {
    const s = footSlot(a);
    const dx = walk.x - s.x;
    const dy = walk.y - s.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 8) walk = null;
    else { vx = dx / dist; vy = dy / dist; }
  }
  if (vx || vy) {
    if (vx < -0.15) a.dir = -1;
    else if (vx > 0.15) a.dir = 1;
    a.ox += vx * 240 * dt;
    a.oy += vy * 240 * dt;
    clampPlayer();
    placeHotspots();
    const foot = a.baseY + a.oy;
    if (area === 'home' && foot > stage.clientHeight - 28 && performance.now() - safetyAt > 2000) {
      safetyAt = performance.now();
      a.oy -= 48;
      clampPlayer();
      say('c_close').then(() => say('c_wait'));
    }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  paint(now);
  if (worldOn) {
    syncActors();
    syncGuide();
    syncDiscoveries();
  }
  const cow = busCowSpot();
  const cowBtn = hotspots.querySelector('[data-hit-id="find-cow"]');
  if (cowBtn && area === 'bus' && mode !== 'shells' && !worldOn) {
    cowBtn.hidden = !cow;
    if (cow) {
      cowBtn.style.left = cow.x + 'px';
      cowBtn.style.top = cow.y + 'px';
      cowBtn.style.width = Math.max(64, cow.w) + 'px';
      cowBtn.style.height = Math.max(64, cow.h) + 'px';
    }
  }
  const moon = nightMoonSpot();
  const moonBtn = hotspots.querySelector('[data-hit-id="find-moon"]');
  if (moonBtn && area === 'night' && mode !== 'shells' && !worldOn) {
    moonBtn.hidden = !moon;
    if (moon) {
      moonBtn.style.left = moon.x + 'px';
      moonBtn.style.top = moon.y + 'px';
      moonBtn.style.width = Math.max(64, moon.w) + 'px';
      moonBtn.style.height = Math.max(64, moon.h) + 'px';
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function syncSound() {
  audio.setMuted(!state.sound);
  const b = $('btn-sound');
  b.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
  b.setAttribute('aria-label', state.sound ? 'Sound is on' : 'Sound is off');
}

function inspect() {
  const sr = stage.getBoundingClientRect();
  if (mode === 'shells' || !countLayer.hidden) {
    const portrait = countPortrait.getBoundingClientRect();
    const shells = [...shellTray.querySelectorAll('button')].map((el) => {
      const r = el.getBoundingClientRect();
      return { id: el.dataset.hitId, x: r.x, y: r.y, w: r.width, h: r.height };
    });
    const pb = { id: 'collins', x: portrait.x, y: portrait.y, w: portrait.width, h: portrait.height };
    const covered = shells.filter((s) => !(s.x + s.w < pb.x || pb.x + pb.w < s.x || s.y + s.h < pb.y || pb.y + pb.h < s.y))
      .map((s) => ({ id: 'collins', by: s.id }));
    return { area, mode: 'shells', characters: [pb], shells, props: [], covered };
  }
  const characters = actors.map((a) => {
    const s = (worldOn && a.park && !actorOnStage(a)) ? a.park : footSlot(a);
    let x = sr.left + s.x - s.w / 2;
    let y = sr.top + s.y - s.h;
    const w = s.w;
    const h = s.h;
    if (x < sr.left) x = sr.left;
    if (y < sr.top) y = sr.top;
    if (x + w > sr.right) x = sr.right - w;
    if (y + h > sr.bottom) y = sr.bottom - h;
    return {
      id: a.id, kind: a.kind,
      x, y, w, h,
      torso: { x: x + w / 2, y: y + h * 0.45 },
    };
  });
  const propBoxes = props.map((p) => ({ ...p, x: sr.left + p.x, y: sr.top + p.y }));
  const localSlots = actors.map(footSlot);
  const covered = occlusionList(localSlots, props);
  return { area, mode, characters, props: propBoxes, covered, miss: missNote };
}

const ART_ROOT = 'assets/art/';
const BG_NAME = {
  home: 'home', bus: 'bus', school: 'school', cave: 'cave',
  meadow: 'field', play: 'playground', night: 'night',
};
const areaLoads = new Map();
function loadArt(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function preloadArea(areaName) {
  const file = BG_NAME[areaName] || 'home';
  if (areaLoads.has(file)) return areaLoads.get(file);
  const job = Promise.all(['portrait', 'landscape'].map(async (ori) => {
    const key = ori === 'portrait' ? ':port' : ':land';
    setSprite('bg:' + file + key, await loadArt(`${ART_ROOT}backgrounds/${file}_${ori}.webp`));
  }));
  areaLoads.set(file, job);
  return job;
}
async function preloadCore() {
  const chars = ['collins', 'mia', 'jo', 'sam', 'rio', 'driver', 'zebra', 'dolphin', 'unicorn', 'lion', 'elephant', 'cow', 'bear', 'cat', 'puppy'];
  const props = ['flower', 'letter', 'shell', 'ball', 'moon', 'star_sticker', 'bus', 'school', 'sun', 'tree', 'apple', 'dog', 'egg', 'fish', 'hat', 'map', 'pot'];
  await Promise.all([
    ...chars.map(async (name) => setSprite('char:' + name, await loadArt(`${ART_ROOT}characters/${name}.webp`))),
    ...props.map(async (name) => setSprite('prop:' + name, await loadArt(`${ART_ROOT}props/${name}.webp`))),
    preloadArea('home'),
    loadKitCharacters(),
    loadKitArea('home'),
  ]);
  window.__collins.artReady = true;
}

const ACTIVITIES = {
  b: (ok) => learnLetters(ok, {
    hint: 'goal_b', mark: 'B', name: 'letter_b', sound: 'b_says_b',
    steps: [
      { x: 3.3, y: 7.75, line: 'word_bear' },
      { x: 6.6, y: 8.55, line: 'word_ball' },
      { x: 2.4, y: 9.5, line: 'word_bucket' },
    ],
    decoy: { x: 8.4, y: 9.6 },
  }),
  seat: async (ok) => {
    await chooseSeat(ok);
    await say('i_did_it');
  },
  shells: (ok) => learnCount(ok, 3, (i) => tileXY(7.2 + (i - 1) * 0.7, 8.4), 'goal_shells', 'dolphin'),
  star: async (ok) => {
    await say('goal_star');
    showMark('S');
    await say('letter_s');
    await say('s_says_s');
    await waitGuide('starfish', 'Starfish', tileXY(5.2, 9.2), { hint: 'goal_star' });
    hideMark();
    await say('word_star');
    await say('i_did_it');
  },
  hook: async (ok) => {
    await say('goal_hook');
    showMark('C');
    await say('letter_c');
    await waitGuide('hook', 'Hook', tileXY(6.4, 1.25), { hint: 'goal_hook' });
    hideMark();
    await say('c_says_k');
    await say('i_did_it');
  },
  share: async (ok) => {
    await say('goal_share');
    await waitGuide('share-jo', 'Jo', tileXY(5.6, 7.4), { hint: 'goal_share' });
    await passItem('jo', 'apple');
    await say('s_oneeach');
    await waitGuide('share-rio', 'Rio', tileXY(11.2, 9.2), { hint: 'goal_share' });
    await passItem('rio', 'apple');
    await say('s_oneeach');
    await say('i_did_it');
  },
  swing: async (ok) => {
    await say('goal_swing');
    await waitGuide('swing', 'Swing', tileXY(6.1, 4.6), { hint: 'goal_swing' });
    await say('s_myturn');
    await waitGuide('turn-mia', 'Mia', tileXY(5.6, 8.3), { hint: 'goal_swing' });
    await say('s_turnyou');
    await say('i_did_it');
  },
  moon: async (ok) => {
    await say('goal_moon');
    await waitGuide('moon', 'Moon', tileXY(2.4, 1.5), { hint: 'goal_moon' });
    await say('i_did_it');
  },
};

async function playActivity(name) {
  window.__collins._activityDone = false;
  const ok = () => true;
  await ACTIVITIES[name](ok);
  window.__collins._activityDone = true;
}

window.__collins = {
  enter,
  showMorningSteps,
  playActivity,
  setPlays(n) { state.plays = n | 0; save(); },
  inspect,
  layout,
  prepare: async (name) => {
    const which = name || area || 'home';
    await preloadArea(which);
    await loadKitArea(which);
  },
  artReady: false,
  openBreak: () => openBreak(false),
  showShells(n) {
    area = 'cave';
    buildDaypath();
    countLayer.hidden = false;
    hotspots.hidden = true;
    setMode('shells');
    $('title').hidden = true;
    const slots = countSlots(shellTray.clientWidth || 240, shellTray.clientHeight || 180, 80);
    const groups = packCount(n || 5, Math.max(1, slots));
    renderShellButtons(groups, 0);
    layout();
  },
  async stepIntoRoad() {
    const a = actor('collins');
    if (!a) return { ok: false };
    if (worldOn) {
      const m = worldMetrics();
      const road = marker('home', 'road');
      a.wx = (road.c + 0.5) * m.tile;
      a.wy = (road.r + 0.8) * m.tile;
      const before = a.wy;
      cameraMode = 'follow';
      updateCamera();
      await say('c_close');
      a.wy = before - m.tile * 1.6;
      updateCamera();
      return { inRoad: true, before, after: a.wy, line: caption.textContent };
    }
    a.oy = 9999;
    clampPlayer();
    const before = a.baseY + a.oy;
    const inRoad = before > stage.clientHeight - 28;
    if (inRoad) {
      a.oy -= 60;
      clampPlayer();
      await say('c_close');
    }
    return { inRoad, before, after: a.baseY + a.oy, line: caption.textContent };
  },
  debugMiss() {
    $('title').hidden = true;
    setMode('play');
    missNote = '';
    const items = [
      { id: 'word-school', label: 'school', html: '<strong>school</strong>', correct: true },
      { id: 'word-bus', label: 'bus', html: '<strong>bus</strong>', correct: false, wrong: true },
      { id: 'word-tree', label: 'tree', html: '<strong>tree</strong>', correct: false, wrong: true },
    ];
    practiceChoice('words', items, ['u_word_lets', 'c_schoolw'], 'praise1');
  },
};

$('go').addEventListener('click', () => { audio.unlock(); enter(state.lastArea || 'home'); });

function goHome() {
  setWalkLocked(false);
  activeEpoch++;
  breakGen++;
  if (breakResolve) { const fn = breakResolve; breakResolve = null; fn(); }
  releasePause();
  audio.stop();
  setMode('title');
  $('title').hidden = false;
  $('done').hidden = true;
  $('words').hidden = true;
  $('stickers').hidden = true;
  $('settings').hidden = true;
  $('break').hidden = true;
  choices.innerHTML = '';
  buildDaypath();
}

const HOME_HOLD_MS = 1000;
const HOME_RING = 88;
function bindHold(button, onDone) {
  const ring = button.querySelector('.hold-ring circle');
  let timer = 0;
  let raf = 0;
  let start = 0;
  let armed = false;
  const paint = (p) => { if (ring) ring.style.strokeDashoffset = String(HOME_RING * (1 - p)); };
  const stop = () => {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    armed = false;
    button.classList.remove('holding');
    paint(0);
  };
  button.addEventListener('pointerdown', (e) => {
    if (e.button != null && e.button !== 0) return;
    e.preventDefault();
    try { button.setPointerCapture(e.pointerId); } catch (err) { /* a mouse tap still fills the ring */ }
    armed = true;
    start = performance.now();
    button.classList.add('holding');
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / HOME_HOLD_MS);
      paint(p);
      if (armed && p < 1) raf = requestAnimationFrame(tick);
    };
    tick();
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!armed) return;
      stop();
      onDone();
    }, HOME_HOLD_MS);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => {
    button.addEventListener(ev, () => { if (armed) stop(); });
  });
}
bindHold($('btn-home'), goHome);
bindHold($('done-home'), goHome);
$('btn-replay').addEventListener('click', () => {
  audio.unlock();
  const last = audio.lastSpoken();
  if (last.id) say(last.id, last.speaker);
});
$('btn-show').addEventListener('click', () => { audio.unlock(); runDemo(); });
$('btn-activity-show').addEventListener('click', () => { audio.unlock(); runDemo(); });
$('btn-more').addEventListener('click', () => {
  audio.unlock();
  openMore($('more-row').hidden);
});
$('btn-sound').addEventListener('click', () => {
  audio.unlock();
  state.sound = !state.sound;
  save();
  syncSound();
});
$('btn-break').addEventListener('click', () => { audio.unlock(); openBreak(false); });
$('ready').addEventListener('click', () => { if (breakResolve) { const fn = breakResolve; breakResolve = null; fn(); } });
$('open-words').addEventListener('click', () => { audio.unlock(); showWords(); });
$('words-close').addEventListener('click', () => { $('words').hidden = true; if (mode === 'title' || $('title').hidden === false) $('title').hidden = false; });
$('open-stickers').addEventListener('click', () => { audio.unlock(); showStickers(); });
$('stickers-close').addEventListener('click', () => { $('stickers').hidden = true; $('title').hidden = false; });
$('open-grown').addEventListener('click', () => showSettings());
$('settings-close').addEventListener('click', () => { $('settings').hidden = true; if (mode === 'title') $('title').hidden = false; });
$('open-card').addEventListener('click', () => showCard());
$('card-close').addEventListener('click', () => { $('card').hidden = true; $('settings').hidden = false; });
$('card-print').addEventListener('click', () => window.print());
$('vol-voice').addEventListener('input', (e) => setLevel('voice', Number(e.target.value) / 100));
$('vol-music').addEventListener('input', (e) => setLevel('music', Number(e.target.value) / 100));
$('vol-effects').addEventListener('input', (e) => setLevel('effects', Number(e.target.value) / 100));
$('btn-calm').addEventListener('click', () => { state.calm = !state.calm; save(); applyLook(); showSettings(); });
$('btn-reset').addEventListener('click', () => { $('reset-ask').hidden = false; });
$('reset-no').addEventListener('click', () => { $('reset-ask').hidden = true; });
$('reset-yes').addEventListener('click', () => {
  state = resetState();
  syncSound();
  $('skill-list').textContent = 'Fresh start';
  $('reset-ask').hidden = true;
});

const joyEl = $('joy');
const knob = $('knob');
function joySet(px, py) {
  const r = joyEl.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  let dx = px - cx;
  let dy = py - cy;
  const max = r.width / 2;
  const dist = Math.hypot(dx, dy) || 1;
  if (dist > max) { dx = dx / dist * max; dy = dy / dist * max; }
  joy.dx = dx / max;
  joy.dy = dy / max;
  knob.style.left = (r.width / 2 + dx - 24) + 'px';
  knob.style.top = (r.height / 2 + dy - 24) + 'px';
}
function joyEnd() {
  joy.dx = 0; joy.dy = 0; joy.pid = null;
  knob.style.left = '19px'; knob.style.top = '19px';
}
joyEl.addEventListener('pointerdown', (e) => {
  if (walkLocked) return;
  audio.unlock();
  joy.pid = e.pointerId;
  joyEl.setPointerCapture(e.pointerId);
  joySet(e.clientX, e.clientY);
});
joyEl.addEventListener('pointermove', (e) => { if (e.pointerId === joy.pid) joySet(e.clientX, e.clientY); });
joyEl.addEventListener('pointerup', joyEnd);
joyEl.addEventListener('pointercancel', joyEnd);

view.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (walkLocked || mode === 'shells' || mode === 'title') return;
  const r = view.getBoundingClientRect();
  const sx = e.clientX - r.left;
  const sy = e.clientY - r.top;
  if (worldOn) {
    const me = actor('collins');
    if (!me) return;
    const goal = screenToWorld(sx, sy, cam);
    const m = worldMetrics();
    route = findPath(area, me.wx, me.wy, goal.x, goal.y, m.tile, worldFlags());
    walk = null;
    return;
  }
  walk = { x: sx, y: sy };
});

addEventListener('pointerdown', () => audio.unlock(), { once: false });
addEventListener('resize', () => { if (mode !== 'title') layout(); });
if (window.ResizeObserver) new ResizeObserver(() => { if (actors.length) layout(); }).observe(stage);

matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
  reduce = e.matches;
  applyLook();
});

syncSound();
applyLook();
buildDaypath();
setMode('title');
audio.loadClips();
preloadCore();
if ('serviceWorker' in navigator) {
  const hadWorker = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadWorker || reloading) return;
    if (document.body.dataset.mode !== 'title') {
      swReloadPending = true;
      return;
    }
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

