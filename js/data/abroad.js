/* =====================================================================
   data/abroad.js — OTHER COUNTRIES. Rules: js/systems/abroad.js
   ---------------------------------------------------------------------
   price   what opening there costs (every later step is a multiple of it)
   pay     hours in which a step earns back its price, before the country's
           tax, tariff and currency
   tax     what that country takes. You owe no tax at home on it.
   tariff  the usual tariff on goods made at home (it changes, see below)
   swing   how far its currency moves, up and down (0 = tied to the dollar)
   best    sectors that earn 25% more there
   per     how much of its money you get for a dollar (rough real numbers)
   ===================================================================== */
GameData.abroad = {
  countries: [
    { id: 'mx', name: 'Mexico',         price: 100e6,   pay: 148, tax: 0.3,   tariff: 0.1,  swing: 0.14, best: ['industry', 'retail'],    money: 'peso',    sign: 'MX$', per: 18 },
    { id: 'in', name: 'India',          price: 250e6,   pay: 144, tax: 0.25,  tariff: 0.22, swing: 0.1,  best: ['tech', 'retail'],        money: 'rupee',   sign: '₹',   per: 87 },
    { id: 'br', name: 'Brazil',         price: 600e6,   pay: 130, tax: 0.34,  tariff: 0.18, swing: 0.24, best: ['energy', 'retail'],      money: 'real',    sign: 'R$',  per: 5.5 },
    { id: 'ca', name: 'Canada',         price: 1.5e9,   pay: 155, tax: 0.26,  tariff: 0.06, swing: 0.07, best: ['energy', 'media'],       money: 'Canadian dollar', sign: 'C$', per: 1.4 },
    { id: 'ae', name: 'Emirates',       price: 4e9,     pay: 187, tax: 0.09,  tariff: 0.05, swing: 0,    best: ['media', 'transport'],    money: 'dirham',  sign: 'AED ', per: 3.67 },
    { id: 'gb', name: 'United Kingdom', price: 10e9,    pay: 151, tax: 0.25,  tariff: 0.1,  swing: 0.1,  best: ['finance', 'media'],      money: 'pound',   sign: '£',   per: 0.77 },
    { id: 'de', name: 'Germany',        price: 25e9,    pay: 144, tax: 0.3,   tariff: 0.1,  swing: 0.08, best: ['industry', 'transport'], money: 'euro',    sign: '€',   per: 0.9 },
    { id: 'sg', name: 'Singapore',      price: 60e9,    pay: 176, tax: 0.17,  tariff: 0,    swing: 0.05, best: ['finance', 'transport'],  money: 'Singapore dollar', sign: 'S$', per: 1.3 },
    { id: 'jp', name: 'Japan',          price: 150e9,   pay: 140, tax: 0.31,  tariff: 0.12, swing: 0.18, best: ['tech', 'industry'],      money: 'yen',     sign: '¥',   per: 150 },
    { id: 'au', name: 'Australia',      price: 400e9,   pay: 140, tax: 0.3,   tariff: 0.08, swing: 0.15, best: ['energy', 'finance'],     money: 'Australian dollar', sign: 'A$', per: 1.5 },
  ],
  goods: ['retail', 'industry', 'energy'],   // these cross the border, so they pay the tariff…
  services: 0.85,                            // …the others don't, but a service earns 15% less far from home
  best: 1.25,
  // Growing. times = the price of a step compared with opening; it earns that many times as much more.
  steps: [
    { name: 'First office', times: 1,   hours: 8 },
    { name: 'Own branches', times: 1.5, hours: 12 },
    { name: 'Second city',  times: 2.5, hours: 16 },
    { name: 'Nationwide',   times: 4,   hours: 24 },
    { name: 'Market leader', times: 7,  hours: 36 },
  ],
  plant: { part: 0.12, hours: 16 },          // make it there: no more tariff. Price = this part of all five steps together
  deals: { days: 6, from: -0.08, to: 0.16 }, // every 6 days a new trade deal: the usual tariff plus something between these
  wave: 4,                                   // a currency turns about every 4 days
  back: 0.5,                                 // what you get back when you leave
  goodRate: 0.5,                             // Today tells you when a currency is this far (of its swing) above normal
};
