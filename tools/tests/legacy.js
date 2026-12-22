/* ---- Batch 25: Headquarters and Charitable foundation ---- */
(() => {
  const K = D.hq, GK = D.giving, HR = E.HOUR, T0 = new Date(2026, 11, 14, 8).getTime();
  const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const open = (cash = 1e13) => { const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.events = { list: [], slot: 1e9 }; return s; };
  {
    const s = open(), nw = E.netWorth(s, T0); let t = T0;
    check('hq: nothing changes without one', E.taxPerk(s) === 1 && E.quick(s, 8) === 8 && E.callBonus(s) === 1 && !HQ.build(s, 'legal', t) && !HQ.addBlock(s) && !HQ.buyLobby(s) && HQ.value(s) === 0);
    check('hq: too poor, or no such city', !HQ.open({ ...open(1), hq: null }, 'london', t) && !HQ.open(s, 'atlantis', t));
    check('hq: $250M, counts as net worth, only one', HQ.open(s, 'london', t) && s.cash === 1e13 - 250e6 && near(E.netWorth(s, t), nw) && !HQ.open(s, 'tokyo', t));
    check('hq: a level starts, one job at a time', HQ.build(s, 'legal', t) && s.hq.work.endsAt === t + 4 * HR && HQ.blocker(s, 'press') === 'busy' && !HQ.build(s, 'press', t) && E.taxPerk(s) === 1);
    const r = E.advance(s, t += 4 * HR);
    check('hq: ready after 4 hours, said once', HQ.level(s, 'legal') === 1 && near(E.taxPerk(s), 0.98) && r.events.filter(e => /Legal/.test(e.text)).length === 1 && !s.hq.work);
    HQ.build(s, 'research', t); const end = s.hq.work.endsAt; E.shiftTime(s, 3 * HR); check('hq: fast-forward moves the work', s.hq.work.endsAt === end - 3 * HR);
    s.stars = 100; const cost = HQ.rushCost(s, t); check('hq: Stars finish it', cost === 6 && HQ.rush(s, t) === 6 && s.stars === 94); E.advance(s, t += 1); check('hq: …at once', near(E.quick(s, 100), 97));
    for (const d of K.depts) while (HQ.nextLevel(s, d.id)) { HQ.build(s, d.id, t); E.advance(s, t += 48 * HR); }
    check('hq: five levels: tax −10%, timers −15%, calls +50%', near(E.taxPerk(s), 0.9) && near(E.quick(s, 1), 0.85) && near(E.callBonus(s), 1.5) && HQ.blocker(s, 'legal') === 'max');
    s.perks.holding = 1; check('hq: works on top of the Holding perk', near(E.taxPerk(s), 0.81));
    check('hq: everything spent is in the net worth', near(s.hq.paid, 250e6 + 3 * 721.5e9) && near(HQ.value(s), s.hq.paid));
    const paid = s.hq.paid, before = s.cash; check('hq: moving costs 10%', !HQ.move(s, 'london', t) && HQ.move(s, 'mumbai', t) && near(before - s.cash, paid * 0.1) && s.hq.city === 'mumbai');
    check('hq: history has the opening, the move and full departments', s.story.log.filter(x => x.k === 'hq').map(x => x.what).join() === 'open,legal,research,press,move');
  }
  {
    const s = open(1e16); HQ.open(s, 'dubai', T0);
    const first = s.cash; for (let i = 0; i < 9; i++) HQ.addBlock(s);
    check('hq: blocks double: 9 cost $511B and beat the Eiffel Tower', near(first - s.cash, 511e9) && HQ.height(s) === 360 && HQ.compare(s).passed.name === 'Eiffel Tower' && HQ.compare(s).next.name === 'Empire State Building');
    while (s.hq.blocks < 21) HQ.addBlock(s); check('hq: 21 beat the Burj Khalifa, about $2 quadrillion', HQ.compare(s).passed.name === 'Burj Khalifa' && near(first - s.cash, 2097151e9));
    const got = [0, 1, 2, 3].map(() => { const c = D.items.cats[0]; return Items.buy(s, c.id, c.list[0].id, {}, T0); });
    check('hq: lobby first, then three places', !HQ.toggle(s, got[0].n) && HQ.buyLobby(s) && !HQ.buyLobby(s) && got.slice(0, 3).every(x => HQ.toggle(s, x.n)) && !HQ.toggle(s, got[3].n) && HQ.onShow(s).length === 3);
    Items.sell(s, got[0].n, T0); check('hq: a sold item leaves the lobby', HQ.onShow(s).length === 2 && HQ.toggle(s, got[3].n) && HQ.toggle(s, got[1].n) && HQ.onShow(s).length === 2);
  }
  {
    // Every timer that Research should shorten: start it with and without.
    const start = {
      shop: (s, c) => (E.mechanics.leveled.upgrade(s, c, T0), c.busyUntil), bank: (s, c) => (E.mechanics.bank.upgrade(s, c, T0), c.busyUntil),
      construction: (s, c) => (E.mechanics.construction.build(s, c, D.construction.buildings[0].id, T0, true), c.builds[0].endsAt),
      taxi: (s, c) => (E.mechanics.fleet.expand(s, c, 0, T0), c.expandUntil), chips: (s, c) => (E.mechanics.chips.startResearch(s, c, T0), c.research),
      power: (s, c) => (E.mechanics.power.grow(s, c, T0), c.gridUntil), space: (s, c) => (E.mechanics.programme.startStage(s, c, T0), c.busyUntil),
      ailab: (s, c) => (E.mechanics.ailab.build(s, c, T0), c.centreUntil), themepark: (s, c) => (E.mechanics.themepark.build(s, c, 'carousel', T0), c.rides[0].until),
      tvnet: (s, c) => (E.mechanics.tvnet.make(s, c, 'local', 0, 'kids', '', T0), c.channels[0].slots[0].next.until),
      telecom: (s, c) => { const x = E.mechanics.telecom.nextStep(c); E.mechanics.telecom.build(s, c, x.i, x.g, T0); return c.towers[x.i].until; },
      carmaker: (s, c) => { const g = D.carmaker.groups[0]; E.mechanics.carmaker.develop(s, c, 0, { ...E.mechanics.carmaker.wants(c, g.id, T0), group: g.id, price: 'fair', color: 'x' }, T0); return c.lines[0].dev.until; },
    };
    const took = (type, level) => { const s = open(1e15); HQ.open(s, 'tokyo', T0); s.hq.levels.research = level; const c = E.startCompany(s, type, type === 'shop' ? 'local' : null, T0); c.seed = 5; if (type === 'construction') c.stock.builders = 1000; return start[type](s, c) - T0; };
    for (const type in start) { const a = took(type, 0), b = took(type, 5); check(`research: ${type} is 15% quicker`, a > 0 && near(b, a * 0.85, 1e-6)); }
    const s = open(1e15); HQ.open(s, 'tokyo', T0); s.hq.levels.research = 5; const p = E.startCompany(s, 'pharma', null, T0); E.mechanics.pharma.begin(s, p, 0, 'flu', '', T0);
    check('research: drug trials keep their time', p.labs[0].drug.until === T0 + 8 * HR);
    const prop = RealEstate.all()[0], u = RealEstate.catOf(prop.id).ups[0]; check('research: property improvements too', near(RealEstate.upTime(prop.id, u.id, s), RealEstate.upTime(prop.id, u.id) * 0.85));
  }
  {
    const ask = level => { const s = open(); HQ.open(s, 'tokyo', T0); s.hq.levels.press = level; E.startCompany(s, 'bank', null, T0); for (let i = 0; i < 9; i++) E.startCompany(s, 'shop', 'local', T0); s.calls.next = T0 + HR; Calls.update(s, T0 + HR); return s.calls.list[0]; };
    const a = ask(0), b = ask(5); check('press: cash and extra income 50% bigger', a && b && Math.abs(b.cash - a.cash * 1.5) <= 1 && near(b.pct, a.pct * 1.5));
    const s = open(); E.startCompany(s, 'shop', 'local', T0); s.calls.list = [{ n: 1, id: 'tv', uid: s.companies[0].uid, at: T0, until: T0 + HR, cash: 5, stars: 0 }];
    Calls.answer(s, 1, 'later', T0); check('press: a call from before this version still works', s.boosts[0].pct === D.calls.pct);
  }
  {
    const poor = open(5e8); check('giving: closed below $1B', !Giving.isOpen(poor, T0) && Giving.give(poor, 'water', 1e6, T0) === null);
    const s = open(1e13), nw = E.netWorth(s, T0);
    check('giving: any amount in millions, gone from the net worth', Giving.give(s, 'water', 4e6, T0).finished === null && near(E.netWorth(s, T0), nw - 4e6) && s.giving.lives === 0 && Giving.project(s, 'water').left === 6e6);
    check('giving: never more than is needed, or nonsense', !Giving.give(s, 'water', 7e6, T0) && !Giving.give(s, 'water', 5, T0) && !Giving.give(s, 'water', NaN, T0) && !Giving.give(s, 'x', 1e6, T0) && !Giving.give(s, null, 1e6, T0) && s.giving.given === 4e6);
    check('giving: a finished project changes lives, is noted, and the next begins', Giving.give(s, 'water', 6e6, T0).finished === 0 && s.giving.lives === 20e3 && s.story.log.some(x => x.k === 'gift' && x.i === 0) && Giving.project(s, 'water').cost === 200e6);
    for (const c of GK.causes) while (Giving.project(s, c.id)) Giving.give(s, c.id, Giving.most(s, c.id), T0);
    check('giving: all 20 done = about 2 billion lives', Giving.allDone(s) && near(s.giving.lives, 4 * 508.42e6) && near(s.giving.given, 4 * 1064.21e9));
    Giving.give(s, null, 5e6, T0); check('giving: then $5,000 a life', near(s.giving.lives, 4 * 508.42e6 + 1000));
    s.cash = 10e6; check('giving: stays open if you fall below $1B', Giving.isOpen(s, T0));
    check('giving: no Stars, three badges', s.stars === 0 && ['kind', 'hope', 'humanity'].every(id => E.checkBadges(s, T0).some(b => b.id === id) || s.badges[id]));
    check('giving: a name and a letter for every project', GK.causes.every(c => c.names.length === 5 && c.letters.length === 5));
  }
})();
