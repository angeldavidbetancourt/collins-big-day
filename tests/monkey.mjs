/**
 * Kid Playtester monkey.
 * Taps like a distracted 5-year-old across every scene at phone and tablet sizes.
 * Fails on page errors, a stuck screen, or a character hidden or off screen.
 *
 *   python3 -m http.server 8765
 *   node tests/monkey.mjs
 *
 * MONKEY_MS   total tapping time in ms (default 180000, a few minutes)
 * MONKEY_SEED reproducible tap order (default 2696)
 * MONKEY_URL  default http://127.0.0.1:8765/index.html?fast=1
 */
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const URL = process.env.MONKEY_URL || process.argv[2] || 'http://127.0.0.1:8765/index.html?fast=1';
const TOTAL_MS = Number(process.env.MONKEY_MS || 180000);
const SEED = Number(process.env.MONKEY_SEED || 2696);
const OUT = path.resolve('docs/screenshots/m1/monkey-report.json');

const AREAS = ['home', 'bus', 'school', 'cave', 'meadow', 'play', 'night'];
const NEED = {
  home: ['collins', 'zebra', 'mia'],
  bus: ['collins', 'driver', 'unicorn'],
  school: ['collins', 'unicorn', 'mia', 'sam', 'teacher'],
  cave: ['collins', 'dolphin', 'elephant', 'unicorn', 'lion'],
  meadow: ['collins', 'zebra', 'jo', 'rio'],
  play: ['collins', 'mia', 'sam', 'jo'],
  night: ['collins', 'zebra'],
};
const VIEWPORTS = [
  { name: 'iphone', width: 390, height: 844 },
  { name: 'iphone-land', width: 844, height: 390 },
  { name: 'ipad', width: 820, height: 1180 },
  { name: 'ipad-land', width: 1180, height: 820 },
];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function characterProblems(info, area, vw) {
  const problems = [];
  if (!info) return ['inspect returned nothing'];
  if (info.covered && info.covered.length) problems.push('occluded ' + JSON.stringify(info.covered));
  const cast = info.characters || [];
  for (const id of NEED[area] || []) {
    if (!cast.some((c) => c.id === id)) problems.push('missing ' + id);
  }
  for (const c of cast) {
    if (c.x < -1 || c.y < -1 || c.x + c.w > vw.width + 1 || c.y + c.h > vw.height + 1) {
      problems.push(`offscreen ${c.id} ${Math.round(c.x)},${Math.round(c.y)} ${Math.round(c.w)}x${Math.round(c.h)}`);
    }
    if (c.w < 64 || c.h < 64) problems.push(`tiny ${c.id} ${Math.round(c.w)}x${Math.round(c.h)}`);
  }
  return problems;
}

async function settle(page, area) {
  await page.evaluate(async (name) => {
    const clickIf = (id) => {
      const el = document.querySelector(`[data-hit-id="${id}"]`);
      if (!el) return;
      const overlay = el.closest('.overlay');
      if (overlay && overlay.hidden) return;
      if (el.closest('[hidden]')) return;
      el.click();
    };
    clickIf('ready');
    clickIf('words-close');
    clickIf('stickers-close');
    clickIf('settings-close');
    clickIf('card-close');
    clickIf('done-home');
    const overlay = [...document.querySelectorAll('.overlay')].find((el) => !el.hidden);
    if (overlay) overlay.hidden = true;
    document.getElementById('count-layer').hidden = true;
    if (window.__collins.prepare) await window.__collins.prepare(name);
    window.__collins.enter(name, true);
  }, area);
  await page.waitForTimeout(40);
}

async function health(page) {
  return page.evaluate(() => {
    const overlay = [...document.querySelectorAll('.overlay')].find((el) => !el.hidden);
    const stage = document.getElementById('stage');
    const buttons = overlay ? [...overlay.querySelectorAll('button')] : [];
    return {
      mode: document.body.dataset.mode || '',
      area: document.body.dataset.area || '',
      overlay: overlay ? overlay.id : '',
      overlayHasButton: buttons.length > 0,
      stageW: stage ? stage.clientWidth : 0,
      stageH: stage ? stage.clientHeight : 0,
      alive: typeof window.__collins?.inspect === 'function',
    };
  });
}

async function poke(page, rand) {
  const box = page.viewportSize();
  const roll = rand();
  if (roll < 0.18) {
    const joy = await page.locator('#joy').boundingBox();
    if (joy) {
      const x = joy.x + joy.width / 2;
      const y = joy.y + joy.height / 2;
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + (rand() - 0.5) * joy.width, y + (rand() - 0.5) * joy.height, { steps: 3 });
      await page.mouse.up();
      return 'joystick';
    }
  }
  if (roll < 0.55) {
    const buttons = await page.evaluate(() => {
      return [...document.querySelectorAll('button, [data-hit-id]')].filter((el) => {
        if (el.closest('[hidden]')) return false;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) return false;
        if (el.dataset.hitId === 'reset') return false;
        return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight;
      }).map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2, id: el.dataset.hitId || el.id || el.tagName };
      });
    });
    if (buttons.length) {
      const target = buttons[Math.floor(rand() * buttons.length)];
      await page.mouse.click(target.x, target.y);
      return target.id;
    }
  }
  const x = 8 + rand() * (box.width - 16);
  const y = 8 + rand() * (box.height - 16);
  await page.mouse.click(x, y);
  return 'screen';
}

const rand = rng(SEED);
const perScene = Math.max(2500, Math.floor(TOTAL_MS / (VIEWPORTS.length * AREAS.length)));
const findings = [];
const errors = [];

const browser = await chromium.launch({ headless: true });
const started = Date.now();

for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
  page.on('pageerror', (err) => errors.push(`${vp.name} pageerror ${err.message}`));
  page.on('dialog', (dialog) => {
    errors.push(`${vp.name} unexpected dialog ${dialog.message()}`);
    dialog.dismiss().catch(() => {});
  });
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/favicon|Download the React DevTools/i.test(text)) return;
    errors.push(`${vp.name} console ${text}`);
  });
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__collins && window.__collins.artReady);
  const dayProblems = await page.evaluate(() => {
    const problems = [];
    const tiles = [...document.querySelectorAll('#daypath .day')];
    if (tiles.length !== 7) problems.push('day strip has ' + tiles.length);
    for (const el of tiles) {
      const r = el.getBoundingClientRect();
      const label = el.querySelector('span')?.textContent || el.dataset.hitId;
      if (r.width < 44 || r.height < 44) problems.push(`day small ${label} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
        problems.push(`day clipped ${label}`);
      }
    }
    return problems;
  });
  for (const problem of dayProblems) findings.push(`${vp.name} title ${problem}`);

  for (const area of AREAS) {
    const sceneErrorsBefore = errors.length;
    await settle(page, area);
    const before = await page.evaluate(async (name) => {
      if (window.__collins.prepare) await window.__collins.prepare(name);
      window.__collins.enter(name, true);
      return window.__collins.inspect();
    }, area);
    const base = characterProblems(before, area, vp);
    for (const problem of base) findings.push(`${vp.name} ${area} at rest: ${problem}`);

    const taps = [];
    const sceneStart = Date.now();
    const end = sceneStart + perScene;
    let n = 0;
    while (Date.now() < end || n < 12) {
      try {
        taps.push(await poke(page, rand));
      } catch (err) {
        findings.push(`${vp.name} ${area} tap threw ${err.message}`);
        break;
      }
      n += 1;
      if (n > 4000) break;
      if (n % 6 === 0) {
        const sample = await page.evaluate(() => {
          const overlay = [...document.querySelectorAll('.overlay')].find((el) => !el.hidden);
          const shells = !document.getElementById('count-layer').hidden;
          if (overlay || shells) return null;
          if (document.body.dataset.mode !== 'play') return null;
          return window.__collins.inspect();
        });
        if (sample && sample.area === area) {
          for (const problem of characterProblems(sample, area, vp)) {
            findings.push(`${vp.name} ${area} while tapping: ${problem}`);
          }
        }
      }
    }

    const snap = await health(page);
    if (!snap.alive) findings.push(`${vp.name} ${area} game object gone`);
    if (snap.stageW < 40 || snap.stageH < 40) findings.push(`${vp.name} ${area} stage collapsed ${snap.stageW}x${snap.stageH}`);
    if (snap.overlay && !snap.overlayHasButton) findings.push(`${vp.name} ${area} stuck on ${snap.overlay} with no button`);

    await settle(page, area);
    const after = await page.evaluate(async (name) => {
      if (window.__collins.prepare) await window.__collins.prepare(name);
      window.__collins.enter(name, true);
      return window.__collins.inspect();
    }, area);
    for (const problem of characterProblems(after, area, vp)) {
      findings.push(`${vp.name} ${area} after chaos: ${problem}`);
    }
    const freshErrors = errors.slice(sceneErrorsBefore);
    console.log(`${vp.name} ${area}: ${n} taps in ${Date.now() - sceneStart}ms, new errors ${freshErrors.length}`);
  }
  await page.close();
}

await browser.close();
const report = {
  url: URL,
  seed: SEED,
  totalMs: TOTAL_MS,
  perSceneMs: perScene,
  elapsedMs: Date.now() - started,
  viewports: VIEWPORTS.map((v) => v.name),
  areas: AREAS,
  findings,
  errors,
};
await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(report, null, 2));
if (findings.length || errors.length) {
  console.error(findings.concat(errors).join('\n'));
  process.exit(1);
}
console.log(`monkey ok in ${report.elapsedMs}ms, report ${OUT}`);
