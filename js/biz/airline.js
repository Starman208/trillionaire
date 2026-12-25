/* =====================================================================
   biz/airline.js — RULES FOR THE AIRLINE
   ---------------------------------------------------------------------
   Buy a region's domestic licence, buy planes, and launch flights
   between that region's real airports. Launching takes the planes for
   good and runs a timer; then the flight earns every hour. Every
   domestic flight launched → the International licence unlocks.
   The fleet needs maintenance every 48h, or flights stop earning.
   Numbers are in data.js → airline (with the formulas).

   The company stores:
     licences    region ids you hold
     intl        true once the International licence is bought
     planes      { S, M, L, XL } planes waiting at the hangar (free)
     flights     [{ id, readyAt }] launched flights; earning once readyAt
                 has passed
     serviceDue  when maintenance is next due (after it: no income)
     grounded    true once the warning for a missed service was given
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const A = E.D.airline, HOUR = E.HOUR;

  /* ---------- Airports, distances and the flight list ---------- */
  const AIRPORTS = {};
  for (const r of A.regions) {
    for (const [code, city, lat, lon, wiki] of r.airports) AIRPORTS[code] = { code, city, lat, lon, wiki, region: r.id };
  }
  // Distance in km along the Earth's surface (the "haversine" formula).
  function km(a, b) {
    const rad = x => x * Math.PI / 180, R = 6371;
    const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const plane = size => A.planes.find(p => p.size === size);
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  function makeFlight(from, to, intl) {
    const d = km(AIRPORTS[from], AIRPORTS[to]);
    const size = intl ? 'XL' : d < 1200 ? 'S' : d < 3000 ? 'M' : d < 6000 ? 'L' : 'XL';
    const planes = intl ? clamp(Math.round(3 + d / 2500), 4, 10) : clamp(Math.round(2 + d / 800), 2, 10);
    const planeCost = planes * plane(size).price;
    const fee = planeCost * A.feeShare;
    return {
      id: from + '-' + to, from, to, intl, km: d, size, planes, fee,
      region: intl ? 'intl' : AIRPORTS[from].region,
      income: (planeCost + fee) / (intl ? A.paybackIntl : A.payback),
      hours: intl ? 4 + d / 2000 : 1 + d / 1500,
    };
  }
  const FLIGHTS = [];
  for (const r of A.regions) {
    const codes = r.airports.map(a => a[0]);
    for (let i = 0; i < codes.length; i++) for (let j = i + 1; j < codes.length; j++) FLIGHTS.push(makeFlight(codes[i], codes[j], false));
  }
  const DOMESTIC = FLIGHTS.length;                       // 112
  // Long-haul: between the first (main) airport of every two regions.
  for (let i = 0; i < A.regions.length; i++) {
    for (let j = i + 1; j < A.regions.length; j++) FLIGHTS.push(makeFlight(A.regions[i].airports[0][0], A.regions[j].airports[0][0], true));
  }
  const flight = id => FLIGHTS.find(f => f.id === id);
  const inRegion = rid => FLIGHTS.filter(f => f.region === rid);

  /* ---------- Helpers about one company ---------- */
  const launched = (c, id) => c.flights.find(f => f.id === id);
  const flying = (c, t) => c.flights.filter(f => f.readyAt <= t);
  const grounded = (c, t) => t >= c.serviceDue;
  const domesticDone = c => c.flights.filter(f => !flight(f.id).intl).length;
  // Planes in flights + planes at the hangar, by size.
  function fleet(c) {
    const n = { ...c.planes };
    for (const f of c.flights) { const x = flight(f.id); n[x.size] = (n[x.size] || 0) + x.planes; }
    return n;
  }
  const fleetValue = c => Object.entries(fleet(c)).reduce((a, [size, k]) => a + k * plane(size).price, 0);
  const serviceCost = c => Math.round(fleetValue(c) * A.serviceShare);
  const incomeAt = (c, t) => (grounded(c, t) ? 0 : flying(c, t).reduce((a, f) => a + flight(f.id).income, 0));

  /* ---------- Things you can do ---------- */
  const region = id => A.regions.find(r => r.id === id);
  const hasLicence = (c, rid) => (rid === 'intl' ? c.intl : c.licences.includes(rid));
  const licencePrice = (c, rid) => E.up(c, rid === 'intl' ? A.intlLicence : region(rid).licence);
  const canBuyLicence = (s, c, rid) => !hasLicence(c, rid) && s.cash >= licencePrice(c, rid)
    && (rid !== 'intl' || domesticDone(c) >= DOMESTIC);
  function buyLicence(s, c, rid) {
    if (!canBuyLicence(s, c, rid)) return false;
    const cost = licencePrice(c, rid);
    s.cash -= cost;
    c.invested += cost;
    if (rid === 'intl') c.intl = true; else c.licences.push(rid);
    return true;
  }

  function buyPlanes(s, c, size, n) {
    const cost = plane(size).price * n;
    if (n < 1 || s.cash < cost) return false;
    s.cash -= cost;
    c.invested += cost;
    c.planes[size] = (c.planes[size] || 0) + n;
    return true;
  }
  const maxPlanes = (s, size) => Math.floor(s.cash / plane(size).price);

  // Why a flight can't launch yet ('' = it can).
  function blocker(s, c, id) {
    const f = flight(id);
    if (launched(c, id)) return 'launched';
    if (!hasLicence(c, f.region)) return 'licence';
    if ((c.planes[f.size] || 0) < f.planes) return 'planes';
    if (s.cash < f.fee) return 'cash';
    return '';
  }
  function launch(s, c, id, now) {
    if (blocker(s, c, id)) return false;
    const f = flight(id);
    s.cash -= f.fee;
    c.invested += f.fee;
    c.planes[f.size] -= f.planes;
    c.flights.push({ id, readyAt: now + f.hours * HOUR });
    return true;
  }

  const canService = (s, c) => s.cash >= serviceCost(c);
  function service(s, c, now) {
    if (!canService(s, c)) return false;
    const cost = serviceCost(c);
    s.cash -= cost;
    c.costsPaid = (c.costsPaid || 0) + cost;
    c.serviceDue = now + A.serviceHours * HOUR;
    c.grounded = false;
    return true;
  }

  E.register('airline', {
    create: (typeId, variantId, now) => ({
      price: A.price,
      baseName: 'Airline',
      fields: { licences: [], intl: false, planes: { S: 0, M: 0, L: 0, XL: 0, ...A.startPlanes }, flights: [],
                serviceDue: now + A.serviceHours * HOUR, grounded: false },
    }),
    incomePerHr: (c, t) => incomeAt(c, t),
    nextEvent(c, t) {
      let n = c.serviceDue > t ? c.serviceDue : Infinity;
      for (const f of c.flights) if (f.readyAt > t && f.readyAt < n) n = f.readyAt;
      return n;
    },
    applyEvents(c, t, report) {
      for (const f of c.flights) {
        if (f.readyAt <= t && !f.seen) {
          f.seen = true;
          const x = flight(f.id);
          report.events.push({ uid: c.uid, icon: 'plane', text: `${c.name}: ${x.from} → ${x.to} is flying`, sub: 'Earning every hour' });
        }
      }
      if (grounded(c, t) && !c.grounded && c.flights.length) {
        c.grounded = true;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'alert', text: `${c.name}: fleet needs maintenance`, sub: 'Flights stopped earning', warn: true });
      }
    },
    value: c => c.invested,
    timers: c => c.flights.filter(f => !f.seen).map(f => ({
      key: f.id, label: `Launch ${f.id.replace('-', ' → ')}`, rate: 'part', endsAt: f.readyAt, set: t => { f.readyAt = t; },
    })),
    shift(c, back) {
      for (const f of c.flights) f.readyAt = back(f.readyAt);
      c.serviceDue = back(c.serviceDue);
    },

    // Extra helpers the screens use:
    AIRPORTS, FLIGHTS, DOMESTIC, km, plane, flight, inRegion, region, launched, flying, grounded, domesticDone,
    fleet, fleetValue, serviceCost, hasLicence, licencePrice, canBuyLicence, buyLicence, buyPlanes, maxPlanes, blocker, launch,
    canService, service,
  });
})();
