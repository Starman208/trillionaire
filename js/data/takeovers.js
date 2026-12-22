/* =====================================================================
   data/takeovers.js — NUMBERS FOR TAKEOVERS (batch 27)
   Rules: js/takeovers.js. Everyone here is made up.
   ===================================================================== */
GameData.takeovers = {
  opensAt: 10e6,                    // net worth
  ask: 1.5,                         // asking price: × what building it yourself costs
  low: [1.1, 1.35],                 // the secret lowest price lies between these
  built: [0.4, 0.7],                // how far along a company is
  tries: 4,                         // offers you may make
  insult: 0.85,                     // proud people walk out below this part of their lowest price
  minOffer: 50,                     // % of the asking price
  backHours: 24,                    // after failed talks
  newDays: 7,                       // after a sale, until the next company
  // drop = how far each counter-offer moves toward the secret lowest price.
  moods: {
    hurry:    { name: 'In a hurry', drop: 0.6,  text: 'Wants this done today. Drops the price quickly.' },
    proud:    { name: 'Proud',      drop: 0.3,  text: 'Walks out if your offer is too low.' },
    careful:  { name: 'Careful',    drop: 0.2,  text: 'Moves in small steps.' },
    friendly: { name: 'Friendly',   drop: 0.35, extra: 1, text: 'Lets you make one extra offer.' },
  },
  /* One per bought company. The number is a multiplier:
       income, tax, manager (its share), boosts (their strength),
       life (new vehicles); taxHours = the payment term. */
  strengths: {
    loyal:   { name: 'Loyal customers',     icon: 'users',   income: 1.15,  text: 'Earns 15% more' },
    books:   { name: 'Clever accountants',  icon: 'receipt', tax: 0.75,     text: '25% less tax' },
    team:    { name: 'Great team',          icon: 'award',   manager: 0.5,  text: 'Its manager takes half the usual share' },
    relaxed: { name: 'Relaxed tax office',  icon: 'clock',   taxHours: 168, text: '7 days to pay its tax, not 3' },
    fans:    { name: 'Big fans',            icon: 'zap',     boosts: 1.5,   text: 'Boosts on it are 50% stronger' },
    drivers: { name: 'Careful drivers',     icon: 'car',     life: 1.2,     text: 'New vehicles last 20% longer', only: ['taxi', 'shipping'] },
  },
  // What a company is called after its seller's last name: "Quenby Cabs".
  words: { shop: 'Stores', taxi: 'Cabs', shipping: 'Freight', factory: 'Works', themepark: 'Park', hospital: 'Health', oil: 'Energy', power: 'Power', telecom: 'Telecom', airline: 'Air' },
  // types: what they sell, one after the other. The first ones cover all ten.
  people: [
    { id: 'benji',     name: 'Benji Okonjola',       fortune: 38e6,  mood: 'hurry',    color: '#e0699a', types: ['shop', 'taxi'] },
    { id: 'marisol',   name: 'Marisol Quenby',       fortune: 62e6,  mood: 'friendly', color: '#e3b341', types: ['taxi', 'shop'] },
    { id: 'tobias',    name: 'Tobias Renwick',       fortune: 240e6, mood: 'careful',  color: '#e38a4f', types: ['shipping', 'taxi'] },
    { id: 'anneke',    name: 'Anneke Solvang',       fortune: 900e6, mood: 'proud',    color: '#5b8def', types: ['factory', 'shipping'] },
    { id: 'dario',     name: 'Dario Fontrelli',      fortune: 2.6e9, mood: 'hurry',    color: '#e0739e', types: ['themepark', 'factory'] },
    { id: 'priya',     name: 'Priya Valecourt',      fortune: 7.5e9, mood: 'friendly', color: '#e07a7a', types: ['hospital', 'themepark'] },
    { id: 'henrik',    name: 'Henrik Aldermoor',     fortune: 145e9, mood: 'careful',  color: '#2fa6a0', types: ['oil', 'hospital'] },
    { id: 'sunniva',   name: 'Sunniva Castell',      fortune: 190e9, mood: 'proud',    color: '#d9b23a', types: ['power', 'oil'] },
    { id: 'rafael',    name: 'Rafael Lindqvar',      fortune: 260e9, mood: 'friendly', color: '#4bb8c9', types: ['telecom', 'power'] },
    { id: 'genevieve', name: 'Genevieve Ashcombe',   fortune: 390e9, mood: 'proud',    color: '#4ba3e3', types: ['airline', 'telecom'] },
  ],
};
