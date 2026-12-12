/* =====================================================================
   main.js — START-UP, SAVING AND THE GAME CLOCK
   ---------------------------------------------------------------------
   - Loads your save from the phone's storage (localStorage).
   - Works out what you earned while the app was closed.
   - Runs the "clock": 5 times a second it adds income and updates
     the screen.
   - Saves every few seconds and whenever you leave the app.
   ===================================================================== */

const Save = (() => {
  const KEY = 'trillionaire-save-v1';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function write(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }
  // Backup codes are just the save turned into text (base64).
  function exportCode(state) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  }
  function importCode(code) {
    try {
      const s = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
      return (s && typeof s.cash === 'number' && s.owned) ? s : null;
    } catch (e) { return null; }
  }
  return { load, write, exportCode, importCode };
})();

const Main = (() => {
  let state;

  // Called when you come back to the app (or open it fresh).
  function catchUp() {
    const now = Date.now();
    const away = (now - state.lastTick) / 1000;
    const report = Economy.advance(state, now);
    announceCompleted(report.completed);
    // Only show "welcome back" for gaps longer than a minute that earned something.
    if (away > 60 && report.earned > 0) {
      UI.modal(`<div class="big-emoji">💼</div><h2>Welcome back</h2>
        <p>You were away for ${Fmt.time(away)}.<br>Your empire earned</p>
        <div class="money-big">${Fmt.money(report.earned)}</div>`,
        [{ label: 'Collect', onClick: () => UI.confetti(70) }]);
    }
    UI.celebrateBadges(Economy.checkBadges(state, now));
    UI.render();
  }

  // Toast for each expansion timer that finished.
  function announceCompleted(list) {
    list.forEach(({ id, level }) => {
      const d = Economy.def(id);
      const ms = GameData.milestones.find(m => m.level === level);
      UI.toast(d.emoji, `${d.name} reached ${ms ? ms.name : 'Lv ' + level}!`, ms ? `Income ×${ms.mult} · now Lv ${level}` : '');
      UI.confetti(100);
    });
  }

  // The clock: runs ~5x per second while the app is open.
  function tick() {
    const report = Economy.advance(state, Date.now());
    if (report.completed.length) {
      announceCompleted(report.completed);
      UI.celebrateBadges(Economy.checkBadges(state, Date.now()));
      UI.render();
      save();
    } else {
      UI.refresh();
    }
  }

  // Badges that depend on net worth are checked once a second.
  function slowTick() {
    const fresh = Economy.checkBadges(state, Date.now());
    if (fresh.length) { UI.celebrateBadges(fresh); save(); }
  }

  const save = () => Save.write(state);

  function replaceState(s) {
    state = s;
    if (!state.lastTick) state.lastTick = Date.now();
    UI.setState(state);
    save();
    UI.render();
  }

  function start() {
    state = Save.load() || Economy.newGame(Date.now());
    UI.init(state, save);
    catchUp();

    setInterval(tick, 200);
    setInterval(slowTick, 1000);
    setInterval(save, 5000);

    // Leaving the app → save. Coming back → pay out the time away.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save(); else catchUp();
    });
    window.addEventListener('pagehide', save);

    // Offline support (only works when served from a real web address).
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  return { start, replaceState };
})();

Main.start();
