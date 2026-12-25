/* =====================================================================
   ui.js — THE SCREEN MACHINERY
   ---------------------------------------------------------------------
   This file doesn't draw any particular screen. It provides the tools
   every screen uses:

   SCREENS — each screen is defined once with UI.screen(id, {...}):
       title(p)            text in the top bar
       big                 true = large title (tab home screens)
       render(p, s, t)     returns the screen's HTML
       live(p, s, t)       returns numbers that change every moment
       enter(p, s, t)      runs once each time the screen opens (optional)
       actions: { name(arg, el, p) }  what buttons do
     (p = the screen's parameters, e.g. which company; s = game state;
      t = the current time)

   STACKS — each bottom tab keeps its own pile of screens. Opening a
   company pushes its screen on top; the back arrow pops it off.

   LIVE NUMBERS — the screen HTML is only rebuilt after you tap
   something. Five times a second we just update the text of elements
   marked with data-live="key" (and data-w="key" for bar widths,
   data-dis="key" to enable/disable buttons). Rebuilding buttons under a
   finger makes iPhones lose taps, so we never do that on a timer.

   BUTTONS — write <button data-act="upgrade" data-arg="3">. A tap runs
   the current screen's actions.upgrade('3', button). Built-in actions:
       data-act="open" data-to="screenId" (+ data-uid etc.) → push a screen
       data-act="back"                                      → go back

   STRIP — UI.strip({ html, live, changed, left, actions }) shows a slim bar
   between the page and the tabs; UI.strip(null) takes it away. Only the
   to-do round uses it (screens/round.js). left() runs when you go back
   to Today's main page yourself.

   SWIPING — on a tab's main page, swipe left or right for the next tab.
   On a page deeper in, swipe right from the screen's left edge to go back.
   ===================================================================== */

const UI = (() => {
  let S, saveFn;
  const screens = {};
  const TABS = [
    // Order on the bottom bar (Tushar: Investing first, then Business).
    // The game still opens on Business.
    { id: 'investing', label: 'Investing', icon: 'trending-up' },
    { id: 'business',  label: 'Business',  icon: 'briefcase' },
    { id: 'today',     label: 'Today',     icon: 'checklist' },
    { id: 'items',     label: 'Items',     icon: 'gem' },
    { id: 'profile',   label: 'Profile',   icon: 'user' },
  ];
  const stacks = Object.fromEntries(TABS.map(t => [t.id, [{ id: t.id, p: {} }]]));
  let tab = 'business';
  let sheet = null;           // the open bottom sheet, if any
  let strip = null;           // the slim bar above the tabs, if any
  let drawn = null;           // the screen that was drawn last (to notice a new one opening)

  const $ = id => document.getElementById(id);
  const now = () => Date.now();
  const top = () => stacks[tab][stacks[tab].length - 1];

  function screen(id, def) { screens[id] = def; }

  /* ---------- Navigation ---------- */
  function open(id, p = {}) {
    top().scroll = $('screen').scrollTop;        // remember where we were
    stacks[tab].push({ id, p });
    render(0);
  }
  function back() {
    if (stacks[tab].length > 1) stacks[tab].pop();
    render(top().scroll || 0);
  }
  function goTab(id) {
    if (id === tab) stacks[id].length = 1;       // tapping the active tab = go to its home
    else top().scroll = $('screen').scrollTop;
    tab = id;
    render(top().scroll || 0);
  }
  // Jump to a screen in another tab (e.g. Taxes lives under Profile).
  function openIn(tabId, id, p = {}) {
    tab = tabId;
    stacks[tabId].length = 1;
    if (id !== tabId) stacks[tabId].push({ id, p });
    render(0);
  }

  // A tab's main page, where you left it.
  function home(tabId) {
    if (top() === stacks[tabId][0]) return render();
    top().scroll = $('screen').scrollTop;
    tab = tabId;
    stacks[tabId].length = 1;
    render(top().scroll || 0);
  }
  // Act as if you tapped a button with these data-act="…" attributes.
  function press(attrs) {
    const box = document.createElement('div');
    box.innerHTML = `<button ${attrs}></button>`;
    onTap({ target: box.firstChild });
  }

  /* ---------- The slim bar above the tabs ---------- */
  function setStrip(def) {
    strip = def;
    $('strip').hidden = !def;
    $('strip').innerHTML = def ? def.html() : '';
  }
  // You tapped or swiped your way back to Today's main page: tell the bar.
  function wentHome() {
    if (!strip || tab !== 'today' || stacks.today.length > 1) return;
    strip.left();
    render();
  }

  /* ---------- Drawing ---------- */
  // scrollTo: number = jump there; undefined = keep current position.
  function render(scrollTo) {
    // Not while a finger is dragging the page: that would make it stutter.
    // swipeStop does it afterwards (a finished swipe draws a page anyway).
    if (swipe && swipe.on) { swipe.late = true; return; }
    const entry = top(), def = screens[entry.id];
    // A screen can refuse to show (e.g. the company was closed).
    if (def.valid && !def.valid(entry.p, S)) { stacks[tab].pop(); return render(0); }
    const t = now();
    if (entry !== drawn) { drawn = entry; if (def.enter) def.enter(entry.p, S, t); }
    const depth = stacks[tab].length;
    const title = typeof def.title === 'function' ? def.title(entry.p, S) : def.title;

    $('bar').innerHTML =
      (depth > 1 ? `<button class="icon-btn" data-act="back" aria-label="Back">${Icon('arrow-left', 20)}</button>` : '') +
      `<div class="${depth > 1 ? 'title' : 'title-big'}">${title}</div>` +
      (S.dev ? `<button class="pill amber" data-act="open-dev">DEV</button>` : '') +
      `<button class="cash-chip star-chip" data-act="open-stars" aria-label="Stars">${Icon('star', 15)}<span data-live="g:stars">${starsShort()}</span></button>` +
      `<div class="cash-chip">${Icon('coins', 16)}<span data-live="g:cash">${Fmt.money(S.cash)}</span></div>`;

    const keep = $('screen').scrollTop;
    $('screen').innerHTML = def.render(entry.p, S, t);
    $('screen').scrollTop = scrollTo === undefined ? keep : scrollTo;

    $('tabs').innerHTML = TABS.map(x =>
      `<button data-act="tab" data-arg="${x.id}" class="${x.id === tab ? 'active' : ''}">` +
      `${Icon(x.icon, 24)}${x.label}` +
      (x.id === 'today' ? '<i class="count" data-show="g:today-on" data-live="g:today" hidden></i>'
        : `<i class="dot" data-show="g:dot-${x.id}" hidden></i>`) + '</button>').join('');

    Media.fill($('screen'));
    if (sheet) renderSheet();
    countedAt = 0;                         // something may have changed: count again
    if (strip) strip.changed();
    refresh();
  }

  // The number on the Today tab. Counting looks through every company, so
  // do it once a second (and after every tap), not 5×/sec.
  let counted = 0, countedAt = 0;
  function todayCount(t) {
    if (Math.abs(t - countedAt) >= 1000) { counted = Todo.count(S, t); countedAt = t; }
    return counted;
  }

  // Values shown on every screen (cash, red dots and the number on tabs).
  function globalLive(t) {
    const due = Economy.closestTaxDue(S);
    return {
      'g:cash': Fmt.money(S.cash),
      'g:stars': starsShort(),
      'g:today': todayCount(t),
      'g:today-on': todayCount(t) > 0,
      'g:dot-profile': due - t < Economy.D.taxWarnHours * Economy.HOUR,
    };
  }

  // Update the changing numbers without rebuilding anything.
  function refresh() {
    if (swipe && swipe.on) return;         // the numbers wait until you let go
    const t = now(), entry = top(), def = screens[entry.id];
    const vals = Object.assign(globalLive(t),
      def.live ? def.live(entry.p, S, t) : {},
      strip ? strip.live(S, t) : {},
      sheet && sheet.def.live ? sheet.def.live(sheet.p, S, t) : {});
    document.querySelectorAll('[data-live]').forEach(el => {
      const v = vals[el.dataset.live];
      if (v !== undefined && el.textContent !== String(v)) el.textContent = v;
    });
    document.querySelectorAll('[data-w]').forEach(el => {
      const v = vals[el.dataset.w];
      if (v !== undefined) el.style.width = Math.max(0, Math.min(100, v * 100)) + '%';
    });
    document.querySelectorAll('[data-dis]').forEach(el => {
      const v = vals[el.dataset.dis];
      if (v !== undefined) el.disabled = !!v;
    });
    document.querySelectorAll('[data-show]').forEach(el => {
      const v = vals[el.dataset.show];
      if (v !== undefined) el.hidden = !v;
    });
  }

  /* ---------- Bottom sheets (pop-ups) ----------
     UI.sheet({ render(p,s,t), live?, actions? }, p) opens one.
     Inside, data-act buttons run the sheet's actions; return 'keep'
     from an action to leave the sheet open (e.g. a +/- stepper).
     stay: true = it can't be tapped away, only answered. */
  function openSheet(def, p = {}) {
    sheet = { def, p };
    // The frame slides up once; later updates only replace what's inside.
    $('sheet-root').innerHTML = `<div class="backdrop" data-act="close-sheet"></div>
      <div class="sheet"><div class="grab"></div><div id="sheet-body"></div></div>`;
    $('sheet-root').classList.add('open');
    renderSheet();
    refresh();
  }
  function renderSheet() {
    $('sheet-body').innerHTML = sheet.def.render(sheet.p, S, now());
    Media.fill($('sheet-body'));
  }
  function closeSheet() {
    sheet = null;
    $('sheet-root').classList.remove('open');
    $('sheet-root').innerHTML = '';
  }

  // A simple yes/no sheet.
  function confirm({ icon, color, title, body, ok, danger, onOk }) {
    openSheet({
      render: () => `<div class="center">
          ${icon ? `<div class="badge-ic lg" style="--c:${color || 'var(--accent)'}">${Icon(icon, 28)}</div>` : ''}
          <h2>${title}</h2>${body ? `<p>${body}</p>` : ''}</div>
        <button class="btn ${danger ? 'warn' : 'primary'}" data-act="ok">${ok || 'OK'}</button>
        <button class="btn" data-act="close-sheet">Cancel</button>`,
      actions: { ok: () => { onOk && onOk(); } },
    });
  }

  // An information sheet with one button.
  function notice({ icon, color, title, body, ok }) {
    openSheet({
      render: () => `<div class="center">
          ${icon ? `<div class="badge-ic lg" style="--c:${color || 'var(--accent)'}">${Icon(icon, 28)}</div>` : ''}
          <h2>${title}</h2>${body || ''}</div>
        <button class="btn primary" data-act="close-sheet">${ok || 'OK'}</button>`,
    });
  }

  /* ---------- Toasts (little banners at the top) ---------- */
  function toast(icon, title, sub, warn) {
    const el = document.createElement('div');
    el.className = 'toast' + (warn ? ' warn' : '');
    el.innerHTML = `${Icon(icon, 22)}<div><b>${title}</b>${sub ? `<span class="muted">${sub}</span>` : ''}</div>`;
    $('toasts').appendChild(el);
    while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 3200);
  }

  // Stars in the top bar: "1,250", or "100K" once it gets long (keeps the title visible).
  const starsShort = () => ((S.stars || 0) < 10000 ? Fmt.count(S.stars || 0) : Fmt.short(S.stars));

  /* ---------- Taps ---------- */
  function onTap(e) {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = el.dataset.act, arg = el.dataset.arg;

    // A sheet that must be answered (stay: true): nothing else reacts.
    if (sheet && sheet.def.stay && (act === 'close-sheet' || !el.closest('#sheet-root'))) return;

    // Built-in actions
    if (act === 'tab') { closeSheet(); goTab(arg); return wentHome(); }
    if (act === 'back') { back(); return wentHome(); }
    if (el.closest('#strip')) { strip.actions[act](); return render(); }
    if (act === 'close-sheet') { closeSheet(); return; }
    if (act === 'open-dev') { closeSheet(); return openIn('profile', 'devmode'); }
    if (act === 'open-stars') { closeSheet(); return openIn('profile', 'stars'); }
    if (act === 'setnum') {               // a quick-pick chip of View.numPicker
      const [key, v] = arg.split(':');
      numTarget(el)[key] = Number(v);
      return render();
    }
    if (act === 'open') {
      const p = { ...el.dataset };
      delete p.act; delete p.to;
      if (p.uid) p.uid = Number(p.uid);
      closeSheet();
      return open(el.dataset.to, p);
    }

    // Sheet actions first if the tap was inside the sheet
    const inSheet = sheet && el.closest('#sheet-root');
    const def = inSheet ? sheet.def : screens[top().id];
    const fn = def.actions && def.actions[act];
    if (!fn) return;
    const res = fn(arg, el, inSheet ? sheet.p : top().p);
    if (inSheet && res !== 'keep' && sheet && sheet.def === def) closeSheet();
    saveFn();
    render();
  }

  /* ---------- Number pickers (View.numPicker) ----------
     A slider and a type-in box share one value, p[key] of the screen or
     sheet they sit in. While you drag or type, only the twin control and
     the data-live numbers update (rebuilding would drop the slider from
     under your finger). When you let go / finish typing, the screen
     rebuilds with the value tidied up to the allowed range. */
  const numTarget = el => (sheet && el.closest('#sheet-root') ? sheet.p : top().p);
  // Log sliders (data-log="min:max:step"): position 0…1000 ↔ value.
  // With a 4th number (data-log="0:max:step:from", View.moneyPicker) the far
  // left is 0 and the rest runs from `from` to max, so no part of the
  // slider is wasted on amounts too small to matter.
  const logPos = (v, min, max, from) => from
    ? (v < from ? 0 : Math.min(1000, Math.round(1 + Math.log(v / from) / Math.log(max / from) * 999)))
    : Math.round(Math.log(v - min + 1) / Math.log(max - min + 1) * 1000);
  function logValue(el) {
    const [min, max, step, from] = el.dataset.log.split(':').map(Number);
    if (from) {
      if (Number(el.value) < 1) return 0;
      const x = from * Math.pow(max / from, (Number(el.value) - 1) / 999);
      const unit = Math.pow(10, Math.floor(Math.log10(x) + 1e-9) - 1);     // two digits: 12B, 13B…
      return Math.round(x / unit) * unit;
    }
    const v = min + Math.exp(Number(el.value) / 1000 * Math.log(max - min + 1)) - 1;
    // Round to a tidy number: 1, 2…, 10, 20…, 100, 200… (whole steps).
    const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, v - min))) - 1));
    const r = Math.round(v / Math.max(step, mag)) * Math.max(step, mag);
    return Math.max(min, Math.min(max, r));
  }
  function tidy(el) {
    // A money box: "20B". Nonsense leaves the value as it was.
    if (el.dataset.money) {
      const x = Fmt.parse(el.value);
      return x === null ? numTarget(el)[el.dataset.num] : Math.min(Number(el.dataset.money), Math.round(x));
    }
    if (el.dataset.log) return logValue(el);
    const min = Number(el.min), max = Number(el.max), step = Number(el.step) || 1;
    const v = Math.round(Number(el.value) / step) * step;
    return isFinite(v) ? Math.max(min, Math.min(max, v)) : min;
  }
  function onNumInput(e) {
    // Plain text boxes (data-text="name"): just remember what was typed.
    const txt = e.target.closest('[data-text]');
    if (txt) { numTarget(txt)[txt.dataset.text] = txt.value; return; }
    const el = e.target.closest('[data-num]');
    if (!el || el.value === '') return;
    const key = el.dataset.num, v = el.type === 'range' && !el.dataset.log ? Number(el.value) : tidy(el);
    numTarget(el)[key] = v;
    document.querySelectorAll(`[data-num="${key}"]`).forEach(x => {
      if (x === el) return;
      if (x.dataset.log) { const [mn, mx, , from] = x.dataset.log.split(':').map(Number); x.value = logPos(v, mn, mx, from); } else x.value = x.dataset.money ? Fmt.short(v) : v;
    });
    refresh();
  }
  function onNumChange(e) {
    const el = e.target.closest('[data-num]');
    if (!el) return;
    numTarget(el)[el.dataset.num] = tidy(el);
    if (sheet && el.closest('#sheet-root')) renderSheet(); else render();
  }

  /* ---------- Swiping ----------
     The page follows your finger. Let go far enough across (or flick)
     and it changes; otherwise it springs back. Things that use sideways
     drags themselves (sliders, rows that scroll sideways) keep them.

     We listen on the element under your finger, not the whole page: if
     the screen is redrawn in mid-swipe, an iPhone keeps sending the
     swipe to that old element, and the page would never hear the end. */
  const EDGE = 28;                  // px from the left that count as the edge
  const SLACK = 1.5;                // px a resting finger may tremble without moving the page
  let swipe = null;

  // Does something under the finger need sideways drags for itself?
  function usesSideways(el) {
    if (el.closest('input, textarea, .chart')) return true;   // .chart: you slide along the line
    for (; el && el.id !== 'screen'; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  }
  // Where a swipe leads: dx > 0 = finger moves right. null = nowhere.
  function swipeTo(dx) {
    if (swipe.back) return dx > 0 ? back : null;
    const next = TABS[TABS.findIndex(x => x.id === tab) + (dx > 0 ? -1 : 1)];
    return next ? () => {
      top().scroll = $('screen').scrollTop;
      tab = next.id;
      stacks[tab].length = 1;       // its main page, so you can keep swiping
      render(top().scroll || 0);
    } : null;
  }
  function swipeStart(e) {
    if (swipe) return swipeStop();                     // a second finger cancels
    if (sheet || e.touches.length !== 1 || !e.target.closest('#screen')) return;
    const { clientX: x, clientY: y } = e.touches[0], deep = stacks[tab].length > 1;
    if (deep ? x > EDGE || e.target.closest('input, .chart') : usesSideways(e.target)) return;
    swipe = { el: e.target, x, y, dx: 0, at: now(), on: false, back: deep };
    swipe.el.addEventListener('touchmove', swipeMove, { passive: false });
    swipe.el.addEventListener('touchend', swipeEnd);
    swipe.el.addEventListener('touchcancel', swipeStop);
  }
  function swipeMove(e) {
    if (!swipe) return;
    const dx = e.touches[0].clientX - swipe.x, dy = e.touches[0].clientY - swipe.y;
    if (!swipe.on) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;             // too soon to tell
      if (Math.abs(dx) < 1.3 * Math.abs(dy) || !e.cancelable) return swipeStop();   // scrolling up/down
      // Start from here, so the page doesn't jump the first 10px. No
      // gliding now: the page must stick to your finger.
      swipe.on = true;
      swipe.from = swipe.held = dx;
      $('screen').style.transition = 'none';
      $('screen').style.willChange = 'transform, opacity';   // "this will move": smoother on a phone
    }
    e.preventDefault();                                // no scrolling while swiping
    swipe.dx = dx;
    // Imagine a ring with a little play around your finger: the page only
    // moves once the finger pushes against the side of the ring.
    swipe.held = Math.min(dx + SLACK, Math.max(dx - SLACK, swipe.held));
    // A finger can report more moves than the screen can show, so draw
    // once per screen refresh, with the newest position.
    if (!swipe.frame) swipe.frame = requestAnimationFrame(swipeDraw);
  }
  function swipeDraw() {
    swipe.frame = 0;
    const off = swipe.held - swipe.from;
    const pull = swipe.pull = swipeTo(off) ? off : off * 0.2;   // nothing that way: it resists
    $('screen').style.transform = `translateX(${pull}px)`;
    $('screen').style.opacity = 1 - Math.min(0.6, Math.abs(pull) / innerWidth);
  }
  // Slide the page into place from `from` pixels away.
  function settle(from) {
    const st = $('screen').style;
    st.transition = 'none';
    st.transform = `translateX(${from}px)`;
    void $('screen').offsetWidth;                      // make the browser notice the start position
    st.transition = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'transform .22s ease-out, opacity .22s ease-out';
    st.transform = ''; st.opacity = '';
  }
  // The glide is over: switch it off, or the next swipe would glide too.
  function settled(e) {
    if (e.target === $('screen') && !(swipe && swipe.on)) e.target.style.transition = e.target.style.willChange = '';
  }
  function swipeDrop() {                               // stop listening
    const g = swipe;
    swipe = null;
    cancelAnimationFrame(g.frame);
    g.el.removeEventListener('touchmove', swipeMove);
    g.el.removeEventListener('touchend', swipeEnd);
    g.el.removeEventListener('touchcancel', swipeStop);
    return g;
  }
  function swipeStop() {                               // called off: spring back
    if (!swipe) return;
    const g = swipeDrop();
    if (g.late) render();                              // what had to wait
    if (g.on) settle(g.pull || 0);
  }
  function swipeEnd() {
    if (!swipe) return;
    const { on, dx, at } = swipe, go = on && swipeTo(dx);
    const flick = Math.abs(dx) > 30 && Math.abs(dx) / Math.max(1, now() - at) > 0.4;
    if (!go || (Math.abs(dx) < innerWidth * 0.28 && !flick)) return swipeStop();
    swipeDrop();
    go();
    wentHome();
    settle(dx > 0 ? -innerWidth * 0.4 : innerWidth * 0.4);   // the new page comes from the other side
  }

  function init(state, save) {
    S = state; saveFn = save;
    document.addEventListener('touchstart', swipeStart, { passive: true });
    // iPhones only let a swipe stop the scrolling if the page has a
    // listener like this one from the start. It does nothing itself.
    document.addEventListener('touchmove', () => {}, { passive: false });
    $('screen').addEventListener('transitionend', settled);
    document.addEventListener('visibilitychange', swipeStop);   // left the game in mid-swipe
    document.addEventListener('visibilitychange', () => { if (!document.hidden) drawn = null; });   // back in the game: counts as opening the screen
    document.addEventListener('click', onTap);
    document.addEventListener('input', onNumInput);
    document.addEventListener('change', onNumChange);
    render(0);
  }
  const setState = state => { S = state; drawn = null; if (strip) strip.left(); };   // another game: no round, a fresh start
  const state = () => S;
  const busy = () => !!sheet;       // is a pop-up open?

  return { screen, init, setState, state, render, refresh, open, back, goTab, openIn, home, press, strip: setStrip, logPos,
           sheet: openSheet, closeSheet, confirm, notice, toast, now, busy };
})();
