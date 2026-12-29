/* =====================================================================
   media.js — REAL PHOTOS FROM WIKIPEDIA
   ---------------------------------------------------------------------
   We don't ship car or truck photos with the game (copyright). Instead,
   each item in data.js has `wiki: 'Toyota_Corolla'`, the title of its
   Wikipedia article. The first time a photo is needed we ask Wikipedia
   for that article's lead image:
     https://en.wikipedia.org/api/rest_v1/page/summary/Toyota_Corolla
   and remember the answer in localStorage. The service worker (sw.js)
   then keeps the image itself, so it still shows offline.

   In HTML, write Media.photo('Toyota_Corolla', 'car') to get a box that
   shows the flat 'car' icon until the real photo arrives. After a
   screen is drawn, ui.js calls Media.fill(screen) to load the photos.
   ===================================================================== */

const Media = (() => {
  const KEY = 'trillionaire-beta-media-v2';
  let cache = {};               // title → { src, file, page } or { none: true }
  try { cache = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* ignore */ }
  const pending = {};           // titles being looked up right now

  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { /* full */ } };

  // From a Wikimedia image address, work out its "File:" page for credits.
  function filePage(src) {
    const m = src.match(/\/wikipedia\/(commons|en)\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/]+)/);
    if (!m) return null;
    const host = m[1] === 'commons' ? 'commons.wikimedia.org' : 'en.wikipedia.org';
    return `https://${host}/wiki/File:${m[2]}`;
  }

  /* A title that starts with "File:" names one exact photo on Wikimedia
     Commons instead of an article. Used where an article's lead image
     is a logo or a map (e.g. Taipei 101). We ask for a 500px version. */
  function lookupFile(title) {
    const url = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url&iiurlwidth=500&titles=' + encodeURIComponent(title);
    return fetch(url)
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(j => {
        const page = Object.values((j.query && j.query.pages) || {})[0] || {};
        const info = page.imageinfo && page.imageinfo[0];
        const src = info && (info.thumburl || info.url);
        cache[title] = src
          ? { src, small: src, file: info.descriptionurl, page: info.descriptionurl, name: title.slice(5).replace(/\.[a-z]+$/i, '') }
          : { none: true };
        store();
        return cache[title];
      });
  }

  // Ask Wikipedia for the article's lead image (once per title).
  function lookup(title) {
    if (cache[title]) return Promise.resolve(cache[title]);
    if (pending[title]) return pending[title];
    if (title.startsWith('File:')) {
      pending[title] = lookupFile(title).catch(() => null).finally(() => { delete pending[title]; });
      return pending[title];
    }
    const url = 'https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title);
    pending[title] = fetch(url)
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(j => {
        const thumb = j.thumbnail && j.thumbnail.source;
        // Ask for a 500px-wide version so it's sharp on iPhone screens.
        // (Wikimedia only makes standard sizes: 330, 500, 960… If the
        // original photo is smaller, `small` is the size Wikipedia gave.)
        const src = thumb ? thumb.replace(/\/\d+px-/, '/500px-') : null;
        cache[title] = src
          ? { src, small: thumb, file: filePage(src), page: j.content_urls && j.content_urls.desktop.page, name: j.title }
          : { none: true };
        store();
        return cache[title];
      })
      .catch(() => null)          // offline: keep the icon, try again later
      .finally(() => { delete pending[title]; });
    return pending[title];
  }

  // HTML for a photo box (icon placeholder until the photo loads).
  function photo(title, icon, cls = '') {
    const hit = cache[title];
    // If the big size fails, fall back to the size Wikipedia gave us.
    const img = hit && hit.src
      ? `<img src="${hit.src}" alt="" onerror="this.onerror=null;this.src='${hit.small || ''}'">` : '';
    return `<div class="photo ${cls}${img ? ' loaded' : ''}" data-wiki="${title}">${Icon(icon, 30)}${img}</div>`;
  }

  // Load any photos on screen that aren't showing yet.
  function fill(root) {
    root.querySelectorAll('.photo[data-wiki]:not(.loaded)').forEach(box => {
      lookup(box.dataset.wiki).then(hit => {
        if (!hit || !hit.src || box.classList.contains('loaded')) return;
        const img = new Image();
        img.alt = '';
        img.onload = () => { box.appendChild(img); box.classList.add('loaded'); };
        img.onerror = () => { if (img.src !== hit.small && hit.small) img.src = hit.small; };
        img.src = hit.src;
      });
    });
  }

  // Every photo shown so far, for the Photo credits screen.
  const credits = () => Object.entries(cache).filter(([, v]) => v.src);

  return { photo, fill, credits };
})();
