/* =====================================================================
   data/robots.js — NUMBERS FOR THE ROBOT MAKER (batch 32)
   ---------------------------------------------------------------------
   Rules: js/biz/robots.js (the factory) and js/teams.js (robot teams).
   A line is a production line. `perLine` = what one line's robots are
   worth per hour at the usual price. Robots are counted in dollars at
   the usual price, so $100B of any kind is the same amount of work.
   ===================================================================== */
GameData.robots = {
  price: 80e9, lumpTaxRate: 0.16,
  base: 10e9,                    // steady income: servicing robots sold before
  start: 'home',                 // the kind it can build from the start (1 line)
  kinds: [                       // swing = how far the price moves either way
    { id: 'home',    name: 'Home helpers',     icon: 'home',        perLine: 5e9,  swing: 0.25 },
    { id: 'store',   name: 'Warehouse robots', icon: 'box',         perLine: 8e9,  swing: 0.3 },
    { id: 'field',   name: 'Farm robots',      icon: 'sprout',      perLine: 12e9, swing: 0.45 },
    { id: 'surgeon', name: 'Robot surgeons',   icon: 'stethoscope', perLine: 18e9, swing: 0.35 },
    { id: 'space',   name: 'Space robots',     icon: 'rocket',      perLine: 24e9, swing: 0.5 },
  ],
  linePrice: [18, 22, 26, 30, 34],   // line 1…5 of a kind costs this many hours of its work
  lineHours: 8, builders: 3,     // time per line, and how many can be built at once
  priceHours: 8,                 // prices change this often
  storeHours: 24,                // the store holds a day of work of every kind
  // Robot teams in your other companies
  team: { worth: 100e9, pct: 0.02, perCompany: 5, total: 20, days: 14 },
};
