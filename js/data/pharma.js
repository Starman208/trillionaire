/* =====================================================================
   data/pharma.js — NUMBERS FOR THE PHARMA COMPANY (batch 24)
   Rules: js/biz/pharma.js.
     chance  how often a drug passes phase 1, 2 and 3
     sales   what it earns per hour while its patent lasts
   ===================================================================== */
GameData.pharma = {
  everyday: 1.5e9,                               // plasters and vitamins: always earned
  areas: [
    { id: 'flu',       name: 'Cold & flu',   icon: 'wind',     chance: [0.9, 0.85, 0.85],  sales: 2e9,   names: ['Sniflex', 'Coldaway', 'Flunix', 'Breezol'] },
    { id: 'allergy',   name: 'Allergies',    icon: 'sprout',   chance: [0.85, 0.75, 0.8],  sales: 2.6e9, names: ['Pollenix', 'Clearazil', 'Sneezol', 'Hayvex'] },
    { id: 'diabetes',  name: 'Diabetes',     icon: 'droplet',  chance: [0.8, 0.65, 0.75],  sales: 3.6e9, names: ['Glucora', 'Sugavex', 'Insulia', 'Balanza'] },
    { id: 'heart',     name: 'Heart',        icon: 'heart',    chance: [0.75, 0.6, 0.7],   sales: 4.8e9, names: ['Cardivon', 'Pulsera', 'Beatrix', 'Corvanta'] },
    { id: 'cancer',    name: 'Cancer',       icon: 'ribbon',   chance: [0.7, 0.45, 0.6],   sales: 8e9,   names: ['Oncovex', 'Remitra', 'Tumorel', 'Hopevia'] },
    { id: 'alzheimer', name: 'Alzheimer\'s', icon: 'brain',    chance: [0.6, 0.35, 0.5],   sales: 16e9,  names: ['Memora', 'Recallix', 'Neuvia', 'Lucidra'] },
  ],
  phases: [                                      // cost = hours of the drug's sales
    { hours: 8,  cost: 1 },
    { hours: 16, cost: 3 },
    { hours: 24, cost: 6 },
  ],
  patentDays: 10,
  same: 0.7,                                     // each extra drug for one illness earns 30% less than the last
  learn: { step: 0.05, max: 3 },                 // a failure: +5 points for that illness, at most 3 times
  labs: 2, labPrices: [20e9, 60e9, 150e9, 300e9],
  nameMax: 20,
};
