/* =====================================================================
   economy.js — THE CORE RULES OF THE GAME (v2)
   ---------------------------------------------------------------------
   Pure game logic: no buttons, no colours, nothing on screen. It takes
   the game "state" (one object holding your cash, companies, etc.),
   changes it according to the rules, and hands it back.

   This file holds the rules every company shares:
     - owning several companies, each in a "slot"
     - time passing (income, timers finishing, vehicles wearing out)
     - taxes and the 72-hour deadline
     - net worth and badges

   Each KIND of business (shop, taxi…) has its own rule file in js/biz/
   called a "mechanic". A mechanic tells this file:
     create(type, variant)      → what a new company looks like + its price
     incomePerHr(company, t)    → how much it earns per hour at time t
     nextEvent(company, t)      → when something next happens to it
                                  (an upgrade finishes, a car wears out)
     applyEvents(company, t, r, earn, s)
                                → make those things happen; a sale that
                                  completes calls earn(amount)
     value(company, t)          → what it adds to your net worth
     shift(company, back)       → move its own clocks for fast-forward
     lumpTaxRate                → tax rate on sales (lump sums)

   Things you own OUTSIDE the business slots that still earn every hour
   (Real estate, shares) plug in as a "portfolio" with
   registerPortfolio({ incomePerHr(s,t), nextEvent(s,t),
   applyEvents(s,t,report), value(s,t), shift(s,back), earned(s,amount) }).

   Keeping rules separate from the screen means:
     1. You can test the economy without a phone (see tools/test.js).
     2. You can redesign the look without breaking the maths.
   ===================================================================== */

const Economy = (() => {
  // In the browser GameData is a global from data.js; in Node we require it.
  const D = (typeof GameData !== 'undefined') ? GameData : require('./data.js');

  const HOUR = 3600 * 1000;               // one hour in milliseconds
  const TYPES = Object.fromEntries(D.businessTypes.map(t => [t.id, t]));
  const mechanics = {};                     // filled in by js/biz/*.js

  // Each js/biz file calls this to plug its rules in.
  function register(name, rules) { mechanics[name] = rules; }

  // Investments (js/realestate.js, js/shares.js) plug in here. They aren't companies:
  // no slot, no tax bill, no boosts. They just pay in every hour.
  const portfolios = [];
  function registerPortfolio(rules) { portfolios.push(rules); }
  // What one kind of investment is worth, by its id ('shares').
  const portfolioValue = (s, id, t) => portfolios.filter(p => p.id === id).reduce((a, p) => a + p.value(s, t), 0);
  // Rent + dividends per hour. An Empire boost raises them too; pass
  // raw = true for the amount without it (daily goals use that).
  // id = only that kind ('shares'); leave it out for all of them.
  const portfolioBase = (s, t, id) => portfolios.filter(p => !id || p.id === id).reduce((a, p) => a + p.incomePerHr(s, t), 0) * boardInvest(s);
  // The Empire boost counts for rent and dividends; Dividend season only for shares.
  const portMult = (p, s, t) => (1 + empireFor(s, t) + (events && p.id === 'shares' ? events.dividends(s, t) : 0)) * boardInvest(s);
  const portfolioIncome = (s, t) => portfolios.reduce((a, p) => a + p.incomePerHr(s, t) * portMult(p, s, t), 0);

  // The net worth chart and company history (js/story.js) plug in here.
  // note() tells it that something worth remembering happened.
  let story = null;
  const registerStory = rules => { story = rules; };
  const note = (s, at, entry) => { if (story) story.log(s, at, entry); tell('note', s, at, entry); };

  // Extras (js/calls.js, js/weekly.js) plug in here. Each may have:
  //   start(s,t)               before time moves
  //   stretch(s,t0,t1,costs)   for every stretch of time, before it is paid out
  //   update(s,now)            after time has moved
  //   note(s,at,entry)         something went into the company history
  //   deal(s,text,amount)      money changed hands: a purchase, sale or merger
  //   shift(s,back,keepGoals)  see shiftTime
  const extras = [];
  const registerExtra = rules => { extras.push(rules); };
  const tell = (what, ...args) => { for (const x of extras) if (x[what]) x[what](...args); };
  const deal = (s, text, amount) => tell('deal', s, text, amount);

  // World events (js/events.js) plug in here: bonuses that come and go by
  // themselves. Counted like boosts (see boostFor).
  let events = null;
  const registerEvents = rules => { events = rules; };

  // Suppliers (js/suppliers.js) plug in here: extra income for a company that
  // another one of yours supplies. Also counted like a boost.
  let suppliers = null;
  const registerSuppliers = rules => { suppliers = rules; };

  // Robot teams (js/teams.js) plug in here: extra income for the companies
  // they work in, until they wear out. Also counted like a boost.
  let teams = null;
  const registerTeams = rules => { teams = rules; };

  // Big orders (js/orders.js) plug in here: a company working on one earns
  // less for a few hours. The only thing that lowers what boostFor gives.
  let orders = null;
  const registerOrders = rules => { orders = rules; };

  // The board of directors (js/board.js) plugs in here. board(s, 'tax') = one
  // multiplier for the whole empire (1 = no change); keys in data/board.js.
  let directors = null;
  const registerBoard = rules => { directors = rules; };
  const board = (s, key) => (directors ? directors.mult(s, key) : 1);
  const boardInvest = s => board(s, 'income') * board(s, 'invest');
  /* What an upgrade of company c costs you: up(c, list price). For everything
     that makes a company bigger for good (levels, places, land, lines,
     research, branches, regions), not for what you put in it (vehicles,
     planes, rides, plants, wells, stock, staff). The company remembers the
     board's multiplier in c.upCost, so prices only need the company. */
  const up = (c, price) => (price == null ? price : price * ((c && c.upCost) || 1));
  // The same for a step from the data files: a copy with the right price.
  const upOf = (c, step, key = 'price') => (step ? { ...step, [key]: up(c, step[key]) } : null);
  function setUp(s, c) {
    const m = board(s, 'upgrades') * sysMult('upgrades', s, c);
    if (m === 1) delete c.upCost; else c.upCost = m;
  }

  /* The big systems (loans, research, disasters, licences…) plug in here,
     each from its own file in js/systems/. Every hook is optional:
       steady(s,c)        multiplier on a company's income, always counted
       slow(s,c,t)        multiplier that comes and goes (a disaster)
       tax(s,c)           multiplier on a company's tax bill
       upgrades(s,c)      multiplier on what making it bigger costs
       share(s,c)         part of its income someone else takes (insurance)
       blocks(s,typeId)   a reason you can't open this business now, or ''
       perHr(s,t)         money per hour outside companies (minus = a cost); only for showing
       worth(s,t)         added to your net worth (minus = a debt)
       nextEvent(s,t)     when something changes by itself
       apply(s,t,report)  make it happen
       todo(s,t)          things for the to-do list: [{ kind, urgent?, uid? }]
     The changes must be saved in the state and switched off by apply(), so
     a company's income is always steady between two events. */
  const systems = [];
  const registerSystem = rules => { systems.push(rules); };
  const sysMult = (key, s, c, t) => (s ? systems.reduce((a, x) => (x[key] ? a * x[key](s, c, t) : a), 1) : 1);
  const sysTodos = (s, t) => systems.flatMap(x => (x.todo ? x.todo(s, t) : []));
  const sysSum = (key, s, x) => (s ? systems.reduce((a, y) => (y[key] ? a + y[key](s, x) : a), 0) : 0);
  // The bookkeeper: adds up money by kind ('interest', 'wages'…) for the quarterly reports.
  const book = (s, kind, amount) => { if (s.books && amount) s.books.sum[kind] = (s.books.sum[kind] || 0) + amount; };

  // Expansion levels (js/expansion.js) plug in here: a fixed income per hour
  // on top of what a company earns by itself. ownPerHr = both together,
  // before boosts and perks.
  let expansion = null;
  const registerExpansion = rules => { expansion = rules; };
  const extraPerHr = c => (expansion ? expansion.income(c) : 0);
  // The company's expansion records: one, or two after a super merger.
  // grown(c, 'paid') / grown(c, 'earned') = that number added up.
  const grown = (c, key) => (expansion ? expansion.records(c).reduce((a, x) => a + x[key], 0) : 0);
  const ownPerHr = (c, t) => mech(c).incomePerHr(c, t) + extraPerHr(c);

  // Daily goals (js/goals.js) plug in here. did() calls out that the
  // player did something: what it was, how many, and when.
  let goals = null;
  const registerGoals = rules => { goals = rules; };
  // A manager's work doesn't count, except the money it brings in.
  // c = the company it happened in, when there is one (the world event goal
  // only counts money from the businesses the event boosts).
  const did = (s, what, n, at, c) => { if (goals && (!managing || what === 'earn')) goals.did(s, what, n, at, c); };

  // Managers (js/managers.js) plug in here. cut(c) = the share of a
  // company's income its manager takes (0 = no manager).
  let managers = null, managing = false;
  const registerManagers = rules => { managers = rules; };
  const managed = c => !!managers && managers.has(c);
  // …and does that manager do the real job? (Some only pay the tax.)
  const working = c => !!managers && managers.works(c);
  const cut = (c, s) => (managers ? managers.cut(c, s) : 0);     // s: the Pharma perk makes them cheaper
  // Everything taken off a company's income before it reaches you: manager and insurance.
  const taken = (c, s) => cut(c, s) + sysSum('share', s, c);

  const type = id => TYPES[id];
  const mech = c => mechanics[TYPES[c.type].mechanic];

  /* ---------- A brand-new save --------------------------------------- */

  function newGame(now) {
    return {
      version: 2,
      cash: D.startingCash,
      createdAt: now,
      lastTick: now,        // last moment income was added
      totalEarned: 0,       // all money ever earned by companies
      earnedBy: {},         // business type id → money earned
      totalTaxPaid: 0,
      taxPayments: 0,
      slotsBought: 0,       // extra slots bought on top of the free ones
      slotRefund: 1,        // 1 = bought at (or paid back to) the cheaper v3.2 prices
      expandRefund: 1,      // 1 = expansion steps bought at (or paid back to) the v3.5 prices
      companies: [],        // every company you own (see startCompany)
      nextUid: 1,           // gives each company a unique number
      letters: {},          // "Taxi company A, B, C…" counters
      badges: {},           // badgeId → time earned
      stars: 0,             // premium currency (see data.js → stars)
      starsEarned: 0, starsSpent: 0,
      milestones: {},       // 'networth:2' → time that step was reached
      events: { list: [], slot: null },   // world events (see events.js)
      calls: { next: 0, n: 0, list: [], last: [] },   // phone calls (see calls.js)
      orders: { next: 0, n: 0, done: 0, now: null, last: [] },   // big orders (see orders.js)
      rival: { from: 0, until: 0, id: null, base: 0, target: 0, level: 1, hist: [], n: 0, wins: 0, result: null },   // the weekly race (see rival.js)
      rockets: { n: 0, ok: 0, first: {} },   // Space agency: rockets launched, how many worked (see biz/launches.js)
      prizes: 0,            // cash won with big orders and races (not in totalEarned)
      weekly: null,         // the Sunday paper; starts at the first look (see weekly.js)
      boosts: [],           // [{ uid (0 = every company, -1 = Empire boost), pct, endsAt }]
      skips: { until: 0, hours: 0 },   // Stars time skips used today (until = next midnight)
      mergersDone: 0,       // how many mergers you have made
      expanded: {},         // expansions waiting for a new company (see expansion.js)
      perks: {},            // merged business type → time its perk was earned
      keepCash: 0,          // managers never spend below this (see managers.js)
      items: [],            // cars, jets, homes, watches… (see items.js)
      nextItem: 1,          // gives each item a unique number
      itemsSpent: 0,
      hq: null,             // your headquarters (see hq.js)
      execs: {},            // IT executives: { cto: rank, coo: rank } (see biz/it.js)
      board: { seats: [null, null, null] },   // the board of directors (see board.js)
      takeovers: { open: false, n: 0, done: 0, people: {} },   // companies for sale (see takeovers.js)
      giving: { open: false, given: 0, lives: 0, causes: {}, extra: 0 },   // the foundation (see giving.js)
      props: [],            // properties you own (see realestate.js)
      propsSpent: 0,        // money put into property (buying + improving)
      rentEarned: 0,        // all rent ever collected
      shares: {},           // company id → shares you own (see shares.js)
      sharesSeed: Math.floor(Math.random() * 1e9),   // decides how prices move
      dividends: 0,         // all dividends ever collected
      sharesGain: 0,        // profit (or loss) on shares you sold
      // Net worth chart and company history (see story.js).
      story: { past: [], pts: [[now, D.startingCash]], log: [], best: null },
      // Today's three goals (see goals.js). Empty = picked on the next check.
      goals: { list: [], until: 0, swapped: false, bonus: 0, last: [] },
      streak: { day: 0, until: 0 },   // daily check-in: day of the streak, when the next one is due
      week: { id: null, need: 0, have: 0, paid: 0, until: 0 },   // weekly challenge (goals.js)
      loans: { score: D.loans ? D.loans.start : 620, auto: true, n: 0, list: [], paid: 0, missed: 0, bankrupt: 0 },   // see systems/loans.js
      reports: null,        // quarterly reports; starts at the first look (see systems/reports.js)
      research: { done: {}, jobs: [] },   // see systems/research.js
      disasters: { next: 0, n: 0, all: 0, cover: {}, list: [], hits: 0, paid: 0 },   // see systems/disasters.js
      reputation: { customers: 50, regulators: 50, staff: 50, day: 0, next: 0, n: 0, now: null, ads: {}, gift: 0 },   // see systems/reputation.js
      gov: null,            // licences and tax laws; starts at the first look (see systems/government.js)
      abroad: { auto: true, list: [] },   // other countries (see systems/abroad.js)
      books: { sum: {} },   // money added up by kind (see book above)
      eventGoals: [],       // world event goals: [{ id, from, to, need, have, paid }]
      endlessOn: false,     // true once milestones past the end of a ladder are being counted
      settings: { theme: 'graphite', numFmt: 'short', companySort: 'mine' },   // companySort: see sorting.js
    };
  }

  /* ---------- Random numbers the rule files share ---------- */

  // Mixes a few whole numbers into one between 0 and 1 that looks random
  // but is always the same for the same input. So things like the wind or
  // chip prices needn't be saved: they can be worked out again any time.
  function mix(...nums) {
    let h = 2166136261;
    for (const n of nums) {
      h = Math.imul(h ^ n, 16777619);
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h ^= h >>> 13;
    }
    return (h >>> 0) / 4294967296;
  }

  /* ---------- Merger perks (data.js → perks) -------------------------- */

  // The perk of one merger: perk(s, 'space').flights → 1.1. If you don't
  // have it (or no save was given) you get an empty object, so write
  // `perk(s, 'space').flights || 1`.
  const perk = (s, id) => (s && s.perks && s.perks[id] ? D.perks[id] : {});
  const givePerk = (s, typeId, now) => {
    if (!D.perks[typeId] || s.perks[typeId]) return false;
    s.perks[typeId] = now;
    return true;
  };
  // The strength of a company you took over (data/takeovers.js), or an empty
  // object: strength(c).income || 1.
  const strength = c => (c && c.strength && D.takeovers.strengths[c.strength]) || {};
  // The path chosen for a fully built company (js/paths.js), or an empty
  // object: path(c).income || 1.
  const path = c => (c && c.path && D.paths[c.path]) || {};
  // Perks that raise a company's income, as one multiplier.
  const perkIncome = (s, c) => (perk(s, 'ailab').everything || 1) * (c.type === 'airline' ? perk(s, 'space').flights || 1 : 1)
    * (c.type === 'shop' ? perk(s, 'foodgiant').shops || 1 : 1) * ((perk(s, 'payments').types || []).includes(c.type) ? perk(s, 'payments').sales : 1)
    * (strength(c).income || 1) * (path(c).income || 1) * board(s, 'income') * board(s, 'business') * sysMult('steady', s, c);
  // c = that company's own tax bill (its strength may help); leave it out for what counts for all.
  const taxPerk = (s, c) => (perk(s, 'holding').tax || 1) * (office ? office.tax(s) : 1) * (strength(c).tax || 1) * board(s, 'tax') * sysMult('tax', s, c);
  // The headquarters (js/hq.js) plugs in here: its departments make tax,
  // new timers and phone calls a bit better. Each gives a multiplier.
  let office = null;
  const registerOffice = rules => { office = rules; };
  // How long something really takes when it starts now. Use it for upgrades,
  // building, new products and research: until = now + E.quick(s, hours) * HOUR.
  const quick = (s, time) => time * (office ? office.time(s) : 1) * board(s, 'time');
  const callBonus = s => (office ? office.calls(s) : 1);
  // A save from before perks existed: every merged business that ever
  // earned money gets its perk, even if it was closed since.
  function perksFromHistory(s) {
    const out = {};
    for (const id in D.perks) {
      const c = s.companies.find(x => x.type === id);
      if (c || (s.earnedBy || {})[id] > 0) out[id] = c ? c.createdAt : s.lastTick;
    }
    return out;
  }

  /* ---------- Business slots ----------------------------------------- */

  const slotsTotal = s => D.freeSlots + s.slotsBought;
  const slotsFree = s => slotsTotal(s) - s.companies.length;
  // Price of the next slot, or null when there are no more to buy.
  const nextSlotPrice = s => D.slotPrices[s.slotsBought] ?? null;

  function buySlot(s) {
    const p = nextSlotPrice(s);
    if (p === null || s.cash < p) return false;
    s.cash -= p;
    s.slotsBought++;
    return true;
  }

  /* ---------- Starting and closing companies ------------------------- */

  // 0 → "A", 1 → "B", … 25 → "Z", 26 → "A2"
  function letter(n) {
    return String.fromCharCode(65 + (n % 26)) + (n >= 26 ? Math.floor(n / 26) + 1 : '');
  }

  // What would it cost to open this business type (and variant)?
  function startPrice(typeId, variantId) {
    const m = mechanics[TYPES[typeId].mechanic];
    return m ? m.create(typeId, variantId).price : Infinity;
  }

  function canStart(s, typeId, variantId) {
    if (slotsFree(s) <= 0) return 'no-slot';
    if (!mechanics[TYPES[typeId].mechanic]) return 'soon';
    for (const x of systems) { const why = x.blocks && x.blocks(s, typeId); if (why) return why; }   // e.g. 'licence'
    if (s.cash < startPrice(typeId, variantId)) return 'no-cash';
    return 'ok';
  }

  // quiet = don't put it in the company history (a merger logs itself).
  function startCompany(s, typeId, variantId, now, quiet) {
    if (canStart(s, typeId, variantId) !== 'ok') return null;
    const made = mechanics[TYPES[typeId].mechanic].create(typeId, variantId, now);
    const n = s.letters[made.baseName] || 0;
    s.letters[made.baseName] = n + 1;
    const c = {
      uid: s.nextUid++,
      type: typeId,
      name: made.baseName + ' ' + letter(n),
      createdAt: now,
      invested: made.price,  // money put into the company itself
      earned: 0,             // money it has earned for you
      taxDebt: 0,            // unpaid tax
      taxSince: 0,           // when the unpaid tax started building up
      ...made.fields,        // the mechanic's own data (level, fleet…)
    };
    setUp(s, c);
    s.cash -= made.price;
    s.companies.push(c);
    if (!quiet) {
      note(s, now, { k: 'open', name: c.name, type: c.type });
      deal(s, `Opened ${c.name}`, made.price);
    }
    did(s, 'open', 1, now);
    return c;
  }

  // Takes in a company that was built somewhere else (a takeover). It gets
  // a number, its own name and a clean start: nothing earned or owed yet.
  function adopt(s, c, name, price, now) {
    const n = s.letters[name] || 0;
    s.letters[name] = n + 1;
    Object.assign(c, { uid: s.nextUid++, name: n ? `${name} ${n + 1}` : name, createdAt: now, earned: 0, taxDebt: 0, taxSince: 0 });
    setUp(s, c);
    s.cash -= price;
    s.companies.push(c);
    deal(s, `Took over ${c.name}`, price);
    did(s, 'open', 1, now);
    return c;
  }

  // Closing returns 30% of the value (after paying its tax debt).
  const CLOSE_REFUND = 0.3;
  function closeValue(s, c, now) {
    return Math.max(0, value(c, now) * CLOSE_REFUND - c.taxDebt);
  }
  function closeCompany(s, uid, now) {
    const i = s.companies.findIndex(c => c.uid === uid);
    if (i < 0) return false;
    const c = s.companies[i];
    if (mech(c).closing) mech(c).closing(s, c);   // e.g. gives back cash set aside for bids
    const got = closeValue(s, c, now);
    s.cash += got;
    s.companies.splice(i, 1);
    note(s, now, { k: 'close', name: c.name, type: c.type, got });
    return true;
  }

  const byUid = (s, uid) => s.companies.find(c => c.uid === uid);

  /* ---------- Tax ----------------------------------------------------- */

  // Tax rate for a company earning `perHr` dollars an hour.
  function taxRate(perHr) {
    return D.taxRates.find(b => perHr <= b.upToPerHour).rate;
  }
  // Hours it has to pay its tax. A path you chose counts before a strength it came with.
  const taxHours = c => path(c).taxHours || strength(c).taxHours || D.taxDeadlineHours;
  // The moment this company's unpaid tax becomes overdue.
  const taxDueAt = c => c.taxDebt > 0 ? c.taxSince + taxHours(c) * HOUR : Infinity;
  // Overdue companies earn nothing until their tax is paid.
  const isFrozen = (c, t) => c.taxDebt > 0 && t >= taxDueAt(c);

  const totalTaxDebt = s => s.companies.reduce((a, c) => a + c.taxDebt, 0);
  const closestTaxDue = s => Math.min(...s.companies.map(taxDueAt), Infinity);

  function payTax(s, uid, now) {
    const c = byUid(s, uid);
    if (!c || c.taxDebt <= 0) return false;
    if (s.cash >= c.taxDebt) {
      s.cash -= c.taxDebt;
      s.totalTaxPaid += c.taxDebt;
    } else if (canSettle(s, now)) {
      // Safety net: every earning company is frozen and you can't
      // afford any bill, so the tax office takes what you have.
      s.totalTaxPaid += s.cash;
      s.cash = 0;
    } else {
      return false;
    }
    c.taxDebt = 0;
    c.taxSince = 0;
    s.taxPayments++;
    did(s, 'tax', 1, now);
    // Sales made while frozen were held back; they arrive now.
    if (c.held > 0) {
      const amount = c.held;
      c.held = 0;
      credit(s, c, amount, lumpRate(c), now, null);
      did(s, 'earn', amount, now, c);
    }
    return true;
  }

  // Pays every bill you can afford, overdue ones first.
  function payAllTaxes(s, now) {
    const owed = s.companies.filter(c => c.taxDebt > 0)
      .sort((a, b) => taxDueAt(a) - taxDueAt(b));
    let paid = 0;
    for (const c of owed) if (s.cash >= c.taxDebt && payTax(s, c.uid, now)) paid++;
    if (paid === 0 && owed.length && canSettle(s, now)) { payTax(s, owed[0].uid, now); paid = 1; }
    return paid;
  }

  // True when you're stuck: no company is earning and you can't
  // afford even the smallest overdue bill.
  function canSettle(s, now) {
    const frozen = s.companies.filter(c => isFrozen(c, now));
    if (!frozen.length) return false;
    const earning = s.companies.some(c => !isFrozen(c, now) && ownPerHr(c, now) > 0);
    const cheapest = Math.min(...frozen.map(c => c.taxDebt));
    return !earning && s.cash < cheapest;
  }

  /* ---------- Income -------------------------------------------------- */

  // Gross income per hour of one company right now (0 when frozen).
  // Pass the save (s) to include active boosts and merger perks.
  function incomePerHr(c, t, s) {
    if (isFrozen(c, t)) return 0;
    return ownPerHr(c, t) * (s ? (1 + boostFor(s, c, t)) * perkIncome(s, c) : 1);
  }
  // For businesses that only earn when they sell something (Farm, IT…):
  // their average since they opened. 0 for the ones that earn every hour.
  const soldPerHr = (c, t) => (!isFrozen(c, t) && mech(c).incomePerHr(c, t) > 0 ? 0
    : Math.max(0, c.earned - grown(c, 'earned')) / Math.max(24, (t - c.createdAt) / HOUR));
  // What a company usually makes in an hour, whichever kind it is.
  const usualPerHr = (c, t, s) => incomePerHr(c, t, s) + soldPerHr(c, t);
  /* "Invested" on a company screen: what you paid for it plus what
     grew it (c.invested), plus spending a mechanic keeps apart from its
     value, e.g. vehicles or clothing collections (its putIn). Running
     costs such as wages, fuel and repairs don't count. Display only. */
  // (premium: what you paid for a taken-over company above what is in it.)
  const invested = c => c.invested + (mech(c).putIn ? mech(c).putIn(c) : 0) + (c.premium || 0) + grown(c, 'paid');
  const paidBack = c => (invested(c) > 0 ? c.earned / invested(c) : 0);

  const totalIncomePerHr = (s, t) => s.companies.reduce((a, c) => a + incomePerHr(c, t, s), 0);

  /* ---------- Money coming in ---------------------------------------- */

  // Adds earnings to your cash and the company's tax debt.
  function credit(s, c, amount, rate, t, report) {
    const fee = amount * cut(c, s);              // the manager's share
    const cover = amount * sysSum('share', s, c);   // the insurance premium
    s.cash += amount - fee - cover;
    book(s, 'fees', fee);
    book(s, 'cover', cover);
    s.totalEarned += amount;
    s.earnedBy[c.type] = (s.earnedBy[c.type] || 0) + amount;
    c.earned += amount;
    if (report) report.earned += amount;
    if (fee) { c.manager.paid += fee; if (report) report.fees += fee; }
    // Tax builds up as a debt; the 72-hour clock starts with it.
    if (c.taxDebt === 0) c.taxSince = t;
    c.taxDebt += amount * rate * taxPerk(s, c);
  }

  // Tax rate on one-off sales (buildings, cars) for this company.
  const lumpRate = c => mech(c).lumpTaxRate ?? D.taxRates[0].rate;

  /* A one-off sale (a building or a car). If the company's tax is
     overdue, the tax office holds the money until the tax is paid.
     Returns true if the money arrived, false if it was held. */
  function earnLump(s, c, amount, t, report) {
    amount *= (1 + boostFor(s, c, t)) * perkIncome(s, c);   // boosts and perks count for sales too
    if (!managed(c)) did(s, 'sale:' + c.type, 1, t);   // 'sale:it' = a project delivered, and so on
    if (isFrozen(c, t)) {
      c.held = (c.held || 0) + amount;
      return false;
    }
    credit(s, c, amount, lumpRate(c), t, report);
    did(s, 'earn', amount, t, c);
    deal(s, `One sale by ${c.name}`, amount);
    return true;
  }

  // Money someone gives a company (a phone call). No tax and no manager's
  // share, so you get exactly the amount you were offered.
  function gift(s, c, amount, t) {
    s.cash += amount;
    s.totalEarned += amount;
    s.earnedBy[c.type] = (s.earnedBy[c.type] || 0) + amount;
    c.earned += amount;
    did(s, 'earn', amount, t, c);
  }

  // What a company earns from t0 to t1, boosts included. Only right while
  // nothing changes in between, i.e. within one stretch of advance().
  // Most businesses earn a steady amount per hour. A Bank's income grows
  // while its vault fills, so it works out the exact total.
  function earnedBetween(s, c, t0, t1) {
    if (isFrozen(c, t0)) return 0;
    const m = mech(c);
    const base = (m.incomeBetween ? m.incomeBetween(c, t0, t1) : m.incomePerHr(c, t0) * ((t1 - t0) / HOUR)) + extraPerHr(c) * ((t1 - t0) / HOUR);
    return base * (1 + boostFor(s, c, t0)) * perkIncome(s, c);
  }

  /* Your net worth at a moment q inside the stretch that starts at t0,
     WITHOUT moving the game there. The net worth chart uses it to read a
     value every hour. (Stopping the clock every hour instead would cut
     income into shorter pieces and change some tax bills.) */
  function worthDuring(s, t0, q, costs) {
    let gain = (portfolioIncome(s, t0) - costs) * ((q - t0) / HOUR);
    for (const c of s.companies) gain += earnedBetween(s, c, t0, q) * (1 - taken(c, s));
    return netWorth(s, q) - s.cash + Math.max(0, s.cash + gain);
  }

  /* ---------- Time passing ------------------------------------------- */

  /* Moves the game forward to `now`. Things can happen in the middle of
     the gap (an upgrade finishes, a taxi wears out, a tax deadline
     passes while your phone was locked), and each changes the income.
     So we walk forward from event to event, paying the right income
     for each stretch in between. Returns a report of what happened. */
  function advance(s, now) {
    const report = { earned: 0, rent: 0, dividends: 0, abroad: 0, wages: 0, fees: 0, managers: {}, events: [], frozen: [] };
    let t = s.lastTick;
    if (now <= t) return report;

    // Managers do their jobs after every event, and once at the start (you
    // may have changed their settings just before closing the game).
    const manage = at => {
      if (!managers) return;
      managing = true;
      managers.work(s, at, report);
      managing = false;
    };
    manage(t);
    tell('start', s, t);

    for (let guard = 0; guard < 2000000; guard++) {
      if (events) events.update(s, t);   // pick new world events, log ones that began
      // 1. When is the next thing going to happen (before `now`)?
      let next = now;
      for (const c of s.companies) {
        const e = Math.min(mech(c).nextEvent(c, t), expansion ? expansion.nextEvent(c) : Infinity);
        if (e > t && e < next) next = e;
        // Tax deadline. A company with no debt yet starts its 72h clock
        // the moment it earns, i.e. now (t).
        const due = c.taxDebt > 0 ? taxDueAt(c) : t + taxHours(c) * HOUR;
        if (due > t && due < next) next = due;
      }
      // An investment changing (an improvement finishing) is one too.
      for (const p of portfolios) {
        const e = p.nextEvent(s, t);
        if (e > t && e < next) next = e;
      }
      // A boost running out changes income too.
      for (const b of s.boosts || []) if (b.endsAt > t && b.endsAt < next) next = b.endsAt;
      // So does a robot team wearing out.
      if (teams) next = Math.min(next, teams.nextEvent(s, t));
      // And a company finishing its work on a big order.
      if (orders) next = Math.min(next, orders.nextEvent(s, t));
      // World events starting or ending change income too.
      if (events) { const e = events.nextEvent(s, t); if (e > t && e < next) next = e; }
      for (const x of systems) if (x.nextEvent) { const e = x.nextEvent(s, t); if (e > t && e < next) next = e; }
      // Managers stop the clock when they have something to do.
      if (managers) next = Math.min(next, managers.nextEvent(s, t));
      // Running costs (IT wages): if they are bigger than what comes in,
      // when does your cash hit zero? That is an event too.
      const costs = s.companies.reduce((a, c) => a + costPerHr(c, t), 0);
      let broke = Infinity;
      if (costs > 0) {
        const net = netIncomePerHr(s, t);
        if (net < 0 && s.cash > 0) broke = t + s.cash / -net * HOUR;
        if (broke > t && broke < next) next = broke;
      }

      // Net worth chart: one point for every whole hour in this stretch.
      if (story) for (let q = story.nextAt(t); q <= next; q += HOUR) story.point(s, q, worthDuring(s, t, q, costs));

      tell('stretch', s, t, next, costs);   // the Sunday paper

      // "Earn $X" goals (today's, this week's, the world event's): money
      // earned in this stretch, but only inside each goal's own time (today
      // ends at midnight). Like the chart, we work it out without stopping
      // the clock there. w.company = only those companies (event goal).
      if (goals) for (const w of goals.earnWindows(s, t)) {
        const a = Math.max(t, w.from), b = Math.min(next, w.to);
        if (b <= a) continue;
        let sum = 0;
        for (const p of portfolios) if (!w.company || (w.shares && p.id === 'shares')) sum += p.incomePerHr(s, t) * portMult(p, s, t) * ((b - a) / HOUR);
        for (const c of s.companies) if (!w.company || w.company(c)) sum += earnedBetween(s, c, a, b);
        w.add(sum);
      }

      // 2. Pay income for the stretch t → next.
      const hours = (next - t) / HOUR;
      for (const c of s.companies) {
        const amount = earnedBetween(s, c, t, next);
        if (amount <= 0) continue;
        const m = mech(c);
        // Car maker: add up what each car has sold (for the history).
        if (m.countSales && story) m.countSales(c, t, next, (1 + boostFor(s, c, t)) * perkIncome(s, c), car => story.carSales(s, car));
        if (expansion) expansion.earn(c, hours * (1 + boostFor(s, c, t)) * perkIncome(s, c));
        credit(s, c, amount, taxRate(ownPerHr(c, t)), t, report);
      }
      // Rent and dividends for the same stretch. No tax bill.
      for (const p of portfolios) {
        const amount = p.incomePerHr(s, t) * portMult(p, s, t) * hours;   // Empire boost counts
        if (amount <= 0) continue;
        s.cash += amount;
        p.earned(s, amount);
        report[p.report || 'rent'] += amount;
      }
      // ...and pay the running costs for the same stretch.
      if (costs > 0) {
        const paid = Math.min(s.cash, costs * hours);
        s.cash -= paid;
        report.wages += paid;
        book(s, 'wages', paid);
        for (const c of s.companies) {
          const k = costPerHr(c, t);
          if (k > 0) c.costsPaid = (c.costsPaid || 0) + paid * k / costs;
        }
        if (next === broke || s.cash < 0.01) s.cash = 0;
      }
      t = next;

      // 3. Make the things that happen at time t happen.
      for (const c of s.companies) {
        mech(c).applyEvents(c, t, report, amount => earnLump(s, c, amount, t, report), s);
        if (c.taxDebt > 0 && taxDueAt(c) === t) report.frozen.push(c.name);
      }
      if (expansion) expansion.apply(s, t, report);
      for (const p of portfolios) p.applyEvents(s, t, report);
      for (const x of systems) if (x.apply) x.apply(s, t, report);
      // Out of cash while paying wages: those companies stop working.
      if (costs > 0 && s.cash === 0) {
        for (const c of s.companies) {
          if (costPerHr(c, t) > 0) {
            mech(c).stopWork(c, t);
            report.events.push({ uid: c.uid, icon: 'alert', text: `${c.name}: staff stopped working`, sub: 'Out of cash for wages', warn: true });
          }
        }
      }
      // Managers do their jobs, now that everything up to t has happened.
      manage(t);
      if (t >= now) break;
    }
    s.lastTick = t;
    if (events) events.update(s, now);   // so a heads-up shows right away
    tell('update', s, now);
    if (s.boosts) s.boosts = s.boosts.filter(b => b.endsAt > now);   // forget used-up boosts
    return report;
  }

  // What a company costs to run per hour (only IT companies have this).
  const costPerHr = (c, t) => (mech(c).costPerHr ? mech(c).costPerHr(c, t) : 0);
  // What really reaches your cash every hour: after managers and wages.
  const netIncomePerHr = (s, t) => s.companies.reduce((a, c) => a + incomePerHr(c, t, s) * (1 - taken(c, s)), 0) + portfolioIncome(s, t) - totalCostPerHr(s, t);
  const totalCostPerHr = (s, t) => s.companies.reduce((a, c) => a + costPerHr(c, t), 0);

  /* ---------- Fast-forward (developer mode only) --------------------- */

  /* Pretends `ms` milliseconds have passed by moving every clock in the
     save that far into the past. Afterwards, advance(s, now) pays out
     that time like a normal absence. Zeros mean "no timer" and stay 0.
     Each mechanic moves its own clocks in its shift() function. */
  // keepGoals = true for a Stars skip: today's goals still end at real
  // midnight, so their clocks stay where they are.
  function shiftTime(s, ms, keepGoals) {
    const back = x => (x ? x - ms : x);
    s.lastTick = back(s.lastTick);
    s.createdAt = back(s.createdAt);
    for (const c of s.companies) {
      c.createdAt = back(c.createdAt);
      c.taxSince = back(c.taxSince);
      if (mech(c).shift) mech(c).shift(c, back);
      if (expansion) expansion.shift(c, back);
      if (managers) managers.shift(c, back);
    }
    for (const b of s.boosts || []) b.endsAt = back(b.endsAt);
    if (events) events.shift(s, back);
    for (const x of s.items || []) x.at = back(x.at);
    for (const id in s.perks || {}) s.perks[id] = back(s.perks[id]);
    for (const p of portfolios) p.shift(s, back);
    if (story) story.shift(s, back);
    if (goals) goals.shift(s, back, keepGoals);
    tell('shift', s, back, keepGoals);
  }

  /* ---------- Stars: boosts, "finish now", milestones ----------------- */
  const ST = D.stars;

  // Extra income share for a company right now: 0.5 = +50%.
  // Company boosts, all-business boosts and Empire boosts add up.
  // uid 0 = every company, -1 = Empire boost (companies + rent + dividends).
  const bonusFor = (s, c, t) => (s.boosts || [])
    .filter(b => b.endsAt > t && (b.uid <= 0 || b.uid === c.uid))
    .reduce((a, b) => a + b.pct, 0) * (strength(c).boosts || 1) + (events ? events.pct(s, c, t) : 0)   // world events too
    + (suppliers ? suppliers.pct(s, c, t) : 0) + (teams ? teams.pct(c, t) : 0);
  // The same, with a big order taken off: 25% less of everything it earns.
  // Income is always  amount * (1 + boostFor), so this is all it takes.
  const boostFor = (s, c, t) => (1 + bonusFor(s, c, t)) * (orders ? orders.slow(c, t) : 1) * sysMult('slow', s, c, t) - 1;
  // The Empire boost on its own: what rent and dividends get.
  const empireFor = (s, t) => (s.boosts || []).filter(b => b.endsAt > t && b.uid === -1).reduce((a, b) => a + b.pct, 0);
  const activeBoosts = (s, uid, t) => (s.boosts || []).filter(b => b.endsAt > t && b.uid === uid);

  // Which price list a boost comes from: a company, every company (0) or the whole empire (-1).
  const boostTiers = uid => (uid > 0 ? ST.companyBoosts : uid === 0 ? ST.globalBoosts : ST.empireBoosts);

  // How long a boost lasts (the Media group's perk makes it longer).
  const boostHours = (s, tier) => tier.hours * (perk(s, 'mediagroup').boostTime || 1);

  // A company can only have a few boosts of its own at the same time.
  const boostsFull = (s, uid, t) => uid > 0 && activeBoosts(s, uid, t).length >= ST.companyBoostMax;

  // uid = a company's uid, 0 for every company, -1 for the Empire boost.
  function buyBoost(s, uid, tierId, t) {
    const tier = boostTiers(uid).find(x => x.id === tierId);
    if (!tier || s.stars < tier.stars || boostsFull(s, uid, t)) return false;
    s.stars -= tier.stars;
    s.starsSpent += tier.stars;
    s.boosts.push({ uid, pct: tier.pct, endsAt: t + boostHours(s, tier) * HOUR });
    did(s, 'boost', 1, t);                  // for the weekly challenge
    return true;
  }

  // Can a company with `now` places (or desks) buy this pack? It must be open
  // (opensAt) and still fit under the maximum. Money is checked elsewhere.
  const packFits = (p, now, max) => now >= (p.opensAt || 0) && now + p.add <= max;

  /* Finish now. Each mechanic lists its running timers:
       timers(c, t) → [{ key, label, rate, endsAt, set(t) }]
     set(t) moves the end to t; the next tick then finishes it.
     rate says how much time 1 Star buys: 'small' (a small job), 'part'
     (adding a part) or 'big' (a big step, also when there is no rate). */
  const timers = (c, t) => (mech(c).timers ? mech(c).timers(c, t) : []).concat(expansion ? expansion.timers(c) : []).filter(x => x.endsAt > t);
  // Pass the save (s): the Robot maker's perk makes it cheaper. (The tiny
  // bit less keeps a rounding error from adding a Star.)
  const starMinutes = rate => ST.starMinutes[rate] || ST.starMinutes.big;
  const rushCost = (ms, s, rate) => Math.max(1, Math.ceil(ms / 60000 / starMinutes(rate) * (perk(s, 'robots').rush || 1) - 1e-9));
  // The price of one timer from the list above. Screens use this too, so shown = paid.
  const timerCost = (x, t, s) => rushCost(x.endsAt - t, s, x.rate);
  function rush(s, c, key, t) {
    const x = timers(c, t).find(y => y.key === key);
    if (!x || s.stars < timerCost(x, t, s)) return 0;
    const cost = timerCost(x, t, s);
    s.stars -= cost;
    s.starsSpent += cost;
    x.set(t);
    return cost;
  }
  /* Skip time with Stars: the whole game jumps ahead, as if you had
     been away (income, timers, managers, the tax clock). Up to
     ST.skipCapHours a real day; the developer game has no limit. */
  // The next midnight on the phone's clock (a new day of skips).
  function nextMidnight(t) {
    const d = new Date(t);
    d.setHours(24, 0, 0, 0);
    return d.getTime();
  }
  // Hours you may still skip today.
  function skipLeft(s, t) {
    if (s.dev) return Infinity;
    const k = s.skips || { until: 0, hours: 0 };
    return ST.skipCapHours - (t < k.until ? k.hours : 0);
  }
  // Companies whose tax deadline the skip would pass (or already has).
  const skipFreezes = (s, hours, t) => s.companies.filter(c => c.taxDebt > 0 && taxDueAt(c) <= t + hours * HOUR);
  // Pays and moves the clocks. Then call advance(s, now) to pay out the time.
  function skip(s, hours, t) {
    const tier = ST.skips.find(x => x.hours === hours);
    if (!tier || s.stars < tier.stars || hours > skipLeft(s, t)) return false;
    s.stars -= tier.stars;
    s.starsSpent += tier.stars;
    if (!s.skips || t >= s.skips.until) s.skips = { until: nextMidnight(t), hours: 0 };
    s.skips.hours += hours;
    did(s, 'boost', 1, t);                  // a skip counts as a boost (weekly challenge)
    shiftTime(s, hours * HOUR, true);
    return true;
  }

  const rushAllCost = (c, t, s) => timers(c, t).reduce((a, x) => a + timerCost(x, t, s), 0);
  function rushAll(s, c, t) {
    if (s.stars < rushAllCost(c, t, s)) return 0;
    return timers(c, t).reduce((a, x) => a + rush(s, c, x.key, t), 0);
  }

  // What each milestone ladder measures.
  const ofType = (s, ty) => s.companies.filter(c => c.type === ty);
  const maxOf = (list, f) => list.reduce((a, c) => Math.max(a, f(c)), 0);
  const sumOf = (list, f) => list.reduce((a, c) => a + (f(c) || 0), 0);
  const MEASURES = {
    networth:  (s, t) => netWorth(s, t),
    companies: s => s.companies.length,
    shoplevel: s => maxOf(ofType(s, 'shop'), c => c.level),
    factory:   s => maxOf(ofType(s, 'factory'), c => c.level),
    vehicles:  (s, t) => sumOf(s.companies.filter(c => c.batches), c => mechanics.fleet.activeCount(c, t)),
    buildings: s => sumOf(ofType(s, 'construction'), c => c.sold),
    cars:      s => sumOf(ofType(s, 'dealership'), c => c.sold),
    projects:  s => sumOf(ofType(s, 'it'), c => c.done),
    banklevel: s => maxOf(ofType(s, 'bank'), c => c.level),
    contracts: s => maxOf(ofType(s, 'oil'), c => c.done),
    flights:   s => maxOf(ofType(s, 'airline'), c => c.flights.length),
    taxes:     s => s.taxPayments,
    mergers:   s => s.mergersDone || 0,
    items:     s => (s.items || []).length,
    property:  s => (s.props || []).length,
    shares:    (s, t) => portfolioValue(s, 'shares', t),
  };
  /* Step i of a ladder: [goal, stars], or null past its end. A ladder
     with `endless: [times, stars]` goes on after its last step: each
     further step is `times` bigger than the one before it. */
  function stepOf(m, i) {
    const n = m.steps.length;
    if (i < n) return m.steps[i];
    if (!m.endless) return null;
    return [m.steps[n - 1][0] * Math.pow(m.endless[0], i - n + 1), m.endless[1]];
  }
  // Pays out every milestone step newly reached; returns them.
  function checkMilestones(s, t) {
    const fresh = [];
    // The first time a save counts endless steps, the ones it is already
    // past are ticked off without paying (no sudden heap of Stars).
    const quiet = !s.endlessOn;
    s.endlessOn = true;
    for (const m of ST.milestones) {
      const v = MEASURES[m.id](s, t);
      // Steps only go up, so stop at the first one not reached.
      for (let i = 0, st; i < 100 && (st = stepOf(m, i)) && v >= st[0]; i++) {
        const key = m.id + ':' + i, [goal, stars] = st;
        if (key in s.milestones) continue;
        s.milestones[key] = t;
        if (quiet && i >= m.steps.length) continue;
        s.stars += stars;
        s.starsEarned += stars;
        if (m.id === 'networth') note(s, t, { k: 'worth', goal });
        fresh.push({ m, goal, stars });
      }
    }
    return fresh;
  }
  // For the screen: current value and the next step of a ladder
  // (next = null when a ladder without `endless` is all done).
  function milestoneProgress(s, m, t) {
    const v = MEASURES[m.id](s, t);
    let i = 0;
    while (i < 100 && stepOf(m, i) && (m.id + ':' + i) in s.milestones) i++;
    return { value: v, done: i, next: stepOf(m, i) };
  }

  /* ---------- Net worth, stats and badges ----------------------------- */

  // A company's worth, plus any sale money the tax office is holding.
  const value = (c, t) => mech(c).value(c, t) + (c.held || 0) + grown(c, 'paid');
  const businessValue = (s, t) => s.companies.reduce((a, c) => a + value(c, t), 0) + (expansion ? expansion.waitingValue(s) : 0);
  // Items (cars, homes, art…) count at the price paid.
  const itemsValue = s => (s.items || []).reduce((a, x) => a + x.price, 0);
  // Investments (property, shares) count at their market value.
  const investValue = (s, t) => portfolios.reduce((a, p) => a + p.value(s, t), 0);
  const netWorth = (s, t) => s.cash + businessValue(s, t) + itemsValue(s) + investValue(s, t) + sysSum('worth', s, t);

  // Returns the badges newly earned right now (and records them).
  function checkBadges(s, t) {
    const nw = netWorth(s, t);
    const fleetMech = mechanics.fleet;
    const vehicles = fleetMech ? s.companies.filter(c => c.batches)
      .reduce((a, c) => a + fleetMech.activeCount(c, t), 0) : 0;
    const tests = {
      first:    () => s.companies.length > 0,
      million:  () => nw >= 1e6,
      billion:  () => nw >= 1e9,
      trillion: () => nw >= 1e12,
      fleet50:  () => vehicles >= 50,
      // Shops and factories only: banks have levels too, but no variants.
      maxed:    () => s.companies.some(c => c.variant && mechanics.leveled.isMaxed(c)),
      taxes:    () => s.taxPayments >= 10,
      slots10:  () => s.companies.length >= 10,
      merger:   () => (s.mergersDone || 0) >= 1,
      supermerger: () => D.mergers.some(m => m.super && s.perks[m.type]),
      allmerge: () => ['clothing', 'space', 'holding'].every(ty => s.companies.some(c => c.type === ty)),
      garage:   () => (s.items || []).filter(x => x.cat === 'car').length >= 10,
      jetset:   () => ['plane', 'yacht'].every(k => (s.items || []).some(x => x.cat === k)),
      art:      () => (s.items || []).filter(x => x.cat === 'art').length >= 10,
      takeover: () => s.takeovers.done >= 1,
      raider:   () => s.takeovers.done >= 5,
      kind:     () => s.giving.lives >= 1e6,
      hope:     () => s.giving.lives >= 1e8,
      humanity: () => s.giving.lives >= 1e9,
      landlord: () => (s.props || []).length >= 10,
      skyline:  () => (s.props || []).some(x => D.realEstate.cats.find(k => k.id === 'tower').list.some(m => m.id === x.id)),
    };
    const fresh = [];
    for (const b of D.badges) {
      if (!s.badges[b.id] && tests[b.id] && tests[b.id]()) {
        s.badges[b.id] = t;
        note(s, t, { k: 'badge', id: b.id });
        fresh.push(b);
      }
    }
    return fresh;
  }

  return {
    D, HOUR, mechanics, register, registerSystem, sysTodos, sysMult, sysSum, book, taken, registerPortfolio, registerStory, registerEvents, registerExtra, registerOffice, registerSuppliers, registerTeams, registerOrders, registerBoard, registerExpansion, extraPerHr, ownPerHr, soldPerHr, usualPerHr, board, up, upOf, setUp, quick, callBonus, note, deal, gift, earnedBetween, worthDuring, registerGoals, did, portfolioIncome, portfolioBase, portMult, portfolioValue, type,
    registerManagers, managed, working, cut, netIncomePerHr, mix, perk, givePerk, perkIncome, strength, path, taxPerk, taxHours, adopt, perksFromHistory,
    newGame,
    slotsTotal, slotsFree, nextSlotPrice, buySlot,
    startPrice, canStart, startCompany, closeValue, closeCompany, byUid,
    taxRate, taxDueAt, isFrozen, totalTaxDebt, closestTaxDue, payTax, payAllTaxes, canSettle,
    incomePerHr, totalIncomePerHr, invested, paidBack, costPerHr, totalCostPerHr, earnLump, advance, shiftTime,
    value, businessValue, itemsValue, investValue, netWorth, checkBadges,
    boostFor, bonusFor, empireFor, activeBoosts, boostTiers, boostHours, boostsFull, buyBoost, skipLeft, skipFreezes, skip, timers, packFits, starMinutes, timerCost, rushCost, rush, rushAllCost, rushAll,
    checkMilestones, milestoneProgress,
  };
})();

if (typeof module !== 'undefined') module.exports = Economy;
