/* ---- Batch 20: names and logos, phone calls, weekly report ---- */
(() => {
  const E = Economy, D = E.D, H = E.HOUR;
  // Local times, because calls and the paper follow the phone's own clock.
  const at = (day, h = 0, m = 0) => new Date(2026, 10, day, h, m).getTime();   // 1 Nov 2026 is a Sunday
  const mk = (t, n = 3) => {
    const s = E.newGame(t); s.sharesSeed = 4242; s.cash = 1e9;
    for (let i = 0; i < n; i++) E.startCompany(s, 'shop', 'local', t);
    return s;
  };
  // Pays tax as it goes, so nothing freezes.
  const play = (s, from, to, step = H) => { for (let t = from + step; t <= to; t += step) { E.advance(s, t); E.payAllTaxes(s, t); } };

  /* Names */
  {
    const s = mk(at(2)), c = s.companies[0], ty = E.type('shop');
    check('24 icons and 10 colours', new Set(D.names.icons).size === 24 && new Set(D.names.colors).size === 10);
    check('a company starts with its usual look', Names.look(c).icon === ty.icon && Names.look(c).color === ty.accent);
    Names.edit(c, { name: '  <b>Corner   "Shop"</b> of the whole world ', icon: 'crown', color: D.names.colors[2] });
    check('a name is cleaned and at most 20 long', c.name.length <= 20 && !/[<>&"]/.test(c.name) && c.name.startsWith('bCorner Shop'));
    check('the logo is kept', Names.look(c).icon === 'crown' && Names.look(c).color === D.names.colors[2]);
    check('old history keeps the old name', s.story.log.some(x => x.k === 'open' && x.name === 'Local shop A'));
    Names.edit(c, { name: '   ', icon: 'nope', color: null });
    check('an empty name goes back to the first one', c.name === 'Local shop A' && !c.logo && !c.firstName);
    c.name = 'Oil & Gas company A'; Names.edit(c, { name: c.name, icon: 'sun', color: null });
    check('an untouched name keeps its &', c.name === 'Oil & Gas company A');
  }

  /* Phone calls */
  {
    const types = D.businessTypes.map(x => x.id);
    check('12 stories, and only real businesses in them', D.calls.stories.length === 12 && D.calls.stories.every(x => x.text.includes('{co}') && (x.types || []).every(y => types.includes(y))));
    const s = mk(at(2)); let rings = 0, most = 0, stars = 0, seen = 0, ok = true, day = {};
    for (let t = at(2); t < at(30); t += H) {
      E.advance(s, t); E.payAllTaxes(s, t);
      for (const x of s.calls.list) if (x.n > seen) {
        seen = x.n; rings++; if (x.stars) stars++;
        const d = new Date(x.at), k = d.toDateString(); day[k] = (day[k] || 0) + 1; most = Math.max(most, day[k]);
        ok = ok && x.until - x.at === 24 * H && d.getHours() >= 8 && d.getHours() <= 21 && x.cash > 0;
      }
    }
    check('the phone rings, never more than twice a day', rings > 45 && most === 2);
    check('in waking hours, for 24 hours, with cash to offer', ok);
    check('some calls offer Stars', stars > 3 && stars < rings / 2);

    const few = mk(at(2), 2); play(few, at(2), at(6));
    check('no calls with 2 companies', few.calls.list.length === 0);
    const dev = mk(at(2)); dev.dev = true; let devStars = 0;
    for (let t = at(2); t < at(30); t += 6 * H) { E.advance(dev, t); E.payAllTaxes(dev, t); devStars += dev.calls.list.filter(x => x.stars).length; }
    check('never Stars in dev mode', devStars === 0);

    const g = mk(at(2)); play(g, at(2), at(4)); const now = at(4), c = g.companies[1];
    const call = (o = {}) => { const x = { n: 900, id: 'tv', uid: c.uid, at: now, until: now + 24 * H, cash: 5000, stars: 0, ...o }; g.calls.list = [x]; return x; };
    call(); let cash = g.cash, tax = c.taxDebt;
    check('cash now pays the exact amount, no tax', Calls.answer(g, 900, 'now', now) && near(g.cash, cash + 5000) && c.taxDebt === tax && !g.calls.list.length);
    check('a call can be answered once', Calls.answer(g, 900, 'now', now) === null && near(g.cash, cash + 5000));
    call({ stars: 5 }); cash = g.cash; const st = g.stars;
    Calls.answer(g, 900, 'now', now);
    check('or 5 Stars in place of the cash', g.stars === st + 5 && g.cash === cash);
    call(); Calls.answer(g, 900, 'later', now);
    check('or +10% for that company, for 24 hours', g.boosts.length === 1 && g.boosts[0].uid === c.uid && g.boosts[0].pct === 0.1 && g.boosts[0].endsAt === now + 24 * H);
    call(); check('an old call is gone', Calls.answer(g, 900, 'now', now + 24 * H) === null);
    call(); E.closeCompany(g, c.uid, now); Calls.update(g, now);
    check('a call about a closed company is dropped', !g.calls.list.length);

    const sel = E.newGame(at(2)); sel.cash = 1e9; const farm = E.startCompany(sel, 'farm', null, at(2));
    farm.earned = 480_000;
    check('a business that earns by selling offers its average hour', near(Calls.hourly(sel, farm, at(4)), 10_000));

    const z = mk(at(2)); play(z, at(2), at(5)); const next = z.calls.next;
    E.shiftTime(z, 24 * H, true); check('a Stars skip brings no extra calls', z.calls.next === next);
    E.shiftTime(z, 24 * H); check('dev fast-forward moves the phone', z.calls.next === next - 24 * H);
  }

  /* Weekly report */
  {
    check('Sunday 9:00', Weekly.sundayAfter(at(1, 8, 59)) === at(1, 9) && Weekly.sundayAfter(at(1, 9)) === at(8, 9) && Weekly.sundayAfter(at(4)) === at(8, 9));
    const s = mk(at(4)); s.cash = 1e6; play(s, at(4), at(8, 9)); const t1 = s.totalEarned; play(s, at(8, 9), at(8, 12)); const first = Weekly.papers(s)[0];
    check('the first paper covers part of a week', first && first.at === at(8, 9) && first.partial && first.before === null);
    check('it counts everything earned so far', near(first.earned, t1) && t1 >= 3 * 7200 * 105);
    check('it is new until you read it', Weekly.unread(s) && (Weekly.read(s), !Weekly.unread(s)));
    s.companies[1].level = 2;
    E.deal(s, 'Bought a boat', 5e6); E.deal(s, 'Bought a bike', 100); Names.edit(s.companies[1], { name: 'Best Shop', icon: 'crown' });
    play(s, at(8, 12), at(15, 9)); const t2 = s.totalEarned; play(s, at(15, 9), at(15, 12)); const second = Weekly.papers(s)[0];
    check('a full week', second.at === at(15, 9) && !second.partial && near(second.earned, t2 - t1));
    check('best company, with its own name and logo', second.best.name === 'Best Shop' && second.best.logo.icon === 'crown');
    check('biggest deal', second.deal.text === 'Bought a boat' && second.deal.amount === 5e6);
    check('no comparison with a part week', second.before === null);
    play(s, at(15, 12), at(22, 12)); const third = Weekly.papers(s)[0];
    check('compared with last week', third.before === second.earned && third.deal === null);
    play(s, at(22, 12), at(22, 12) + 70 * 24 * H); check('only 8 are kept, newest first', Weekly.papers(s).length === 8 && Weekly.papers(s)[0].at > Weekly.papers(s)[1].at);

    // One long gap gives the same papers and the same money as playing along.
    const gap = mk(at(7, 0)), live = mk(at(7, 0)); E.advance(gap, at(9)); for (let t = at(7, 1); t <= at(9); t += H) E.advance(live, t);
    check('same paper after a long gap', near(Weekly.papers(gap)[0].earned, Weekly.papers(live)[0].earned) && Weekly.papers(gap)[0].at === at(8, 9));
    check('and the same money', near(gap.cash, live.cash) && near(gap.companies[0].taxDebt, live.companies[0].taxDebt));

    const news = mk(at(9)); E.advance(news, at(9, 1));
    E.note(news, at(9, 1), { k: 'worth', goal: 1e6 }); E.note(news, at(9, 1), { k: 'open', name: 'X' }); E.note(news, at(9, 1), { k: 'worth', goal: 1e7 });
    check('the biggest news makes the headline', news.weekly.news.goal === 1e7);

    const next = s.weekly.next; E.shiftTime(s, 24 * H, true); check('a Stars skip leaves Sunday alone', s.weekly.next === next);
    E.shiftTime(s, 24 * H); check('dev fast-forward moves it', s.weekly.next === next - 24 * H);

    // An older save knows nothing of calls or papers.
    const old = mk(at(4)); play(old, at(4), at(5)); delete old.calls; delete old.weekly;
    const back = Save.importCode(Save.exportCode(old)), had = back.totalEarned;
    E.advance(back, at(9));
    check('an older save starts counting when it is opened', back.weekly.papers.length === 1 && back.weekly.papers[0].partial && back.weekly.papers[0].earned < back.totalEarned - had + 1 && back.calls.next > at(9));
  }
})();
