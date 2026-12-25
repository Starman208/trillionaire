/* ---- Batch 42: Super mergers (the shared rules) and the Online megastore ---- */
(() => {
  const G = E.mechanics.megastore, K = D.megastore, X = Expansion, HR = E.HOUR, T0 = 1e12, G9 = 1e9;
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= Math.max(1, Math.abs(b)) * tol;
  const game = (cash = 1e16) => { const s = E.newGame(T0); s.cash = cash; s.slotsBought = 20; s.sharesSeed = 1; s.keepCash = 0; s.events = { list: [], slot: 1e15 }; return s; };
  // The four companies the super mergers need, fully built.
  const BUILT = { clothing: c => { c.launches = 10; }, foodgiant: c => { c.regions = Array.from({ length: 6 }, (_, i) => ({ id: D.foodgiant.regions[i].id, spots: [] })); c.brands = Array.from({ length: 6 }, (_, i) => ({ id: i + 1, cat: 'baby', quality: 'good', price: 'fair', name: 'B' + i })); },
    ridehail: c => { c.cities = D.ridehail.cities.map(x => ({ id: x.id, share: 50, holdUntil: T0, promo: null, won: true })); }, carmaker: c => { c.lines = Array.from({ length: 6 }, () => ({ car: null, dev: null })); } };
  const built = (s, ty) => { const c = E.startCompany(s, ty, null, T0); BUILT[ty](c); return c; };
  const open = (cash, all = true) => {
    const s = game(cash), c = E.startCompany(s, 'megastore', null, T0); c.seed = 77;
    if (all) { c.depts = K.depts.map(d => d.id); c.since = Object.fromEntries(c.depts.map(id => [id, T0])); }
    return { s, c };
  };

  /* ---- What both super mergers need ---- */
  for (const [id, a, b] of [['megastore', 'clothing', 'foodgiant'], ['robotaxi', 'ridehail', 'carmaker']]) {
    const s = game(), m = Mergers.byId(id), one = E.startCompany(s, a, null, T0), two = built(s, b);
    check(id + ' merger: not before both are fully built', Mergers.blocker(s, m, T0) === 'needs' && !Mergers.merge(s, id, T0) && Mergers.progress(s, m, T0).map(x => x.done).join() === 'false,true' && !X.isFull(one));
    BUILT[a](one);
    check(id + ' merger: "fully built" is the rule of the expansions', X.isFull(one) && X.isFull(two) && Mergers.ready(s, m, T0));
    s.cash = m.fee - 1; check(id + ' merger: needs the fee', Mergers.blocker(s, m, T0) === 'cash'); s.cash = 1e16;
    E.givePerk(s, a, T0); E.givePerk(s, b, T0); one.taxDebt = 5e6; one.taxSince = T0; s.boosts.push({ uid: one.uid, pct: 1, endsAt: T0 + 9 * HR }); Managers.hire(two, T0); one.name = 'My own name';
    const free = E.slotsFree(s), before = E.netWorth(s, T0), old = E.incomePerHr(one, T0) + E.incomePerHr(two, T0), cash = s.cash, c = Mergers.merge(s, id, T0);
    check(id + ' merger: uses up both, one slot comes free', !!c && c.type === id && s.companies.length === 1 && E.slotsFree(s) === free + 1 && c.mergedFrom.join() === `My own name,${two.name}`);
    check(id + ' merger: costs the fee and the unpaid tax, nothing else', near(cash - s.cash, m.fee + 5e6) && near(E.netWorth(s, T0), before - 5e6, 1e-9));
    check(id + ' merger: old perks stay, the new one is added', [a, b, id].every(x => !!s.perks[x]));
    check(id + ' merger: starts at the agreed income, clearly more than before', near(E.incomePerHr(c, T0), id === 'megastore' ? 600e6 : 4e9) && E.incomePerHr(c, T0) > old);
    check(id + ' merger: the badge', E.checkBadges(s, T0).some(x => x.id === 'supermerger') && !E.checkBadges(game(), T0).some(x => x.id === 'supermerger'));
    E.advance(s, T0 + HR); check(id + ' merger: the game runs on, with a history line', s.story.log.some(x => x.k === 'merge' && x.type === id) && !s.companies.some(x => x.supply));
    check(id + ': never merges again, no path, no steps of its own', !D.mergers.some(x => x.needs.some(r => r.type === id)) && !Paths.can(c) && !X.can(c) && !X.groupOf(id));
  }

  /* ---- Expansions move along, and never pay twice ---- */
  {
    const s = game(), a = built(s, 'clothing'), b = built(s, 'foodgiant');
    a.expand = { n: 2, until: 0, paid: 91 * G9, earned: 7 }; b.expand = { n: 1, until: T0 + 5 * HR, paid: 115 * G9, earned: 9 };
    const worth = E.netWorth(s, T0), c = Mergers.merge(s, 'megastore', T0), sum = 1.65 * G9 + 0.2 * G9;
    check('super merger: both expansions are in the new company', X.done(c, 'clothing') === 2 && X.done(c, 'foodgiant') === 1 && X.busy(c, 'foodgiant') && !c.expand && !Object.keys(s.expanded).length);
    check('super merger: they pay once', near(X.income(c), sum) && near(E.ownPerHr(c, T0), 600e6 + sum));
    check('super merger: net worth and "Invested" stay right', near(E.netWorth(s, T0), worth, 1e-9) && near(E.invested(c), c.invested + 206 * G9) && c.invested < 6 * G9);
    check('super merger: the running step keeps its timer, and Stars can finish it', E.timers(c, T0).filter(x => x.key === 'expand:foodgiant').length === 1);
    const e0 = c.earned; E.advance(s, T0 + 10 * HR);
    check('super merger: a step finishes there, to the second', X.done(c, 'foodgiant') === 2 && near(c.moved.foodgiant.earned, 5 * 0.2 * G9 + 5 * 2.2 * G9) && near(c.moved.clothing.earned, 16.5 * G9) && near(E.soldPerHr(c, T0 + 10 * HR), 0) && c.earned > e0);
    let t = T0 + 10 * HR; const x = X.next(c, 'clothing'), cash = s.cash;
    check('super merger: the missing steps, at the same price', x.price === 1.04e12 && x.income === 16 * G9 && X.waiting(s, t) === c && X.start(s, c, t, 'clothing') && near(cash - s.cash, 1.04e12));
    check('super merger: one step at a time for each type', X.blocker(s, c, t, 'clothing') === 'busy' && X.blocker(s, c, t, 'foodgiant') === '' && X.blocker(s, c, t, 'shop') === 'type' && X.blocker(s, c, t) === 'type');
    const end = c.moved.clothing.until; E.shiftTime(s, 3 * HR); check('super merger: fast-forward moves a running step', c.moved.clothing.until === end - 3 * HR);
    E.advance(s, t += 50 * HR); X.start(s, c, t, 'foodgiant'); E.advance(s, t += 50 * HR);
    check('super merger: all six steps', near(X.income(c), 17.65 * G9 + 22.2 * G9) && X.next(c, 'clothing') === null && X.waiting(s, t) !== c);
    const n = built(s, 'clothing');
    check('super merger: a new Clothing brand can\'t expand a second time', X.isFull(n) && X.blocker(s, n, t) === 'other' && !X.start(s, n, t) && !X.waiting(s, t) && !n.expand);
    E.advance(s, t += HR); check('super merger: and gets nothing back either', !n.expand && X.holder(s, 'clothing') === c);
    // A second megastore made without any steps can't buy them either.
    built(s, 'foodgiant'); const c2 = Mergers.merge(s, 'megastore', t);
    check('super merger: a second one has no steps while the first has them', !!c2 && X.income(c2) === 0 && ['clothing', 'foodgiant'].every(ty => X.blocker(s, c2, t, ty) === 'other'));
    const back = Save.readFile(JSON.stringify(s)).game; check('super merger: survives saving', near(X.income(back.companies.find(y => y.uid === c.uid)), X.income(c)));
    E.closeCompany(s, c.uid, t); check('super merger: closing it frees the steps for the next', X.blocker(s, c2, t, 'clothing') === '');
  }
  {
    // Two brands: the one that expanded is used, so its steps move along.
    const s = game(), plain = built(s, 'clothing'), big = built(s, 'clothing'); built(s, 'foodgiant'); big.expand = { n: 1, until: 0, paid: 7 * G9, earned: 0 };
    const c = Mergers.merge(s, 'megastore', T0); check('super merger: uses the brand that expanded', s.companies.includes(plain) && !s.companies.includes(big) && X.done(c, 'clothing') === 1);
    // Never expanded: whoever starts first has the steps.
    check('super merger: steps nobody started are open to both', X.blocker(s, c, T0, 'foodgiant') === '' && X.start(s, c, T0, 'foodgiant') && X.blocker(s, built(s, 'foodgiant'), T0) === 'other');
    const todo = Todo.list(s, T0 + HR).find(x => x.kind === 'expand'); check('super merger: on Today with the right type', !!todo && todo.uid === c.uid && todo.type === 'clothing');
    // An ordinary merger still puts its steps aside.
    const g = game(), i = E.startCompany(g, 'insurance', null, T0), k = E.startCompany(g, 'bank', null, T0), w = E.startCompany(g, 'it', null, T0); i.earned = 10e9; w.earned = 2e9; k.level = D.bank.levels; k.vault = 20e9; k.expand = { n: 1, until: 0, paid: 18e9, earned: 0 };
    Mergers.merge(g, 'payments', T0); check('ordinary mergers still keep the steps for later', g.expanded.bank.n === 1);
  }
  {
    // Everything tied to a company that is used up.
    const s = game(), farm = E.startCompany(s, 'farm', null, T0), a = built(s, 'clothing'), b = built(s, 'foodgiant'); Suppliers.link(s, farm, b, T0);
    s.orders = { next: T0 + 90 * HR, n: 1, done: 0, last: [], now: { n: 1, id: 'pantry', at: T0, until: T0 + 48 * HR, cash: 1e9, cost: 0, team: [{ uid: b.uid, sent: false }] } };
    const c = Mergers.merge(s, 'megastore', T0); E.advance(s, T0 + HR);
    check('super merger: links and open orders of the old companies end', !Suppliers.customersOf(s, farm).length && s.orders.now === null);
    check('suppliers: a Farm for the megastore; Power, Chips and Telecom for the Robotaxis', Suppliers.link(s, farm, c, T0 + HR) && ['power', 'chips', 'telecom'].every(ty => Suppliers.canSupply({ type: ty }, { type: 'robotaxi' })) && Suppliers.pct(s, c, T0 + HR) >= 0.05);
    const ev = id => D.worldEvents.find(x => x.id === id).bonus; check('events: Shopping season and Travel boom', ev('shopping').megastore === 0.3 && ev('travel').robotaxi === 0.3);
  }

  /* ---- The front page ---- */
  {
    const { s, c } = open(1e16, false);
    check('megastore: Fashion and Groceries, one spot, empty lists', c.depts.join() === 'fashion,groceries' && G.spots(c) === 1 && G.listOf(c, 'fashion', T0) === 0 && near(E.incomePerHr(c, T0), 600e6));
    check('megastore: a wish list fills in 24 hours, then stays full', near(G.listOf(c, 'groceries', T0 + 6 * HR), 0.25) && G.listOf(c, 'groceries', T0 + 24 * HR) === 1 && G.listOf(c, 'groceries', T0 + 99 * HR) === 1);
    check('megastore: more spots from 4 and 7 departments', [2, 3, 4, 6, 7, 10].map(n => G.spots({ depts: Array(n).fill('x') })).join() === '1,1,2,2,3,3');
    let ok = true; const seen = {}; for (let i = 0; i < 400; i++) { const m = G.moods(c, i); if (new Set([...m.hot, ...m.quiet]).size !== 5) ok = false; m.hot.forEach(id => { seen[id] = 1; }); }
    check('megastore: 2 hot and 3 quiet every time, and every department gets a turn', ok && Object.keys(seen).length === 10 && JSON.stringify(G.moods(c, 7)) === JSON.stringify(G.moods({ ...c, depts: [] }, 7)));
    const cash = s.cash;
    check('megastore: opening costs its price and takes hours, one at a time', G.build(s, c, 'home', T0) && near(cash - s.cash, 3.5e9) && c.work.until === T0 + 4 * HR && G.blocker(s, c, 'fresh') === 'busy' && !G.build(s, c, 'fresh', T0) && G.blocker(s, c, 'fashion') === 'done');
    const r = E.advance(s, T0 + 5 * HR); check('megastore: it opens once, told once, with an empty list', c.depts.length === 3 && !c.work && r.events.filter(x => /Home/.test(x.text)).length === 1 && near(G.listOf(c, 'home', T0 + 5 * HR), 1 / 24) && s.story.log.some(x => x.k === 'aisle'));
    s.cash = 5; check('megastore: no cash, no department', G.blocker(s, c, 'fresh') === 'cash' && !G.build(s, c, 'fresh', T0)); s.cash = 1e16;
    G.build(s, c, 'fresh', T0 + 5 * HR); const u = c.work.until; E.shiftTime(s, HR); check('megastore: fast-forward moves the work and the lists', c.work.until === u - HR && c.since.fashion === T0 - HR);
    E.timers(c, T0 + 5 * HR).find(x => x.key === 'dept').set(T0 + 5 * HR); E.advance(s, T0 + 5 * HR + 1); check('megastore: Stars can finish it', G.isOpen(c, 'fresh') && G.spots(c) === 2);
  }
  {
    const { s, c } = open(); const base = 20.12e9; let t = T0 + 24 * HR; E.advance(s, t);
    check('megastore: $20B/hr if the front page is never used', near(E.incomePerHr(c, t), base) && near(c.earned, base * 24));
    const p = G.pages(c); check('megastore: this page and the next two', p.length === 3 && p[0].slot === 3 && p[1].from === t + 8 * HR && p[2].to === t + 24 * HR);
    const id = c.depts.find(x => G.moodOf(p[0], x) === 'normal'), hot = p[0].hot[0], quiet = p[0].quiet[0], per = x => G.dept(x).perHr;
    check('megastore: only 3 spots, only open departments', !G.plan(s, c, 0, c.depts.slice(0, 4), t) && !G.plan(s, c, 0, ['nope'], t) && !G.plan(s, c, 3, [id], t));
    check('megastore: a full list sells 3 times, hot 4.2, quiet 2', G.plan(s, c, 0, [id, hot, quiet], t) && near(E.incomePerHr(c, t), base + per(id) * 2 + per(hot) * 3.2 + per(quiet)));
    const other = c.depts.find(x => ![id, hot, quiet].includes(x)); check('megastore: what sells now can\'t be swapped', G.locked(c).length === 3 && !G.plan(s, c, 0, [other], t));
    const e = c.earned; E.advance(s, t += 8 * HR);
    check('megastore: for 8 hours, then everything sells as normal and the page stays', near(c.earned - e, (base + per(id) * 2 + per(hot) * 3.2 + per(quiet)) * 8) && near(E.incomePerHr(c, t), base) && c.page.map(x => x.id).join() === [id, hot, quiet].join() && c.page.every(x => !x.full));
    E.payTax(s, c.uid, t); E.advance(s, t += 40 * HR); check('megastore: nothing planned for days loses nothing, the others wait with full lists', near(E.incomePerHr(c, t), base) && G.listOf(c, id, t) === 0 && G.listOf(c, other, t) === 1);
    G.plan(s, c, 0, [other], t); check('megastore: one new one takes one spot, that list starts at empty again', c.page.length === 3 && c.page.filter(x => x.full).length === 1);
    const gone = [id, hot, quiet].find(x => !c.page.some(y => y.id === x)); check('megastore: and the one that left starts to fill', c.since[gone] === t && near(G.listOf(c, gone, t + 12 * HR), 0.5));
  }
  {
    // Planned ahead, then a long absence: exactly the same as looking in all the time.
    const run = step => { const { s, c } = open(); let t = T0 + 24 * HR; E.advance(s, t); G.plan(s, c, 0, ['trips', 'phones', 'fashion'], t); G.plan(s, c, 1, ['computers', 'films', 'health'], t); G.plan(s, c, 2, ['trips', 'home'], t); for (let h = step; h <= 96; h += step) E.advance(s, t + h * HR); return c; };
    const a = run(96), b = run(1);
    check('megastore: one long absence = many short ones', near(a.earned, b.earned, 1e-9) && JSON.stringify(a.page) === JSON.stringify(b.page) && a.slot === 15 && a.plan.every(x => !x.length));
    const { s, c } = open(); let t = T0 + 24 * HR; E.advance(s, t); G.plan(s, c, 0, ['trips'], t); G.plan(s, c, 1, ['phones'], t); G.plan(s, c, 2, ['trips'], t); const p = G.pages(c);
    check('megastore: looking ahead shows what will really happen', near(p[2].page.find(x => x.id === 'trips').full, 1 / 3) || near(p[2].page.find(x => x.id === 'trips').full, 0));
    E.advance(s, t + 16 * HR); check('megastore: and it does', JSON.stringify(c.page) === JSON.stringify(p[2].page));
    // Skip time moves the pages along like real hours.
    const y = open(); E.advance(y.s, T0 + 24 * HR); G.plan(y.s, y.c, 0, ['trips'], T0 + 24 * HR); y.s.stars = 999; E.skip(y.s, 12, T0 + 24 * HR); y.s.events = { list: [], slot: 1e15 }; /* a skip turns world events back on */ E.advance(y.s, T0 + 24 * HR); const z = open(); E.advance(z.s, T0 + 24 * HR); G.plan(z.s, z.c, 0, ['trips'], T0 + 24 * HR); E.advance(z.s, T0 + 36 * HR);
    check('megastore: a time skip = the same hours', near(y.c.earned, z.c.earned) && y.c.slot === z.c.slot && near(G.listOf(y.c, 'phones', T0 + 24 * HR), 1));
    // Late in a page: only the hours that are left.
    const l = open(); E.advance(l.s, T0 + 30 * HR); G.plan(l.s, l.c, 0, ['trips'], T0 + 30 * HR); const e = l.c.earned, boost = K.mood[G.moodOf(G.moods(l.c, 3), 'trips')]; E.advance(l.s, T0 + 40 * HR);
    check('megastore: planned late, it sells for the hours left', near(l.c.earned - e, 20.12e9 * 10 + 7.7e9 * 2 * boost * 2));
  }
  {
    const { s, c } = open(); for (const ty of ['factory', 'farm', 'hospital', 'mining', 'tvnet', 'telecom', 'chips', 'airline']) E.startCompany(s, ty, ty === 'factory' ? 'small' : null, T0);
    E.advance(s, T0 + 1000); check('megastore: 20% more for products you make yourself', c.own.length === 8 && near(G.normal(c, 'trips'), 7.7e9 * 1.2) && near(E.incomePerHr(c, T0 + 1000), 0.6e9 + 19.52e9 * 1.2));
    E.closeCompany(s, s.companies.find(x => x.type === 'airline').uid, T0 + 1000); E.advance(s, T0 + 2000); check('megastore: only while you own the company', !c.own.includes('trips') && c.own.length === 7);
    check('megastore: every maker is a real business', K.depts.every(d => d.makers.every(id => !!E.type(id))));
  }
  {
    // To-dos, the round, the goal.
    const { s, c } = open(); const has = t => Todo.list(s, t).some(x => x.kind === 'frontpage' && x.uid === c.uid); let t = T0 + 24 * HR; check('megastore: no to-do while the lists are empty', !has(T0));
    E.advance(s, t); check('megastore: to-do "Plan the front page", with a dot', has(t) && Todo.uids(s, t).includes(c.uid) && Goals.KINDS.frontpage.need(s, t, 10) === 1);
    s.companies = [c]; Round.start(s, t); check('megastore: in "Go through all"', !!Round.next(s, t)); Round.stop();
    s.goals = { list: [{ id: 'frontpage', need: 1, have: 0, paid: 0 }], until: t + 90 * HR, swapped: false, bonus: 0, last: [] };
    G.plan(s, c, 0, ['trips', 'computers', 'phones'], t); check('megastore: gone once this page is planned; the goal counts', !has(t) && s.goals.list[0].have === 1);
    E.advance(s, t + 5 * HR); check('megastore: near the end it is about the next page', has(t + 5 * HR)); G.plan(s, c, 1, ['films', 'jewels', 'health'], t + 5 * HR); check('megastore: and gone when that is planned', !has(t + 5 * HR));
  }
  {
    const { s, c } = open(); Managers.hire(c, T0); G.plan(s, c, 1, ['home'], T0); const r = E.advance(s, T0 + 10 * 24 * HR);
    check('megastore manager: fills the pages, builds nothing', r.managers[c.uid].did.frontpage >= 25 && !c.work && c.earned > 28e9 * 240 && !Todo.list(s, T0 + 240 * HR).some(x => x.kind === 'frontpage'));
    const m = open(); E.advance(m.s, T0 + 48 * HR); G.plan(m.s, m.c, 1, ['home'], T0 + 48 * HR); Managers.hire(m.c, T0 + 48 * HR); E.advance(m.s, T0 + 57 * HR); check('megastore manager: your own plan comes first', m.c.page.some(x => x.id === 'home') && m.c.page.filter(x => x.full).length === 3);
    const p = E.startCompany(game(), 'megastore', null, T0); p.seed = 5; const run = step => { const y = open(8e9, false); Managers.hire(y.c, T0); Managers.set(y.c, { expand: true }); let late = false; for (let h = step; h <= 1440; h += step) { E.advance(y.s, T0 + h * HR); late = late || E.isFrozen(y.c, T0 + h * HR); } return { c: y.c, late }; }, a = run(1440), b = run(8);
    check('megastore manager: opens every department and keeps enough for the tax', a.c.depts.length === 10 && b.c.depts.length === 10 && !a.late && !b.late && near(a.c.earned, b.c.earned, 1e-2));
  }
  {
    // The perk: cheaper things, but never a profit from buying and selling.
    const s = game(), usual = Items.price('car', D.items.cats.find(x => x.id === 'car').list[0].id, {}, s); E.givePerk(s, 'megastore', T0);
    const m = D.items.cats.find(x => x.id === 'car').list[0], cash = s.cash, x = Items.buy(s, 'car', m.id, {}, T0);
    check('perk: items cost 10% less, shown = paid', near(x.price, Math.round(m.price * 0.9)) && near(cash - s.cash, x.price) && x.price < usual && Items.basePrice(s, m) === x.price);
    let loss = true; for (const k of D.items.cats) for (const y of k.list) if (Items.price(k.id, y.id, {}, s) * D.items.sellBack >= Items.price(k.id, y.id, {}, s)) loss = false;
    Items.sell(s, x.n, T0); check('perk: buying and selling never makes money', loss && s.cash < cash);
  }
  {
    // A save from before this batch: nothing changes.
    const s = game(), a = built(s, 'clothing'); a.expand = { n: 1, until: 0, paid: 7 * G9, earned: 3 }; const back = Save.readFile(JSON.stringify(s)).game;
    check('older saves: nothing changes until you merge', JSON.stringify(back.companies) === JSON.stringify(s.companies) && back.cash === s.cash && near(X.income(back.companies[0]), 150e6) && !back.perks.megastore);
  }
})();
