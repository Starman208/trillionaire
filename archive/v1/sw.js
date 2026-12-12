/* =====================================================================
   sw.js — OFFLINE SUPPORT ("service worker")
   The first time the game loads, the phone keeps a copy of every file
   listed below. After that the game opens even with no internet.

   IMPORTANT: when you change any game file and re-upload, bump the
   version number below (v1 → v2). That tells phones to fetch the new
   files instead of using their old copies.
   ===================================================================== */

const CACHE = 'trillionaire-v1';
const FILES = [
  './', 'index.html', 'css/style.css', 'manifest.webmanifest',
  'js/data.js', 'js/economy.js', 'js/format.js', 'js/ui.js', 'js/main.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

// Install: download and store all files.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

// Activate: delete copies from older versions.
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Every request: try the internet first (so updates arrive), fall back
// to the stored copy when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
