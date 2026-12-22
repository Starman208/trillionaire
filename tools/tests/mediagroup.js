/* ---- Batch 24: Media group, and the merger that makes it ---- */
(() => {
  const M2 = E.mechanics.mediagroup, K = D.mediagroup, G = Managers, HR = E.HOUR, T0 = new Date(2026, 11, 14, 8).getTime();
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const open = (cash = 1e14) => {
    const s = E.newGame(T0); s.cash = cash; s.slotsBought = 12; s.sharesSeed = 1; s.keepCash = 0;
    s.events = { list: [], slot: 1e9 };          // no world events in the way
    const c = E.startCompany(s, 'mediagroup', null, T0); c.seed = 5;
    return { s, c };
  };
  {
    const { s, c } = open(); let t = T0; const all = M2.offers(c, 0);
    check('media: $20B, 100M people, $15B/hr', s.cash === 1e14 - 20e9 && near(E.incomePerHr(c, t), 15e9) && c.rooms === 4);
    check('media: three sizes, three kinds, the same after reloading', all.map(o => o.size).join() === 'small,medium,big' && new Set(all.map(o => o.kind)).size === 3 && JSON.stringify(all) === JSON.stringify(M2.offers(c, 0)));
    const cash = s.cash, o = all[2];
    check('media: a bid sets the cash aside', M2.bid(s, c, 'big', o.rival * 1.01, t) && near(cash - s.cash, o.rival * 1.01) && near(E.value(c, t), 20e9 + o.rival * 1.01));
    check('media: changing it swaps the cash', M2.bid(s, c, 'big', o.rival, t) && c.bids.length === 1 && near(cash - s.cash, o.rival));
    M2.bid(s, c, 'medium', all[1].rival * 0.99, t);
    check('media: taking it back returns the cash', M2.bid(s, c, 'small', 1e9, t) && M2.cancel(s, c, 'small', t) && c.bids.length === 2 && near(cash - s.cash, o.rival + all[1].rival * 0.99));
    const before = s.cash, r = E.advance(s, t += 8 * HR);
    check('media: highest bid wins, the other cash comes back', c.rights.length === 1 && c.rights[0].size === 'big' && near(s.cash - before, 8 * 15e9 + all[1].rival * 0.99) && !c.bids.length && near(c.spent, o.rival));
    check('media: both results are told', r.events.some(e => /You won/.test(e.text)) && r.events.some(e => /Outbid/.test(e.text)) && c.last.length === 2);
    const x = c.rights[0], v = M2.speed(x), e0 = c.earned; E.advance(s, t += v.in * HR);
    check('media: fans arrive in a straight line', near(M2.fans(c, t), 300) && near(c.earned - e0, v.in * 200 * K.perMillion, 1e-6));
    E.payTax(s, c.uid, t); while (t < x.until) { E.payTax(s, c.uid, t); E.advance(s, t = Math.min(x.until, t + 24 * HR)); } E.payTax(s, c.uid, t);
    check('media: an ended right makes room, its fans leave slowly', M2.held(c, t).length === 0 && c.rights.length === 1 && near(M2.fans(c, t), 300) && near(M2.fans(c, t + v.out / 2 * HR), 200));
    E.advance(s, t += v.out * HR); check('media: then they are gone', !c.rights.length && M2.fans(c, t) === 100);
  }
  {
    const { s, c } = open(); const mk = (kind, until, id) => ({ id, kind, size: 'big', name: 'x', people: 200, paid: 1, at: T0, until });
    c.rights = [mk('tennis', T0 + 99 * HR, 1), mk('tennis', T0 + 99 * HR, 2), mk('drama', T0 + 99 * HR, 3)];
    check('media: the same kind again brings 25% fewer', M2.peopleFor(c, 'tennis', 'big', T0) === 112.5 && M2.peopleFor(c, 'racing', 'big', T0) === 200);
    check('media: bids count for the room', M2.freeRooms(c, T0) === 1 && M2.bid(s, c, 'small', 1e12, T0) && M2.bidBlocker(s, c, 'big', 1, T0) === 'room' && !M2.bid(s, c, 'big', 1, T0));
    c.rights[0].until = T0 + 5 * HR; check('media: so does a right that ends this round', M2.freeRooms(c, T0) === 1);
    check('media: rooms in order, ten at most', K.roomPrices.every(p => M2.roomPrice(c) === p && M2.buyRoom(s, c)) && !M2.buyRoom(s, c) && c.rooms === 10);
    const until = c.rights[1].until; E.shiftTime(s, 2 * HR); check('media: fast-forward moves rights and rounds', c.rights[1].until === until - 2 * HR && M2.roundEnd(c, 0) === T0 + 6 * HR);
    s.cash = 5; check('media: no cash, no bid', M2.bidBlocker(s, c, 'big', 6, T0) === 'cash');
    const y = open(); y.s.cash = 1e13; M2.bid(y.s, y.c, 'small', 1e12, T0); E.closeCompany(y.s, y.c.uid, T0); check('media: closing it returns the bids in full', y.s.cash >= 1e13);
  }
  {
    const { c } = open(), wins = {}, n = {}; let days = 3000;
    for (let d = 0; d < days; d++) { const t = T0 + d * 24 * HR, b = M2.bestPrice(c, t); wins[b] = (wins[b] || 0) + 1; for (const p of K.prices) n[p.id] = (n[p.id] || 0) + M2.effect(c, p.id, t) / days; }
    check('media: every price is best on some days', ['low', 'normal', 'high'].every(p => wins[p] > days / 5));
    check('media: and none is best if you never change it', n.low < 0.99 && n.high < 0.99 && near(n.normal, 1));
    const at = [0, 8, 16].map(h => M2.mood(c, T0 + h * HR).id); check('media: the mood lasts a day', at[0] === at[1] && at[1] === at[2]);
    let inside = true; for (let r = 0; r < 500; r++) for (const o of M2.offers(c, r)) { const q = o.rival / o.usual, [lo, hi] = K.interest.find(z => z.id === o.interest).rival; if (q < lo || q > hi) inside = false; }
    check('media: the rival stays inside what the sheet says', inside);
  }
  {
    const run = step => { const y = open(1e12); G.hire(y.c, T0); for (let h = step; h <= 240; h += step) E.advance(y.s, T0 + h * HR); return y.c.earned; };
    check('media: one long absence = many short ones', near(run(240), run(4), 1e-4));
    const { s, c } = open(); G.hire(c, T0); const r = E.advance(s, T0 + 480 * HR);
    check('media manager: bids and keeps the rooms in use', r.managers[c.uid].did.bid > 10 && c.rooms === 4 && M2.freeRooms(c, T0 + 480 * HR) === 0 && !r.events.some(e => /won|Outbid|ended/.test(e.text)) && near(c.manager.spent - c.manager.tax, c.spent, 1) && !Todo.list(s, T0 + 480 * HR).some(x => x.kind === 'bids'));
    G.set(c, { expand: true }); E.advance(s, T0 + 900 * HR); check('media manager: with the switch, ten rooms', c.rooms === 10);
    let frozen = false;
    for (let k = 1; k <= 5; k++) { const p = open(20e9); p.c.seed = k; G.hire(p.c, T0); G.set(p.c, { expand: true }); for (let h = 8; h <= 960; h += 8) { E.advance(p.s, T0 + h * HR); frozen = frozen || E.isFrozen(p.c, T0 + h * HR); } frozen = frozen || p.c.rooms < 6; }
    check('media manager: grows by itself and keeps enough for the tax', !frozen);
  }
  {
    const { s, c } = open(); check('media: to-do, goal and world event', Todo.list(s, T0).some(x => x.kind === 'bids') && Goals.KINDS.bid.need(s, T0, 10) === 1 && D.worldEvents.find(e => e.id === 'awards').bonus.mediagroup === 0.3);
    s.stars = 1000; const tier = D.stars.companyBoosts[0]; E.buyBoost(s, c.uid, tier.id, T0); E.givePerk(s, 'mediagroup', T0); E.buyBoost(s, c.uid, tier.id, T0);
    check('perk: boosts last 25% longer', s.boosts[0].endsAt === T0 + tier.hours * HR && s.boosts[1].endsAt === T0 + tier.hours * 1.25 * HR);
  }
  {
    const s = E.newGame(T0); s.cash = 1e13; s.slotsBought = 12;
    const v = E.startCompany(s, 'tvnet', null, T0), l = E.startCompany(s, 'telecom', null, T0), i = E.startCompany(s, 'it', null, T0), m = Mergers.byId('mediagroup');
    l.earned = 100e9; i.earned = 1e9; check('media merger: needs every channel', Mergers.blocker(s, m, T0) === 'needs');
    while (E.mechanics.tvnet.buyChannel(s, v, T0)); const c = Mergers.merge(s, 'mediagroup', T0);
    check('media merger: uses all three', c && c.type === 'mediagroup' && s.companies.length === 1 && !!s.perks.mediagroup);
  }
})();
