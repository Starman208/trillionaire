/* ---- Batch 39: IT executives, bigger office, hire the whole team ---- */
(() => {
  const HR = E.HOUR, T0 = 1e12, I = E.mechanics.it;
  const game = () => { const s = E.newGame(T0); s.cash = 1e12; s.slotsBought = 12; s.events = { list: [], slot: 1e9 }; return s; };
  const add = s => E.startCompany(s, 'it', null, T0);
  {
    const s = game(), a = add(s), b = add(s), cash = s.cash;
    check('execs: none at first', I.execSpeed(s, 'cto') === 1 && I.nextRank(s, 'cto').price === 2e9);
    check('desks: +1,000 for $60M in 6 hours', I.expand(s, a, 3, T0) && near(s.cash, cash - 60e6) && near(a.deskUntil, T0 + 6 * HR));
    check('execs: COO rank 1 costs $1B', I.hireExec(s, 'coo') && near(s.cash, cash - 60e6 - 1e9));
    check('execs: running upgrades keep their time', near(a.deskUntil, T0 + 6 * HR));
    I.hireExec(s, 'coo'); I.hireExec(s, 'coo');
    check('execs: three ranks at most', I.execRank(s, 'coo') === 3 && !I.nextRank(s, 'coo') && !I.hireExec(s, 'coo'));
    check('execs: helps every company, desks in half the time', I.expand(s, b, 3, T0) && near(b.deskUntil, T0 + 3 * HR));
    s.board.seats[0] = { id: 'builder', at: T0 };
    const quick = E.quick(s, 1); b.deskUntil = 0; I.expand(s, b, 3, T0);
    check('desks: headquarters and board count too', quick < 1 && near(b.deskUntil, T0 + 3 * quick * HR));
    s.cash = 1e9; check('execs: not without the cash', !I.hireExec(s, 'cto') && I.execRank(s, 'cto') === 0 && s.cash === 1e9);
    s.cash = 1e12; for (let i = 0; i < 3; i++) I.hireExec(s, 'cto');
    check('execs: kept when the companies are gone', (s.companies = [], I.execSpeed(s, 'cto') === 2));
    check('execs: an older save gets the empty field', JSON.stringify(E.newGame(T0).execs) === '{}');
  }
  {
    // The CTO: start, repeat and a manager's repeat all get faster.
    const s = game(), c = add(s); c.seats = 100;
    for (let i = 0; i < 3; i++) I.hireExec(s, 'cto');
    const plan = I.planTeams(s, c, 'store', 1), n0 = c.staff.length, cash = s.cash;
    check('team: the plan changes nothing', n0 === 0 && plan.ok && plan.people > 0);
    const done = I.hireTeams(s, c, 'store', 1, T0);
    check('team: hires and starts, at the price shown', done && near(s.cash, cash - plan.cost) && c.staff.length === plan.people && c.jobs.length === 1 && near(c.hiringSpent, plan.cost));
    check('team: good people only', c.staff.every(x => x.s >= { senior: 36, designer: 18, tester: 15, lead: 12 }[D.it.roles[x.r].id]));
    check('CTO: 4 hours, seniors 1.6x, rank 3 2x', near(c.jobs[0].doneAt - T0, 4 / 1.6 / 2 * HR) && near(plan.hours, 1.25));
    E.advance(s, T0 + 2 * HR);
    check('CTO: repeat is faster too', I.repeatAll(c, T0 + 2 * HR, s) === 1 && near(c.jobs[0].doneAt - T0, 3.25 * HR));
    E.advance(s, T0 + 4 * HR); Managers.hire(c, T0 + 4 * HR); E.advance(s, T0 + 4 * HR + 1);
    check('CTO: a manager starts them at the same speed', c.jobs.length === 1 && Math.abs(c.jobs[0].doneAt - c.jobs[0].startAt - 1.25 * HR) < 5);
  }
  {
    const s = game(), c = add(s);
    const p = I.planTeams(s, c, 'os', 1);
    check('team: says how many desks are missing', !p.ok && p.desks === p.people - 10 && !I.hireTeams(s, c, 'os', 1, T0) && !c.staff.length);
    c.seats = 5000;
    const max = I.planTeams(s, c, 'os', 200, true);
    check('team: Max fits the desks', max.ok && max.n >= 2 && !I.planTeams(s, c, 'os', max.n + 1).ok);
    check('team: several at once', I.hireTeams(s, c, 'os', max.n, T0).n === max.n && c.jobs.length === max.n && c.staff.length <= 5000);
    check('project: Operating system takes 60 hours', near(c.jobs[0].doneAt - T0, 60 / 1.6 * HR));
    const d = add(s); d.devPref = 'cheap'; d.seats = 100;
    const cheap = I.planTeams(s, d, 'layout', 1); d.devPref = 'fast';
    check('team: Cheapest really is cheaper', cheap.cost < I.planTeams(s, d, 'layout', 1).cost && !cheap.roles.senior && cheap.roles.middle > 0);
    I.interview(s, d, 'senior', 1); I.interview(s, d, 'designer', 2);
    const some = I.planTeams(s, d, 'layout', 1);
    check('team: free staff count first', !some.roles.senior && some.roles.lead === 1);
    s.cash = 10; check('team: not without the cash', !I.hireTeams(s, d, 'layout', 1, T0) && !d.jobs.length);
  }
})();
