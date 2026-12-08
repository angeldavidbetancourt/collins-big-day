const CACHE = 'collins-big-day-192c6d997a8b';
const CORE = [
  './',
  './index.html',
  './css/game.css',
  './js/game.js',
  './js/world.js',
  './js/kit.js',
  './assets/art/world/manifest.json',
  './js/art.js',
  './js/audio.js',
  './js/phrases.js',
  './js/difficulty.js',
  './js/layout.js',
  './js/state.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './assets/audio/clips.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    const list = await fetch('./assets/audio/clips.json').then((res) => res.json());
    await cache.addAll(list.map((name) => './assets/audio/' + name));
    const artCore = [
      'characters/collins.webp', 'characters/mia.webp', 'characters/jo.webp', 'characters/sam.webp',
      'characters/rio.webp', 'characters/driver.webp', 'characters/zebra.webp', 'characters/dolphin.webp',
      'characters/unicorn.webp', 'characters/lion.webp', 'characters/elephant.webp', 'characters/cow.webp',
      'characters/bear.webp', 'characters/cat.webp', 'characters/puppy.webp',
      'props/flower.webp', 'props/letter.webp', 'props/shell.webp', 'props/ball.webp', 'props/moon.webp',
      'props/star_sticker.webp', 'props/bus.webp', 'props/school.webp', 'props/sun.webp', 'props/tree.webp',
      'props/apple.webp', 'props/dog.webp', 'props/egg.webp', 'props/fish.webp', 'props/hat.webp',
      'props/map.webp', 'props/pot.webp',
      'backgrounds/home_portrait.webp', 'backgrounds/home_landscape.webp',
    ];
    await cache.addAll(artCore.map((name) => './assets/art/' + name));
    const kit = await fetch('./assets/art/world/manifest.json').then((res) => res.json());
    await cache.addAll(kit.assets.map((asset) => './assets/art/world/' + asset.file));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith(
    caches.match(event.request).then((hit) => hit || fetch(event.request).then((res) => {
      if (res.ok && event.request.method === 'GET') {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
