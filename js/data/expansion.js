/* =====================================================================
   data/expansion.js — NUMBERS FOR EXPANSION LEVELS (batch 36)
   ---------------------------------------------------------------------
   Rules: js/expansion.js. Three steps, in order. Each adds a FIXED
   income per hour (not a multiplier), so a small Shop gains as much as
   a big Telecom company. That keeps older businesses worth owning.
   ===================================================================== */
GameData.expansion = {
  steps: [
    { name: 'National',    icon: 'map-pin',     price: 12e9,   income: 300e6, hours: 12 },
    { name: 'Continental', icon: 'trending-up', price: 150e9,  income: 3e9,   hours: 24 },
    { name: 'Worldwide',   icon: 'globe',       price: 1.5e12, income: 25e9,  hours: 48 },
  ],
  // These already earn a lot, so their last step is half the size and half the price.
  smallLast: { types: ['oil', 'airline', 'bank', 'space'], price: 750e9, income: 12.5e9 },
  // The five merged companies that can expand too, and what "fully built" means for them.
  mergers: { clothing: { launches: 10 }, foodgiant: { regions: 6, brands: 6 }, ridehail: { cities: 12 }, carmaker: { lines: 6 }, space: { stages: 12 } },
};
