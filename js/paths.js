/* =====================================================================
   paths.js — RULES FOR THE TWO PATHS
   ---------------------------------------------------------------------
   Once a company is fully built you may choose a path for it: Luxury
   (earns more, tax due sooner) or Easy (earns a little more, tax due
   later, cheaper manager). It's free and can't be changed. Not for
   merged companies. The numbers are in data/paths.js.

   The company stores  path  'luxury' | 'easy'  (nothing = none chosen).
   The path goes when the company is used up in a merger.
   economy.js (perkIncome, taxHours) and managers.js (share) read it
   with Economy.path(c).
   ===================================================================== */

const Paths = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const D = E.D, K = D.paths, M = E.mechanics, HOUR = E.HOUR;

  const step = (label, have, need, ok = have >= need) => ({ label, have, need, ok });
  // Bigger places are sold in packs: full once no pack fits any more.
  const noPack = (packs, now, max) => !packs.some(p => E.packFits(p, now, max));

  /* What "fully built" means for each kind of business: a list of things
     that must all be done. A new business needs a line here. */
  const FULL = {
    shop:     c => [step('Level', c.level, M.leveled.variant(c).maxLevel)],
    factory:  c => [step('Stage', c.level, M.leveled.variant(c).maxLevel)],
    taxi:     c => [step('Parking places', c.capacity, D.fleet.taxi.maxCapacity, noPack(D.fleet.taxi.packs, c.capacity, D.fleet.taxi.maxCapacity))],
    shipping: c => [step('Parking places', c.capacity, D.fleet.shipping.maxCapacity, noPack(D.fleet.shipping.packs, c.capacity, D.fleet.shipping.maxCapacity))],
    restaurant: c => [step('Branches', c.open, D.restaurant.branches.length)],
    farm: c => [step('Fields', c.fields.length, D.farm.startFields + D.farm.fieldPrices.length), step('Silo upgrades', c.siloLevel, D.farm.siloPrices.length),
      step('Irrigation and tractors', (c.irrigation ? 1 : 0) + (c.tractors ? 1 : 0), 2)],
    construction: c => { const list = D.construction.buildings; return [step('Kinds of building unlocked', list.filter(b => M.construction.isUnlocked(c, b)).length, list.length)]; },
    dealership: c => [step('Service bay upgrades', c.bayLevel, D.dealership.bay.upgrades.length), step('Showroom upgrades', c.showLevel, D.dealership.showroom.upgrades.length),
      step('Car lot upgrades', c.lotLevel || 0, D.dealership.lot.upgrades.length)],
    it: c => [step('Desks', c.seats, D.it.seatsMax, noPack(D.it.seatPacks, c.seats, D.it.seatsMax))],
    themepark: c => [step('Plots with a ride', c.plots - M.themepark.free(c), D.themepark.startPlots + D.themepark.landStep * D.themepark.landPrices.length, !M.themepark.nextStep(c))],
    bank: c => [step('Level', c.level, D.bank.levels)],
    hospital: c => [step('Departments', Object.keys(c.at).length, D.hospital.depts.length), step('Doctors', c.doctors, D.hospital.maxDoctors)],
    oil: c => [step('Contracts', c.done, M.oil.CONTRACTS.length)],
    mining: c => [step('Crews', c.crews.length, D.mining.startCrews + D.mining.crewPrices.length)],
    insurance: c => [step('Kinds of insurance', Object.keys(c.lines).length, D.insurance.lines.length)],
    tvnet: c => [step('Channels', c.channels.length, D.tvnet.channels.length)],
    power: c => [step('Grid in MW', D.power.grid[c.step], D.power.grid[D.power.grid.length - 1])],
    telecom: c => {
      const best = M.telecom.coverage(c), all = best.reduce((a, g, i) => a + M.telecom.worth(c, i), 0);
      const with6 = best.reduce((a, g, i) => a + (g === 6 ? M.telecom.worth(c, i) : 0), 0);
      const share = Math.round(with6 / all * 100);
      return [step('People with 6G, in %', share, 90)];
    },
    chips: c => [step('Production lines', c.lines.length, D.chips.startLines.length + D.chips.linePrices.length), step('Research steps', c.node, D.chips.steps.length - 1)],
    airline: c => [step('Flights', c.flights.length, M.airline.FLIGHTS.length)],
    railway: c => [step('Tracks', c.tracks.length, D.railway.tracks.length)],
  };

  const can = c => !!FULL[c.type];                     // merged companies: never
  const steps = c => (can(c) ? FULL[c.type](c) : []);
  const isFull = c => can(c) && steps(c).every(x => x.ok);
  const of = c => E.path(c);

  // Why can't this company choose now? '' = it can.
  const blocker = (c, t) => (!can(c) ? 'type' : c.path ? 'chosen' : !isFull(c) ? 'size' : E.isFrozen(c, t) ? 'tax' : '');
  function choose(s, c, id, t) {
    if (!['luxury', 'easy'].includes(id) || blocker(c, t)) return false;
    c.path = id;
    // A shorter deadline mustn't make a running bill overdue on the spot.
    if (c.taxDebt > 0) c.taxSince = Math.max(c.taxSince, t - (E.taxHours(c) - K.leastHours) * HOUR);
    E.note(s, t, { k: 'path', name: c.name, type: c.type, path: id });
    return true;
  }
  // For Today: the first company that could choose.
  const waiting = (s, t) => s.companies.find(c => !blocker(c, t)) || null;

  return { FULL, can, steps, isFull, of, blocker, choose, waiting };
})();

if (typeof module !== 'undefined') module.exports = Paths;
