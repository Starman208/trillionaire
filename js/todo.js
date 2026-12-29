/* =====================================================================
   todo.js — WHAT NEEDS YOU RIGHT NOW
   ---------------------------------------------------------------------
   Looks through your companies and lists the things worth doing, most
   urgent first. It only LOOKS: it never changes the save, and nothing
   here is stored. screens/today.js turns each entry into a row.

   Todo.count(s, t) → the number on the Today tab: to-dos, waiting calls,
                      an open big order, a race result and an unread newspaper (unfinished goals don't count)
   Todo.uids(s, t) → the companies with a to-do, most urgent first
   Todo.list(s, t) → [{ kind, ... }]
     (uids = the companies meant, when one to-do is about several of them)
     taxlate  { n, uids }          companies stopped by overdue tax
     strike   { uid }              IT staff stopped: no cash for wages
     taxdue   { n, at, uids }      tax due within taxWarnHours (12h)
     worn     { n, fleets, uids }  worn-out vehicles in all your fleets
     cars     { uid, fading, empty }  Car maker lines that need a new car
     mines    { uid, n, sites }  mining crews without a mine
     power    { uid, mw }        demand you can't meet, and could pay to fix
     chips    { uid, empty, low }  chip lines standing still, or better off switching
     train    { uid }            AI lab not training, and you can afford it
     frontpage { uid, gain }         a better front page for the Online megastore
     testdone { uid, n, city }       Robotaxi: n finished test drives wait for your call
     licence  { uid, n, city, ends } Robotaxi: n cities whose licence ends within a day, or that have none
     menu     { uid }                another restaurant menu would clearly earn more today
     insure   { uid, n }             customers waiting for an answer from your insurance company
     split    { uid }                the Railway's trains are split wrong
     promise  { uid }                the Delivery giant's promises are broken or too slow
     robots   { uid, n }             n stores of the Robot maker are full
     teams    { uid, n }             n robot teams wore out and there are robots to replace them
     path     { uid }                a fully built company can choose a path
     expand   { uid }                a fully built company can expand, and you can afford it
     board    { empty, swap }        seats on the board to fill, or that you may swap again
     checks   { uid }                the Payments company's fraud checks are set wrong
     supply   { uid, to }            a supplier with room, and a company nobody supplies yet
     park     { uid, empty, tired, weekend }  no rides yet, rides to refresh, or a wrong ticket price
     doctors  { uid, gain }          sharing them out again earns `gain` more per hour
     shows    { uid, empty, flops, stale }  slots without a show, flops, shows to renew
     masts    { uid }                busy squares and the mobile masts are still at home
     labs     { uid, ready, free }  drugs waiting for their next phase, free labs
     launch   { uid, n, waiting }   n free launch pads at the Space agency, with customers waiting
     bids     { uid, n }            rights you could bid on, with room for them
     charters { uid, gain }         better routes for the planes earn `gain` more per hour
     farm     { uid, ripe, empty, full }  fields to harvest or plant; full = the silo is
     shelf    { uid, empty }     Food giant: empty shelf spots, or brands in the wrong spots
     short    { uid, need }      a manager is waiting for cash to do a routine job
     idle     { uid }           a company with nothing in it: no staff, cars, wells…
     staff    { uid, free, repeat }   idle IT staff who could start work
     …and whatever the big systems report (each one's todo() in js/systems/)
   ===================================================================== */

const Todo = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const D = E.D;

  // Companies whose tax is due soon, but not overdue yet.
  const dueSoon = (s, t) => s.companies.filter(c => !E.isFrozen(c, t) && E.taxDueAt(c) - t < D.taxWarnHours * E.HOUR);

  // "Nothing in it", per kind of business (the others have their own card).
  // Managers fill a fleet or a showroom themselves, the rest they leave to you.
  const EMPTY = {
    it:           c => !c.staff.length,
    construction: c => !c.builds.length,
    oil:          c => !c.done && !c.drill && !c.signing,
    airline:      c => !c.flights.length,
    fleet:        c => !c.batches.length && !(E.working(c) && c.manager.models.length),
    dealership:   c => !c.cars.length && !E.working(c),
  };

  function list(s, t) {
    const out = [];
    const ofKind = mech => s.companies.filter(c => E.type(c.type).mechanic === mech);

    const late = s.companies.filter(c => E.isFrozen(c, t));
    if (late.length) out.push({ kind: 'taxlate', n: late.length, uids: late.map(c => c.uid) });

    for (const c of ofKind('it')) if (c.strike) out.push({ kind: 'strike', uid: c.uid });

    const soon = dueSoon(s, t);
    if (soon.length) out.push({ kind: 'taxdue', n: soon.length, at: Math.min(...soon.map(E.taxDueAt)), uids: soon.map(c => c.uid) });

    const extra = E.sysTodos(s, t);                       // loans, licences, disasters… (js/systems/)
    out.push(...extra.filter(x => x.urgent));

    const F = E.mechanics.fleet;
    const fleets = ofKind('fleet').filter(c => F.wornCount(c, t) > 0);
    if (fleets.length) out.push({ kind: 'worn', n: fleets.reduce((a, c) => a + F.wornCount(c, t), 0), fleets: fleets.length, uids: fleets.map(c => c.uid) });

    const CM = E.mechanics.carmaker;
    for (const c of ofKind('carmaker')) {
      const helped = E.working(c);                       // a manager refreshes old cars
      const idle = c.lines.filter(l => !l.dev);          // nothing coming on these
      const fading = idle.filter(l => !helped && l.car && CM.fadesAt(l.car) <= t).length;
      const empty = idle.filter(l => !l.car && !(helped && l.last)).length;
      if (fading || empty) out.push({ kind: 'cars', uid: c.uid, fading, empty });
    }

    const K = E.mechanics;
    for (const c of ofKind('mining')) {
      const n = K.mining.idle(c);
      // A survey is on its way? Then there's nothing to do yet.
      if (n && (c.sites.length || !c.survey)) out.push({ kind: 'mines', uid: c.uid, n, sites: c.sites.length });
    }
    for (const c of ofKind('power')) {
      if (E.working(c)) continue;                        // a manager builds plants
      const mw = K.power.missing(c, t);
      if (mw && s.cash >= K.power.buildCost('gas', mw)) out.push({ kind: 'power', uid: c.uid, mw });
    }
    for (const c of ofKind('chips')) {
      const { empty, low } = K.chips.advice(c, t);
      if (empty || low) out.push({ kind: 'chips', uid: c.uid, empty, low });
    }
    for (const c of ofKind('ailab')) if (K.ailab.canTrain(s, c)) out.push({ kind: 'train', uid: c.uid });
    for (const c of ofKind('megastore')) {
      const gain = E.working(c) || E.isFrozen(c, t) ? 0 : K.megastore.gain(c, t);
      if (gain > 0 && gain >= K.megastore.incomePerHr(c, t) * D.megastore.todoAt) out.push({ kind: 'frontpage', uid: c.uid, gain });
    }
    for (const c of ofKind('robotaxi')) {
      if (E.working(c)) continue;
      const R = K.robotaxi, done = c.tests.filter(x => R.waits(x) && !R.canWait(c, x));
      if (done.length) out.push({ kind: 'testdone', uid: c.uid, n: done.length, city: done[0].id });
      const need = R.freeTeams(c) > 0 ? R.needTest(c, t) : [];
      if (need.length) out.push({ kind: 'licence', uid: c.uid, n: need.length, city: need[0], ends: c.cities[need[0]].until });
    }
    for (const c of ofKind('farm')) {
      const F = K.farm, ripe = F.ripeCount(c, t);
      // A manager harvests and replants; it can't plant a field that never had a crop.
      const empty = c.fields.filter(f => !f.crop && !(E.managed(c) && f.last)).length;
      const full = ripe > 0 && F.room(c) < F.yieldOf(c) - 1e-9;
      if ((ripe && (!E.managed(c) || full)) || empty) out.push({ kind: 'farm', uid: c.uid, ripe: E.managed(c) && !full ? 0 : ripe, empty, full });
    }
    for (const c of ofKind('restaurant')) if (!E.working(c) && K.restaurant.quality(c, t) < D.restaurant.todoAt) out.push({ kind: 'menu', uid: c.uid });
    for (const c of ofKind('insurance')) {
      const n = E.working(c) ? 0 : K.insurance.waiting(c, t).length;
      if (n) out.push({ kind: 'insure', uid: c.uid, n });
    }
    for (const c of ofKind('railway')) if (!E.working(c) && K.railway.kept(c, t) < D.railway.todoAt) out.push({ kind: 'split', uid: c.uid });
    for (const c of ofKind('delivery')) if (!E.working(c) && K.delivery.kept(c, t) < D.delivery.todoAt) out.push({ kind: 'promise', uid: c.uid });
    for (const c of ofKind('robots')) {
      if (E.working(c)) continue;
      const n = K.robots.mine(c).filter(k => K.robots.isFull(c, k.id, t)).length;
      if (n) out.push({ kind: 'robots', uid: c.uid, n });
      const worn = Teams.wornIn(s, t).filter(x => !Teams.blocker(s, x, t)).reduce((a, x) => a + Teams.worn(x, t), 0);
      if (worn && K.robots.spare(c, t)) out.push({ kind: 'teams', uid: c.uid, n: worn });
    }
    for (const c of ofKind('payments')) if (!E.working(c) && K.payments.kept(c, t) < D.payments.todoAt) out.push({ kind: 'checks', uid: c.uid });
    for (const c of ofKind('themepark')) {
      const P = K.themepark, empty = !c.rides.length;
      if (empty ? s.cash < D.themepark.rides[0].price || (E.working(c) && c.manager.expand) : E.working(c)) continue;
      const tired = P.tired(c, t).filter(r => s.cash >= P.refreshCost(r)).length;
      if (empty || tired || c.ticket !== P.bestTicket(t)) out.push({ kind: 'park', uid: c.uid, empty, tired, weekend: P.isWeekend(t) });
    }
    for (const c of ofKind('hospital')) {
      const gain = E.working(c) ? 0 : K.hospital.gain(c, t);
      if (gain > 0 && gain >= K.hospital.incomePerHr(c, t) * D.hospital.todoAt) out.push({ kind: 'doctors', uid: c.uid, gain });
    }
    for (const c of ofKind('tvnet')) {
      if (E.working(c)) continue;
      const a = K.tvnet.advice(c, t);
      const can = (list, cost) => list.filter(y => s.cash >= cost(y.ch.id, y.i)).length;
      const empty = can(a.empty, K.tvnet.showCost), flops = can(a.flops, K.tvnet.showCost), stale = can(a.stale, K.tvnet.seasonCost);
      if (empty || flops || stale) out.push({ kind: 'shows', uid: c.uid, empty, flops, stale });
    }
    for (const c of ofKind('telecom')) if (!E.working(c) && !K.telecom.mastsOut(c, t)) out.push({ kind: 'masts', uid: c.uid });
    for (const c of ofKind('pharma')) {
      if (E.working(c)) continue;
      const P = K.pharma, a = P.advice(c), able = (id, phase) => s.cash >= P.phaseCost(id, phase);
      const ready = a.ready.filter(i => able(c.labs[i].drug.area, c.labs[i].drug.phase)).length;
      const free = able(D.pharma.areas[0].id, 0) ? a.free.length : 0;
      if (ready || free) out.push({ kind: 'labs', uid: c.uid, ready, free });
    }
    for (const c of ofKind('resort')) {
      const gain = E.working(c) ? 0 : K.resort.gain(c, t);
      if (gain >= E.incomePerHr(c, t) * D.resort.todoAt && gain > 0) out.push({ kind: 'charters', uid: c.uid, gain });
    }
    for (const c of ofKind('mediagroup')) {
      const G = K.mediagroup;
      if (E.working(c) || c.bids.length || G.freeRooms(c, t) <= 0) continue;
      const n = G.offers(c, G.round(c, t)).filter(o => s.cash >= o.usual).length;
      if (n) out.push({ kind: 'bids', uid: c.uid, n });
    }
    for (const c of ofKind('programme')) {
      const L = K.programme.extra(c);                    // only the Space agency has this
      if (!L || L.byManager(c) || L.free(c) <= 0) continue;
      const waiting = L.waiting(c, t).length;
      if (waiting) out.push({ kind: 'launch', uid: c.uid, n: L.free(c), waiting });
    }
    for (const c of ofKind('foodgiant')) {
      if (E.managed(c) || !K.foodgiant.canImprove(c, t)) continue;
      // Empty spots a brand could fill, or just brands in the wrong places?
      const empty = c.regions.reduce((a, x) => a + Math.min(x.spots.filter(id => !id).length, c.brands.filter(b => !x.spots.includes(b.id)).length), 0);
      out.push({ kind: 'shelf', uid: c.uid, empty });
    }

    // (Short of cash for vehicles or mines shows up in the rows above.)
    for (const c of s.companies) {
      if (E.managed(c) && c.manager.short && !['fleet', 'mining'].includes(E.type(c.type).mechanic)) out.push({ kind: 'short', uid: c.uid, need: c.manager.need });
    }

    const full = Paths.waiting(s, t);
    if (full) out.push({ kind: 'path', uid: full.uid });
    const grow = Expansion.waiting(s, t);
    if (grow) out.push({ kind: 'expand', uid: grow.uid, type: Expansion.canStart(s, grow, t) });

    const seats = Board.empty(s, t), swap = Board.news(s, t).length;
    if (seats || swap) out.push({ kind: 'board', empty: seats, swap });

    const link = Suppliers.unused(s);
    if (link) out.push({ kind: 'supply', uid: link.from.uid, to: link.to.uid });

    // A company with nothing in it at all: it earns nothing until you start.
    for (const c of s.companies) if (EMPTY[E.type(c.type).mechanic]?.(c) && !E.isFrozen(c, t)) out.push({ kind: 'idle', uid: c.uid });

    // There are nearly always a few spare people, so only speak up when
    // they could really start something.
    const IT = E.mechanics.it;
    for (const c of ofKind('it')) {
      // A manager repeats projects; only speak up if nobody has work.
      if (c.strike || (E.managed(c) && c.jobs.length)) continue;
      const free = c.staff.filter(x => !x.p).length;
      if (!free) continue;
      const repeat = IT.repeatable(c).length;
      if (repeat || D.it.projects.some(p => IT.team(c, p.id).ok)) out.push({ kind: 'staff', uid: c.uid, free, repeat });
    }
    out.push(...extra.filter(x => !x.urgent));
    return out;
  }

  const count = (s, t) => list(s, t).length + Calls.waiting(s, t).length + (Weekly.unread(s) ? 1 : 0) + (Orders.open(s, t) ? 1 : 0) + (s.rival.result ? 1 : 0);

  // The companies with something to do, most urgent first, each one once.
  // (A to-do about the board or so has no company: nothing to add.)
  const uids = (s, t) => [...new Set(list(s, t).flatMap(x => x.uids || (x.uid ? [x.uid] : [])))];

  return { list, dueSoon, count, uids };
})();
if (typeof module !== 'undefined') module.exports = Todo;
