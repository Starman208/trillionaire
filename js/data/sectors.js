/* =====================================================================
   data/sectors.js — WHICH BUSINESS BELONGS TO WHICH SECTOR
   ---------------------------------------------------------------------
   Used by supply chains, research, lobbying and countries.
   costs = the part of a company's sales that goes to costs (0.6 = 60%).
   What a company "earns" everywhere in the game is what is left after
   those costs, so sales = earned / (1 - costs). These are rough real-life
   numbers. The Holding company owns the others, so it has no sector.
   ===================================================================== */
GameData.sectors = {
  list: [
    { id: 'retail',    name: 'Food & retail',     icon: 'basket',   color: '#e0699a' },
    { id: 'transport', name: 'Transport',         icon: 'truck',    color: '#e38a4f' },
    { id: 'industry',  name: 'Industry',          icon: 'factory',  color: '#5b8def' },
    { id: 'energy',    name: 'Energy & mining',   icon: 'zap',      color: '#d9b23a' },
    { id: 'tech',      name: 'Technology',        icon: 'chip',     color: '#9b7bea' },
    { id: 'finance',   name: 'Finance & health',  icon: 'bank',     color: '#3fb67b' },
    { id: 'media',     name: 'Leisure & media',   icon: 'film',     color: '#c56be0' },
  ],
  of: {
    shop: 'retail', restaurant: 'retail', farm: 'retail', dealership: 'retail', foodgiant: 'retail', megastore: 'retail', clothing: 'retail',
    taxi: 'transport', shipping: 'transport', airline: 'transport', railway: 'transport', ridehail: 'transport', delivery: 'transport', robotaxi: 'transport',
    factory: 'industry', construction: 'industry', carmaker: 'industry', robots: 'industry', space: 'industry',
    oil: 'energy', mining: 'energy', power: 'energy',
    it: 'tech', telecom: 'tech', chips: 'tech', ailab: 'tech',
    bank: 'finance', insurance: 'finance', payments: 'finance', hospital: 'finance', pharma: 'finance',
    themepark: 'media', tvnet: 'media', mediagroup: 'media', resort: 'media',
  },
  costs: {
    shop: 0.6, restaurant: 0.65, farm: 0.6, dealership: 0.65, foodgiant: 0.6, megastore: 0.65, clothing: 0.5,
    taxi: 0.6, shipping: 0.6, airline: 0.7, railway: 0.6, ridehail: 0.5, delivery: 0.65, robotaxi: 0.45,
    factory: 0.6, construction: 0.6, carmaker: 0.65, robots: 0.5, space: 0.6,
    oil: 0.5, mining: 0.55, power: 0.55,
    it: 0.45, telecom: 0.5, chips: 0.45, ailab: 0.45,
    bank: 0.4, insurance: 0.5, payments: 0.4, hospital: 0.6, pharma: 0.45,
    themepark: 0.55, tvnet: 0.5, mediagroup: 0.5, resort: 0.55,
    holding: 0.3,
  },
};
