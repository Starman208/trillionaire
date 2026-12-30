/* =====================================================================
   tools/test.js — CHECKS THAT THE GAME RULES WORK (no screen needed)
   ---------------------------------------------------------------------
   Run it from the project folder with the JavaScript engine that comes
   with every Mac:
     /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/test.js
   (or `node tools/test.js` if you install Node.js).
   Each check prints PASS or FAIL; a pacing summary follows.
   ===================================================================== */

// Load the game files the same way in jsc (load) or Node (require).
if (typeof require === 'undefined') {
  ['js/data.js', 'js/data/cars.js', 'js/data/vanity.js', 'js/data/office.js', 'js/data/managers.js', 'js/data/themepark.js', 'js/data/hospital.js', 'js/data/tvnet.js', 'js/data/telecom.js', 'js/data/pharma.js', 'js/data/mediagroup.js', 'js/data/resort.js', 'js/data/megastore.js', 'js/data/robotaxi.js', 'js/data/legacy.js', 'js/data/takeovers.js', 'js/data/restaurant.js', 'js/data/insurance.js', 'js/data/payments.js', 'js/data/railway.js', 'js/data/delivery.js', 'js/data/robots.js', 'js/data/paths.js', 'js/data/expansion.js', 'js/data/execs.js', 'js/data/suppliers.js', 'js/data/orders.js', 'js/data/rival.js', 'js/data/board.js', 'js/data/launches.js', 'js/economy.js', 'js/biz/leveled.js', 'js/biz/fleet.js',
   'js/biz/construction.js', 'js/biz/dealership.js', 'js/biz/it.js', 'js/biz/bank.js', 'js/biz/oil.js', 'js/biz/airline.js',
   'js/biz/mining.js', 'js/biz/power.js', 'js/biz/chips.js', 'js/biz/ailab.js', 'js/biz/farm.js', 'js/biz/foodgiant.js',
   'js/biz/clothing.js', 'js/biz/programme.js', 'js/biz/launches.js', 'js/biz/ridehail.js', 'js/biz/carmaker.js', 'js/biz/themepark.js', 'js/biz/hospital.js', 'js/biz/tvnet.js', 'js/biz/telecom.js', 'js/biz/pharma.js', 'js/biz/mediagroup.js', 'js/biz/resort.js', 'js/biz/megastore.js', 'js/biz/robotaxi.js', 'js/biz/restaurant.js', 'js/biz/insurance.js', 'js/biz/payments.js', 'js/biz/railway.js', 'js/biz/delivery.js', 'js/biz/robots.js', 'js/biz/mergers.js', 'js/items.js', 'js/realestate.js', 'js/shares.js', 'js/hq.js', 'js/giving.js', 'js/story.js', 'js/todo.js', 'js/round.js', 'js/sorting.js', 'js/goals.js', 'js/managers.js', 'js/names.js', 'js/calls.js', 'js/weekly.js', 'js/takeovers.js', 'js/teams.js', 'js/paths.js', 'js/expansion.js', 'js/suppliers.js', 'js/orders.js', 'js/rival.js', 'js/board.js', 'js/save.js'].forEach(f => load(f));
} else {
  global.GameData = require('../js/data.js');
  require('../js/data/cars.js'); require('../js/data/vanity.js'); require('../js/data/office.js'); require('../js/data/managers.js'); require('../js/data/themepark.js'); require('../js/data/hospital.js'); require('../js/data/tvnet.js'); require('../js/data/telecom.js'); require('../js/data/pharma.js'); require('../js/data/mediagroup.js'); require('../js/data/resort.js'); require('../js/data/megastore.js'); require('../js/data/robotaxi.js'); require('../js/data/legacy.js'); require('../js/data/takeovers.js'); require('../js/data/restaurant.js'); require('../js/data/insurance.js'); require('../js/data/payments.js'); require('../js/data/railway.js'); require('../js/data/delivery.js'); require('../js/data/robots.js'); require('../js/data/paths.js'); require('../js/data/expansion.js'); require('../js/data/execs.js'); require('../js/data/suppliers.js'); require('../js/data/orders.js'); require('../js/data/rival.js'); require('../js/data/board.js'); require('../js/data/launches.js');
  global.Economy = require('../js/economy.js');
  require('../js/biz/leveled.js'); require('../js/biz/fleet.js');
  require('../js/biz/construction.js'); require('../js/biz/dealership.js');
  require('../js/biz/it.js'); require('../js/biz/bank.js'); require('../js/biz/oil.js'); require('../js/biz/airline.js');
  require('../js/biz/mining.js'); require('../js/biz/power.js'); require('../js/biz/chips.js'); require('../js/biz/ailab.js');
  require('../js/biz/farm.js'); require('../js/biz/foodgiant.js'); require('../js/biz/themepark.js'); require('../js/biz/hospital.js'); require('../js/biz/tvnet.js'); require('../js/biz/telecom.js'); require('../js/biz/pharma.js'); require('../js/biz/mediagroup.js'); require('../js/biz/resort.js'); require('../js/biz/megastore.js'); require('../js/biz/robotaxi.js'); require('../js/biz/restaurant.js'); require('../js/biz/insurance.js'); require('../js/biz/payments.js'); require('../js/biz/railway.js'); require('../js/biz/delivery.js'); require('../js/biz/robots.js');
  require('../js/biz/clothing.js'); require('../js/biz/programme.js'); require('../js/biz/launches.js'); require('../js/biz/ridehail.js'); require('../js/biz/carmaker.js');
  global.Mergers = require('../js/biz/mergers.js'); global.Items = require('../js/items.js');
  global.RealEstate = require('../js/realestate.js'); global.Shares = require('../js/shares.js'); global.Suppliers = require('../js/suppliers.js'); global.Teams = require('../js/teams.js'); global.Paths = require('../js/paths.js'); global.Expansion = require('../js/expansion.js'); global.HQ = require('../js/hq.js'); global.Giving = require('../js/giving.js'); global.Story = require('../js/story.js'); global.Todo = require('../js/todo.js'); global.Round = require('../js/round.js'); global.Sorting = require('../js/sorting.js'); global.Goals = require('../js/goals.js'); global.Managers = require('../js/managers.js'); global.Names = require('../js/names.js'); global.Calls = require('../js/calls.js'); global.Weekly = require('../js/weekly.js'); global.Takeovers = require('../js/takeovers.js'); global.Orders = require('../js/orders.js'); global.Rival = require('../js/rival.js'); global.Board = require('../js/board.js'); global.Save = require('../js/save.js');
}
const say = typeof print !== 'undefined' ? print : console.log;
const E = Economy, H = E.HOUR, D = E.D;
let fails = 0, passes = 0;
// Quiet by default: only failures are printed, so a build session reads ~5 lines, not ~450.
// To see every PASS line: jsc tools/test.js -- -v
const ARGS = typeof process !== 'undefined' ? process.argv : (typeof arguments !== 'undefined' ? Array.from(arguments) : []);
const VERBOSE = ARGS.includes('-v');
function check(name, ok) { if (ok) { passes++; if (VERBOSE) say('PASS ' + name); } else { fails++; say('FAIL ' + name); } }
const near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));

const L = E.mechanics.leveled, F = E.mechanics.fleet;
let t = 1_000_000_000_000;

/* ---- Shop: buy, earn, upgrade on a timer ---- */
let s = E.newGame(t);
const shop = E.startCompany(s, 'shop', 'local', t);
check('shop costs $4,899', near(s.cash, 10_000 - 4_899));
check('shop is named "Local shop A"', shop.name === 'Local shop A');
E.advance(s, t += H);
check('shop earns $7,200 in its first hour', near(shop.earned, 7_200));
check('tax debt is 4% of that', near(shop.taxDebt, 288));
const plan = L.upgradePlan(s, shop);
check('upgrade is affordable', plan.affordable);
L.upgrade(s, shop, t);
check('still level 1 while the timer runs', shop.level === 1 && shop.busyUntil > t);
const r = E.advance(s, t += 10 * 60 * 1000);
check('level 2 after 10 minutes', shop.level === 2 && r.events.length === 1);

/* ---- Slots ---- */
E.startCompany(s, 'shop', 'local', t);
s.cash = 1e6;
E.startCompany(s, 'taxi', null, t);
for (let i = 0; i < 5; i++) E.startCompany(s, 'shop', 'local', t);
check('8 free slots now used', E.slotsFree(s) === 0);
check('9th company refused without a slot', E.canStart(s, 'shop', 'local') === 'no-slot');
check('buy slot 9 for $25K', E.buySlot(s) && E.slotsFree(s) === 1);

/* ---- Taxi: buy cars, they earn, then wear out ---- */
const taxi = s.companies.find(c => c.type === 'taxi');
check('buy 5 Corollas', F.buy(s, taxi, 'corolla', 5, t));
check('a 6th does not fit', !F.buy(s, taxi, 'corolla', 1, t));
check('taxi earns $10,000/hr', near(E.incomePerHr(taxi, t), 10_000));
const before = taxi.earned;
const rep = E.advance(s, t += 50 * H);    // Corolla lasts 48h
check('cars earned for exactly 48h', near(taxi.earned - before, 10_000 * 48));
check('worn-out event reported', rep.events.some(e => e.warn));
check('worn cars still take their places', F.free(taxi) === 0 && F.wornCount(taxi, t) === 5);
check('replace all', F.replaceAll(s, taxi, t) === 1 && F.activeCount(taxi, t) === 5);
check('expansion starts, places not ready yet', F.expand(s, taxi, 0, t) && taxi.capacity === 5 && !F.canExpand(s, taxi, 1));
E.advance(s, t + 21 * 60e3);
check('+5 places after 20 min', taxi.capacity === 10 && !taxi.expandUntil);

/* ---- Tax deadline: unpaid tax freezes income after 72h ---- */
let s2 = E.newGame(t);
const sh2 = E.startCompany(s2, 'shop', 'local', t);
E.advance(s2, t + 80 * H);
check('frozen after 72h of unpaid tax', E.isFrozen(sh2, t + 80 * H));
check('earned only 72h worth', near(sh2.earned, 7_200 * 72));
check('pay the tax', E.payTax(s2, sh2.uid, t + 80 * H) && !E.isFrozen(sh2, t + 80 * H));
E.advance(s2, t + 81 * H);
check('earning again after paying', near(sh2.earned, 7_200 * 73));

/* ---- Safety net: stuck with no money and everything frozen ---- */
let s3 = E.newGame(t);
const sh3 = E.startCompany(s3, 'shop', 'local', t);
E.advance(s3, t + 80 * H);
s3.cash = 1;
check('can settle when stuck', E.canSettle(s3, t + 80 * H) && E.payAllTaxes(s3, t + 80 * H) === 1);

/* ---- Developer fast-forward: shifting clocks back = time passing ---- */
let s4 = E.newGame(t);
s4.cash = 1e6;
const tx4 = E.startCompany(s4, 'taxi', null, t);
F.buy(s4, tx4, 'corolla', 5, t);
E.shiftTime(s4, 10 * H);
E.advance(s4, t);
check('fast-forward 10h pays 10h of income', near(tx4.earned, 10_000 * 10));
check('cars have 38h left after fast-forward', near(tx4.batches[0].endsAt - t, 38 * H));

/* ---- Construction: buy materials, build, sell ---- */
const C = E.mechanics.construction;
let s5 = E.newGame(t);
s5.cash = 1e6;
const co = E.startCompany(s5, 'construction', null, t);
check('house needs materials first', !C.canBuild(s5, co, 'house', false));
C.buyResource(s5, co, 'builders', 4); C.buyResource(s5, co, 'metal', 10);
C.buyResource(s5, co, 'wood', 30); C.buyResource(s5, co, 'concrete', 240);
check('house can be built with exact materials', C.build(s5, co, 'house', t, false));
check('materials used up, builders busy', co.stock.metal === 0 && C.freeBuilders(co) === 0 && co.stock.builders === 4);
check('office locked until 3 houses', !C.isUnlocked(co, C.building('office')));
const cashBefore = s5.cash;
check('refill & build buys the missing (+7%)', C.build(s5, co, 'house', t, true) && s5.cash < cashBefore);
const r5 = E.advance(s5, t + 3 * H);
check('houses finish after 3h', C.readyCount(co) === 2 && r5.events.length === 2 && C.freeBuilders(co) === 8);
const c5 = s5.cash;
C.sellAll(s5, co, t + 3 * H);
check('selling pays $59.2K each + 4% tax', near(s5.cash - c5, 2 * 59_200) && near(co.taxDebt, 2 * 59_200 * 0.04) && co.sales === 118_400);

C.togglePin(co, 'house');
check('pin a favourite', co.pins.includes('house'));
const pl = C.plan(s5, co, 'house', 3);
const cb = s5.cash;
check('plan 3 houses: uses free builders, buys the rest', pl.count === 3 && pl.cost > 0 && s5.cash === cb);
check('build 3 at once', C.buildMany(s5, co, 'house', 3, t + 3 * H) === 3 && near(cb - s5.cash, pl.cost));
E.advance(s5, t + 6 * H); C.sellAll(s5, co, t + 6 * H);

/* ---- Sales while frozen are held until the tax is paid ---- */
C.build(s5, co, 'house', t + 3 * H, true);
E.advance(s5, t + 3 * H + 73 * H);
check('company frozen 72h after the sale', E.isFrozen(co, t + 76 * H));
const c6 = s5.cash;
check('sale while frozen is held', C.sell(s5, co, 0, t + 76 * H) === 'held' && s5.cash === c6 && co.held === 59_200);
const owed = co.taxDebt;
E.payTax(s5, co.uid, t + 76 * H);
check('paying the tax releases held money', co.held === 0 && near(s5.cash, c6 - owed + 59_200));

/* ---- Car dealership: buy, diagnose, repair, sell — never at a loss ---- */
const K = E.mechanics.dealership;
let s6 = E.newGame(t);
s6.cash = 10e6;
const dl = E.startCompany(s6, 'dealership', null, t);
const offers = K.market(dl, t);
check('6 offers on the market', offers.length === 6);
check('asking price is below the worst-case value', offers.every(o => o.price <= K.valueRange(o)[0]));
let worst = Infinity, tt = t;
for (let round = 0; round < 40; round++) {       // 40 cars: diagnose, fix what pays, sell
  const before6 = dl.profit;
  K.market(dl, tt);
  const car = K.buy(s6, dl, 0, tt);
  K.diagnoseAll(s6, dl, car.id);
  const fix = K.repairCost ? [0,1,2,3,4,5].filter(i => K.worthRepairing(car, i)) : [];
  if (fix.length) { K.repair(s6, dl, car.id, fix, tt); E.advance(s6, tt += 61 * 60e3); }
  K.list(s6, dl, car.id, tt);
  E.advance(s6, tt += 31 * 60e3);
  worst = Math.min(worst, dl.profit - before6);   // this car's profit
}
check('40 cars sold', dl.sold === 40);
check('every single car made a profit', worst > 0);
say('   dealership: 40 cars, profit $' + Math.round(dl.profit).toLocaleString() + ', worst car $' + Math.round(worst).toLocaleString());
check('repairs raised skills', Object.values(dl.skills).some(n => n >= 5));
check('bay upgrade takes 50 min', K.upgrade(s6, dl, 'bay', tt) && (E.advance(s6, tt + 51 * 60e3), K.baySize(dl) === 10));

/* ---- IT company: interviews, teams, speed, wages, out of cash ---- */
const IT = E.mechanics.it;
let s7 = E.newGame(t);
s7.cash = 6e6;
const it = E.startCompany(s7, 'it', null, t);
check('IT starts with 10 desks', IT.freeSeats(it) === 10);
const c7a = s7.cash;
check('interviews cost a fee each and hire', IT.interview(s7, it, 'middle', 2) === 2 && near(c7a - s7.cash, 60_000));
// Exact staff so the test knows the numbers.
it.staff = [];
const P = (r, sk, w) => ({ id: it.nextId++, r: E.D.it.roles.findIndex(x => x.id === r), s: sk, w, p: 0 });
it.staff.push(P('middle', 12, 2000), P('middle', 11, 2000), P('designer', 12, 1500), P('lead', 30, 4000), P('junior', 9, 500), P('junior', 10, 500));
check('waste-free pick: need 10, have 11 & 12 → 11', IT.pickFrom([{ s: 11 }, { s: 12 }], 10).out[0].s === 11);
check('waste-free pick: need 10, have 9 & 10 → 10', IT.pickFrom([{ s: 9 }, { s: 10 }], 10).out[0].s === 10);
it.devPref = 'cheap';
const tmC = IT.team(it, 'layout');      // juniors first: 9 + 10 = 19, then a middle (11)
check('cheap: juniors first, then the smallest middle that fits', tmC.ok && tmC.people === 5);
it.devPref = 'fast';
const tmF = IT.team(it, 'layout');      // middles: 12 + 11 = 23 ≥ 20
check('fast: middles before juniors, quicker', tmF.ok && tmF.hours < tmC.hours && near(tmF.hours, 1));
check('extra developers do not speed it up', near(IT.hoursFor(IT.project('layout'), it.staff.filter(x => x.r === 1)), 1));
const wages = IT.wagesPerHr(it);
check('project starts', IT.start(s7, it, 'layout', t));
check('busy staff cannot be fired', !IT.fire(it, it.jobs[0].staff[0]));
check('only one Interface layout fits now', IT.maxStarts(it, 'layout') === 0);
const c7 = s7.cash;
E.advance(s7, t + 2 * H);
check('project paid $30K minus 2h of wages', near(s7.cash - c7, 30_000 - 2 * wages) && it.done === 1 && it.staff.every(x => !x.p));
check('6% tax on the payout', near(it.taxDebt, 30_000 * 0.06));
IT.togglePin(it, 'layout');
check('pin a favourite project', it.pins.includes('layout'));
IT.start(s7, it, 'layout', t + 2 * H);
const hrs7 = (it.jobs[0].doneAt - (t + 2 * H)) / H;
s7.cash = wages * 0.5;                            // half an hour of wages left
E.advance(s7, t + 3 * H);
check('out of cash: staff stop, cash stays at $0', it.strike > 0 && s7.cash === 0 && near(it.strike, t + 2.5 * H));
check('stopped project waits', it.jobs.length === 1 && IT.costPerHr(it) === 0);
s7.cash = 1e8;
check('pay staff & resume', IT.resume(s7, it, t + 5 * H) && !it.strike);
E.advance(s7, t + 5 * H + hrs7 * H - 0.5 * H + 1000);
check('project finishes after the pause', it.done === 2);
check('fire all juniors below skill 10', IT.fireWhere(it, 'junior', 'skill', 10) === 1);
check('fire all middles above $1,999/hr', IT.matches(it, 'middle', 'wage', 1999).length === 2);
check('advanced hiring costs more, gives what you asked', (() => {
  const plain = IT.interviewCost('senior', 3), adv = IT.advancedCost('senior', 40, 9000, 3);
  const n = IT.advancedHire(s7, it, 'senior', 40, 9000, 3);
  const got = it.staff.filter(x => x.r === 2);
  return adv > plain && n === 3 && got.length === 3 && got.every(x => x.s >= 40 && x.w <= 9000);
})());
check('impossible wishes are refused', IT.advancedCost('junior', 10, 400, 1) === Infinity);
check('desks take time to add', IT.expand(s7, it, 0, t + 20 * H) && it.seats === 10 && (E.advance(s7, t + 21 * H), it.seats === 25));

/* ---- IT: repeating finished projects with the same people ---- */
(() => {
  const T0 = 1e12, g = E.newGame(T0); g.cash = 1e9; let now = T0;
  const c = E.startCompany(g, 'it', null, now);
  c.seats = 100;
  const add = (r, sk) => { const x = { id: c.nextId++, r: D.it.roles.findIndex(y => y.id === r), s: sk, w: 1000, p: 0 }; c.staff.push(x); return x; };
  const crew = () => [add('middle', 20), add('designer', 10), add('lead', 20)];
  const a = crew(), b = crew();
  IT.startMany(g, c, 'layout', 2, now);
  const teams = c.jobs.map(j => j.staff.slice().sort().join());
  check('nothing to repeat while projects run', IT.recent(c).length === 0 && !IT.repeatable(c).length);
  E.advance(g, now += H);
  check('finished projects remember their team', c.recent.length === 2 && c.recent.every(e => e.staff.length === 3));
  add('middle', 20);                                  // someone new must not sneak in
  check('repeat all restarts both', IT.repeatAll(c, now) === 2 && c.jobs.length === 2 && c.recent.length === 0);
  check('…with exactly the same people', c.jobs.map(j => j.staff.slice().sort().join()).sort().join('|') === teams.sort().join('|'));
  E.advance(g, now += H);
  check('they come back to the list, no duplicates', c.recent.length === 2);

  // Someone has left → the gap is filled with someone who is free.
  const e0 = c.recent.find(e => e.staff.some(x => x.id === a[0].id));
  IT.fire(c, a[0].id);
  let pl = IT.repeatPlan(c, e0);
  check('it says who left and finds a replacement', !pl.exact && pl.gone.length === 1 && pl.gone[0].id === a[0].id && pl.team.ok && pl.team.added.length === 1 && pl.team.people === 3);
  check('repeat all skips a team with a gap', IT.repeatable(c).length === 1);
  check('the stand-in is not taken from another ready team', !c.recent.find(e => e !== e0).staff.some(x => x.id === pl.team.added[0].id));
  check('repeat with a replacement starts', IT.repeat(c, e0.id, now) && c.jobs[0].staff.includes(a[1].id) && c.jobs[0].staff.length === 3);
  // Someone is busy and nobody can stand in.
  const e1 = c.recent[0];
  const boss = c.staff.find(x => D.it.roles[x.r].id === 'lead' && e1.staff.some(y => y.id === x.id));
  boss.p = 999;
  pl = IT.repeatPlan(c, e1);
  check('busy people are reported; no stand-in = cannot start', pl.busy.some(x => x.id === boss.id) && !pl.team.ok && pl.team.short.lead === 5 && !IT.repeat(c, e1.id, now) && c.recent.includes(e1));
  boss.p = 0;
  c.strike = now;
  check('no repeating while staff are stopped', !IT.repeat(c, e1.id, now) && IT.repeatable(c).length === 0);
  c.strike = 0;

  // One crew doing project after project keeps a short list.
  E.advance(g, now += 2 * H);
  for (let k = 0; k < 30; k++) { c.recent.unshift({ id: 1000 + k, proj: k % 2 ? 'layout' : 'landing', staff: [{ id: b[0].id + 0, r: 1, s: 20 }, { id: 5000 + k, r: 1, s: 1 }] }); }
  IT.start(g, c, 'layout', now); E.advance(g, now += 2 * H);
  check('the list stays short', c.recent.length <= 12);
  delete c.recent;                                    // a save from before this update
  check('older saves work', IT.recent(c).length === 0 && IT.repeatAll(c, now) === 0 && IT.start(g, c, 'layout', now) && (E.advance(g, now += 2 * H), c.recent.length === 1));
})();

/* ---- Replacing worn-out vehicles in every fleet, and the to-do list ---- */
(() => {
  const T0 = 1e12, g = E.newGame(T0); g.cash = 1e12; g.slotsBought = 10; let now = T0;
  check('nothing to do in a new game', Todo.list(g, now).length === 0);
  const taxi = E.startCompany(g, 'taxi', null, now), ship = E.startCompany(g, 'shipping', null, now);
  taxi.capacity = ship.capacity = 100;
  const tm = D.fleet.taxi.models[0], sm = D.fleet.shipping.models.find(m => m.id === 'scania');
  F.buy(g, taxi, tm.id, 10, now); F.buy(g, ship, sm.id, 20, now);
  [taxi, ship].forEach(c => c.batches.forEach(b => { b.endsAt = now; }));
  const all = 10 * tm.price + 20 * sm.price;
  let pl = F.replacePlan(g, now);
  check('the plan covers every fleet', pl.count === 30 && pl.n === 30 && near(pl.total, all) && near(pl.cost, all));
  check('one to-do for all worn vehicles', Todo.list(g, now).some(x => x.kind === 'worn' && x.n === 30 && x.fleets === 2));
  const taxiFirst = tm.price / tm.incomeHr < sm.price / sm.incomeHr;
  const first = taxiFirst ? tm : sm;
  g.cash = first.price * 4 + 1;
  pl = F.replacePlan(g, now);
  check('short of cash: fastest payback first, part of a group', pl.jobs[0].m === first && pl.jobs[0].n === 4);
  F.replaceEverywhere(g, now);
  check('…4 are new, the rest still worn, cash never below $0', F.activeCount(taxiFirst ? taxi : ship, now) === 4 && F.wornCount(taxi, now) + F.wornCount(ship, now) === 30 - pl.n && g.cash >= 0);
  check('no vehicle lost or made up', F.used(taxi) === 10 && F.used(ship) === 20);
  g.cash = 1e12; F.replaceEverywhere(g, now);
  check('with enough cash everything is replaced', F.replacePlan(g, now).count === 0 && near(1e12 - g.cash, all - pl.cost));

  // Order: overdue tax, tax due soon, worn vehicles, cars, staff.
  const it = E.startCompany(g, 'it', null, now), cm = E.startCompany(g, 'carmaker', null, now);
  ['middle', 'designer', 'lead'].forEach(r => it.staff.push({ id: it.nextId++, r: D.it.roles.findIndex(y => y.id === r), s: 25, w: 1, p: 0 }));
  taxi.batches.forEach(b => { b.endsAt = now; });
  taxi.taxDebt = 1; taxi.taxSince = now - 73 * H;
  ship.taxDebt = 1; ship.taxSince = now - 61 * H;
  check('most urgent first', Todo.list(g, now).map(x => x.kind).join() === 'taxlate,taxdue,worn,cars,staff');
  check('tax due in more than 12h is left alone', (ship.taxSince = now - 59 * H, !Todo.list(g, now).some(x => x.kind === 'taxdue')));
  E.mechanics.carmaker.develop(g, cm, 0, { group: 'students', body: 'van', engine: 'petrol', price: 'low' }, now);
  E.mechanics.carmaker.develop(g, cm, 1, { group: 'families', body: 'van', engine: 'petrol', price: 'low' }, now);
  it.staff.pop();                                     // no lead: nothing can start
  const kinds = Todo.list(g, now).map(x => x.kind);
  check('quiet when cars are coming and staff can\'t start anything', !kinds.includes('cars') && !kinds.includes('staff'));
  it.strike = now;
  check('stopped staff are reported', Todo.list(g, now).some(x => x.kind === 'strike' && x.uid === it.uid));
})();

/* ---- Bank: vault fills, income follows, upgrades grow it ---- */
const BK = E.mechanics.bank;
let s8 = E.newGame(t);
s8.cash = 100e6;
const bk = E.startCompany(s8, 'bank', null, t);
check('vault starts empty, $15M size', bk.vault === 0 && near(BK.cap(bk), 15e6));
const full = (BK.fullAt(bk) - t) / H;
const c8 = s8.cash;
E.advance(s8, BK.fullAt(bk));
const inc = 15e6 * (bk.loan - bk.dep) / 100 * E.D.bank.incomeK;
check('vault fills in a straight line, paying half the full rate meanwhile', near(s8.cash - c8, inc * full / 2));
check('full vault pays the full rate', near(E.incomePerHr(bk, BK.fullAt(bk) + H), inc));
check('reversed dials fill faster but earn nothing', BK.preview(bk, 8.5, 7.2).fillHours < 2 && BK.preview(bk, 8.5, 7.2).incomeFull === 0);
check('widest gap earns the most', BK.preview(bk, 6.3, 10.8).incomeFull > inc);
check('upgrade takes 30 min', BK.upgrade(s8, bk, BK.fullAt(bk)) && near(bk.busyUntil - BK.fullAt(bk), 30 * 60e3));
E.advance(s8, BK.fullAt(bk) + H);
check('level 2: bigger vault', bk.level === 2 && BK.cap(bk) > 15e6 && BK.vaultNow(bk, BK.fullAt(bk) + H) < BK.cap(bk) + 1);
check('level 35 vault is $520B', near(BK.capacity(35), 520e9));
check('bank time fields move with fast-forward', (() => { const v = bk.vaultAt; E.shiftTime(s8, H); return bk.vaultAt === v - H; })());

/* ---- Oil & Gas: wells, drilling, contracts ---- */
const OG = E.mechanics.oil;
(() => {
  const g = E.newGame(0); g.cash = 1e12; let t = 0;
  const c = E.startCompany(g, 'oil', null, t);
  check('oil company comes with 1 gas well and no income', c.wells.gas === 1 && E.incomePerHr(c, t) === 0);
  check('62 contracts, each paying more', OG.CONTRACTS.length === 62 && OG.CONTRACTS.every((x, i) => !i || x.pay > OG.CONTRACTS[i - 1].pay));
  check('first contract can be signed with the starter well', OG.canSign(c) && OG.sign(c, t));
  check('only one contract at a time', !OG.sign(c, t));
  E.advance(g, t += 5 * 60 * 1000);
  check('after 4 minutes it pays $1.2M/hr', c.done === 1 && near(E.incomePerHr(c, t), 1.2e6));
  // Drill exactly what contract 7 needs (several contracts ahead).
  while (OG.meets(c)) { OG.sign(c, t); E.advance(g, t += 9 * H); }
  const miss = OG.shortfall(c);
  check('a contract needs more wells eventually', miss.oil + miss.gas > 0 && !OG.canSign(c));
  const cash0 = g.cash;
  check('drilling charges for the wells', OG.drillOrder(g, c, miss.oil, miss.gas, t) && near(cash0 - g.cash, OG.drillCost(miss.oil, miss.gas)));
  check('one drilling order at a time', !OG.drillOrder(g, c, 1, 0, t));
  check('wells are not pumping while drilled', !OG.meets(c));
  E.advance(g, t += OG.drillMinutes(miss.oil + miss.gas) * 60 * 1000 + 1);
  check('drilled wells meet the next contract', OG.meets(c) && !c.drill);
  check('drilling + contract timers can be finished early', (() => { OG.drillOrder(g, c, 1, 1, t); OG.sign(c, t); return E.timers(c, t).length === 2; })());
  check('oil times move with fast-forward', (() => { const a = c.signing, b = c.drill.until; E.shiftTime(g, H); return c.signing === a - H && c.drill.until === b - H; })());
})();

/* ---- Airline: licences, planes, flights, maintenance ---- */
const AL = E.mechanics.airline;
(() => {
  const g = E.newGame(0); g.cash = 1e13; g.slotsBought = 5; let t = 0;
  const c = E.startCompany(g, 'airline', null, t);
  check('112 domestic + 21 long-haul flights', AL.DOMESTIC === 112 && AL.FLIGHTS.length === 133);
  check('LHR → CDG is about 350 km', Math.abs(AL.flight('LHR-CDG').km - 347) < 10);
  check('airline starts with 1 small plane', c.planes.S === 1 && E.incomePerHr(c, t) === 0);
  check('no licence, no launch', AL.blocker(g, c, 'LHR-CDG') === 'licence');
  check('buy the Europe licence', AL.buyLicence(g, c, 'eu') && AL.hasLicence(c, 'eu'));
  check('not enough planes yet', AL.blocker(g, c, 'LHR-CDG') === 'planes');
  AL.buyPlanes(g, c, 'S', 1);
  const f = AL.flight('LHR-CDG');
  check('launch takes the planes', AL.launch(g, c, 'LHR-CDG', t) && c.planes.S === 2 - f.planes);
  check('no income while launching', E.incomePerHr(c, t + 1000) === 0);
  E.advance(g, t += f.hours * H + 1000);
  check('flying flight earns its income', near(E.incomePerHr(c, t), f.income));
  check('International licence locked before all domestic flights', !AL.canBuyLicence(g, c, 'intl'));
  E.advance(g, t = 49 * H);
  check('no maintenance for 48h → no income', E.incomePerHr(c, t) === 0 && c.grounded);
  const before = c.earned;
  check('maintenance restores income', AL.service(g, c, t) && near(E.incomePerHr(c, t), f.income));
  E.advance(g, t += H);
  check('…and it earns again', near(c.earned - before, f.income));
  check('airline times move with fast-forward', (() => { const a = c.serviceDue; E.shiftTime(g, H); return c.serviceDue === a - H; })());
})();

/* ---- Stars: milestones, boosts, finish now ---- */
let s9 = E.newGame(0), t9 = 0;
const sh9 = E.startCompany(s9, 'shop', 'local', t9);
const got = E.checkMilestones(s9, t9);
check('first company pays the "1 company" milestone', got.length === 1 && s9.stars === 5);
check('a milestone pays only once', E.checkMilestones(s9, t9).length === 0 && s9.stars === 5);
s9.stars = 100;
const base9 = E.incomePerHr(sh9, t9, s9);
check('company boost costs its Stars', E.buyBoost(s9, sh9.uid, 'c1', t9) && s9.stars === 90);
check('+50% company boost shows in income', near(E.incomePerHr(sh9, t9, s9), base9 * 1.5));
check('all-business boost stacks on top', E.buyBoost(s9, 0, 'g1', t9) && near(E.incomePerHr(sh9, t9, s9), base9 * 2));
E.advance(s9, t9 += 2 * H);
check('boosted earnings: 1h at +100%, 1h at +50%', near(sh9.earned, base9 * 2 + base9 * 1.5));
check('used-up boost is forgotten', s9.boosts.length === 1);
s9.stars = 60;
check('boost too dear is refused', !E.buyBoost(s9, sh9.uid, 'c3', t9) && s9.stars === 60);
check('boost ends move with fast-forward', (() => { const v = s9.boosts[0].endsAt; E.shiftTime(s9, H); return s9.boosts[0].endsAt === v - H; })());
t9 = s9.lastTick;
L.upgrade(s9, sh9, t9);
const left9 = sh9.busyUntil - t9;
check('upgrade timer is listed for "Finish now"', E.timers(sh9, t9).length === 1);
check('finish now costs 1 Star per 10 minutes', E.rushCost(left9) === Math.ceil(left9 / 600000));
const st9 = s9.stars, lv9 = sh9.level;
check('finish now spends Stars', E.rush(s9, sh9, 'up', t9) && s9.stars === st9 - E.rushCost(left9));
E.advance(s9, t9 + 1);
check('…and the upgrade is done', sh9.level === lv9 + 1 && !sh9.busyUntil);
s9.stars = 0;
L.upgrade(s9, sh9, t9 + 1);
check('no Stars, no finishing', E.rushAll(s9, sh9, t9 + 1) === 0 && sh9.busyUntil > t9 + 1);

// Every kind of timer can be finished early.
(() => {
  const g = E.newGame(0); g.cash = 1e15; g.stars = 1e6; g.slotsBought = 20;
  const tx = E.startCompany(g, 'taxi', null, 0); F.expand(g, tx, 0, 0);
  const itc = E.startCompany(g, 'it', null, 0); E.mechanics.it.expand(g, itc, 0, 0);
  const bkc = E.startCompany(g, 'bank', null, 0);
  const ok = [tx, itc].every(c => E.timers(c, 0).length === 1 && E.rushAll(g, c, 0) > 0);
  E.advance(g, 1);
  check('taxi places and IT desks finish early', ok && !tx.expandUntil && !itc.deskUntil);
  check('a bank with no upgrade has no timers', E.timers(bkc, 1).length === 0);
})();

/* ---- Mergers: requirements, merging, the merged companies ---- */
(() => {
  const g = E.newGame(0); g.cash = 1e12; g.slotsBought = 10; let t = 0;
  const m = Mergers.byId('clothing');
  check('clothing brand not ready with no companies', Mergers.blocker(g, m, t) === 'needs');
  const shop = E.startCompany(g, 'shop', 'large', t);
  const fac = E.startCompany(g, 'factory', 'small', t);
  const ship = E.startCompany(g, 'shipping', null, t);
  const other = E.startCompany(g, 'shop', 'local', t);
  shop.level = 10; fac.level = 19;
  F.expand(g, ship, 0, t); E.advance(g, t += H);
  F.buy(g, ship, 'daf', 2, t); F.buy(g, ship, 'transit', 8, t);
  check('factory one stage short → not ready', !Mergers.ready(g, m, t));
  check('progress bar of the factory is 19/20', near(Mergers.progress(g, m, t)[1].frac, 19 / 20));
  fac.level = 20;
  check('all three requirements met', Mergers.ready(g, m, t));
  const before = E.netWorth(g, t), n = g.companies.length, owed = Mergers.inputs(g, m, t).reduce((a, c) => a + c.taxDebt, 0);
  check('merge costs fee + their unpaid tax', near(Mergers.cost(g, m, t), m.fee + owed));
  const cb = Mergers.merge(g, 'clothing', t);
  check('merging opens a Clothing brand', cb && cb.type === 'clothing' && cb.name === 'Clothing brand A');
  check('the three companies are used up, others stay', g.companies.length === n - 2 && g.companies.includes(other));
  check('fortune drops only by the unpaid tax', Math.abs(E.netWorth(g, t) - (before - owed)) < 1);
  check('clothing brand earns its base income', near(E.incomePerHr(cb, t), D.clothing.base));

  // Collections
  const CL = E.mechanics.clothing, tr = CL.trends(cb, t)[0];
  check('three trends at a time', CL.trends(cb, t).length === 3);
  check('same save, same trends', CL.trends(cb, t)[1].id === CL.trends(cb, t + 1000)[1].id);
  const right = {}; CL.KEYS.forEach((k, i) => { right[k] = tr.a[i]; });
  check('investment outside the range is refused', !CL.launch(g, cb, tr.id, right, tr.min / 2, t));
  const x = CL.launch(g, cb, tr.id, right, tr.min, t);
  check('all 4 right → ×1.9', x && x.right === 4 && x.mult === 1.9);
  check('collection adds income', near(E.incomePerHr(cb, t), D.clothing.base + tr.min * 1.9 / 48));
  check('one launch per 8 hours', CL.blocker(g, cb, CL.trends(cb, t)[1], tr.min * 2, t) === 'cooldown');
  const e0 = cb.earned;
  E.advance(g, t += 48 * H);
  check('collection pays back invest × 1.9 over 48h', near(cb.earned - e0, D.clothing.base * 48 + tr.min * 1.9));
  check('…then it is gone', CL.active(cb, t).length === 0 && cb.collections.length === 0);

  // Staged programme (Space agency)
  const sp = E.startCompany(g, 'space', null, t);
  const PRG = E.mechanics.programme, st0 = PRG.next(sp);
  check('space agency earns its base', near(E.incomePerHr(sp, t), D.programmes.space.base));
  check('stage 1 starts and charges', PRG.startStage(g, sp, t) && sp.busyUntil === t + st0.hours * H);
  check('one stage at a time', !PRG.canStart(g, sp));
  E.advance(g, t += st0.hours * H);
  check('stage done → more income', sp.stage === 1 && near(E.incomePerHr(sp, t), D.programmes.space.base + st0.gain));
  check('12 stages', PRG.count(sp) === 12);

  // Level skip: pay 5× the missing upgrades instead of waiting for them
  (() => {
    const g = E.newGame(0); g.cash = 1e12; g.slotsBought = 10; let t = 0;
    const V = (type, id) => D.leveled[type].variants.find(v => v.id === id);
    const roughly = (x, y) => Math.abs(x / y - 1) < 0.02;
    const skip = (type, id, from, to) => D.mergerSkip * L.upgradesCost(V(type, id), from, to);
    check('skip prices match the spec ($13M, $38M, $3.6B, $2.7B)', roughly(skip('shop', 'large', 5, 10), 12.7e6) &&
      roughly(skip('factory', 'small', 10, 20), 37.6e6) && roughly(skip('factory', 'large', 25, 50), 3.64e9) && roughly(skip('factory', 'large', 40, 50), 2.73e9));

    check('nothing to skip without the building', Mergers.progress(g, m, t, [0, 1, 2]).every(p => !p.skipCost && !p.done));
    const shop = E.startCompany(g, 'shop', 'large', t), fac = E.startCompany(g, 'factory', 'small', t), ship = E.startCompany(g, 'shipping', null, t);
    F.expand(g, ship, 0, t); E.advance(g, t += H);
    check('trucks can\'t be skipped', Mergers.progress(g, m, t, [0, 1, 2])[2].skipCost === 0 && !Mergers.ready(g, m, t, [0, 1, 2]));
    F.buy(g, ship, 'daf', 2, t); F.buy(g, ship, 'transit', 8, t);
    check('level 1 is enough to skip', Mergers.progress(g, m, t)[0].skipCost > 0 && Mergers.ready(g, m, t, [0, 1]));
    check('nothing is skipped unless chosen', !Mergers.ready(g, m, t) && !Mergers.ready(g, m, t, [0]) && Mergers.merge(g, 'clothing', t, [0]) === null);
    const p0 = Mergers.progress(g, m, t)[0].skipCost;
    shop.level = 5;
    check('an upgrade makes the skip cheaper', near(p0 - Mergers.progress(g, m, t)[0].skipCost, 5 * L.upgradesCost(V('shop', 'large'), 1, 5)));
    fac.level = 20;
    check('a met requirement costs nothing even if picked', near(Mergers.skipTotal(g, m, t, [0, 1]), skip('shop', 'large', 5, 10)));
    fac.level = 10;

    const skips = [0, 1], fee = skip('shop', 'large', 5, 10) + skip('factory', 'small', 10, 20);
    const owed = Mergers.inputs(g, m, t, skips).reduce((a, c) => a + c.taxDebt, 0), total = m.fee + fee + owed;
    check('merge costs fee + skips + unpaid tax', near(Mergers.cost(g, m, t, skips), total));
    g.cash = total - 1;
    check('one dollar short → refused, nothing used up', Mergers.blocker(g, m, t, skips) === 'cash' && Mergers.merge(g, 'clothing', t, skips) === null && g.companies.length === 3 && g.cash === total - 1);
    g.cash = Mergers.cost(g, m, t, skips);
    const worth = [shop, fac, ship].reduce((a, c) => a + E.value(c, t), 0);
    const cb = Mergers.merge(g, 'clothing', t, skips);
    check('exact cash is enough and is all spent', cb && Math.abs(g.cash) < 0.01);
    check('skipped buildings are used up', g.companies.length === 1 && g.companies[0] === cb);
    check('skip money is not in the new company\'s value', near(E.value(cb, t), m.fee + worth));

    const hold = Mergers.byId('holding');
    E.startCompany(Object.assign(g, { cash: 1e12 }), 'bank', null, t);
    check('holding\'s vault and shares can\'t be skipped', Mergers.progress(g, hold, t, [0, 1]).every(p => p.skipCost === 0 && !p.skipped));
  })();

  // Holding: the shares requirement uses nothing up
  const hm = Mergers.byId('holding');
  check('holding needs a bank', Mergers.progress(g, hm, t)[0].ok === false);
  {
    const h = E.newGame(t); h.cash = 2e12; h.slotsBought = 5;
    const b = E.startCompany(h, 'bank', null, t);
    b.level = 32; b.vault = 200e9; b.vaultAt = t;
    check('a big fortune without shares is not enough for Holding', Mergers.progress(h, hm, t)[0].ok && !Mergers.ready(h, hm, t));
    for (const id of ['wavelink', 'castle']) Shares.buy(h, id, Shares.maxOwn(id), t);
    const had = JSON.stringify(h.shares);
    check('$40B of shares opens Holding and you keep them', Shares.value(h, t) > 40e9 && !!Mergers.merge(h, 'holding', t) && JSON.stringify(h.shares) === had);
  }
})();

/* ---- Ride-hailing app: merging, cities, promos, slipping ---- */
(() => {
  const RH = E.mechanics.ridehail, R = D.ridehail, m = Mergers.byId('ridehail');
  const T0 = 1e12, g = E.newGame(T0); g.cash = 1e12; g.slotsBought = 10; let t = T0;
  const big = E.startCompany(g, 'taxi', null, t), small = E.startCompany(g, 'taxi', null, t), it = E.startCompany(g, 'it', null, t);
  big.capacity = 300; small.capacity = 120;
  F.buy(g, big, 'corolla', 300, t); F.buy(g, small, 'corolla', 99, t);
  it.earned = 50e6;
  check('a 99-car fleet is not enough, the 300-car one counts', Mergers.progress(g, m, t)[0].uid === big.uid);
  F.buy(g, small, 'corolla', 1, t);
  check('two fleets big enough → the smaller is used', Mergers.ready(g, m, t) && Mergers.progress(g, m, t)[0].uid === small.uid);
  check('cars and earnings can\'t be level-skipped', Mergers.progress(g, m, t, [0, 1]).every(p => p.skipCost === 0));
  it.earned = 49e6;
  check('IT company must have earned $50M', Mergers.blocker(g, m, t) === 'needs');
  it.earned = 50e6;
  const was = [small, it].reduce((a, c) => a + E.incomePerHr(c, t), 0);
  const c = Mergers.merge(g, 'ridehail', t);
  check('merging opens the app and keeps the big fleet', c && c.type === 'ridehail' && g.companies.includes(big) && !g.companies.includes(small) && !g.companies.includes(it));
  check('earns $20M/hr, more than what it replaced', E.incomePerHr(c, t) === 20e6 && was < 20e6);

  const cash = g.cash, v0 = E.value(c, t);
  check('launching Lisbon costs $100M and takes 1h', RH.launch(g, c, 'lisbon', t) && near(cash - g.cash, 100e6) && c.launch.until === t + H);
  check('one launch at a time', RH.launchBlocker(g, c, 'istanbul') === 'busy');
  check('launch money counts in the company value', near(E.value(c, t) - v0, 100e6));
  E.advance(g, t += H);
  const x = c.cities[0];
  check('live with 20% of the market', RH.shareOf(x, t) === 20 && near(E.incomePerHr(c, t), 22e6));
  check('can\'t launch the same city twice', RH.launchBlocker(g, c, 'lisbon') === 'done');

  const good = RH.clue(c, 'lisbon', t).kind, bad = R.promos.find(p => p.id !== good).id;
  check('same save, same clue', RH.clue(JSON.parse(JSON.stringify(c)), 'lisbon', t).text === RH.clue(c, 'lisbon', t).text);
  check('right answer is worth 20 points', RH.promote(g, c, 'lisbon', good, t).gain === 20);
  check('one promo per city at a time', RH.promote(g, c, 'lisbon', good, t) === null);
  E.advance(g, t += 8 * H);
  check('share goes up when the promo ends', RH.shareOf(x, t) === 40 && !x.promo);
  const e0 = c.earned;
  E.advance(g, t += 8 * H);
  check('a night away costs nothing', RH.shareOf(x, t) === 40 && near(c.earned - e0, 8 * 24e6));
  const e1 = c.earned;
  E.advance(g, t += 3 * H);                  // 40% for an hour, then 39%, then 38%
  check('then it slips 1 point an hour, paid exactly', RH.shareOf(x, t) === 37 && near(c.earned - e1, 3 * 20e6 + (40 + 39 + 38) / 100 * 10e6));
  const wrong = R.promos.find(p => p.id !== RH.clue(c, 'lisbon', t).kind).id;
  RH.promote(g, c, 'lisbon', wrong, t);
  E.advance(g, t += 8 * H);
  check('wrong answer still wins 8 (no slipping meanwhile)', RH.shareOf(x, t) === 45);
  for (let i = 0; i < 2; i++) { RH.promote(g, c, 'lisbon', RH.clue(c, 'lisbon', t).kind, t); E.advance(g, t += 8 * H); }
  check('share stops at 80%', RH.shareOf(x, t) === 80 && x.won);
  g.companies = [c]; E.payTax(g, c.uid, t);
  E.advance(g, t += 60 * H);
  check('a won city never drops below 50%', RH.shareOf(x, t) === 50 && RH.phase(x, t) === 'floor');
  E.payTax(g, c.uid, t);
  RH.launch(g, c, 'istanbul', t); E.advance(g, t += 2 * H);
  E.payTax(g, c.uid, t); E.advance(g, t += 60 * H);
  check('any other city never drops below 20%', RH.shareOf(c.cities[1], t) === 20);

  // Same result whether you check in often or come back much later.
  E.payTax(g, c.uid, t);
  RH.promote(g, c, 'lisbon', 'ads', t); RH.launch(g, c, 'tokyo', t);
  const one = JSON.parse(JSON.stringify(g)), many = JSON.parse(JSON.stringify(g));
  E.advance(one, t + 40 * H);
  for (let k = 1; k <= 400; k++) E.advance(many, t + k * H / 10);
  check('coming back late = checking in often', Math.abs(one.cash / many.cash - 1) < 1e-9);

  // Finish now and fast-forward.
  g.stars = 1000;
  check('promo and launch can be finished with Stars', E.timers(c, t).length === 2 && E.rushAll(g, c, t) > 0);
  E.advance(g, t += 1000);
  check('…and both are done', !c.launch && !c.cities[0].promo && c.cities.length === 3);
  RH.launch(g, c, 'paris', t); RH.promote(g, c, 'tokyo', 'ads', t);
  const a = c.launch.until, b = c.cities[2].promo.endsAt, h = c.cities[1].holdUntil;
  E.shiftTime(g, H);
  check('fast-forward moves every clock', c.launch.until === a - H && c.cities[2].promo.endsAt === b - H && c.cities[1].holdUntil === h - H);

  // Clues: each kind turns up about equally often.
  const n = { price: 0, driver: 0, ads: 0 };
  for (let k = 0; k < 250; k++) for (const y of R.cities) n[RH.clue(c, y.id, c.createdAt + k * 12 * H).kind]++;
  check('clue kinds are evenly mixed', Object.values(n).every(v => Math.abs(v / 1000 - 1) < 0.15));
})();

/* ---- Car maker: merging, designing, fading sales, lines ---- */
(() => {
  const CM = E.mechanics.carmaker, K = D.carmaker, m = Mergers.byId('carmaker'), DAY = 24 * H;
  const T0 = 1e12, g = E.newGame(T0); g.cash = 1e12; g.slotsBought = 10; let t = T0;
  const fac = E.startCompany(g, 'factory', 'large', t), deal = E.startCompany(g, 'dealership', null, t), ship = E.startCompany(g, 'shipping', null, t), mine = E.startCompany(g, 'mining', null, t);
  mine.earned = 499e6;
  ship.capacity = 70; F.buy(g, ship, 'cascadia', 50, t); F.buy(g, ship, 'elf', 20, t);
  deal.sold = 49; fac.level = 25;
  check('49 cars sold is not enough', Mergers.progress(g, m, t)[1].ok === false);
  deal.sold = 50;
  check('a mining company that earned $499M is not enough', Mergers.progress(g, m, t)[3].ok === false);
  mine.earned = 500e6;
  check('factory stage can be skipped for about $910M', Math.abs(Mergers.progress(g, m, t)[0].skipCost / 910e6 - 1) < 0.01 && Mergers.ready(g, m, t, [0]));
  fac.level = 40;
  const was = [fac, deal, ship, mine].reduce((a, c) => a + E.incomePerHr(c, t), 0);
  const c = Mergers.merge(g, 'carmaker', t);
  check('merging opens a Car maker that earns more than it replaced', c && c.name === 'Car maker A' && g.companies.length === 1 && E.incomePerHr(c, t) === 100e6 && was < 40e6);

  // Design a perfect car for families at a fair price.
  const w = CM.wants(c, 'families', t), d = { name: ' <b>Zed</b> ', group: 'families', body: w.body, engine: w.engine, price: 'fair' };
  check('a design needs every choice', CM.blocker(g, c, 0, { ...d, engine: undefined }) === 'choices');
  const cash = g.cash, dev = CM.develop(g, c, 0, d, t);
  check('developing for families costs $4B and takes 12h', near(cash - g.cash, 4e9) && dev.until === t + 12 * H && dev.match === 1);
  check('typed names can\'t contain HTML', dev.name === 'bZed/b');
  check('one design per line at a time', CM.blocker(g, c, 0, d) === 'busy' && CM.blocker(g, c, 1, d) === '');
  E.advance(g, t += 12 * H);
  const car = c.lines[0].car, at = t;
  check('on sale at full income', car && !c.lines[0].dev && near(E.incomePerHr(c, t), 300e6));
  E.payTax(g, c.uid, t);
  let e = c.earned;
  E.advance(g, t += 3 * DAY); E.payTax(g, c.uid, t);
  check('full sales for 3 days', near(c.earned - e, 300e6 * 72) && CM.level(car, t) === 1);
  e = c.earned;
  E.advance(g, t += 2 * DAY); E.payTax(g, c.uid, t);
  check('two days later sales are half, paid exactly', near(CM.level(car, t), 0.5) && near(c.earned - e, (100e6 + 150e6) * 48));
  E.advance(g, t += 2 * DAY + 5 * H); E.payTax(g, c.uid, t);
  check('sales end after 7 days, the base stays', !c.lines[0].car && near(E.incomePerHr(c, t), 100e6));
  check('lifetime earnings shown = paid', near(CM.lifetime({ ...d, match: 1 }), 200e6 * 120));
  const life = id => CM.lifetime({ ...d, match: 1, price: id });
  check('low price earns most over its life, high price least', life('low') > life('fair') && life('fair') > life('high'));
  check('every price earns back development at least twice', K.prices.every(p => p.income * (p.full + p.end) / 2 * K.match[0] > 2 * K.devHours * 0.99));

  // Match
  const off = list => list.find(x => x.id !== CM.wants(c, 'execs', t).body && x.id !== CM.wants(c, 'execs', t).engine).id;
  const ew = CM.wants(c, 'execs', t);
  check('one wrong choice 75%, two 50%', CM.matchOf(c, { group: 'execs', body: ew.body, engine: off(K.engines) }, t) === 0.75 && CM.matchOf(c, { group: 'execs', body: off(K.bodies), engine: off(K.engines) }, t) === 0.5);
  check('every group changes its mind every week', K.groups.every(y => [0, 1, 2, 3].every(k => {
    const a = CM.wants(c, y.id, c.createdAt + k * 7 * DAY), b = CM.wants(c, y.id, c.createdAt + (k + 1) * 7 * DAY);
    return a.body !== b.body && a.engine !== b.engine && y.bodies.includes(a.body) && y.engines.includes(a.engine);
  })));

  // Old car keeps selling until its replacement arrives; tastes are locked in.
  const mk = (line, grp, price) => { const x = CM.wants(c, grp, t); return CM.develop(g, c, line, { name: grp, group: grp, body: x.body, engine: x.engine, price }, t); };
  mk(0, 'students', 'low'); E.advance(g, t += 8 * H);
  mk(0, 'commuters', 'high');
  check('old car sells while the next is developed', near(E.incomePerHr(c, t), 100e6 + 48e6));
  E.advance(g, t += 10 * H);
  check('the new car replaces it', c.lines[0].car.group === 'commuters' && near(E.incomePerHr(c, t), 100e6 + 150e6));
  const inc = E.incomePerHr(c, t);
  mk(1, 'commuters', 'high'); E.advance(g, t += 10 * H);
  check('two cars for one group split its buyers', near(E.incomePerHr(c, t), inc));
  check('taking one off sale gives the other everything', CM.retire(c, 0) && near(E.incomePerHr(c, t), inc));
  E.payTax(g, c.uid, t);

  // Production lines
  const v = E.value(c, t);
  check('third line costs $2B and counts in the value', CM.buyLine(g, c) && near(E.value(c, t) - v, 2e9));
  for (let i = 0; i < 5; i++) CM.buyLine(g, c);
  check('6 lines at most', c.lines.length === 6 && CM.nextLinePrice(c) === null);

  // Offline = online, with fading, sharing, launches and tax running.
  K.groups.slice(0, 5).forEach((y, i) => mk(i, y.id, K.prices[i % 3].id));
  mk(5, 'commuters', 'high');
  const one = JSON.parse(JSON.stringify(g)), many = JSON.parse(JSON.stringify(g));
  E.advance(one, t + 10 * DAY);
  for (let k = 1; k <= 2400; k++) E.advance(many, t + k * H / 10);
  check('coming back after 10 days = checking in often', Math.abs(one.cash / many.cash - 1) < 1e-9 && Math.abs(one.companies[0].earned / many.companies[0].earned - 1) < 1e-9);

  // Finish now and fast-forward.
  g.stars = 10000;
  check('developments can be finished with Stars', E.timers(c, t).length === 6 && E.rushAll(g, c, t) > 0);
  E.advance(g, t += 1000);
  check('…all on sale', CM.onSale(c, t).length === 6);
  mk(0, 'execs', 'fair');
  const u = c.lines[0].dev.until, a0 = c.lines[1].car.at, nt = CM.nextTastesAt(c, t);
  E.shiftTime(g, H);
  check('fast-forward moves every clock', c.lines[0].dev.until === u - H && c.lines[1].car.at === a0 - H && CM.nextTastesAt(c, t) === nt - H);
})();

/* ---- Items: buy, options, unique paintings, sell, fortune ---- */
(() => {
  const g = E.newGame(0); g.cash = 1e12; let t = 0;
  const nw = E.netWorth(g, t);
  check('Performance engine + Premium adds 75%', Items.price('car', 'sf90', { engine: 2, equip: 1 }) === Math.round(20e6 * 1.75));
  const car = Items.buy(g, 'car', 'sf90', { engine: 2, equip: 1 }, t);
  check('bought car is in the garage', car && Items.owned(g, 'car').length === 1);
  check('buying keeps your fortune the same', near(E.netWorth(g, t), nw));
  Items.buy(g, 'art', 'starry', {}, t);
  check('a painting can only be bought once', !Items.canBuy(g, 'art', 'starry', {}) && !Items.buy(g, 'art', 'starry', {}, t));
  const cash = g.cash;
  check('selling gives back 70%', near(Items.sell(g, car.n), car.price * 0.7) && near(g.cash - cash, car.price * 0.7));
  check('items count in milestones', E.checkMilestones(g, t).some(x => x.m.id === 'items'));
})();

/* ---- Real estate: buy, rent while away, improvements, sell ---- */
(() => {
  const RE = RealEstate;
  const ids = RE.all().map(m => m.id);
  check('every property id is unique', new Set(ids).size === ids.length);
  check('every category has 5 improvements and 7 properties', D.realEstate.cats.every(c => c.ups.length === 5 && c.list.length === 7));
  check('$40K flat rents for $1,670/hr (24h payback, tidied)', RE.baseRent('barbican') === 1_670);

  const T0 = 1e12;
  const g = E.newGame(T0); g.cash = 1e6; let t = T0;
  const nw = E.netWorth(g, t);
  const x = RE.buy(g, 'barbican', t);
  check('buying a property keeps your fortune the same', x && near(E.netWorth(g, t), nw));
  check('a property can only be bought once', !RE.canBuy(g, 'barbican') && !RE.buy(g, 'barbican', t));
  const cash0 = g.cash;
  E.advance(g, t += 10 * H);
  check('rent comes in while away (10h)', near(g.cash - cash0, 16_700) && near(g.rentEarned, 16_700));
  check('rent adds no tax bill', E.totalTaxDebt(g) === 0);

  // Improvement: new kitchen costs 10% of $40K and adds 15% rent after 20 min.
  check('two improvements can\'t run at once', RE.startUp(g, 'barbican', 'kitchen', t) && !RE.startUp(g, 'barbican', 'paint', t));
  check('improvement costs 10% and raises market value', near(x.spent, 44_000));
  const c1 = g.cash;
  E.advance(g, t += H);     // done after 20 min: 20 min at old rent, 40 min at new
  check('rent rises the moment the improvement finishes', near(g.cash - c1, 1_670 / 3 + 1_670 * 1.15 * 2 / 3) && x.ups.includes('kitchen') && !x.work);

  // Fast-forward moves property clocks; finish now with Stars.
  RE.startUp(g, 'barbican', 'smart', t);
  const end = x.work.endsAt;
  E.shiftTime(g, H);
  check('property times move with fast-forward', x.work.endsAt === end - H && x.at === T0 - H);
  g.stars = 100;
  const left = x.work.endsAt - t;
  check('finish now costs Stars like adding a part', RE.rush(g, 'barbican', t) === E.rushCost(left, g, 'part'));
  E.advance(g, t += 1000);
  check('rushed improvement is finished', x.ups.includes('smart'));

  check('properties count in milestones', E.checkMilestones(g, t).some(m => m.m.id === 'property'));
  const c2 = g.cash, v = x.spent;
  check('selling gives market value minus 12% tax', near(RE.sell(g, 'barbican'), v * 0.88) && near(g.cash - c2, v * 0.88) && !RE.find(g, 'barbican'));

  // Every improvement pays back faster than the property itself.
  check('improvements pay back faster than buying', D.realEstate.cats.every(c => c.ups.every(u => u.cost / u.add < 1)));
})();

/* ---- Badges work when you own a bank (it has levels but no variants) ---- */
(() => {
  const g = E.newGame(0); g.cash = 1e9; g.slotsBought = 3;
  E.startCompany(g, 'bank', null, 0);
  check('owning a bank doesn\'t break badges', E.checkBadges(g, 1).some(b => b.id === 'million') && !g.badges.maxed);
  E.startCompany(g, 'shop', 'local', 0).level = 10;
  check('a maxed shop still earns its badge', E.checkBadges(g, 2).some(b => b.id === 'maxed'));
})();

/* ---- Shares: prices, dividends, trading, limits ---- */
(() => {
  const SH = Shares, T0 = 1e12 + 777, g = E.newGame(T0); g.cash = 1e12; g.sharesSeed = 42; let t = T0;
  check('20 companies with their own ids', SH.list.length === 20 && new Set(SH.list.map(c => c.id)).size === 20 && SH.list.every(c => D.shares.kinds[c.kind]));
  // Prices over 60 days, several games: stay in range, swing both ways, move smoothly.
  let inside = true, swings = true, smooth = true;
  for (const seed of [1, 42, 999]) for (const c of SH.list) {
    const o = { sharesSeed: seed, createdAt: T0 }; let lo = 9, hi = -9, was = null, quiet = 0, worst = 0;
    for (let h = 0; h < 1440; h++) {
      const m = SH.mood(o, c, T0 + h * H);
      if (Math.abs(m) > 1) inside = false;
      if (was !== null && Math.abs(m - was) > 0.2) smooth = false;
      quiet = SH.label(o, c.id, T0 + h * H) === 'cheap' ? 0 : quiet + 1; worst = Math.max(worst, quiet);
      lo = Math.min(lo, m); hi = Math.max(hi, m); was = m;
    }
    if (lo > -0.6 || hi < 0.6 || worst > 7 * 24) swings = false;
  }
  check('prices stay inside their range', inside);
  check('prices move smoothly from hour to hour', smooth);
  check('every price is cheap at least once a week', swings);

  const nw = E.netWorth(g, t), p0 = SH.price(g, 'quill', t);
  check('buying costs the price + 1%', SH.buy(g, 'quill', 1000, t) === 1000 && near(g.cash, 1e12 - p0 * 1010));
  check('only the fee leaves your fortune', near(nw - E.netWorth(g, t), p0 * 10));
  const c0 = g.cash;
  const rep = E.advance(g, t += 100 * H);
  check('calm dividends pay back the normal price in 100h', near(g.cash - c0, 95 * 1000) && near(g.dividends, 95_000) && near(rep.dividends, 95_000) && rep.rent === 0 && E.totalTaxDebt(g) === 0);
  const x = SH.own(g, 'quill'), paid = x.paid, c1 = g.cash, p1 = SH.price(g, 'quill', t);
  SH.sell(g, 'quill', 400, t);
  check('selling pays the price − 1% and keeps the average', near(g.cash - c1, p1 * 396) && near(x.paid, paid * 0.6) && near(g.sharesGain, p1 * 396 - paid * 0.4));
  SH.sell(g, 'quill', 1e9, t);
  check('selling out removes the company and logs the total profit', !SH.own(g, 'quill') && g.story.log.map(y => y.k).slice(-2).join() === 'share,unshare' && near(g.story.log[g.story.log.length - 1].gain, g.sharesGain));
  check('you can own 10% at most', SH.buy(g, 'tidewell', 1e9, t) === SH.maxOwn('tidewell') && SH.buy(g, 'tidewell', 1, t) === 0 && near(SH.maxOwn('tidewell') * 12 / 5e6, 1) === false && Math.abs(SH.maxOwn('tidewell') * 12 - 5e6) < 12);
  const poor = E.newGame(T0); poor.sharesSeed = 42;
  const n = SH.maxBuy(poor, 'pixelfox', T0);
  check('you can never spend more than you have', SH.buy(poor, 'pixelfox', 1e9, T0) === n && poor.cash >= 0 && poor.cash < 13 && SH.buy(poor, 'pixelfox', -5, T0) === 0);
  check('shares count in milestones', E.checkMilestones(g, t).some(m => m.m.id === 'shares'));

  // The chart follows prices while away; fast-forward keeps every price.
  const one = JSON.parse(JSON.stringify(g)), many = JSON.parse(JSON.stringify(g));
  SH.buy(one, 'chiply', 1e6, t); SH.buy(many, 'chiply', 1e6, t);
  E.advance(one, t + 50 * H);
  for (let k = 1; k <= 500; k++) E.advance(many, t + k * H / 10);
  check('away = playing, and the chart follows the price', Math.abs(one.cash / many.cash - 1) < 1e-9 && one.story.pts.every(([a, w], i) => a === many.story.pts[i][0] && Math.abs(w / many.story.pts[i][1] - 1) < 1e-9));
  const before = SH.price(one, 'chiply', t + 50 * H), at = SH.own(one, 'chiply').at;
  E.shiftTime(one, 5 * H);
  check('fast-forward moves the price on by that time', near(SH.price(one, 'chiply', t + 45 * H), before) && SH.own(one, 'chiply').at === at - 5 * H);
})();

/* ---- Net worth chart and company history ---- */
(() => {
  const DAY = 24 * H, T0 = 1e12 + 12345, copy = o => JSON.parse(JSON.stringify(o));
  const g = E.newGame(T0); g.cash = 1e12; g.slotsBought = 10; g.story.pts[0][1] = 1e12; let t = T0;
  const shop = E.startCompany(g, 'shop', 'local', t), bank = E.startCompany(g, 'bank', null, t);
  E.mechanics.bank.upgrade(g, bank, t);

  // One exact point per hour while away, the same as playing along.
  const one = copy(g), many = copy(g);
  E.advance(one, t + 100 * H);
  for (let k = 1; k <= 1000; k++) E.advance(many, t + k * H / 10);
  const a = one.story.pts, b = many.story.pts;
  check('a point for every hour away', a.length === 101 && a.slice(1).every(([x], i) => x % H === 0 && (i === 0 || x - a[i][0] === H)));
  check('points are the same away or playing', a.length === b.length && a.every(([x, w], i) => x === b[i][0] && Math.abs(w / b[i][1] - 1) < 1e-9));
  const half = copy(g); E.advance(half, a[40][0]);
  check('a point = the real net worth at that hour', Math.abs(a[40][1] - E.netWorth(half, a[40][0])) < 1);

  // Thinning: hourly 7 days, 6-hourly 90 days, then daily.
  E.advance(one, t + 200 * DAY);
  const p = one.story.pts, now = t + 200 * DAY, gaps = (from, to) => p.filter(([x]) => now - x > from * DAY && now - x < to * DAY).map(([x], i, l) => (i ? x - l[i - 1][0] : 0)).slice(1);
  check('old points are thinned out', gaps(0, 6.9).every(d => d === H) && gaps(7.5, 89).every(d => d === 6 * H) && gaps(91, 199).every(d => d === DAY) && p[0][0] === T0);
  check('200 days fit in under 700 points', p.length < 700);

  // Reading between points.
  const list = Story.series(one, now + H);
  check('worth between two points is read off the line', near(Story.worthAt(one, [[T0, 100], [T0 + H, 200]], T0 + H / 4), 125) && list[list.length - 1][0] === now + H);

  // The log.
  const last = s => s.story.log[s.story.log.length - 1];
  check('opening companies is logged', g.story.log.length === 2 && g.story.log[0].k === 'open' && g.story.log[0].name === shop.name);
  E.closeCompany(g, shop.uid, t += H);
  check('closing is logged with the money back', last(g).k === 'close' && last(g).at === t && last(g).got > 0);
  RealEstate.buy(g, 'barbican', t); RealEstate.sell(g, 'barbican', t + 1);
  Items.buy(g, 'car', 'supra', {}, t + 2); Items.sell(g, Items.buy(g, 'art', 'starry', {}, t + 3).n, t + 4);
  check('property and big items are logged, cars are not', g.story.log.slice(3).map(x => x.k).join() === 'prop,unprop,item,unitem');
  E.advance(g, t += 1000);
  const fac = E.startCompany(g, 'factory', 'large', t), deal = E.startCompany(g, 'dealership', null, t), ship = E.startCompany(g, 'shipping', null, t);
  E.startCompany(g, 'mining', null, t).earned = 500e6;
  fac.level = 40; deal.sold = 50; ship.capacity = 70; F.buy(g, ship, 'cascadia', 50, t); F.buy(g, ship, 'elf', 20, t);
  const n = g.story.log.length, c = Mergers.merge(g, 'carmaker', t);
  check('a merger is logged once, with what it used up', g.story.log.length === n + 1 && last(g).k === 'merge' && last(g).from.length === 4);

  // Cars: the first design, and the best seller.
  const CM = E.mechanics.carmaker;
  const mk = (line, grp) => { const w = CM.wants(c, grp, t); CM.develop(g, c, line, { name: grp, group: grp, body: w.body, engine: w.engine, price: 'fair' }, t); };
  g.cash = 1e12; E.advance(g, t); mk(0, 'students'); mk(1, 'families');
  check('only the first design is logged', g.story.log.filter(x => x.k === 'car').length === 1 && last(g).name === 'students');
  for (let k = 0; k < 12; k++) { E.advance(g, t += DAY); E.payAllTaxes(g, t); }
  check('best seller = everything that car really sold', g.story.best.name === 'families' && near(g.story.best.sales, 200e6 * 120));

  // Milestones passed while away get the hour they happened.
  const r = E.newGame(T0); r.cash = 99_000; E.startCompany(r, 'shop', 'local', T0); r.cash = 90_000; r.story.pts[0][1] = 94_899;
  E.advance(r, T0 + 10 * H); E.checkMilestones(r, T0 + 10 * H);
  const w = last(r);
  check('a milestone passed while away is dated to the hour', w.k === 'worth' && w.goal === 1e5 && w.at < T0 + 2 * H);

  // The log keeps 500 entries and never drops mergers or milestones.
  for (let k = 0; k < 600; k++) E.note(g, t + k, { k: 'open', name: 'x' + k, type: 'shop' });
  check('the log stops at 500 and keeps the merger', g.story.log.length === Story.MAX_LOG && g.story.log.some(x => x.k === 'merge') && last(g).name === 'x599');

  // Fast-forward moves every saved time.
  const before = copy(g.story);
  E.shiftTime(g, H);
  check('fast-forward moves the chart and the history', g.story.pts.every((x, i) => x[0] === before.pts[i][0] - H) && g.story.log.every((x, i) => x.at === before.log[i].at - H) && g.story.best.at === before.best.at - H);

  // An older save: filled in from what it remembers.
  const o = E.newGame(T0); delete o.story; o.cash = 5e9; o.slotsBought = 10; o.lastTick = T0 + 10 * DAY;
  E.startCompany(o, 'taxi', null, T0 + DAY); E.startCompany(o, 'shop', 'local', T0 + 2 * DAY);
  o.companies[1].mergedFrom = ['A', 'B'];
  Items.buy(o, 'car', 'supra', {}, T0); RealEstate.buy(o, 'barbican', T0 + 3 * DAY);
  o.badges = { first: T0 + DAY, million: T0 + 4 * DAY };
  // $100K…$1B were all noticed together on day 6, after the $1M badge.
  for (let i = 0; i < 5; i++) o.milestones['networth:' + i] = T0 + 6 * DAY;
  o.story = Story.begin(o);
  check('older save: start, $1M badge, then only the highest shared step', o.story.past.map(x => x[1]).join() === '10000,1000000,1000000000');
  check('older save: history in time order', o.story.log.map(x => x.k).join() === 'badge,open,merge,prop,worth,worth' || o.story.log.map(x => x.k).join() === 'open,badge,merge,prop,worth,worth');
  check('older save: guessed growth is steady in percent', near(Story.worthAt(o, Story.series(o, o.lastTick), T0 + 2 * DAY), 1e5) && Story.realFrom(o) === o.lastTick);
})();

/* ---- Mining: surveys, sites, digging, running dry ---- */
(() => {
  const MI = E.mechanics.mining, K = D.mining, DAY = 24 * H, T0 = 1e12;
  const g = E.newGame(T0); g.cash = 1e12; g.slotsBought = 10; let t = T0;
  const c = E.startCompany(g, 'mining', null, t); c.seed = 7;
  check('mining opens with an iron mine and a free crew', near(E.incomePerHr(c, t), 4e6) && MI.idle(c) === 1 && near(E.value(c, t), K.price));
  check('an idle crew is on the to-do list', Todo.list(g, t).some(x => x.kind === 'mines' && x.n === 1));
  check('a survey starts, one at a time', MI.survey(g, c, 'gold', t) && MI.surveyBlocker(g, c, 'iron') === 'busy');
  check('while surveying there is nothing to do', !Todo.list(g, t).some(x => x.kind === 'mines'));
  E.advance(g, t += H);
  check('it finds 3 sites', c.sites.length === 3 && c.sites.every(x => x.mineral === 'gold' && !x.known));
  for (let i = 0; i < 300; i++) { const x = { ...c, seed: i, drawn: 0, sites: [], crews: c.crews, survey: { mineral: 'gold', until: t } }; MI.applyEvents(x, t, { events: [] });
    if (!x.sites.every(y => y.lo <= y.days && y.days <= y.hi && y.rlo <= y.rich && y.rich <= y.rhi && y.lo >= 3 && y.hi <= 8 && y.rlo >= 0.8 && y.rhi <= 1.2)) { check('ranges contain the real numbers (seed ' + i + ')', false); break; } if (i === 299) check('300 surveys: every range contains the real number', true); }
  const a = c.sites[0];
  check('a closer look takes an hour', MI.look(g, c, a.id, t) && !a.known && MI.digBlocker(g, c, a.id, 1) === 'look');
  E.advance(g, t += H);
  check('…then the numbers are exact', a.known && !a.look);
  const cash = g.cash;
  check('opening a gold mine costs 20h of its income', MI.dig(g, c, a.id, 1, t) && near(cash - g.cash, 800e6) && c.sites.length === 2);
  E.advance(g, t += 10 * H); E.payTax(g, c.uid, t);
  check('open after 10 hours', near(E.incomePerHr(c, t), 4e6 + 40e6 * a.rich));
  // Away until everything has run dry: paid to the hour.
  const e0 = c.earned, iron = c.crews[0].mine.endsAt, gold = c.crews[1].mine.endsAt;
  for (let i = 0; i < 5; i++) { E.advance(g, t += 2 * DAY); E.payTax(g, c.uid, t); }
  check('mines run dry, paid exactly to the end', E.incomePerHr(c, t) === 0 && MI.idle(c) === 2 && near(c.earned - e0, 4e6 * (iron - (T0 + 12 * H)) / H + 40e6 * a.rich * (gold - (T0 + 12 * H)) / H));
  check('the worst gold site still earns back at least twice its price', K.days[0] * 24 * K.rich[0] > 2 * K.digHours);
  // A busy crew can move on; the old mine is gone.
  MI.dig(g, c, c.sites[0].id, 0, t); E.advance(g, t += 10 * H);
  check('a digging crew can be moved, leaving its mine', MI.dig(g, c, c.sites[0].id, 0, t) && !c.crews[0].mine && c.sites.length === 0);
  check('crews 3 to 6 can be hired', [1, 2, 3, 4].every(() => MI.buyCrew(g, c)) && !MI.buyCrew(g, c) && c.crews.length === 6);
  MI.survey(g, c, 'iron', t); E.advance(g, t += H); MI.survey(g, c, 'iron', t); E.advance(g, t += H);
  check('the list of sites can fill up', c.sites.length === 6 && MI.surveyBlocker(g, c, 'iron') === 'full' && MI.drop(c, c.sites[0].id));
  MI.look(g, c, c.sites[0].id, t);
  check('every mining timer can be finished early', E.timers(c, t).length === 2 && E.timers(c, t).every(x => { x.set(t); return true; }) && !!E.advance(g, t += 1) && c.crews[0].mine && c.sites[0].known);
})();

/* ---- Power company: demand, plants, grid, the clock ---- */
(() => {
  const P = E.mechanics.power, K = D.power, at = h => new Date(2026, 11, 17, h).getTime();
  const g = E.newGame(at(3)); g.cash = 1e12; g.slotsBought = 10; let t = at(3);
  const c = E.startCompany(g, 'power', null, t); c.seed = 5;
  check('at 3:00 gas covers 43% of the grid, keeping 40%', near(E.incomePerHr(c, t), 430 * 60e3 * 0.4));
  check('at 19:00 demand is at its highest', near(P.nowOf(c, at(19)).demand, 1000) && near(E.incomePerHr(c, at(19)), 1000 * 60e3 * 0.4));
  E.advance(g, at(24 + 3)); t = at(27);
  check('a whole day away is paid hour by hour', near(c.earned, K.demand.reduce((a, b) => a + b, 0) * 1000 * 60e3 * 0.4));
  check('from half past, the next hour is still a whole hour', P.nextHour(at(3) + 30 * 60e3) === at(4));
  check('the sun: none at night, strongest at noon', P.sunAt(5) === 0 && P.sunAt(18) === 0 && P.sunAt(12) > 0.95);
  check('the wind holds for 6 hours and is always one of the four', [0, 6, 12, 18].every(h => K.wind.includes(P.windAt(c, 9, h)) && P.windAt(c, 9, h) === P.windAt(c, 9, h + 5)));
  const cash = g.cash;
  check('plants come in blocks of 100 MW', P.buildBlocker(g, c, 'nuclear', 150) === 'amount' && P.buildBlocker(g, c, 'nuclear', 0) === 'amount');
  check('400 MW of nuclear', P.build(g, c, 'nuclear', 400, t) && near(cash - g.cash, 960e6) && P.buildBlocker(g, c, 'nuclear', 100) === 'busy' && P.buildBlocker(g, c, 'gas', 100) === '');
  E.advance(g, t += 5 * H);
  check('nuclear goes first and earns in full, gas fills the rest', c.plants.nuclear === 400 && near(P.hourOf(c, 1, 3).income, (400 + 30 * 0.4) * 60e3));
  const big = { ...c, plants: { nuclear: 2000, solar: 0, wind: 0, gas: 0 } };
  check('power nobody needs earns nothing', near(P.hourOf(big, 1, 3).income, 430 * 60e3) && near(P.hourOf(big, 1, 3).wasted, 1570));
  const none = { ...c, plants: { nuclear: 0, solar: 0, wind: 0, gas: 300 } };
  check('a shortage only means less income', near(P.hourOf(none, 1, 19).income, 300 * 60e3 * 0.4) && near(P.hourOf(none, 1, 19).short, 700));
  check('the grid grows one step at a time', P.grow(g, c, t) && P.growBlocker(g, c) === 'busy');
  E.advance(g, t += 2 * H);
  check('…to 1,500 MW, and the shortage is on the to-do list', P.gridOf(c) === 1500 && Todo.list(g, t).some(x => x.kind === 'power' && x.mw === 100) === (P.missing(c, t) === 100));
  c.plants = { nuclear: 0, solar: 0, wind: 0, gas: 1000 };
  check('missing() asks for enough gas for the peak', P.missing(c, t) === 500 && Todo.list(g, t).some(x => x.kind === 'power' && x.mw === 500));
  while (P.nextGrid(c)) { g.cash = 1e12; P.grow(g, c, t); E.advance(g, t += 17 * H); }
  check('10 steps up to 58,000 MW', P.gridOf(c) === 58000 && P.growBlocker(g, c) === 'max');
})();

/* ---- Chip maker: yield, prices, switching, research ---- */
(() => {
  const C = E.mechanics.chips, K = D.chips, T0 = 1e12;
  const g = E.newGame(T0); g.cash = 1e13; g.slotsBought = 10; let t = T0;
  const c = E.startCompany(g, 'chips', null, t); c.seed = 11;
  const per = id => K.base * C.priceOf(c, id, T0);
  check('lines start with 40% working', near(E.incomePerHr(c, t), 0.4 * (per('phone') + per('car'))));
  E.advance(g, t += 35 * H);
  check('90% after 12.5 hours, paid exactly on the way', near(C.yieldOf(c.lines[0], t), 0.9) && near(c.earned, (0.65 * 12.5 + 0.9 * 22.5) * (per('phone') + per('car'))));
  const was = C.priceOf(c, 'memory', t);
  check('prices hold for 3 days, then change', C.priceOf(c, 'memory', T0 + 71 * H) === was && C.priceOf(c, 'memory', T0 + 73 * H) !== was && C.nextPricesAt(c, t) === T0 + 72 * H);
  let ok = true, sum = 0, n = 0;
  for (let d = 0; d < 400; d++) for (const k of K.kinds) { const p = C.priceOf(c, k.id, T0 + d * 72 * H); if (Math.abs(p - 1) > k.swing) ok = false; sum += p; n++; }
  check('prices stay inside their limits and average out at normal', ok && Math.abs(sum / n - 1) < 0.02);
  check('switching starts again at 40%, the same chip changes nothing', C.switchTo(c, 0, 'ai', t) && near(C.yieldOf(c.lines[0], t), 0.4) && !C.switchTo(c, 0, 'ai', t) && c.switches === 1);
  C.switchTo(c, 1, 'ai', t);
  check('two lines on one chip: each gets 10% less', near(C.lineIncome(c, c.lines[0], t), per('ai') * 0.4 * 0.9));
  check('a new line stands still and is on the to-do list', C.buyLine(g, c) && C.lineIncome(c, c.lines[2], t) === 0 && Todo.list(g, t).some(x => x.kind === 'chips' && x.empty === 1));
  const i0 = E.incomePerHr(c, t), cash = g.cash;
  check('research costs $5B and takes 6h', C.startResearch(g, c, t) && near(cash - g.cash, 5e9) && !C.canResearch(g, c));
  E.advance(g, t += 6 * H);
  check('14nm: everything earns 60% more', c.node === 1 && near(E.incomePerHr(c, t), i0 * 1.6 * 0.64 / 0.4));
  while (C.nextStep(c)) { C.startResearch(g, c, t); E.advance(g, t += 37 * H); }
  check('2nm is the last step', K.steps[c.node].name === '2nm' && !C.canResearch(g, c));
  check('6 lines at most', [1, 2, 3].every(() => C.buyLine(g, c)) && !C.buyLine(g, c));
  // The advice, against really living it.
  const z = JSON.parse(JSON.stringify(g)), zc = z.companies[0]; E.advance(z, C.nextPricesAt(zc, t) + 1);
  const zt = z.lastTick, guess = C.until(zc, 0, 'memory', zt) ; zc.lines = [zc.lines[0]];
  const alone = C.until(zc, 0, 'memory', zt); C.switchTo(zc, 0, 'memory', zt); zc.taxDebt = 0; zc.taxSince = 0; const e1 = zc.earned;
  E.advance(z, C.nextPricesAt(zc, zt));
  check('what a switch would earn is worked out exactly', guess > 0 && near(zc.earned - e1, alone));
  // Income over a long absence doesn't depend on how often you check in.
  const a = JSON.parse(JSON.stringify(g)), b = JSON.parse(JSON.stringify(g));
  a.companies[0].taxDebt = b.companies[0].taxDebt = 0;
  E.advance(a, t + 70 * H); for (let h = 1; h <= 70; h++) E.advance(b, t + h * H);
  check('one long absence = many short ones', near(a.companies[0].earned, b.companies[0].earned));
})();

/* ---- AI lab: merging, the split, training, data centres ---- */
(() => {
  const A = E.mechanics.ailab, K = D.ailab, T0 = 1e12, m = Mergers.byId('ailab');
  const g = E.newGame(T0); g.cash = 1e14; g.slotsBought = 12; let t = T0;
  const it = E.startCompany(g, 'it', null, t), pw = E.startCompany(g, 'power', null, t), ch = E.startCompany(g, 'chips', null, t);
  it.earned = 5e9; pw.step = 6; ch.node = 3;
  check('a 13,000 MW grid is not enough', !Mergers.ready(g, m, t) && near(Mergers.progress(g, m, t)[1].frac, 0.65));
  pw.step = 7; ch.node = 2;
  check('7nm is not enough', !Mergers.ready(g, m, t) && Mergers.progress(g, m, t)[2].have === 2);
  ch.node = 3;
  const c = Mergers.merge(g, 'ailab', t);
  check('merging opens an AI lab and uses up all three', c && c.name === 'AI lab A' && g.companies.length === 1);
  check('it earns more than a fully built Power company and Chip maker together', K.base * 0.8 > 2.46e9 + 5.7e9);
  const full = 12e9;
  check('no training: everything serves customers', near(E.mechanics.ailab.earning(c), full) && near(E.incomePerHr(c, t, g), full * 1.03));
  check('not training is on the to-do list', Todo.list(g, t).some(x => x.kind === 'train'));
  A.setTrain(c, 25, t);
  check('training at 25% runs at half speed', A.startRun(g, c, t) && near(E.incomePerHr(c, t), full * 0.75) && near(A.endsAt(c), t + 60 * H));
  E.advance(g, t += 30 * H); E.payTax(g, c.uid, t);
  A.setTrain(c, 81, t);
  check('changing the split keeps the work already done', near(A.doneAt(c, t), 15) && near(A.endsAt(c), t + 15 / 0.9 * H));
  check('the slider stays between 5 and 90', (A.setTrain(c, 100, t), c.train === 90) && (A.setTrain(c, 0, t), c.train === 5) && (A.setTrain(c, NaN, t), c.train === 5));
  A.setTrain(c, 81, t);
  check('a data centre', A.build(g, c, t) && !A.canBuild(g, c));
  E.advance(g, t += 6 * H);
  check('…speeds up the rest of the run only', c.centres === 1 && near(A.doneAt(c, t), 15 + 5.4) && near(A.endsAt(c), t + 9.6 / (0.9 * 1.15) * H));
  E.advance(g, t += 12 * H);
  check('a new model earns 25% more', c.model === 1 && !c.run && near(E.incomePerHr(c, t), full * 1.25 * 1.15));
  for (let i = 0; i < 40 && !A.isDone(c); i++) { E.payTax(g, c.uid, t); A.startRun(g, c, t); A.build(g, c, t); E.advance(g, t += 70 * H); }
  while (c.centres < 8) { A.build(g, c, t); E.advance(g, t += 25 * H); }
  check('12 models and 8 centres: about $530B/hr', A.isDone(c) && !A.canTrain(g, c) && !A.startRun(g, c, t) && Math.abs(A.full(c) / 534e9 - 1) < 0.01);
  const r = E.newGame(T0); r.cash = 1e13; r.stars = 1e4; r.slotsBought = 1; const l = E.startCompany(r, 'ailab', null, T0);
  A.startRun(r, l, T0); E.rush(r, l, 'run', T0 + 1); E.advance(r, T0 + 2);
  check('a training run can be finished with Stars', l.model === 1 && !l.run);
})();

/* ---- Merger perks ---- */
(() => {
  const g = E.newGame(0); g.cash = 1e15; g.slotsBought = 20; let t = 0;
  const shop = E.startCompany(g, 'shop', 'large', t), taxi = E.startCompany(g, 'taxi', null, t), air = E.startCompany(g, 'airline', null, t);
  const secs = L.upgradePlan(g, shop).seconds, cor = F.model('taxi', 'corolla');
  check('no perks to start with', E.perkIncome(g, shop) === 1 && E.taxPerk(g) === 1 && F.priceOf(g, cor) === 6000);
  ['clothing', 'ridehail', 'carmaker', 'space', 'holding'].forEach(id => E.givePerk(g, id, 1));
  check('each kind counts once', !E.givePerk(g, 'space', 99) && g.perks.space === 1 && Object.keys(g.perks).length === 5);
  check('Clothing brand: upgrades 25% faster', near(L.upgradePlan(g, shop).seconds, secs * 0.75));
  const cash = g.cash; F.buy(g, taxi, 'corolla', 5, t);
  check('Car maker: 10% off; Ride-hailing: lasts 25% longer', near(cash - g.cash, 27000) && taxi.batches[0].endsAt === 60 * H);
  E.advance(g, t = 60 * H);
  const plan = F.replacePlan(g, t), c1 = g.cash; F.replaceEverywhere(g, t);
  check('replacing uses the lower price and longer life too', plan.total === 27000 && near(c1 - g.cash, 27000) && taxi.batches[0].endsAt === 120 * H);
  air.planes.S = 99; air.licences = ['me']; const fl = E.mechanics.airline.FLIGHTS.find(x => x.region === 'me' && x.size === 'S');
  air.flights = [{ id: fl.id, readyAt: 0, seen: true }]; air.serviceDue = 1e15;
  check('Space agency: flights earn 10% more', near(E.incomePerHr(air, t, g), fl.income * 1.1));
  E.payAllTaxes(g, t); const owed = air.taxDebt, e = air.earned; E.advance(g, t += H);
  check('Holding: tax is 10% smaller', owed === 0 && near(air.earned - e, fl.income * 1.1) && near(air.taxDebt, fl.income * 1.1 * E.taxRate(fl.income) * 0.9));
  g.perks.ailab = 1;
  check('AI lab: everything earns 3% more, sales too', near(E.incomePerHr(shop, t, g), 60000 * 1.03) && (() => { const x = shop.earned; E.earnLump(g, shop, 1000, t, null); return near(shop.earned - x, 1030); })());
  // An older save: perks for what you've merged, even if it's gone now.
  const o = E.newGame(0); delete o.perks; o.earnedBy = { space: 5, shop: 9 }; o.companies = [{ type: 'ridehail', createdAt: 7 }];
  check('older saves get the perks they earned', JSON.stringify(Object.keys(E.perksFromHistory(o)).sort()) === '["ridehail","space"]');
})();

/* ---- The new businesses with everything else ---- */
(() => {
  const copy = o => JSON.parse(JSON.stringify(o)), T = new Date(2026, 11, 17, 8).getTime();
  const g = E.newGame(T); g.cash = 1e14; g.slotsBought = 12; g.sharesSeed = 1;
  for (const ty of ['mining', 'power', 'chips', 'ailab']) E.startCompany(g, ty, null, T);
  const [mi, pw, ch, ai] = g.companies, M = E.mechanics;
  for (let k = 0, seen = {}; k < 400; k++) {
    g.goals.until = 0; Goals.update(g, T); g.goals.list.forEach(x => { seen[x.id] = 1; });
    if (k === 399) check('all four bring their own daily goals', ['mine', 'plant', 'research', 'train'].every(id => seen[id]));
  }
  g.goals = { list: ['mine', 'research', 'train', 'plant'].map(id => ({ id, need: 1, have: 0, paid: 0 })), until: T + 99 * H, swapped: false, bonus: 0, last: [] };
  M.mining.survey(g, mi, 'iron', T); E.advance(g, T + H);
  M.mining.dig(g, mi, mi.sites[0].id, 1, T + H); M.power.build(g, pw, 'gas', 100, T + H); M.power.grow(g, pw, T + H); M.chips.startResearch(g, ch, T + H); M.ailab.startRun(g, ai, T + H); M.ailab.build(g, ai, T + H);
  check('…and doing them counts', g.goals.list.every(x => x.have === 1));
  M.mining.survey(g, mi, 'gold', T + H); M.mining.look(g, mi, mi.sites[0].id, T + H);
  // Fast-forward: every clock moves, so shifting back 5h then living on = living 5h later.
  const a = copy(g), b = copy(g);
  E.shiftTime(a, 5 * H);
  const times = (x, out = []) => { for (const k in x) { if (x[k] && typeof x[k] === 'object') times(x[k], out); else if (typeof x[k] === 'number' && x[k] > 1e11 && x[k] < 1e13 && x[k] > T - 1000 * H && x[k] < T + 1000 * H) out.push(x[k]); } return out; };
  const ta = times(a.companies), tb = times(b.companies);
  check('fast-forward moves every clock of the new businesses', ta.length === tb.length && tb.length >= 20 && ta.every((x, i) => x === tb[i] - 5 * H));
  const long = copy(g), many = copy(g);
  E.advance(long, T + 60 * H); for (let h = 2; h <= 60; h++) E.advance(many, T + h * H);
  check('60 hours away = checking in every hour', long.companies.every((c, i) => near(c.earned, many.companies[i].earned)));
})();

/* ---- Managers ---- */
(() => {
  const G = Managers, T0 = new Date(2026, 11, 17, 8).getTime(), copy = o => JSON.parse(JSON.stringify(o));
  const game = cash => { const g = E.newGame(T0); g.cash = cash; g.slotsBought = 12; g.sharesSeed = 1; return g; };
  // Money: 10% of the income, tax on all of it, tax paid in time.
  {
    const g = game(1e6), c = E.startCompany(g, 'shop', 'large', T0), cash = g.cash, inc = E.incomePerHr(c, T0);
    G.hire(c, T0);
    E.advance(g, T0 + 10 * H);
    check('a manager takes 10% of the income', near(g.cash - cash, inc * 9) && near(c.manager.paid, inc) && near(c.earned, inc * 10));
    check('tax is worked out on the full income', near(c.taxDebt, inc * 10 * E.taxRate(inc)));
    E.advance(g, T0 + 400 * H);
    check('tax is always paid in time, also while away', near(c.earned, inc * 400) && c.manager.tax > 0 && c.taxDebt > 0 && !E.isFrozen(c, T0 + 400 * H));
    check('upgrades are off until you switch them on', c.level === 1 && c.manager.spent === 0);
    G.set(c, { invest: true });
    const r = E.advance(g, T0 + 600 * H);
    check('…then they follow each other', c.level > 5 && r.managers[c.uid].did.upgrade >= c.level - 1 && !r.events.some(e => /reached/.test(e.text)));
    G.letGo(c); const lv = c.level, e0 = c.earned, c0 = g.cash; E.advance(g, T0 + 601 * H);
    check('letting them go keeps the settings and ends the share', c.manager.invest && E.cut(c) === 0 && near(g.cash - c0, c.earned - e0) && c.level <= lv + 1);
  }
  // Keeping cash.
  {
    const g = game(1e6), c = E.startCompany(g, 'shop', 'large', T0);
    G.hire(c, T0); G.set(c, { invest: true }); g.keepCash = g.cash;
    E.advance(g, T0 + 1);
    check('managers leave the cash you set alone', !c.busyUntil && g.cash >= g.keepCash && c.manager.need > g.keepCash && !c.manager.short);
    E.advance(g, T0 + 100 * H);
    check('…and start as soon as there is more, even while away', c.level > 1 && g.cash >= g.keepCash);
    g.cash = 0; g.keepCash = 1e12; c.taxSince = T0 + 40 * H; c.taxDebt = 100; c.busyUntil = 0;
    E.advance(g, T0 + 101 * H);
    check('tax is paid even below that amount', c.taxDebt < 1e5 && c.manager.tax >= 100 && g.cash > 0);
  }
  // Fleets.
  {
    const g = game(1e9), c = E.startCompany(g, 'taxi', null, T0); let t = T0;
    F.buy(g, c, 'corolla', 3, t); G.hire(c, t);
    const r = E.advance(g, t += 100 * H);
    check('worn-out cars are replaced the moment they stop', near(c.earned, 3 * F.model('taxi', 'corolla').incomeHr * 100) && F.wornCount(c, t) === 0 && F.free(c) === 2);
    check('…without "wore out" messages or goals', !r.events.some(e => /wore out/.test(e.text)) && r.managers[c.uid].did.replace === 6);
    G.set(c, { models: ['octavia', 'corolla'] }); E.advance(g, t += 1);
    const n = id => c.batches.reduce((a, b) => a + (b.model === id ? b.n : 0), 0);
    check('two ticked models are kept in balance', F.free(c) === 0 && n('octavia') === 2 && n('corolla') === 3 && c.capacity === 5);
    G.set(c, { models: ['octavia'], expand: true }); E.advance(g, t += 24 * 3 * H);
    check('expanding fills the new places with the chosen model', c.capacity > 300 && n('corolla') === 0 && n('octavia') >= c.capacity - 20);
    check('groups bought close together are joined', c.batches.length < 25 && F.used(c) <= c.capacity);
    E.advance(g, t += 24 * 4 * H);
    check('it stops at the biggest size', c.capacity === 500 && !c.expandUntil && F.used(c) === 500);
    g.cash = 0; g.keepCash = 1e12; E.advance(g, t += 60 * H);
    check('no cash: nothing is bought, and you are told', F.wornCount(c, t) > 0 && c.manager.short && Todo.list(g, t).some(x => x.kind === 'worn'));
  }
  // Construction: sell and build again.
  {
    const g = game(1e8), c = E.startCompany(g, 'construction', null, T0), C = E.mechanics.construction, b = D.construction.buildings[0];
    C.buildMany(g, c, b.id, 2, T0); G.hire(c, T0);
    E.advance(g, T0 + (b.hours * 3 + 0.01) * H);
    check('buildings are sold and started again', c.sold === 6 && c.builds.length === 2 && !c.builds.some(x => x.ready) && c.stock.builders === 2 * b.needs.builders);
    G.letGo(c); E.advance(g, T0 + b.hours * 5 * H);
    check('without a manager they wait for you again', c.sold === 6 && C.readyCount(c) === 2);
  }
  // Dealership: buys, repairs, sells, with a profit.
  {
    const g = game(1e8), c = E.startCompany(g, 'dealership', null, T0); c.seed = 3;
    G.hire(c, T0); E.advance(g, T0 + 100 * H);
    check('the dealership runs by itself and makes a profit', c.sold > 100 && c.profit > 0 && c.cars.length <= 10);
  }
  // IT, oil, airline, mining, chips, AI lab.
  {
    const g = game(1e14), I = E.mechanics.it, c = E.startCompany(g, 'it', null, T0); c.seats = 60; c.seed = 5;
    ['junior', 'middle', 'designer', 'lead', 'tester'].forEach(r => I.interview(g, c, r, 12));
    const p = D.it.projects.find(x => I.start(g, c, x.id, T0)); G.hire(c, T0);
    E.advance(g, T0 + 200 * H);
    check('finished projects are repeated', !!p && c.done > 5 && c.jobs.length === 1);
    const o = E.startCompany(g, 'oil', null, T0 + 200 * H); G.hire(o, T0 + 200 * H);
    const a = E.startCompany(g, 'airline', null, T0 + 200 * H), A = E.mechanics.airline; let t = T0 + 200 * H;
    a.licences = ['me']; a.planes.S = 50; A.launch(g, a, A.FLIGHTS.find(f => f.region === 'me').id, t); G.hire(a, t);
    const m = E.startCompany(g, 'mining', null, t); m.seed = 5; G.hire(m, t); G.set(m, { mineral: 'gold' });
    const ch = E.startCompany(g, 'chips', null, t); E.mechanics.chips.buyLine(g, ch); G.hire(ch, t);
    const ai = E.startCompany(g, 'ailab', null, t); G.hire(ai, t);
    const pw = E.startCompany(g, 'power', null, t); G.hire(pw, t);
    E.advance(g, t += 200 * H);
    check('contracts the wells can supply get signed', E.mechanics.oil.canSign(o) === false && (o.done > 0 || !E.mechanics.oil.meets));
    check('planes never miss their service', !A.grounded(a, t) && a.costsPaid > 0);
    check('crews keep digging gold', E.mechanics.mining.idle(m) <= 2 && m.opened >= 3 && m.crews.every(w => !w.mine || w.mine.mineral === 'gold'));
    check('every chip line has a chip', ch.lines.every(l => l.chip));
    check('AI training waits for its switch', ai.model === 0 && !ai.run);
    G.set(ai, { invest: true }); E.advance(g, t += 200 * H);
    check('…and then runs without a break', ai.model >= 2 && !!ai.run);
    check('businesses with only tax cost 3%', near(pw.manager.paid, pw.earned * 0.03) && !E.isFrozen(pw, t));
    check('nothing left to do for you', !Todo.list(g, t).some(x => ['taxlate', 'taxdue', 'mines', 'chips', 'train', 'worn'].includes(x.kind)));
    // Fast-forward moves the managers' clocks too.
    const z = copy(g); E.shiftTime(z, 5 * H);
    check('fast-forward moves the managers too', z.companies.every((x, i) => !x.manager || x.manager.since === g.companies[i].manager.since - 5 * H));
    // Checking in often or once gives the same result.
    const x1 = copy(g), x2 = copy(g);
    E.advance(x1, t + 48 * H); for (let k = 1; k <= 96; k++) E.advance(x2, t + k * H / 2);
    const worth = y => E.netWorth(y, t + 48 * H);
    check('one long absence = many short ones (within 1%)', Math.abs(worth(x1) / worth(x2) - 1) < 0.01);
  }
  // Growing: the "expand" switch for offices, dealerships, crews, lines, data centres.
  {
    const g = game(1e14), I = E.mechanics.it, c = E.startCompany(g, 'it', null, T0); let t = T0;
    I.interview(g, c, 'junior', c.seats); G.hire(c, t);
    E.advance(g, t += 2 * H);
    check('no extra desks until you switch it on', c.seats === D.it.seatsStart && !c.deskUntil);
    G.set(c, { expand: true }); const r = E.advance(g, t += 1);
    check('a full office gets more desks', !!c.deskUntil && r.managers[c.uid].did.desks > 0);
    const seats = c.seats; E.advance(g, t += 24 * H);
    check('…once, and then waits for you to fill them', c.seats > seats && !c.deskUntil && I.freeSeats(c) > 0);
    const d = E.startCompany(g, 'dealership', null, t), DL = E.mechanics.dealership; d.seed = 3;
    G.hire(d, t); G.set(d, { expand: true }); E.advance(g, t += 100 * H);
    check('a busy dealership grows its showroom', d.showLevel > 0 && d.sold > 100);
    check('…and its car lot', d.lotLevel > 0 && DL.lotSize(d) > D.dealership.lot.start);
    const m = E.startCompany(g, 'mining', null, t), MI = E.mechanics.mining; G.hire(m, t); G.set(m, { expand: true, mineral: 'gold' });
    E.advance(g, t += 100 * H);
    check('busy crews get more crews', m.crews.length > D.mining.startCrews && MI.idle(m) <= 1);
    const ch = E.startCompany(g, 'chips', null, t); G.hire(ch, t); G.set(ch, { expand: true }); E.advance(g, t += 1);
    check('chip lines are bought and given a chip', ch.lines.length > D.chips.startLines.length && ch.lines.every(l => l.chip));
    const ai = E.startCompany(g, 'ailab', null, t); G.hire(ai, t); G.set(ai, { expand: true });
    const r2 = E.advance(g, t += 200 * H);
    check('data centres are built one after another, quietly', ai.centres >= 2 && !r2.events.some(e => /data centre/.test(e.text)));
  }
  // Goals: a manager's work doesn't count, the money does.
  {
    const g = game(1e9), c = E.startCompany(g, 'taxi', null, T0); F.buy(g, c, 'corolla', 5, T0); G.hire(c, T0);
    g.goals = { list: ['vehicles', 'tax', 'earn3'].map(id => ({ id, need: 5, have: 0, paid: 0 })), until: T0 + 1000 * H, swapped: false, bonus: 0, last: [] };
    E.advance(g, T0 + 60 * H);
    check("a manager's work doesn't count towards goals", g.goals.list[0].have === 0 && g.goals.list[1].have === 0 && g.goals.list[2].have > 0);
    let seen = {};
    for (let k = 0; k < 200; k++) { g.goals.until = 0; Goals.update(g, T0 + 60 * H); g.goals.list.forEach(x => { seen[x.id] = 1; }); }
    check('you get no goals for jobs a manager does', !seen.vehicles && !seen.tax);
  }
  // An older save has no managers at all.
  { const g = game(1e6), c = E.startCompany(g, 'shop', 'local', T0); check('no manager until you hire one', !c.manager && E.cut(c) === 0 && !E.managed(c)); }
})();

/* ---- Daily goals ---- */
(() => {
  const GD = D.goals, copy = o => JSON.parse(JSON.stringify(o));
  const day = new Date(2026, 11, 17).getTime(), T8 = day + 8 * H;      // 08:00 on the phone's clock
  // A day with exactly these goals, so each test knows what it's counting.
  const set = (s, until, ...list) => { s.goals = { list: list.map(([id, need]) => ({ id, need, have: 0, paid: 0 })), until, swapped: false, bonus: 0, last: [] }; };
  const have = s => s.goals.list.map(g => g.have);

  // New games: nothing until a company earns.
  const n = E.newGame(T8);
  check('no goals before your first company', !Goals.update(n, T8).renewed && n.goals.list.length === 0);
  E.startCompany(n, 'shop', 'local', T8);
  check('first shop: three goals, one of each size', Goals.update(n, T8).renewed && n.goals.list.map(g => Goals.KINDS[g.id].size).join() === 'easy,medium,big');
  check('goals end at midnight', n.goals.until === new Date(2026, 11, 18).getTime());
  check('a whole day pays 200 Stars, 250 with the streak', GD.stars.easy + GD.stars.medium + GD.stars.big + GD.bonus === 200 && GD.streak.most === 50);

  // A big empire: many days of goals. Always doable, never two alike.
  const g = E.newGame(T8); g.cash = 1e13; g.slotsBought = D.slotPrices.length;
  const shop = E.startCompany(g, 'shop', 'local', T8), bank = E.startCompany(g, 'bank', null, T8);
  const taxi = E.startCompany(g, 'taxi', null, T8), con = E.startCompany(g, 'construction', null, T8);
  const deal = E.startCompany(g, 'dealership', null, T8), it = E.startCompany(g, 'it', null, T8);
  F.buy(g, taxi, 'corolla', 3, T8); RealEstate.buy(g, 'barbican', T8);
  const seen = {}; let alike = 0, again = 0, odd = 0, prev = [];
  for (let k = 0; k < 300; k++) {
    g.goals.until = 0; Goals.update(g, T8);
    const ids = g.goals.list.map(x => x.id), on = ids.map(id => Goals.KINDS[id].on);
    if (new Set(on).size < 3) alike++;
    if (ids.some(id => prev.includes(id))) again++;
    if (g.goals.list.some(x => !(x.need > 0) || x.have !== 0)) odd++;
    ids.forEach(id => { seen[id] = 1; }); prev = ids;
  }
  check('never two goals about the same thing, or with no target', alike === 0 && odd === 0);
  check('never the same goal two days running (when there is a choice)', again === 0);
  check('every size has several kinds', ['earn1', 'tax', 'share', 'upgrade', 'builds', 'cars', 'earn3', 'improve', 'open'].every(id => seen[id]));
  check('no goals you can\'t do (no car maker, no IT staff, no room for 5 taxis)', !seen.design && !seen.projects && !seen.vehicles && !seen.earn2);
  // Short on time or money.
  const late = Goals.options(g, 'big', day + 23 * H, day + 24 * H).find(x => x.id === 'earn3').need, early = Goals.options(g, 'big', T8, day + 24 * H).find(x => x.id === 'earn3').need;
  check('late in the day the earning goal is smaller', Math.abs(late / ((E.totalIncomePerHr(g, day + 23 * H) + E.portfolioIncome(g, day + 23 * H)) * 12 / 15) - 1) < 0.05);
  check('at 8 in the morning it is the full 12 hours', Math.abs(early / ((E.totalIncomePerHr(g, T8) + E.portfolioIncome(g, T8)) * 12) - 1) < 0.05);
  const poor = copy(g); poor.cash = 0; poor.props = []; poor.companies = poor.companies.filter(c => c.type === 'dealership');
  check('no goals you can\'t afford', !Goals.options(poor, 'medium', T8, day + 24 * H).length);
  g.boosts = [{ uid: 0, pct: 2, endsAt: T8 + 99 * H }];
  check('a boost doesn\'t make the goal harder', Goals.options(g, 'big', T8, day + 24 * H).find(x => x.id === 'earn3').need === early);
  g.boosts = [];

  // Everything that should count does.
  const END = day + 24 * H, MUCH = [['tax', 99], ['upgrade', 99], ['open', 99]];
  let t = T8 + H;
  set(g, END, ...MUCH); E.advance(g, t);
  L.upgrade(g, shop, t); E.mechanics.bank.upgrade(g, bank, t); const owed = g.companies.filter(c => c.taxDebt > 0).length;
  E.payAllTaxes(g, t); const fac = E.startCompany(g, 'factory', 'large', t), ship = E.startCompany(g, 'shipping', null, t);
  check('tax bills, upgrades and new companies count', owed >= 2 && have(g).join() === [owed, 2, 2].join());
  set(g, END, ['share', 99], ['vehicles', 99], ['improve', 99]);
  Shares.buy(g, 'quill', 10, t); F.buy(g, ship, 'transit', 4, t); RealEstate.startUp(g, 'barbican', RealEstate.todo(g.props[0])[0].id, t);
  ship.batches[0].endsAt = t; F.replaceAll(g, ship, t);
  taxi.batches[0].endsAt = t; F.replaceEverywhere(g, t);
  check('shares, vehicles (bought and replaced) and improvements count', have(g).join() === '1,11,1');
  set(g, END, ['tax', 99], ['builds', 99], ['open', 99]);
  con.builds.push({ id: D.construction.buildings[0].id, startAt: 0, endsAt: 1, ready: true }, { id: D.construction.buildings[0].id, startAt: 0, endsAt: 1, ready: true });
  E.mechanics.construction.sellAll(g, con, t);
  check('buildings sold count', have(g)[1] === 2);
  E.mechanics.dealership.market(deal, t); const car = E.mechanics.dealership.buy(g, deal, 0, t); E.mechanics.dealership.list(g, deal, car.id, t);
  set(g, END, ['earn1', 1e15], ['cars', 3], ['open', 9]);
  const sold = copy(g); E.advance(sold, t + H);
  check('a used car sold while away counts', have(sold)[1] === 1);
  check('earned money = income + sales + rent + dividends', near(have(sold)[0], sold.totalEarned - g.totalEarned + sold.rentEarned - g.rentEarned + sold.dividends - g.dividends));
  const bad = copy(sold); bad.goals.list[1].have = 3; bad.goals.list[0].need = 5; bad.goals.list[0].have = 5;
  E.did(bad, 'sale:dealership', 5, t + H);
  check('progress stops at the target', have(bad)[1] === 3);

  // Away over midnight: only what happened before it counts, to the cent,
  // and the goals change nothing about your money.
  const mid = t + 2.5 * H;
  const away = copy(g); set(away, mid, ['earn1', 1e15], ['cars', 3], ['open', 9]);
  const upTo = copy(away); E.advance(upTo, mid); E.advance(away, mid + 9 * H);
  const none = copy(g); none.goals = { list: [], until: 0, swapped: false, bonus: 0, last: [] }; E.advance(none, mid + 9 * H);
  check('money earned after midnight doesn\'t count', near(have(away)[0], have(upTo)[0]));
  check('goals never change income or tax', away.cash === none.cash && E.totalTaxDebt(away) === E.totalTaxDebt(none));

  // Paying.
  const p = copy(g); p.stars = p.starsEarned = 0; set(p, END, ['share', 1], ['upgrade', 1], ['open', 1]);
  E.did(p, 'share', 1, t);
  let r = Goals.update(p, t);
  check('a finished goal pays once', r.stars === 25 && p.stars === 25 && Goals.update(p, t).stars === 0 && p.stars === 25);
  check('a finished goal can\'t be swapped', !Goals.swap(p, 0, t));
  E.did(p, 'upgrade', 1, t); E.did(p, 'open', 1, t);
  r = Goals.update(p, END + H);                     // noticed the next morning
  check('finished yesterday: still paid in full, then new goals', r.stars === 175 && r.bonus && r.renewed && p.stars === 200 && p.starsEarned === 200 && p.goals.until === new Date(2026, 11, 19).getTime() && !p.goals.bonus);
  const dev = copy(g); dev.dev = true; dev.stars = 5; set(dev, END, ['share', 1], ['upgrade', 1], ['open', 1]); E.did(dev, 'share', 1, t); Goals.update(dev, t);
  check('developer mode ticks goals off but pays nothing', dev.goals.list[0].paid === t && dev.stars === 5);

  // Swapping: one a day, same size, nothing already on the list.
  const w = copy(g); set(w, END, ['tax', 3], ['upgrade', 1], ['open', 1]); w.goals.list[0].have = 1;
  const x = Goals.swap(w, 0, t);
  check('swap gives another goal of the same size', x && x.id !== 'tax' && Goals.KINDS[x.id].size === 'easy' && x.have === 0);
  check('only one swap a day', !Goals.swap(w, 1, t) && w.goals.list[1].id === 'upgrade');

  // Clocks.
  const back = copy(w); Goals.update(back, t - 48 * H);
  check('turning the clock back gives no new goals', back.goals.until === END && back.goals.list.map(y => y.id).join() === w.goals.list.map(y => y.id).join());
  E.shiftTime(w, H);
  check('fast-forward moves the deadline', w.goals.until === END - H);
})();

/* ---- Batch 9: Stars skip time, Empire boost, Invested / Paid back ---- */
(() => {
  const T = new Date(2026, 11, 18, 10).getTime();          // 10am, local time
  const ST = D.stars;

  // Empire boost: companies AND rent go up; all-business boost leaves rent alone.
  const g = E.newGame(T); g.cash = 1e12; g.stars = 1000;
  const shop = E.startCompany(g, 'shop', 'local', T);
  RealEstate.buy(g, 'barbican', T);
  const rent = E.portfolioIncome(g, T), inc = E.incomePerHr(shop, T, g);
  check('all-business boost does not raise rent', E.buyBoost(g, 0, 'g1', T) && near(E.portfolioIncome(g, T), rent));
  check('Empire boost costs 40 Stars for +60% 4h', E.buyBoost(g, -1, 'e1', T) && g.stars === 1000 - 15 - 40);
  check('Empire boost raises rent by 60%', near(E.portfolioIncome(g, T), rent * 1.6) && near(E.portfolioBase(g, T), rent));
  check('boosts stack on a company: +50% +60%', near(E.incomePerHr(shop, T, g), inc * 2.1));
  const r0 = g.rentEarned; E.advance(g, T + 4 * H);
  check('rent paid with the Empire boost for 4h', near(g.rentEarned - r0, rent * 1.6 * 4));
  check('unknown Empire tier refused', !E.buyBoost(g, -1, 'g1', T));

  // Skip time: costs, daily cap, goals keep real midnight.
  const k = E.newGame(T); k.stars = 1000;
  const tx = E.startCompany(k, 'shop', 'local', T);
  E.advance(k, T); Goals.update(k, T);
  const until = k.goals.until;
  check('skip +4h costs 50 Stars', E.skip(k, 4, T) && k.stars === 950);
  E.advance(k, T);
  check('skipped hours pay income', near(tx.earned, 7_200 * 4));
  check('goals still end at real midnight after a skip', k.goals.until === until);
  check('skipped income counts towards goals', k.goals.list.filter(x => Goals.KINDS[x.id].on === 'earn').every(x => x.have > 0));
  check('20 of 24 hours left today', E.skipLeft(k, T) === 20);
  E.skip(k, 12, T); E.advance(k, T);
  check('a third skip over the cap is refused', E.skipLeft(k, T) === 8 && !E.skip(k, 12, T) && E.skip(k, 4, T));
  check('the cap resets at midnight', E.skipLeft(k, until + 1) === 24);
  check('not a size on the list: refused', !E.skip(k, 2, until + 1));
  const dv = E.newGame(T); dv.dev = true; dv.stars = 1e5;
  check('developer game has no skip cap', E.skipLeft(dv, T) === Infinity);

  // Tax warning: a company whose deadline the skip would pass.
  const w = E.newGame(T); const ws = E.startCompany(w, 'shop', 'local', T);
  E.advance(w, T + 66 * H);
  check('no warning for a 1h skip 6h before the deadline', E.skipFreezes(w, 1, T + 66 * H).length === 0);
  check('warning for a 12h skip that passes it', E.skipFreezes(w, 12, T + 66 * H)[0] === ws);

  // Invested / Paid back.
  const v = E.newGame(T); v.cash = 1e9;
  const taxi = E.startCompany(v, 'taxi', null, T);
  F.buy(v, taxi, 'corolla', 5, T);
  const car = F.priceOf(v, F.model('taxi', 'corolla'));
  check('vehicles count as Invested', near(E.invested(taxi), taxi.invested + 5 * car));
  const nw = E.netWorth(v, T);
  taxi.earned = E.invested(taxi) / 2;
  check('Paid back = Earned / Invested', near(E.paidBack(taxi), 0.5) && near(E.netWorth(v, T), nw));
  const old = { ...taxi }; delete old.vehSpent;
  check('older saves: vehicles you own count', near(E.invested(old), taxi.invested + 5 * F.model('taxi', 'corolla').price));
})();

/* ---- Batch 10: Farm ---- */
(() => {
  const FA = E.mechanics.farm, K = D.farm, T0 = 1e12;
  const g = E.newGame(T0); g.cash = 1e9; let t = T0;
  const c = E.startCompany(g, 'farm', null, t); c.seed = 11;
  check('a farm costs $350K: 4 empty fields, earns only when it sells', near(1e9 - g.cash, 350e3) && c.fields.length === 4 && FA.emptyCount(c) === 4 && E.incomePerHr(c, t) === 0 && near(E.value(c, t), 350e3));
  let cash = g.cash;
  check('planting wheat costs its seeds', FA.plant(g, c, 0, 'wheat', t) && near(cash - g.cash, 36e3) && c.fields[0].ripeAt === t + 8 * H);
  check('a busy field can\'t be planted again', FA.plantBlocker(g, c, 0, 'lettuce') === 'busy' && !FA.plant(g, c, 0, 'lettuce', t));
  check('planting all the empty fields', FA.plantAll(g, c, 'lettuce', t) === 3 && FA.emptyCount(c) === 0);
  check('not ripe, no harvest', FA.harvest(g, c, 0, t + 7 * H) === '');
  let r = E.advance(g, t += 2 * H);
  check('ripe lettuce is announced once', r.events.length === 1 && /3 fields are ripe/.test(r.events[0].text) && E.advance(g, t += H).events.length === 0);
  E.advance(g, t += 100 * H);
  check('ripe crops wait (they never rot)', FA.ripeCount(c, t) === 4);
  check('harvesting all four fills 40 t of the silo', FA.harvestAll(g, c, t).n === 4 && FA.stored(c) === 40 && c.silo.lettuce === 30 && c.silo.wheat === 10 && FA.emptyCount(c) === 4);
  check('…and the farm remembers each field\'s crop', c.fields.map(f => f.last).join() === 'wheat,lettuce,lettuce,lettuce');
  check('the first harvest of each crop goes in the history, once', g.story.log.filter(x => x.k === 'crop').length === 2);
  // A full silo stops harvesting.
  FA.plantAll(g, c, 'lettuce', t); E.advance(g, t += 2 * H);
  const h = FA.harvestAll(g, c, t);
  check('a full silo stops the harvest (60 t)', h.n === 2 && h.full && FA.stored(c) === 60 && FA.ripeCount(c, t) === 2 && FA.harvest(g, c, 3, t) === 'full');
  // Prices.
  const ms = []; for (let k = 0; k < 300; k++) ms.push(FA.priceMult(c, 'wheat', c.createdAt + k * 4 * H));
  check('prices stay within ±40% and move every 4 hours', ms.every(m => m >= 0.6 && m <= 1.4) && Math.min(...ms) < 0.7 && Math.max(...ms) > 1.3 && FA.priceMult(c, 'wheat', c.createdAt + 1) === FA.priceMult(c, 'wheat', c.createdAt + 4 * H - 1));
  check('new prices come at 4-hour steps', FA.nextPriceAt(c, c.createdAt + H) === c.createdAt + 4 * H);
  cash = g.cash; const debt = c.taxDebt, price = FA.priceOf(c, 'lettuce', t);
  const got = FA.sell(g, c, 'lettuce', t);
  check('selling pays today\'s price, taxed like a sale', near(got, Math.round(50 * price)) && near(g.cash - cash, got) && near(c.taxDebt - debt, got * K.lumpTaxRate) && !c.silo.lettuce && c.sales === got);
  check('selling nothing pays nothing', FA.sell(g, c, 'grapes', t) === 0);
  // Upgrades.
  check('field 5 costs $100K', FA.nextFieldPrice(c) === 100e3 && FA.buyField(g, c) && c.fields.length === 5);
  while (FA.buyField(g, c));
  check('up to 12 fields', c.fields.length === 12 && FA.nextFieldPrice(c) === null);
  FA.buyIrrigation(g, c); FA.buyTractors(g, c); FA.buySilo(g, c);
  check('irrigation: wheat ripe in 6h40m; tractors: 12.5 t; silo 120 t', FA.growHours(c, 'wheat') === 8 / 1.2 && FA.yieldOf(c) === 12.5 && FA.siloCap(c) === 120);
  check('upgrades can\'t be bought twice', !FA.buyIrrigation(g, c) && !FA.buyTractors(g, c));
  while (FA.buySilo(g, c));
  check('the biggest silo holds 480 t', FA.siloCap(c) === 480 && FA.nextSiloPrice(c) === null);
  // Stars finish a field; fast-forward moves the fields.
  FA.plant(g, c, 5, 'grapes', t);
  g.stars = 1e4;
  check('a growing field can be finished with Stars', E.timers(c, t).some(x => x.key === 'field-5') && E.rush(g, c, 'field-5', t) > 0 && !!E.advance(g, t += 1) && FA.isRipe(c.fields[5], t));
  FA.plant(g, c, 6, 'grapes', t); const ripeAt = c.fields[6].ripeAt;
  E.shiftTime(g, 5 * H);
  check('fast-forward moves the fields\' clocks', c.fields[6].ripeAt === ripeAt - 5 * H);
  // To-do list and daily goals.
  const todo = Todo.list(g, t).find(x => x.kind === 'farm');
  check('the to-do list sees ripe and empty fields', todo && todo.ripe >= 1 && todo.empty >= 1);
  g.goals = { list: [{ id: 'harvest', need: 2, have: 0, paid: 0 }], until: t + 99 * H, swapped: false, bonus: 0, last: [] };
  FA.harvestAll(g, c, t);
  check('harvesting counts for the daily goal', g.goals.list[0].have >= 1);
})();

/* ---- Batch 10: Farm manager ---- */
(() => {
  const FA = E.mechanics.farm, T0 = 1e12, g = E.newGame(T0); g.cash = 1e9; let t = T0;
  const c = E.startCompany(g, 'farm', null, t); c.seed = 4;
  FA.plantAll(g, c, 'wheat', t); Managers.hire(c, t);
  E.advance(g, t += 24 * 4 * H);
  check('a manager harvests and replants the same crop', c.harvested >= 40 && c.fields.every(f => f.crop === 'wheat'));
  check('…and sells only above the usual price', c.sales > 0 && Object.keys(c.silo).every(id => id === 'wheat'));
  // Only a full silo (prices below usual for a while) needs you.
  check('nothing to do for you while it works, unless the silo is full', Todo.list(g, t).filter(x => x.kind === 'farm').every(x => x.full));
})();

/* ---- Batch 10: Food giant ---- */
(() => {
  const FG = E.mechanics.foodgiant, K = D.foodgiant, m = Mergers.byId('foodgiant'), T0 = 1e12;
  const g = E.newGame(T0); g.cash = 1e12; g.slotsBought = 10; let t = T0;
  const farm = E.startCompany(g, 'farm', null, t), shop = E.startCompany(g, 'shop', 'large', t), ship = E.startCompany(g, 'shipping', null, t);
  shop.level = 10; ship.capacity = 20; F.buy(g, ship, 'transit', 20, t);
  check('a farm with 4 fields is not enough', Mergers.progress(g, m, t)[0].ok === false && Mergers.progress(g, m, t)[0].have === 4);
  E.mechanics.farm.buyField(g, farm); E.mechanics.farm.buyField(g, farm);
  check('6 fields, a level-10 shop and 20 trucks are', Mergers.ready(g, m, t));
  const was = [farm, shop, ship].reduce((a, c) => a + E.incomePerHr(c, t), 0);
  const c = Mergers.merge(g, 'foodgiant', t); c.seed = 9;
  check('merging opens a Food giant that earns more than it replaced', c && c.name === 'Food giant A' && g.companies.length === 1 && E.incomePerHr(c, t) === 8e6 && was < 2e6);
  check('…and gives the perk: shops earn 10% more', !!g.perks.foodgiant && (() => { const x = E.startCompany(g, 'shop', 'local', t); const v = E.incomePerHr(x, t, g); E.closeCompany(g, x.uid, t); return near(v, 7200 * 1.1); })());
  // Brands and tags.
  check('tags come from the choices', FG.tagsOf({ cat: 'cereal', quality: 'finest', price: 'high' }).join() === 'healthy,premium'
    && FG.tagsOf({ cat: 'snacks', quality: 'basic', price: 'low' }).join() === 'treats,budget' && FG.tagsOf({ cat: 'frozen', quality: 'good', price: 'low' }).join() === 'budget');
  let cash = g.cash;
  const a = FG.launchBrand(g, c, { name: ' <i>Yum</i> ', cat: 'snacks', quality: 'good', price: 'fair' }, t);
  check('a good snack brand costs $6M; names lose HTML', a && near(cash - g.cash, 6e6) && a.name === 'iYum/i');
  const b = FG.launchBrand(g, c, { name: '', cat: 'baby', quality: 'finest', price: 'high' }, t);
  check('no name? one is suggested', b.name === 'Little Spoon' && near(FG.powerOf(b), 1.25 * 1.1));
  check('a brand launch goes in the history', g.story.log.filter(x => x.k === 'brand').length === 2);
  // Shelves.
  FG.place(c, 'home', 1, a.id);
  const w = FG.want(c, 'home', t), fit = FG.fits(a, w) ? 1.5 : 1;
  check('a brand on the middle shelf earns $1M/hr × its power', near(E.incomePerHr(c, t), 8e6 + 1e6 * fit));
  FG.place(c, 'home', 0, a.id);
  check('moving it to eye level doubles that', near(E.incomePerHr(c, t), 8e6 + 2e6 * fit) && c.regions[0].spots.join() === `${a.id},0,0`);
  FG.place(c, 'home', 1, b.id); FG.place(c, 'home', 0, b.id);
  check('placing a brand that\'s already there swaps them', c.regions[0].spots.join() === `${b.id},${a.id},0`);
  // What shoppers want: changes every 8 hours, repeatable.
  const ws = []; for (let k = 0; k < 400; k++) ws.push(FG.want(c, 'north', c.createdAt + k * 8 * H));
  check('shoppers want each tag about equally often', K.tags.every(x => Math.abs(ws.filter(y => y === x.id).length / 100 - 1) < 0.3));
  check('…the same all through 8 hours', FG.want(c, 'home', c.createdAt + 1) === FG.want(c, 'home', c.createdAt + 8 * H - 1) && FG.nextWantAt(c, c.createdAt + H) === c.createdAt + 8 * H);
  // Snacks at eye level while shoppers want healthy food: the baby food should go up.
  FG.place(c, 'home', 0, a.id);
  let k = 0; while (FG.want(c, 'home', c.createdAt + k * 8 * H) !== 'healthy') k++;
  const tt = c.createdAt + k * 8 * H;
  check('when shoppers want healthy food, the baby food should go up', FG.canImprove(c, tt) && FG.arrange(c, 'home', tt) && c.regions[0].spots[0] === b.id && !FG.canImprove(c, tt));
  // Regions.
  check('a new region costs its fee and takes hours', FG.enter(g, c, 'north', t) && c.entering.until === t + 4 * H && FG.enterBlocker(g, c, 'south') === 'busy');
  E.advance(g, t += 4 * H);
  check('then its shelves are yours', c.regions.length === 2 && !c.entering && c.regionSpent === 30e6);
  check('the listing can be finished with Stars', FG.enter(g, c, 'south', t) && E.timers(c, t).length === 1);
  const at = c.entering.until; E.shiftTime(g, 2 * H);
  check('fast-forward moves the listing clock', c.entering.until === at - 2 * H);
  // To-do list and goals.
  FG.place(c, 'north', 2, a.id); t = g.lastTick;
  check('the to-do list sees brands in the wrong spots', Todo.list(g, t).some(x => x.kind === 'shelf'));
  g.goals = { list: [{ id: 'brand', need: 1, have: 0, paid: 0 }], until: t + 99 * H, swapped: false, bonus: 0, last: [] };
  FG.launchBrand(g, c, { cat: 'drinks', quality: 'basic', price: 'low' }, t);
  check('launching a brand counts for the daily goal', g.goals.list[0].have === 1);
  while (FG.launchBrand(g, c, { cat: 'frozen', quality: 'basic', price: 'low' }, t));
  check('8 brands at most', c.brands.length === 8 && FG.brandBlocker(g, c, { cat: 'frozen', quality: 'basic', price: 'low' }) === 'full');
  // Manager: sorts every shelf, and (with the switch) enters the next regions.
  Managers.hire(c, t); Managers.set(c, { expand: true });
  E.advance(g, t += 30 * 24 * H);
  check('a manager keeps every shelf in the best order', c.regions.every(x => !FG.canImprove(c, t) && x.spots.every(Boolean)));
  check('…and gets listed everywhere', c.regions.length === K.regions.length);
})();

/* ---- Batch 17: Food giant fixes ---- */
(() => {
  const FG = E.mechanics.foodgiant, T0 = 1e12;
  const g = E.newGame(T0); g.cash = 1e12; g.slotsBought = 10; const t = T0;
  const c = E.startCompany(g, 'foodgiant', null, t);
  const same = ['snacks', 'drinks', 'frozen', 'cereal', 'baby'].map(k => ({ cat: k, quality: 'finest', price: 'high' }));
  check('every category has the same power and launch cost', same.every(d => near(FG.powerOf(d), 1.25 * 1.1) && near(FG.brandCost(d), 6e6 * 1.8)));
  const a = FG.launchBrand(g, c, { name: 'A', cat: 'baby', quality: 'finest', price: 'high' }, t);
  const b = FG.launchBrand(g, c, { name: 'B', cat: 'drinks', quality: 'good', price: 'fair' }, t);
  c.regions.push({ id: 'north', spots: [0, 0, 0] });
  FG.place(c, 'home', 0, a.id); FG.place(c, 'home', 1, b.id); FG.place(c, 'north', 2, a.id);
  const cash = g.cash, spent = c.brandSpent, inv = c.invested;
  const got = FG.discontinue(g, c, a.id, t);
  check('discontinuing gives 25% of the launch cost back', near(got, 6e6 * 1.8 * 0.25) && near(g.cash - cash, got) && near(spent - c.brandSpent, got) && near(inv - c.invested, got));
  check('…takes it off every shelf and frees its slot', c.regions[0].spots.join() === `0,${b.id},0` && c.regions[1].spots.join() === '0,0,0' && c.brands.length === 1 && !FG.brand(c, a.id));
  check('…goes in the history, and an unknown brand gives nothing', g.story.log.some(x => x.k === 'dropbrand' && x.name === 'A') && FG.discontinue(g, c, 999, t) === 0);
  check('the name can be used again', FG.suggestName(c, 'baby') === 'Little Spoon' && FG.launchBrand(g, c, { name: 'A', cat: 'baby', quality: 'good', price: 'fair' }, t).name === 'A');
  check('a brand from an old save earns with the new power', near(FG.powerOf({ cat: 'baby', quality: 'good', price: 'fair' }), 1));
})();

/* ---- Batch 10: goals, and long absences ---- */
(() => {
  const copy = o => JSON.parse(JSON.stringify(o)), T = new Date(2026, 11, 18, 8).getTime();
  const g = E.newGame(T); g.cash = 1e12; g.slotsBought = 12;
  const fa = E.startCompany(g, 'farm', null, T), fg = E.startCompany(g, 'foodgiant', null, T); fa.seed = 2; fg.seed = 3;
  for (let k = 0, seen = {}; k < 400; k++) {
    g.goals.until = 0; Goals.update(g, T); g.goals.list.forEach(x => { seen[x.id] = 1; });
    if (k === 399) check('Farm and Food giant bring their own daily goals', seen.harvest && seen.brand);
  }
  E.mechanics.farm.plantAll(g, fa, 'potatoes', T); Managers.hire(fa, T);
  const b = E.mechanics.foodgiant.launchBrand(g, fg, { cat: 'cereal', quality: 'good', price: 'low' }, T);
  E.mechanics.foodgiant.launchBrand(g, fg, { cat: 'snacks', quality: 'finest', price: 'high' }, T);
  E.mechanics.foodgiant.place(fg, 'home', 0, b.id); Managers.hire(fg, T); Managers.set(fg, { expand: true });
  const long = copy(g), many = copy(g);
  E.advance(long, T + 60 * H); for (let h = 1; h <= 60; h++) E.advance(many, T + h * H);
  check('60 hours away = checking in every hour (farm and food giant, with managers)', long.companies.every((c, i) => near(c.earned, many.companies[i].earned)) && near(long.cash, many.cash));
})();

/* ---- Pacing: a simple robot that checks in every 30 min while awake ---- */
function robot(hoursToRun) {
  let st = E.newGame(0), now = 0, marks = {};
  const goals = [[1e5, '$100K'], [1e6, '$1M'], [1e7, '$10M']];
  while (now < hoursToRun * H) {
    const awake = (now / H) % 24 < 16;
    now += awake ? 0.5 * H : 8 * H;
    E.advance(st, now);
    E.payAllTaxes(st, now);
    // Spend: replace worn cars, upgrade, fill fleets, buy companies/slots.
    for (let spent = true; spent;) {
      spent = false;
      for (const c of st.companies) {
        if (c.batches) {
          if (F.replaceAll(st, c, now)) spent = true;
          const best = c.type === 'taxi' ? 'corolla' : 'transit';
          const n = F.maxBuyable(st, c, best);
          if (n > 0 && F.buy(st, c, best, n, now)) spent = true;
          if (F.free(c) === 0 && F.expand(st, c, 0, now)) spent = true;
        } else if (L.upgrade(st, c, now)) spent = true;
      }
      const wishes = [['shop', 'local'], ['taxi'], ['shipping'], ['shop', 'small'], ['factory', 'small'], ['shop', 'large'], ['factory', 'large']];
      for (const [ty, v] of wishes) {
        if (!st.companies.some(c => c.type === ty && (!v || c.variant === v)) && E.startCompany(st, ty, v, now)) spent = true;
      }
      if (E.slotsFree(st) === 0 && st.cash > 3 * (E.nextSlotPrice(st) || Infinity) && E.buySlot(st)) spent = true;
    }
    const nw = E.netWorth(st, now);
    for (const [g, label] of goals) if (!marks[label] && nw >= g) marks[label] = (now / H).toFixed(1) + 'h';
  }
  say('Robot reached: ' + JSON.stringify(marks) + '  companies: ' + st.companies.length +
      '  income/hr: $' + Math.round(E.totalIncomePerHr(st, now)).toLocaleString());
}
robot(72);

/* ---- Batch 11: world events (loaded after the robot, so pacing is untouched) ---- */
if (typeof require === 'undefined') load('js/events.js'); else global.Events = require('../js/events.js');
{
  const t0 = Date.UTC(2026, 11, 1), mk = () => { const s = E.newGame(t0); s.sharesSeed = 12345; return s; };
  const ownAll = s => { s.cash = 1e15; for (const ty of ['oil', 'shop', 'airline']) E.startCompany(s, ty, undefined, t0); s.shares = { quill: { n: 1, paid: 0, gain: 0, at: t0 } }; };
  const run = (s, days) => { const out = []; for (let h = 0; h <= days * 24; h++) { E.advance(s, t0 + h * H); } return s; };
  // 1. nothing owned: no events
  { const s = mk(); s.companies = []; E.advance(s, t0 + 20 * 24 * H); check('no business, no events', s.events.list.length === 0); }
  // 2. only events that help what you own, no overlaps, 24-48h long, 3 days apart
  { const s = mk(); ownAll(s); s.cash = 1e15; E.advance(s, t0 + 60 * 24 * H);
    const l = s.events.list, ids = ['oil', 'travel', 'shopping', 'dividend'];
    check('events happen (about every 3 days)', l.length >= 4);
    check('only helpful events', l.every(x => ids.includes(x.id)));
    check('24-48h long, no overlap', l.every((x, i) => (x.to - x.from) / H >= 24 && (x.to - x.from) / H <= 48 && (!i || l[i - 1].to <= x.from)));
  }
  // 3. same events whether checked every hour or after one long gap
  { const a = mk(), b = mk(); ownAll(a); ownAll(b);
    run(a, 20); E.advance(b, t0 + 20 * 24 * H);
    check('same events after a long gap', JSON.stringify(a.events.list) === JSON.stringify(b.events.list));
    check('same income after a long gap', Math.abs(a.cash - b.cash) / a.cash < 1e-9); }
  // 4. the bonus counts: a company earns more while its event runs
  { const s = mk(); ownAll(s); E.advance(s, t0 + 30 * 24 * H);
    const x = s.events.list.find(y => y.id === 'oil' || y.id === 'shopping' || y.id === 'travel');
    const mid = x.from + 1 * H, c = s.companies.find(y => Events.byId(x.id).bonus[y.type]);
    check('event raises income only while it runs', Events.pct(s, c, mid) > 0 && Events.pct(s, c, x.to + H) === 0 && Events.pct(s, c, x.from - H) === 0);
    check('event bonus is in boostFor', Math.abs(E.boostFor(s, c, mid) - Events.pct(s, c, mid)) < 1e-12); }
  // 5. history gets one line per event that began
  { const s = mk(); ownAll(s); E.advance(s, t0 + 30 * 24 * H);
    const began = s.events.list.filter(x => x.from <= s.lastTick).length;
    check('history logs events', s.story.log.filter(x => x.k === 'event').length >= Math.min(began, 6) - 0); }
  // 6. fast-forward moves events too
  { const s = mk(); ownAll(s); E.advance(s, t0 + 10 * 24 * H); const f = s.events.list[0].from; E.shiftTime(s, 5 * H); check('shiftTime moves events', s.events.list[0].from === f - 5 * H); }
}

{ // car lot: the market size is an upgrade (6 → 10 → 20 → 40 → 100)
  const T0 = 1e12, g = E.newGame(T0); g.cash = 1e9;
  const c = E.startCompany(g, 'dealership', null, T0), DL = E.mechanics.dealership; let t = T0;
  check('car lot starts at 6 offers', DL.market(c, t).length === 6);
  check('car lot upgrade is paid for', DL.upgrade(g, c, 'lot', t) && g.cash < 1e9 && !DL.upgrade(g, c, 'lot', t));
  E.advance(g, t += 51 * 60000);
  check('car lot now offers 10 and a fresh set', c.lotLevel === 1 && DL.market(c, t).length === 10);
  for (let i = 0; i < 3; i++) { DL.upgrade(g, c, 'lot', t); E.advance(g, t += 51 * 60000); }
  check('fully expanded car lot offers 100', DL.lotSize(c) === 100 && DL.market(c, t).length === 100 && !DL.nextUpgrade(c, 'lot'));
}

/* ---- Batch 16: more Stars a day ---- */
{ // Check-in streak: 20, 25 … 50 a day; a missed day drops it back 2 days.
  const T = new Date(2026, 11, 21, 9).getTime(), DAY = 24 * H;
  const s = E.newGame(T); s.stars = 0;
  let x = Goals.extras(s, T);
  check('streak: first look pays 20 (day 1)', x.streak === 20 && x.day === 1 && s.stars === 20);
  check('streak: only once a day', Goals.extras(s, T + 5 * H).streak === 0);
  const pays = []; for (let d = 1; d <= 8; d++) pays.push(Goals.extras(s, T + d * DAY).streak);
  check('streak: 25, 30 … then 50 a day', pays.join() === '25,30,35,40,45,50,50,50');
  x = Goals.extras(s, T + 10 * DAY);              // day 9 done, then one day missed
  check('streak: a missed day drops it back 2 days (from day 7 at most)', x.day === 5 && x.streak === 40);
  x = Goals.extras(s, T + 20 * DAY);
  check('streak: never below day 1', x.day === 1 && x.streak === 20);
  const dv = E.newGame(T); dv.dev = true; dv.stars = 7; Goals.extras(dv, T);
  check('streak: pays nothing in developer mode', dv.stars === 7);
}
{ // Weekly challenge.
  const copy = o => JSON.parse(JSON.stringify(o));
  const MON = new Date(2026, 11, 21).getTime(), T = MON + 9 * H, NEXT = new Date(2026, 11, 28).getTime();
  check('weekly: runs to next Monday 00:00', new Date(MON).getDay() === 1 && Goals.monday(T) === NEXT && Goals.monday(MON) === NEXT && Goals.monday(NEXT - H) === NEXT);
  const s = E.newGame(T); s.cash = 1e9; E.startCompany(s, 'shop', 'local', T);
  const a = Goals.renewWeek(copy(s), T).id;
  check('weekly: same save and week, same challenge', Goals.renewWeek(copy(s), T + 30 * H).id === a);
  const seen = {}; for (let k = 0; k < 40; k++) seen[Goals.renewWeek(copy(s), T + k * 7 * 24 * H).id] = 1;
  check('weekly: every kind comes up', Object.keys(Goals.WEEKLY).every(id => seen[id]));
  check('weekly: a week that starts late has a smaller target', Goals.renewWeek(copy(s), NEXT - 30 * H).need < Goals.renewWeek(copy(s), T).need);
  const fresh = E.newGame(T); Goals.extras(fresh, T);
  check('weekly: a new save gets one at once', !!Goals.WEEKLY[fresh.week.id] && fresh.week.until === NEXT);

  s.stars = 1000; s.streak.until = Infinity;
  s.week = { id: 'wboost', need: 3, have: 0, paid: 0, until: NEXT };
  E.buyBoost(s, 0, 'g1', T); E.skip(s, 1, T);
  check('weekly: boosts and skips count', s.week.have === 2);
  E.buyBoost(s, -1, 'e1', T); s.stars = s.starsEarned = 0;
  const r = Goals.extras(s, T + H);
  check('weekly: done pays 150 once', r.week === 150 && s.stars === 150 && Goals.extras(s, T + 2 * H).week === 0);

  s.week = { id: 'wgoals', need: 15, have: 0, paid: 0, until: NEXT };
  s.goals = { list: ['share', 'upgrade', 'open'].map(id => ({ id, need: 1, have: 1, paid: 0 })), until: Goals.midnight(T), swapped: false, bonus: 0, last: [] };
  Goals.update(s, T + H);
  check('weekly: each daily goal finished counts', s.week.have === 3);

  const w = copy(s); w.goals.list = []; w.week = { id: 'wearn', need: 1e18, have: 0, paid: 0, until: T + 20 * H };
  const upTo = copy(w); E.advance(upTo, T + 20 * H); E.advance(w, T + 40 * H);
  check('weekly: money earned counts, until the week ends', w.week.have > 0 && near(w.week.have, upTo.week.have));
}
{ // World event goal: 8 hours of the boosted income, 40 Stars.
  const t0 = Date.UTC(2026, 11, 1), s = E.newGame(t0); s.sharesSeed = 12345; s.cash = 1e12;
  E.startCompany(s, 'shop', 'local', t0); s.streak.until = Infinity;
  let t = t0;
  // Wait for the heads-up of an event that hasn't started yet.
  while (!s.events.list.some(x => x.from > t) && t < t0 + 20 * 24 * H) E.advance(s, t += H);
  const ev = s.events.list.find(x => x.from > t);
  Goals.eventGoal(s, t);                           // the next look (a tick later in the game)
  const g = s.eventGoals.find(x => x.from === ev.from);
  const shopHr = E.incomePerHr(s.companies[0], t) * (1 + Events.byId(ev.id).bonus.shop);
  check('event goal: made at the heads-up, 8 hours of the boosted income', g && g.have === 0 && g.need > 0 && Math.abs(g.need / (shopHr * 8) - 1) < 0.06);
  g.need = 1e18;                                   // so nothing stops the count
  const boosted = () => s.companies.filter(c => Events.byId(ev.id).bonus[c.type]).reduce((a, c) => a + c.earned, 0);
  E.advance(s, ev.from); const e0 = boosted();
  check('event goal: nothing counts before the event', g.have === 0);
  E.did(s, 'earn', 1e6, ev.from + H, { type: 'oil' });
  check('event goal: other businesses don\'t count', g.have === 0);
  E.advance(s, ev.to); const e1 = boosted();
  E.advance(s, ev.to + 10 * H);
  check('event goal: money from the boosted business counts, during the event only', g.have > 0 && near(g.have, e1 - e0));
  g.need = g.have; s.stars = 0;
  const r = Goals.extras(s, ev.to + 10 * H);
  check('event goal: done pays 40 once', r.event === 40 && s.stars === 40 && Goals.extras(s, ev.to + 11 * H).event === 0);
  const f = g.from; E.shiftTime(s, 5 * H, true);
  check('event goal: moves with a Stars skip', g.from === f - 5 * H);
}
{ // Endless milestones: net worth every ×10 (50 Stars), counts every ×2 (25).
  const T = 1e12, s = E.newGame(T); s.cash = 1e14 + 0.5;
  const nw = D.stars.milestones.find(m => m.id === 'networth'), fixed = nw.steps.reduce((a, x) => a + x[1], 0);
  E.checkMilestones(s, T);
  check('endless: a save already past the end gets no heap of Stars', s.stars === fixed && 'networth:9' in s.milestones);
  s.cash = 1e15 + 1;
  const got = E.checkMilestones(s, T);
  check('endless: the next ×10 of net worth pays 50', got.length === 1 && got[0].goal === 1e15 && got[0].stars === 50 && s.stars === fixed + 50);
  check('endless: screen shows the next one', E.milestoneProgress(s, nw, T).next[0] === 1e16);
  s.taxPayments = 400;
  const tx = E.checkMilestones(s, T);
  check('endless: tax bills ×2 after 200 pays 25 (and the fixed ones as usual)', tx.some(x => x.goal === 400 && x.stars === 25));
  s.mergersDone = 10;
  E.checkMilestones(s, T);
  check('endless: ladders with an end stay finished', E.milestoneProgress(s, D.stars.milestones.find(m => m.id === 'mergers'), T).next === null);
}

{ // Batch 18: daily copies, damaged saves, a full phone (js/save.js).
  // A pretend localStorage: `room` = how many characters fit in it.
  const m = new Map(), KEY = 'trillionaire-beta-save-v2';
  let room = Infinity;
  const size = () => [...m].reduce((a, [k, v]) => a + k.length + v.length, 0);
  globalThis.localStorage = {
    get length() { return m.size; }, key: i => [...m.keys()][i],
    getItem: k => (m.has(k) ? m.get(k) : null), removeItem: k => { m.delete(k); },
    setItem(k, v) {
      const was = m.has(k) ? k.length + m.get(k).length : 0;
      if (size() - was + k.length + v.length > room) throw new Error('QuotaExceededError');
      m.set(k, v);
    },
  };
  // Noon on the d-th of March 2027, in this computer's own time zone.
  const at = (d, h = 12) => new Date(2027, 2, d, h).getTime();
  const s = E.newGame(at(1)); s.lastTick = at(1);

  Save.write({ ...s, dev: true }, at(1));
  check('copies: developer mode never makes one', Save.copies().length === 0 && !Save.keepBefore({ ...s, dev: true }) && !Save.before());
  s.cash = 111; Save.write(s, at(1));
  s.cash = 222; Save.write(s, at(1, 20));
  check('copies: one a day, from the first save', Save.copies().length === 1 && Save.openCopy('2027-03-01').cash === 111);
  check('copies: the save itself is the latest', Save.load(false).cash === 222);
  for (let d = 2; d <= 9; d++) { s.cash = d * 1000; Save.write(s, at(d)); }
  const list = Save.copies();
  check('copies: newest 7 kept, newest first', list.length === 7 && list[0].id === '2027-03-09' && list[6].id === '2027-03-03');
  check('copies: summary has date, net worth, companies', list[0].at === at(9) && near(list[0].worth, 9000) && list[0].companies === 0);
  check('copies: not inside the save', !m.get(KEY).includes('trillionaire-beta-copy'));
  s.cash = 5; Save.keepBefore(s, at(9)); s.cash = 6; Save.keepBefore(s, at(9));
  check('before restore: only the latest, not one of the 7', Save.before() && Save.openCopy('before').cash === 6 && Save.copies().length === 7);

  // Damaged saves, copies and files.
  check('a good save is not called broken', !Save.broken());
  m.set(KEY, m.get(KEY).slice(0, 200));
  check('damaged save: noticed, not loaded', Save.broken() && Save.load(false) === null);
  m.set('trillionaire-beta-copy-2027-03-09', m.get('trillionaire-beta-copy-2027-03-09').slice(0, 200));
  check('damaged copy: skipped for the newest good one', Save.openCopy('2027-03-09') === null && Save.newestGood().copy.id === '2027-03-08' && Save.newestGood().game.cash === 8000);
  m.delete(KEY);
  check('no save at all is not a broken save', !Save.broken());
  const file = JSON.stringify(s), f = Save.readFile(file);
  check('backup file: reads back with net worth and date', f && f.game.cash === 6 && near(f.worth, 6) && f.at === at(1));
  check('backup file: damaged or wrong ones refused', [file.slice(0, -40), '', 'hello', '[]', '{}', 'null', JSON.stringify({ ...s, version: 1 }), JSON.stringify({ ...s, cash: null }), JSON.stringify({ ...s, companies: [null] })].every(x => Save.readFile(x) === null));
  check('backup file: named after the day', Save.fileName(at(9)) === 'trillionaire-beta-2027-03-09.json');

  // A full phone.
  s.cash = 7; Save.write(s, at(9, 13));
  const n = Save.copies().length, old = Save.copies()[n - 1].id;
  room = size(); s.pad = 'x'.repeat(50);
  check('full: oldest copy makes room for the save', Save.write(s, at(9, 14)) && Save.load(false).cash === 7 && Save.load(false).pad && Save.copies().length === n - 1 && Save.copies().every(c => c.id !== old));
  s.pad = 'x'.repeat(1e6);
  const kept = Save.copies().length;
  check('full: still no room = reported, old save and copies stay', Save.write(s, at(9, 15)) === false && Save.load(false).pad.length === 50 && Save.copies().length === kept);
  s.pad = 'x'.repeat(50); room = size() + 100;
  check('full: a daily copy that does not fit is skipped, the save works', Save.write(s, at(10)) && Save.copies().every(c => c.id !== '2027-03-10') && Save.copies().length === kept);
  room = Infinity;
  const real = localStorage.setItem, had = Save.copies().length;
  localStorage.setItem = () => { throw new Error('blocked'); };
  check('blocked storage: reported, and no copies are lost', [1, 2, 3].every(() => Save.write(s, at(10)) === false) && Save.copies().length === had);
  localStorage.setItem = real;

  // The weekly reminder.
  const g = E.newGame(at(1));
  check('reminder: a week after the game began', !Save.remind(g, at(8) - 2 * H) && Save.remind(g, at(8) + 2 * H));
  check('reminder: never in developer mode', !Save.remind({ ...g, dev: true }, at(20)));
  Save.later(at(9));
  check('reminder: Later hides it for 24 hours', !Save.remind(g, at(9) + 23 * H) && Save.remind(g, at(9) + 24 * H));
  Save.backedUp(at(11));
  check('reminder: a backup resets it for a week', !Save.remind(g, at(11) + 167 * H) && Save.remind(g, at(11) + 168 * H));
}

/* ---- Newer features: each has its own file in tools/tests/ ----
   They can use everything above (check, near, E, D, H). Add the name here. */
const TEST_FILES = ['cars', 'office', 'managers', 'themepark', 'hospital', 'tvnet', 'telecom', 'pharma', 'mediagroup', 'resort', 'legacy', 'takeovers', 'today', 'restaurant', 'suppliers', 'insurance', 'payments', 'railway', 'delivery', 'robots', 'paths', 'orders', 'rival', 'board', 'polish', 'slots', 'expansion', 'themes', 'execs', 'launches', 'checkins', 'megastore', 'robotaxi', 'vanity', 'fairer'];   // e.g. 'football' = tools/tests/football.js
for (const name of TEST_FILES) {
  const file = `tools/tests/${name}.js`;
  if (typeof require === 'undefined') load(file);
  else eval(require('fs').readFileSync(file, 'utf8'));
}

/* ---- The big systems (loans, reports, research…): loaded last, see tools/systems.js ---- */
load('tools/systems.js');
const SYSTEM_TESTS = ['loans', 'reports', 'chains', 'research', 'disasters', 'reputation', 'government', 'abroad'];
for (const name of SYSTEM_TESTS) load(`tools/tests/${name}.js`);

say(fails ? `\n${fails} FAILED (${passes} passed)` : `\nAll checks passed (${passes})`);
