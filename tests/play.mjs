import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve(process.env.SHOT_DIR || 'docs/screenshots/m1');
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
  { name: 'ipad-1024', width: 1024, height: 1366 },
];

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

async function hitCheck(page) {
  return page.evaluate(() => {
    const problems = [];
    const nodes = [...document.querySelectorAll('[data-hit-id]')];
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || r.width < 2 || r.height < 2) continue;
      if (el.closest('[hidden]')) continue;
      const cx = r.x + r.width / 2;
      const cy = r.y + r.height / 2;
      if (r.x < -1 || r.y < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
        problems.push(`offscreen ${el.dataset.hitId} ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`);
        continue;
      }
      if (r.width < 44 || r.height < 44) {
        problems.push(`small ${el.dataset.hitId} ${Math.round(r.width)}x${Math.round(r.height)}`);
      } else if ((r.width < 63 || r.height < 63) && !String(el.dataset.hitId).startsWith('day-') && el.dataset.hitId !== 'count-portrait') {
        problems.push(`small ${el.dataset.hitId} ${Math.round(r.width)}x${Math.round(r.height)}`);
      }
      const top = document.elementFromPoint(cx, cy);
      const owner = top && top.closest('[data-hit-id]');
      if (!owner || owner.dataset.hitId !== el.dataset.hitId) {
        problems.push(`covered ${el.dataset.hitId} by ${(owner && owner.dataset.hitId) || (top && top.id) || (top && top.tagName)}`);
      }
    }
    return problems;
  });
}

async function dayStripCheck(page) {
  return page.evaluate(() => {
    const problems = [];
    const tiles = [...document.querySelectorAll('#daypath .day')];
    if (tiles.length !== 7) problems.push('day strip has ' + tiles.length + ' tiles');
    for (const el of tiles) {
      const r = el.getBoundingClientRect();
      const label = (el.querySelector('span') || {}).textContent || el.dataset.hitId;
      if (r.width < 44 || r.height < 44) problems.push(`day small ${label} ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
        problems.push(`day clipped ${label} ${Math.round(r.left)},${Math.round(r.right)} view ${innerWidth}`);
      }
    }
    return problems;
  });
}

async function morningStepCheck(page) {
  return page.evaluate(() => {
    const ids = ['wake', 'pack', 'door', 'path', 'road', 'wait', 'bus', 'steps'];
    const problems = [];
    for (const id of ids) {
      window.__collins.showMorningSteps(id);
      const chips = [...document.querySelectorAll('#steps li')];
      if (!chips.length) {
        problems.push(id + ' has no chips');
        continue;
      }
      const on = chips.filter((el) => el.classList.contains('on'));
      if (on.length !== 1 || on[0].dataset.step !== id) problems.push(id + ' current chip missing');
      for (const el of chips) {
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 8) problems.push(`step tiny ${id} ${el.textContent}`);
        if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
          problems.push(`step overflow ${id} ${el.textContent} ${Math.round(r.left)}-${Math.round(r.right)} view ${innerWidth}`);
        }
      }
    }
    return problems;
  });
}

async function sceneCheck(page, area) {
  const info = await page.evaluate(async (a) => {
    if (window.__collins.prepare) await window.__collins.prepare(a);
    window.__collins.enter(a, true);
    return window.__collins.inspect();
  }, area);
  const problems = [];
  if (info.covered && info.covered.length) problems.push('occluded ' + JSON.stringify(info.covered));
  const vw = page.viewportSize();
  for (const c of info.characters) {
    if (c.x < -1 || c.y < -1 || c.x + c.w > vw.width + 1 || c.y + c.h > vw.height + 1) {
      problems.push(`char off ${c.id} ${Math.round(c.x)},${Math.round(c.y)} ${Math.round(c.w)}x${Math.round(c.h)} view ${vw.width}x${vw.height}`);
    }
    if (c.w < 64 || c.h < 64) problems.push(`char small ${c.id} ${Math.round(c.w)}`);
  }
  for (const id of NEED[area]) {
    if (!info.characters.some((c) => c.id === id)) problems.push('missing ' + id);
  }
  for (let i = 0; i < info.characters.length; i++) {
    for (let j = i + 1; j < info.characters.length; j++) {
      if (overlaps(info.characters[i], info.characters[j])) {
        problems.push(`char overlap ${info.characters[i].id} ${info.characters[j].id}`);
      }
    }
  }
  const hits = await hitCheck(page);
  const days = await dayStripCheck(page);
  const goal = await page.evaluate(() => {
    const el = document.querySelector('[data-goal="1"]');
    if (!el) return ['no goal marker'];
    const r = el.getBoundingClientRect();
    const problems = [];
    if (r.width < 44 || r.height < 44) problems.push(`goal small ${Math.round(r.width)}`);
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) {
      problems.push(`goal overflow ${Math.round(r.left)}-${Math.round(r.right)}`);
    }
    return problems;
  });
  return { problems: problems.concat(hits, days, goal), info };
}

async function shellCheck(page) {
  await page.evaluate(() => window.__collins.showShells(5));
  await page.waitForTimeout(40);
  const info = await page.evaluate(() => window.__collins.inspect());
  const problems = [];
  if (!info.shells || info.shells.length < 1) problems.push('no shells');
  const portrait = info.characters[0];
  for (const s of info.shells || []) {
    if (s.w < 64 || s.h < 64) problems.push(`shell small ${s.id} ${s.w}`);
    if (portrait && overlaps(portrait, s)) problems.push(`shell under Collins ${s.id}`);
    if (s.x < -1 || s.y < -1 || s.x + s.w > page.viewportSize().width + 1 || s.y + s.h > page.viewportSize().height + 1) {
      problems.push(`shell off ${s.id}`);
    }
  }
  const hits = await hitCheck(page);
  const days = await dayStripCheck(page);
  return { problems: problems.concat(hits, days), info };
}

async function playThrough(page) {
  await page.evaluate(() => window.__collins.enter('home'));
  for (let i = 0; i < 220; i++) {
    const mode = await page.evaluate(() => document.body.dataset.mode);
    if (mode === 'done') return i;
    const wait = page.locator('[data-wait="1"]:not([hidden])');
    const n = await wait.count();
    if (!n) {
      await page.waitForTimeout(30);
      continue;
    }
    await wait.first().click({ timeout: 3000 });
  }
  throw new Error('playthrough did not reach all done');
}

const base = process.argv[2] || 'http://127.0.0.1:8765/index.html?fast=1';
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];

for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
  const logs = [];
  page.on('pageerror', (err) => logs.push(String(err)));
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__collins && window.__collins.artReady);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-title.png`) });
  const titleDays = await dayStripCheck(page);
  if (titleDays.length) failures.push(`${vp.name} title: ${titleDays.join(' | ')}`);
  await page.click('#go');
  await page.waitForSelector('#steps li');
  const morning = await morningStepCheck(page);
  if (morning.length) failures.push(`${vp.name} morning steps: ${morning.join(' | ')}`);
  for (const area of AREAS) {
    const { problems } = await sceneCheck(page, area);
    if (problems.length) failures.push(`${vp.name} ${area}: ${problems.join(' | ')}`);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-${area}.png`) });
  }
  const shells = await shellCheck(page);
  if (shells.problems.length) failures.push(`${vp.name} shells: ${shells.problems.join(' | ')}`);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-shells.png`) });
  if (logs.length) failures.push(`${vp.name} errors: ${logs.join(' | ')}`);
  if (vp.name === 'iphone' || vp.name === 'ipad') {
    await page.evaluate(() => {
      document.getElementById('title').hidden = true;
      document.getElementById('done').hidden = true;
      document.getElementById('settings').hidden = true;
      document.getElementById('more-row').hidden = false;
      document.body.dataset.mode = 'play';
    });
    const home = page.locator('#btn-home');
    const box = await home.boundingBox();
    if (!box) failures.push(vp.name + ' home button missing');
    else {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(450);
      await page.screenshot({ path: path.join(OUT, `${vp.name}-home-hold.png`) });
      await page.mouse.up();
      const left = await page.evaluate(() => document.getElementById('title').hidden);
      if (!left) failures.push(vp.name + ' a short Home tap left the day');
    }
    await page.evaluate(() => {
      document.getElementById('more-row').hidden = true;
      document.body.dataset.mode = 'title';
      document.getElementById('settings').hidden = false;
      document.getElementById('title').hidden = true;
    });
    await page.click('#btn-reset');
    await page.screenshot({ path: path.join(OUT, `${vp.name}-settings-erase.png`) });
    const ask = await page.locator('#reset-ask').isVisible();
    if (!ask) failures.push(vp.name + ' start fresh did not ask');
    await page.click('#reset-no');
  }
  await page.close();
}

const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on('pageerror', (err) => failures.push('play error ' + err));
await page.goto(base, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__collins && window.__collins.artReady);
await page.evaluate(() => window.__collins.enter('home', true));
const road = await page.evaluate(() => window.__collins.stepIntoRoad());
if (!road.inRoad) failures.push('road was not reachable: ' + JSON.stringify(road));
if (road.line !== 'Uh oh! Too close to the road!') failures.push('road line ' + road.line);
if (!(road.after < road.before)) failures.push('Collins was not moved back from the road');

await page.evaluate(() => { void window.__collins.debugMiss(); });
await page.waitForSelector('[data-wrong="1"]');
await page.click('[data-wrong="1"]');
await page.waitForFunction(() => document.body.dataset.miss === 'hint');
await page.waitForSelector('[data-wrong="1"]');
await page.click('[data-wrong="1"]');
await page.waitForFunction(() => document.body.dataset.miss === 'reveal');
const cap = await page.locator('#caption').innerText();
if (/\bwrong\b/i.test(cap) || cap.trim() === 'Try again!') failures.push('punishing copy: ' + cap);

await page.evaluate(() => { void window.__collins.openBreak(); });
await page.waitForFunction(() => document.getElementById('ready').dataset.wait === '1');
await page.screenshot({ path: path.join(OUT, 'iphone-break.png') });
await page.click('#ready');

const activities = ['b', 'seat', 'shells', 'star', 'hook', 'share', 'swing', 'moon'];
for (const name of activities) {
  await page.evaluate((activity) => {
    document.getElementById('done').hidden = true;
    document.getElementById('title').hidden = true;
    window.__collins._activityDone = false;
    window.__collins.playActivity(activity);
  }, name);
  if (name === 'b') {
    await page.waitForSelector('[data-hit-id="decoy"]');
    await page.click('[data-hit-id="decoy"]');
    const gentle = await page.locator('#caption').innerText();
    if (gentle !== "Let's try this one.") failures.push('decoy said ' + gentle);
    if (await page.locator('[data-wrong="1"]').count()) failures.push('decoy was marked wrong');
  }
  let finished = false;
  for (let i = 0; i < 40; i++) {
    finished = await page.evaluate(() => window.__collins._activityDone);
    if (finished) break;
    const wait = page.locator('[data-wait="1"]:not([hidden])');
    if (await wait.count()) await wait.first().click({ timeout: 3000 });
    else await page.waitForTimeout(40);
  }
  if (!finished) failures.push('activity did not finish ' + name);
}
const steps = await playThrough(page);
await page.evaluate(() => {
  window.__lineLog = [];
  window.__collins.setPlays(3);
  document.getElementById('done').hidden = true;
  window.__collins._activityDone = false;
  window.__collins.playActivity('seat');
});
let seatDone = false;
for (let i = 0; i < 30 && !seatDone; i++) {
  seatDone = await page.evaluate(() => window.__collins._activityDone);
  if (seatDone) break;
  const wait = page.locator('[data-wait="1"]:not([hidden])');
  if (await wait.count()) await wait.first().click({ timeout: 3000 });
  else await page.waitForTimeout(40);
}
const seatSaid = await page.evaluate(() => window.__lineLog || []);
if (!seatDone) failures.push('new seat did not finish');
if (!seatSaid.includes('d_newseat') || !seatSaid.includes('mia_sit') || !seatSaid.includes('c_newseat')) {
  failures.push('new seat lines ' + seatSaid.join(','));
}
await page.screenshot({ path: path.join(OUT, 'iphone-done.png') });
await page.evaluate(() => document.getElementById('open-words') && null);
{
  const home = page.locator('#btn-home');
  const box = await home.boundingBox();
  if (!box) failures.push('home button missing at the end');
  else {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(1100);
    await page.mouse.up();
  }
}
await page.waitForFunction(() => document.getElementById('title').hidden === false);
await page.click('[data-hit-id="open-words"]');
await page.screenshot({ path: path.join(OUT, 'iphone-words.png') });
await page.click('[data-hit-id="words-close"]');
await page.click('[data-hit-id="grownup"]');
await page.screenshot({ path: path.join(OUT, 'iphone-settings.png') });
await browser.close();

const report = { steps, failures };
await writeFile(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('playthrough steps', steps, 'screenshots in', OUT);
