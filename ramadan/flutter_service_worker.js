'use strict';
// elemam preview service worker. Generated at deploy time; do not edit by hand.
const BUILD = "3213d5c";
const CACHE = 'elemam-shell-' + BUILD;
const PRECACHE = [
"assets/AssetManifest.bin",
"assets/AssetManifest.bin.json",
"assets/FontManifest.json",
"assets/fonts/MaterialIcons-Regular.otf",
"assets/fonts/fallback/Roboto-Regular.ttf",
"canvaskit/canvaskit.js",
"canvaskit/canvaskit.wasm",
"favicon.png",
"flutter.js",
"flutter_bootstrap.js",
"icons/Icon-192.png",
"icons/Icon-512.png",
"icons/Icon-maskable-192.png",
"icons/Icon-maskable-512.png",
"icons/apple-touch-icon.png",
"index.html",
"main.dart.js",
"manifest.json",
"version.json"
];
const CROSS = [];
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
