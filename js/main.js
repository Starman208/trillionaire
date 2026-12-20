/* =====================================================================
   main.js — START-UP, SAVING AND THE GAME CLOCK
   ---------------------------------------------------------------------
   - Loads your save from the phone's storage (localStorage).
   - Works out what happened while the app was closed.
   - Runs the "clock": 5 times a second it moves the game forward and
     updates the numbers on screen.
   - Saves every few seconds and whenever you leave the app.
   ===================================================================== */

const Save = (() => {
  const KEY = 'trillionaire-save-v2';
  const DEV_KEY = 'trillionaire-save-dev';  // developer mode's own game
  const MODE_KEY = 'trillionaire-dev-on';   // '1' while developer mode is on
  const V1_KEY = 'trillionaire-save-v1';    // old v1 save: left untouched

  // Fill in anything an older v2 save might be missing.
  function migrate(s) {
    const fresh = Economy.newGame(Date.now()), old = !s.story, noPerks = !s.perks;
    for (const k in fresh) if (s[k] === undefined) s[k] = fresh[k];
    s.settings = { ...fresh.settings, ...s.settings };
    // A save from before the net worth chart: fill in what it remembers.
    // Happens once, because from then on the save has a story.
    if (old) s.story = Story.begin(s);
    // A save from before merger perks: you get the ones you've earned.
    if (noPerks) s.perks = Economy.perksFromHistory(s);
    // A daily goal this version doesn't know (from another version)? Pick new ones.
    if (s.goals.list.some(g => !Goals.KINDS[g.id])) s.goals = fresh.goals;
    return s;
  }
  const valid = s => s && s.version === 2 && typeof s.cash === 'number' && Array.isArray(s.companies);

  // Developer mode on/off is remembered separately from either game.
  const devOn = () => { try { return localStorage.getItem(MODE_KEY) === '1'; } catch (e) { return false; } };
  function setDevOn(on) {
    try { on ? localStorage.setItem(MODE_KEY, '1') : localStorage.removeItem(MODE_KEY); } catch (e) { /* blocked */ }
  }

  // load(true) = the developer game, load(false) = your real game.
  function load(dev) {
    try {
      const s = JSON.parse(localStorage.getItem(dev ? DEV_KEY : KEY));
      return valid(s) ? migrate(s) : null;
    } catch (e) { return null; }
  }
  // A developer game (state.dev = true) can only ever be written to the
  // developer slot, so it can never overwrite your real game.
  function write(state) {
    try { localStorage.setItem(state.dev ? DEV_KEY : KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }
  const hasV1 = () => { try { return !!localStorage.getItem(V1_KEY); } catch (e) { return false; } };

  // Backup codes are just the save turned into text (base64).
  function exportCode(state) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  }
  function importCode(code) {
    try {
      const s = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
      return valid(s) ? migrate(s) : null;
    } catch (e) { return null; }
  }
  return { load, write, devOn, setDevOn, hasV1, exportCode, importCode };
})();

const Main = (() => {
  let state;
  const save = () => Save.write(state);

  // Little banners for things that happened (upgrades done, cars worn out).
  function announce(report) {
    report.events.slice(0, 3).forEach(e => UI.toast(e.icon, e.text, '', e.warn));
    report.frozen.slice(0, 2).forEach(name => UI.toast('alert', `${name} stopped earning`, 'Tax is overdue', true));
  }

  // Badges are only for your real game, not the developer test game.
  function celebrate(badges) {
    badges.forEach(b => UI.toast(b.icon, 'Badge: ' + b.name, b.desc));
  }

  // Daily goals: pays for finished ones, brings new ones at midnight, and
  // says so. Returns true if something changed (the screen needs a redraw).
  function dailyGoals(now) {
    const r = Goals.update(state, now);
    const pay = n => (state.dev ? 'Daily goal done' : `+${n} Stars`);
    if (r.bonus) UI.toast('star', pay(r.stars), 'All daily goals done');
    else r.paid.forEach(x => UI.toast('star', pay(x.stars), GoalsView.text(x.g).title));
    // Check-in streak, weekly challenge, world event goal (no Stars in dev mode).
    const x = Goals.extras(state, now);
    if (!state.dev) {
      if (x.streak) UI.toast('star', `+${x.streak} Stars`, `Day ${x.day} check-in`);
      if (x.week) UI.toast('trophy', `+${x.week} Stars`, 'Weekly challenge done');
      if (x.event) UI.toast('star', `+${x.event} Stars`, 'World event goal done');
    }
    return r.paid.length > 0 || r.renewed || x.changed;
  }

  // Called when you come back to the app (or open it fresh).
  function catchUp() {
    const now = Date.now();
    const away = (now - state.lastTick) / 1000;
    const report = Economy.advance(state, now);
    if (away > 60 && (report.earned > 0 || report.rent > 0 || report.dividends > 0 || report.events.length)) {
      const worn = report.events.filter(e => e.warn).length;
      const done = report.events.length - worn;
      const frozen = state.companies.filter(c => Economy.isFrozen(c, now)).length;
      UI.notice({
        icon: 'briefcase', title: 'Welcome back',
        body: `<p>You were away for ${Fmt.time(away)}. Your companies earned</p>
          <div class="big-money green" style="margin-bottom:12px">${Fmt.money(report.earned)}</div>
          <div class="card tight" style="text-align:left">
            ${done ? View.kv('Things finished', done) : ''}
            ${worn ? View.kv('Need your attention', `<span class="amber">${worn}</span>`) : ''}
            ${report.rent ? View.kv('Rent collected', `<span class="green">${Fmt.money(report.rent)}</span>`) : ''}
            ${report.dividends ? View.kv('Dividends', `<span class="green">${Fmt.money(report.dividends)}</span>`) : ''}
            ${report.wages ? View.kv('Wages paid', `<span class="red">−${Fmt.money(report.wages)}</span>`) : ''}
            ${report.fees ? View.kv('Managers\' share', `<span class="red">−${Fmt.money(report.fees)}</span>`) : ''}
            ${frozen ? View.kv('Stopped by unpaid tax', `<span class="red">${frozen}</span>`) : ''}
            ${View.kv('Tax owed', Fmt.money(Economy.totalTaxDebt(state)))}
          </div>${ManagerView.report(state, report)}`,
        ok: 'Continue',
      });
    } else {
      announce(report);
    }
    if (!state.dev) celebrate(Economy.checkBadges(state, now));
    dailyGoals(now);
    UI.render();
    save();
  }

  // The clock: runs ~5x per second while the app is open.
  function tick() {
    const report = Economy.advance(state, Date.now());
    if (report.events.length || report.frozen.length || report.acted) {
      announce(report);
      UI.render();
      save();
    } else {
      UI.refresh();
    }
  }

  // Daily goals, badges and Star milestones are checked once a second.
  // Badges and milestones aren't awarded in the developer test game.
  function slowTick() {
    if (dailyGoals(Date.now())) { UI.render(); save(); }
    if (state.dev) return;
    const fresh = Economy.checkBadges(state, Date.now());
    const stars = Economy.checkMilestones(state, Date.now());
    if (stars.length > 2) {   // e.g. the first time an older save sees milestones
      UI.toast('star', `+${stars.reduce((a, x) => a + x.stars, 0)} Stars`, `${stars.length} milestones reached`);
    } else {
      stars.forEach(x => UI.toast('star', `+${x.stars} Stars`, `${x.m.name}: ${x.m.money ? Fmt.money(x.goal) : Fmt.count(x.goal)}`));
    }
    if (fresh.length || stars.length) { celebrate(fresh); UI.render(); save(); }
  }

  /* ---------- Developer mode ----------
     A separate test game: a quadrillion dollars and every business slot
     unlocked. It has its own save, so your real game is untouched. */
  const DEV_CASH = 1e15;

  // A fresh developer game (keeps your theme and number format).
  function devGame(real) {
    const s = Economy.newGame(Date.now());
    s.dev = true;
    s.cash = DEV_CASH;
    s.story.pts[0][1] = DEV_CASH;             // the chart starts there too
    s.stars = Economy.D.stars.devStars;
    s.slotsBought = Economy.D.slotPrices.length;
    if (real) s.settings = { ...real.settings };
    return s;
  }

  function setDevMode(on) {
    if (on === !!state.dev) return;
    save();                                   // store the game we're leaving
    Save.setDevOn(on);
    const next = on ? (Save.load(true) || devGame(state)) : (Save.load(false) || Economy.newGame(Date.now()));
    next.settings = { ...state.settings };    // theme follows you across
    replaceState(next);
    if (!on) catchUp();                       // real game: pay out time spent in dev mode
  }

  // Developer tools: refill cash, start the developer game over, and
  // fast-forward time (moves every clock in the save back by `hours`,
  // then lets the game catch up as if that time had really passed).
  const refillDev = () => {
    if (!state.dev) return;
    state.cash = Math.max(state.cash, DEV_CASH);
    state.stars = Math.max(state.stars || 0, Economy.D.stars.devStars);
  };
  const resetDev = () => { if (state.dev) replaceState(devGame(state)); };
  function skipTime(hours) {
    if (!state.dev) return null;
    Economy.shiftTime(state, hours * Economy.HOUR);
    const report = Economy.advance(state, Date.now());
    announce(report);
    UI.render();          // e.g. a sold car's screen closes itself
    save();
    return report;
  }

  // Skip time with Stars (the real game too). Economy.skip pays and
  // moves the clocks; advance() then pays out the skipped hours.
  function skipStars(hours) {
    const now = Date.now();
    Economy.advance(state, now);              // settle everything up to now first
    if (!Economy.skip(state, hours, now)) return null;
    const report = Economy.advance(state, now);
    announce(report);
    UI.render();
    save();
    return report;
  }

  function replaceState(s) {
    // The active mode decides which slot this game belongs to, so a
    // restored backup or "Start over" never crosses between them.
    if (Save.devOn()) s.dev = true; else delete s.dev;
    state = s;
    if (!state.lastTick) state.lastTick = Date.now();
    UI.setState(state);
    applySettings(state);
    save();
    UI.goTab('business');
  }

  function start() {
    const dev = Save.devOn();
    const loaded = Save.load(dev);
    state = loaded || (dev ? devGame(null) : Economy.newGame(Date.now()));
    applySettings(state);
    UI.init(state, save);

    if (!loaded && !dev && Save.hasV1()) {
      UI.notice({
        icon: 'rocket', title: 'Welcome to v2',
        body: `<p>Every business now works its own way: taxi fleets that wear out, factories that open new workshops, and taxes due every 72 hours. v2 starts a fresh game; your v1 save is still stored on this phone.</p>`,
        ok: "Let's go",
      });
    } else {
      catchUp();
    }
    save();

    setInterval(tick, 200);
    setInterval(slowTick, 1000);
    setInterval(save, 5000);

    // Leaving the app → save. Coming back → work out the time away.
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) save(); else catchUp();
    });
    window.addEventListener('pagehide', save);

    // Offline support (only works when served from a real web address).
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  return { start, replaceState, setDevMode, refillDev, resetDev, skipTime, skipStars };
})();

Main.start();
