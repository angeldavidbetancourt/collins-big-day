import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

/** Hash of every file the service worker precaches, plus the worker with its CACHE line blanked. */
export function precacheDigest(root = new URL('..', import.meta.url)) {
  const sw = readFileSync(new URL('sw.js', root), 'utf8');
  const cache = (sw.match(/const CACHE = '([^']+)'/) || [])[1];
  const grab = (name) => {
    const block = sw.match(new RegExp('const ' + name + ' = \\[([\\s\\S]*?)\\];'));
    if (!block) throw new Error('missing ' + name + ' in sw.js');
    return [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  };
  const files = new Set();
  for (const item of grab('CORE')) {
    if (item === './') files.add('index.html');
    else files.add(item.replace(/^\.\//, ''));
  }
  for (const item of grab('artCore')) files.add('assets/art/' + item);
  const clips = JSON.parse(readFileSync(new URL('assets/audio/clips.json', root), 'utf8'));
  for (const name of clips) files.add('assets/audio/' + name);
  const kit = JSON.parse(readFileSync(new URL('assets/art/world/manifest.json', root), 'utf8'));
  for (const asset of kit.assets) files.add('assets/art/world/' + asset.file);
  const hash = createHash('sha256');
  hash.update(sw.replace(/const CACHE = '[^']+';/, "const CACHE = '';"));
  for (const file of [...files].sort()) {
    hash.update(file);
    hash.update(readFileSync(new URL(file, root)));
  }
  return { cache, digest: hash.digest('hex').slice(0, 12) };
}

test('the service worker cache name changes when a precached file changes', () => {
  const { cache, digest } = precacheDigest();
  assert.equal(cache, 'collins-big-day-' + digest);
});
