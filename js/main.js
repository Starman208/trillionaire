/* =====================================================================
   main.js — START-UP AND THE GAME CLOCK
   ---------------------------------------------------------------------
   - Loads your save (how it is stored: save.js).
   - Works out what happened while the app was closed.
   - Runs the "clock": 5 times a second it moves the game forward and
     updates the numbers on screen.
   - Saves every few seconds and whenever you leave the app.
   ===================================================================== */

const Main = (() => {
  let state;
  let held = false;     // the save can't be read: touch nothing until you've chosen
  let warned = false;   // you've been told that saving fails (say it once)

  function save() {
    if (held) return;
    if (Save.write(state)) { warned = false; return; }
    // Don't push away a pop-up you're reading; the next try is in 5 seconds.
    if (state.dev || warned || document.hidden || UI.busy()) return;
    warned = true;
    BackupView.full();
  }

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
    if (held) return;
    const now = Date.now();
    const away = (now - state.lastTick) / 1000;
    const report = Economy.advance(state, now);
    if (away > 60 && (report.earned > 0 || report.rent > 0 || report.dividends > 0 || report.abroad > 0 || report.events.length)) {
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
            ${report.abroad ? View.kv('From other countries', `<span class="green">${Fmt.money(report.abroad)}</span>`) : ''}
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
    if (held) return;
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
    if (held) return;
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
    held = !on && Save.broken();              // real save damaged? don't write over it
    const next = on ? (Save.load(true) || devGame(state)) : (Save.load(false) || Economy.newGame(Date.now()));
    next.settings = { ...state.settings };    // theme follows you across
    replaceState(next);
    if (held) return rescue();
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

  // Your save can't be read: offer the newest good daily copy. Until you
  // choose, `held` stops the clock and all saving, so nothing is lost.
  function rescue() {
    BackupView.offer(game => {
      held = false;
      replaceState(game || Economy.newGame(Date.now()));
      catchUp();
    });
  }

  function start() {
    const dev = Save.devOn();
    const loaded = Save.load(dev);
    held = !dev && Save.broken();
    state = loaded || (dev ? devGame(null) : Economy.newGame(Date.now()));
    applySettings(state);
    UI.init(state, save);

    if (held) {
      rescue();
    } else if (!loaded && !dev && Save.hasV1()) {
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
