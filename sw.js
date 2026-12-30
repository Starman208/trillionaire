/* =====================================================================
   sw.js — OFFLINE SUPPORT ("service worker")
   The first time the game loads, the phone keeps a copy of every file
   listed below. After that the game opens even with no internet.

   IMPORTANT: when you change any game file and re-upload, bump the
   version number below (v2-1 → v2-2). That tells phones to fetch the
   new files instead of using their old copies.
   ===================================================================== */

const MINE = 'trillionaire-beta-';      // every cache of this beta starts with this
const CACHE = MINE + 'v7';
const PHOTOS = MINE + 'photos';   // real photos; kept across versions
const FILES = [
  './', 'index.html', 'css/style.css', 'manifest.webmanifest',
  'js/data.js', 'js/data/cars.js', 'js/data/vanity.js', 'js/data/office.js', 'js/data/managers.js', 'js/data/themepark.js', 'js/data/hospital.js', 'js/data/tvnet.js', 'js/data/telecom.js', 'js/data/pharma.js', 'js/data/mediagroup.js', 'js/data/resort.js', 'js/data/megastore.js', 'js/data/robotaxi.js', 'js/data/legacy.js', 'js/data/takeovers.js', 'js/data/restaurant.js', 'js/data/insurance.js', 'js/data/payments.js', 'js/data/railway.js', 'js/data/delivery.js', 'js/data/robots.js', 'js/data/paths.js', 'js/data/expansion.js', 'js/data/execs.js', 'js/data/suppliers.js', 'js/data/orders.js', 'js/data/rival.js', 'js/data/board.js', 'js/data/launches.js', 'js/data/sectors.js', 'js/data/loans.js', 'js/data/reports.js', 'js/data/chains.js', 'js/data/research.js', 'js/data/disasters.js', 'js/data/reputation.js', 'js/data/government.js', 'js/data/abroad.js', 'js/economy.js', 'js/biz/leveled.js', 'js/biz/fleet.js',
  'js/biz/construction.js', 'js/biz/dealership.js', 'js/biz/it.js', 'js/biz/bank.js', 'js/biz/oil.js', 'js/biz/airline.js', 'js/biz/mining.js', 'js/biz/power.js', 'js/biz/chips.js',
  'js/biz/clothing.js', 'js/biz/programme.js', 'js/biz/launches.js', 'js/biz/ridehail.js', 'js/biz/carmaker.js', 'js/biz/ailab.js', 'js/biz/farm.js', 'js/biz/foodgiant.js', 'js/biz/themepark.js', 'js/biz/hospital.js', 'js/biz/tvnet.js', 'js/biz/telecom.js', 'js/biz/pharma.js', 'js/biz/mediagroup.js', 'js/biz/resort.js', 'js/biz/megastore.js', 'js/biz/robotaxi.js', 'js/biz/restaurant.js', 'js/biz/insurance.js', 'js/biz/payments.js', 'js/biz/railway.js', 'js/biz/delivery.js', 'js/biz/robots.js', 'js/biz/mergers.js', 'js/items.js', 'js/realestate.js', 'js/shares.js', 'js/hq.js', 'js/giving.js', 'js/story.js', 'js/todo.js', 'js/round.js', 'js/sorting.js', 'js/goals.js', 'js/events.js', 'js/managers.js', 'js/names.js', 'js/calls.js', 'js/weekly.js', 'js/takeovers.js', 'js/teams.js', 'js/paths.js', 'js/expansion.js', 'js/suppliers.js', 'js/orders.js', 'js/rival.js', 'js/board.js', 'js/systems/sectors.js', 'js/systems/loans.js', 'js/systems/reports.js', 'js/systems/chains.js', 'js/systems/research.js', 'js/systems/disasters.js', 'js/systems/reputation.js', 'js/systems/government.js', 'js/systems/abroad.js', 'js/save.js',
  'js/icons.js', 'js/format.js', 'js/media.js', 'js/ui.js',
  'js/screens/common.js', 'js/screens/business.js', 'js/screens/today.js', 'js/screens/round.js', 'js/screens/leveled.js',
  'js/screens/fleet.js', 'js/screens/construction.js', 'js/screens/dealership.js',
  'js/screens/it.js', 'js/screens/bank.js', 'js/screens/oil.js', 'js/screens/airline.js', 'js/screens/mining.js', 'js/screens/power.js', 'js/screens/chips.js', 'js/screens/launches.js', 'js/screens/mergers.js', 'js/screens/ridehail.js', 'js/screens/carmaker.js', 'js/screens/ailab.js', 'js/screens/farm.js', 'js/screens/foodgiant.js', 'js/screens/themepark.js', 'js/screens/hospital.js', 'js/screens/tvnet.js', 'js/screens/telecom.js', 'js/screens/pharma.js', 'js/screens/mediagroup.js', 'js/screens/resort.js', 'js/screens/megastore.js', 'js/screens/robotaxi.js', 'js/screens/restaurant.js', 'js/screens/insurance.js', 'js/screens/payments.js', 'js/screens/dotmap.js', 'js/screens/railway.js', 'js/screens/delivery.js', 'js/screens/robots.js', 'js/screens/paths.js', 'js/screens/expansion.js', 'js/screens/items.js', 'js/screens/realestate.js', 'js/screens/goals.js', 'js/screens/managers.js', 'js/screens/stars.js',
  'js/screens/story.js', 'js/screens/shares.js', 'js/screens/hq.js', 'js/screens/board.js', 'js/screens/giving.js', 'js/screens/names.js', 'js/screens/calls.js', 'js/screens/weekly.js', 'js/screens/takeovers.js', 'js/screens/suppliers.js', 'js/screens/orders.js', 'js/screens/rival.js', 'js/screens/systems/group.js', 'js/screens/systems/loans.js', 'js/screens/systems/reports.js', 'js/screens/systems/chains.js', 'js/screens/systems/research.js', 'js/screens/systems/disasters.js', 'js/screens/systems/reputation.js', 'js/screens/systems/government.js', 'js/screens/systems/abroad.js', 'js/screens/profile.js', 'js/screens/backup.js', 'js/main.js',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

// Install: download and store all files. 'reload' = straight from the
// website, not an older copy the browser still had.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

// Activate: delete copies from older versions of THIS beta (but keep the
// photos). Caches of the real game or of other apps are never touched.
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(MINE) && k !== CACHE && k !== PHOTOS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Our own stored copy of a file (never another app's).
const stored = req => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);

  // Photos from Wikimedia never change: use the stored copy if we have
  // one, otherwise download and store it.
  if (url.hostname === 'upload.wikimedia.org' || url.hostname === 'thumb.wikimedia.org') {
    e.respondWith(
      caches.open(PHOTOS).then(c => c.match(e.request).then(hit => hit ||
        fetch(e.request).then(res => {
          // Keep good answers only ('opaque' = a photo from another site).
          if (res.ok || res.type === 'opaque') c.put(e.request, res.clone());
          return res;
        })))
    );
    return;
  }
  // Other websites (the Wikipedia look-up): leave alone.
  if (url.origin !== location.origin) return;

  // Game files: try the internet first (so updates arrive), fall back
  // to the stored copy when offline.
  e.respondWith(
    fetch(e.request)
      .then(async res => {
        // An error page (the website is having trouble)? Use the stored
        // copy, and never store the error over it.
        if (!res.ok) return (await stored(e.request)) || res;
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => stored(e.request))
  );
});
