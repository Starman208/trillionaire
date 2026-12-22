/* =====================================================================
   data/themepark.js — NUMBERS FOR THE THEME PARK (batch 22)
   Rules: js/biz/themepark.js. A ride's income is what it earns when new.
   ===================================================================== */
GameData.themepark = {
  price: 10e6,
  startPlots: 8,
  landStep: 4,                                             // plots per piece of land
  landPrices: [5e6, 10e6, 20e6, 35e6, 50e6, 80e6],         // 8 → 32 plots
  maxEach: 3,                                              // of the same ride
  rides: [
    { id: 'carousel', name: 'Carousel',       icon: 'carousel', plots: 1, price: 1e6,  hours: 2,  income: 80e3 },
    { id: 'ferris',   name: 'Ferris wheel',   icon: 'ferris',   plots: 2, price: 4e6,  hours: 4,  income: 280e3 },
    { id: 'flume',    name: 'Log flume',      icon: 'droplet',  plots: 3, price: 10e6, hours: 8,  income: 650e3 },
    { id: 'coaster',  name: 'Roller coaster', icon: 'coaster',  plots: 4, price: 25e6, hours: 12, income: 1.5e6 },
    { id: 'land',     name: 'Themed land',    icon: 'castle',   plots: 6, price: 60e6, hours: 24, income: 3.4e6 },
  ],
  // Novelty slides in a straight line from 100% to `low` in `days` days.
  novelty: { low: 0.5, days: 10, tired: 0.8 },             // tired = time to refresh it
  refresh: { part: 0.15, hours: 2, below: 0.95 },          // costs 15% of the price; not above 95% novelty
  tickets: [                                               // share of the normal income
    { id: 'low',    name: 'Low',    week: 0.9, weekend: 0.95 },
    { id: 'normal', name: 'Normal', week: 1,   weekend: 1.1 },
    { id: 'high',   name: 'High',   week: 0.8, weekend: 1.25 },
  ],
  removeBack: 0.3,                                         // of a ride's price, when you take it down
  // The rides a manager builds, cheapest first. Together they fill 32 plots
  // in the way that earns the most.
  managerPlan: { ferris: 1, coaster: 3, land: 3 },
};
