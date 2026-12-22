/* =====================================================================
   suppliers.js — RULES FOR SUPPLIERS
   ---------------------------------------------------------------------
   One of your companies can supply another: a Farm for your Restaurants,
   Oil & Gas for your Airline. The customer then earns 5% more, or 10%
   when the supplier is big enough. It's free. Who can supply whom, and
   the numbers, are in data/suppliers.js.

   A supplier has at most 2 customers (3 after the Delivery giant merger), a customer 1 supplier. A link
   stays for at least a day. It ends when either company is gone (closed
   or merged).

   The customer stores  supply { from, at }   the supplier's uid, and since when

   The bonus counts like a boost: Economy.boostFor asks pct() below.
   ===================================================================== */

const Suppliers = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.suppliers, HOUR = E.HOUR;

  // Customers a supplier can have (the Delivery giant's perk: 3).
  const most = s => E.perk(s, 'delivery').customers || K.customers;
  const isSupplier = c => !!K.supplies[c.type];
  const canSupply = (from, to) => (K.supplies[from.type] || []).includes(to.type);
  // Your companies this one could supply (or supplies already).
  const options = (s, from) => s.companies.filter(c => canSupply(from, c));
  // Who supplies company c? null = nobody (or that company is gone).
  const supplierOf = (s, c) => (c.supply && E.byUid(s, c.supply.from)) || null;
  const customersOf = (s, from) => s.companies.filter(c => c.supply && c.supply.from === from.uid);

  // What a company earns per hour. Some only earn when they sell something
  // (Farm, Oil & Gas…): for those it's the average since they opened.
  const earns = (c, t) => E.incomePerHr(c, t) || c.earned / Math.max(24, (t - c.createdAt) / HOUR);
  const isBig = (from, to, t) => earns(from, t) >= K.bigAt * earns(to, t);
  // What `from` would add to (or adds to) the income of `to`.
  const bonus = (from, to, t) => (isBig(from, to, t) ? K.bigPct : K.pct);
  // The extra income company c gets right now.
  function pct(s, c, t) {
    const from = supplierOf(s, c);
    return from ? bonus(from, c, t) : 0;
  }

  // When may this customer's link be changed? 0 = now.
  function lockedUntil(s, c, t) {
    const until = supplierOf(s, c) ? c.supply.at + K.changeHours * HOUR : 0;
    return until > t ? until : 0;
  }
  // Why can't `from` start supplying `to`? '' = it can.
  function blocker(s, from, to, t) {
    if (!from || !to || !canSupply(from, to)) return 'type';
    if (supplierOf(s, to) === from) return 'already';
    if (customersOf(s, from).length >= most(s)) return 'full';
    return lockedUntil(s, to, t) ? 'wait' : '';
  }
  // Also takes a customer over from another supplier.
  function link(s, from, to, t) {
    if (blocker(s, from, to, t)) return false;
    to.supply = { from: from.uid, at: t };
    return true;
  }
  function unlink(s, to, t) {
    if (!supplierOf(s, to) || lockedUntil(s, to, t)) return false;
    delete to.supply;
    return true;
  }

  // For Today: a supplier with room, and a customer nobody supplies yet.
  function unused(s) {
    for (const from of s.companies) {
      if (!isSupplier(from) || customersOf(s, from).length >= most(s)) continue;
      const to = options(s, from).find(c => !supplierOf(s, c));
      if (to) return { from, to };
    }
    return null;
  }

  E.registerSuppliers({ pct });
  E.registerExtra({
    // Forget links to companies that are gone.
    update(s) { for (const c of s.companies) if (c.supply && !supplierOf(s, c)) delete c.supply; },
    shift(s, back) { for (const c of s.companies) if (c.supply) c.supply.at = back(c.supply.at); },
  });

  return { most, isSupplier, canSupply, options, supplierOf, customersOf, earns, bonus, pct, lockedUntil, blocker, link, unlink, unused };
})();

if (typeof module !== 'undefined') module.exports = Suppliers;
