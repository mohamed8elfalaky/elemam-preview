'use strict';
// elemam preview service worker. Generated at deploy time; do not edit by hand.
const BUILD = "7e9751e";
const CACHE = 'elemam-shell-' + BUILD;
const PRECACHE = [
".last_build_id",
"assets/AssetManifest.bin",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json",
"assets/assets/adhkar/hisn.json",
"assets/assets/brand/crescent.png",
"assets/assets/brand/header_band.png",
"assets/assets/brand/imam_logo.png",
"assets/assets/brand/mosque.png",
"assets/assets/brand/sadaqa_circle.png",
"assets/assets/fonts/AmiriQuran-Regular.ttf",
"assets/assets/library/bukhari_chapters.json",
"assets/assets/quran/quran-uthmani.json",
"assets/assets/reciters/reciters-ui.json",
"assets/assets/reciters/reciters.json",
"assets/fonts/MaterialIcons-Regular.otf",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf",
"assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js",
"assets/packages/material_ui/shaders/ink_sparkle.frag",
"assets/shaders/ink_sparkle.frag",
"assets/shaders/stretch_effect.frag",
"canvaskit/canvaskit.js",
"canvaskit/canvaskit.wasm",
"canvaskit/chromium/canvaskit.js",
"canvaskit/chromium/canvaskit.wasm",
"canvaskit/skwasm.js",
"canvaskit/skwasm.wasm",
"canvaskit/skwasm_heavy.js",
"canvaskit/skwasm_heavy.wasm",
"canvaskit/wimp.js",
"canvaskit/wimp.wasm",
"flutter.js",
"flutter_bootstrap.js",
"flutter_service_worker.js",
"index.html",
"main.dart.js",
"manifest.json",
"robots.txt"
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(async (url) => {
      try {
        const res = await fetch(new Request(url, {cache: 'reload'}));
        if (res && res.ok) await cache.put(url, res.clone());
      } catch (e) { /* keep installing; a missing file must not block offline for the rest */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.headers.has('range') || url.pathname.endsWith('.mp3')) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(CACHE);
        cache.put('index.html', fresh.clone());
        return fresh;
      } catch (e) {
        const cache = await caches.open(CACHE);
        return (await cache.match('index.html')) || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, {ignoreSearch: false});
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (e) {
      return Response.error();
    }
  })());
});
