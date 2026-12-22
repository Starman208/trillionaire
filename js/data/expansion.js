/* =====================================================================
   data/expansion.js — NUMBERS FOR EXPANSION LEVELS (batches 36 and 38)
   ---------------------------------------------------------------------
   Rules: js/expansion.js. Three steps, in order. Each adds a FIXED
   income per hour (not a multiplier). How much depends on the group:
   businesses are sorted by what they earn on their own when fully
   built, each group about 10x the one before. Bigger businesses pay
   more per step, get more, and earn it back a bit sooner. Small ones
   still gain far more than they earn themselves.
   A new business needs its id in one of the groups.
   ===================================================================== */
GameData.expansion = {
  steps: [
    { name: 'National',    icon: 'map-pin',     hours: 12 },
    { name: 'Continental', icon: 'trending-up', hours: 24 },
    { name: 'Worldwide',   icon: 'globe',       hours: 48 },
  ],
  // price and income: one number per step
  groups: [
    // under ~$10M/hr
    { types: ['shop', 'farm', 'restaurant', 'dealership'], price: [5e9, 60e9, 840e9],     income: [100e6, 1e9, 12e9] },
    // ~$10M to $100M
    { types: ['taxi', 'shipping', 'factory', 'construction', 'it', 'themepark', 'hospital', 'clothing'], price: [7e9, 84e9, 1.04e12],   income: [150e6, 1.5e9, 16e9] },
    // ~$100M to $1B
    { types: ['mining', 'insurance', 'tvnet', 'foodgiant', 'ridehail'],            price: [9e9, 106e9, 1.24e12],  income: [200e6, 2e9, 20e9] },
    // ~$1B to $10B
    { types: ['power', 'telecom', 'chips', 'railway', 'carmaker'],                 price: [12e9, 150e9, 1.5e12],  income: [300e6, 3e9, 25e9] },
    // over $10B
    { types: ['oil', 'airline', 'bank', 'space'],                                  price: [18e9, 205e9, 1.54e12], income: [500e6, 4.5e9, 28e9] },
  ],
  // The prices before batch 38, only for paying back the difference once.
  oldPrice: [12e9, 150e9, 1.5e12],
  oldSmallLast: { types: ['oil', 'airline', 'bank', 'space'], price: 750e9 },
  // The five merged companies that can expand too, and what "fully built" means for them.
  mergers: { clothing: { launches: 10 }, foodgiant: { regions: 6, brands: 6 }, ridehail: { cities: 12 }, carmaker: { lines: 6 }, space: { stages: 12 } },
};
