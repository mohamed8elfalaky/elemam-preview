'use strict';
// elemam preview service worker. Generated at deploy time; do not edit by hand.
const BUILD = "34dfcce";
const CACHE = 'elemam-shell-' + BUILD;
const PRECACHE = [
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
"assets/assets/hadith/collections/abudawud.json",
"assets/assets/hadith/collections/bukhari.json",
"assets/assets/hadith/collections/ibnmajah.json",
"assets/assets/hadith/collections/malik.json",
"assets/assets/hadith/collections/muslim.json",
"assets/assets/hadith/collections/nasai.json",
"assets/assets/hadith/collections/tirmidhi.json",
"assets/assets/hadith/topics.json",
"assets/assets/library/bukhari_chapters.json",
"assets/assets/quran/quran-uthmani.json",
"assets/assets/reciters/reciters-ui.json",
"assets/assets/reciters/reciters.json",
"assets/fonts/MaterialIcons-Regular.otf",
"assets/fonts/fallback/Roboto-Regular.ttf",
"assets/packages/cupertino_icons/assets/CupertinoIcons.ttf",
"assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js",
"assets/packages/material_ui/shaders/ink_sparkle.frag",
"assets/shaders/ink_sparkle.frag",
"assets/shaders/stretch_effect.frag",
"canvaskit/canvaskit.js",
"canvaskit/canvaskit.wasm",
"canvaskit/chromium/canvaskit.js",
"canvaskit/chromium/canvaskit.wasm",
"favicon.png",
"flutter.js",
"flutter_bootstrap.js",
"icons/Icon-192.png",
"icons/Icon-512.png",
"icons/Icon-maskable-192.png",
"icons/Icon-maskable-512.png",
"index.html",
"main.dart.js",
"manifest.json",
"robots.txt"
];
const CROSS = [
"https://www.gstatic.com/flutter-canvaskit/243fd893673d44defeb76ee3f6d310a5f386b419/canvaskit.js",
"https://www.gstatic.com/flutter-canvaskit/243fd893673d44defeb76ee3f6d310a5f386b419/canvaskit.wasm",
"https://www.gstatic.com/flutter-canvaskit/243fd893673d44defeb76ee3f6d310a5f386b419/chromium/canvaskit.js",
"https://www.gstatic.com/flutter-canvaskit/243fd893673d44defeb76ee3f6d310a5f386b419/chromium/canvaskit.wasm"
];
const CDN = "https://www.gstatic.com/flutter-canvaskit/243fd893673d44defeb76ee3f6d310a5f386b419";

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(async (url) => {
      try {
        const res = await fetch(new Request(url, {cache: 'reload'}));
        if (res && res.ok) await cache.put(url, res.clone());
      } catch (e) { /* keep installing; a missing file must not block offline for the rest */ }
    }));
    await Promise.all(CROSS.map(async (url) => {
      try {
        const res = await fetch(url, {mode: 'no-cors', cache: 'reload'});
        if (res) await cache.put(url, res.clone());
      } catch (e) { /* offline install: the local copy still covers the boot */ }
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
  if (url.origin !== self.location.origin) {
    if (CDN && req.url.indexOf(CDN) === 0) {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(req.url);
        if (hit) return hit;
        try { return await fetch(req); } catch (e) { return Response.error(); }
      })());
    }
    return;
  }
  if (req.headers.has('range') || url.pathname.endsWith('.mp3')) return;
  if (url.pathname.endsWith('/flutter_service_worker.js')) return;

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
