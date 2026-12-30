/* =====================================================================
   data/research.js — THE RESEARCH TREE. Rules: js/systems/research.js
   ---------------------------------------------------------------------
   Every sector has the same six steps; only names and prices differ:

            start            +3% income
            /   \
        lean     safe        lower costs  |  fewer and shorter disasters
         |  \   /
       build scale           cheaper upgrades  |  +6% income
          \   /
           top               +10% income

   price = the sector's base × times.
   ===================================================================== */
GameData.research = {
  steps: [
    { id: 'start', needs: [],                 times: 1,    hours: 2,  income: 0.03,   text: '+3% income' },
    { id: 'lean',  needs: ['start'],          times: 12,   hours: 6,  costs: 0.04,    text: '4% lower costs' },
    { id: 'safe',  needs: ['start'],          times: 10,   hours: 4,  safe: true,     text: 'Disasters: a third fewer, half as long' },
    { id: 'build', needs: ['lean'],           times: 120,  hours: 8,  upgrades: 0.06, text: 'Upgrades cost 6% less' },
    { id: 'scale', needs: ['lean', 'safe'],   times: 3000, hours: 16, income: 0.06,   text: '+6% income' },
    { id: 'top',   needs: ['build', 'scale'], times: 1e5,  hours: 48, income: 0.1,    text: '+10% income' },
  ],
  sectors: {
    retail:    { base: 2e6,  names: ['Customer data', 'Smart shelves', 'Fire-safe stores', 'Ready-made shop fittings', 'Own brands', 'Stores that restock themselves'] },
    transport: { base: 3e6,  names: ['Route planning', 'Fuel saving', 'Driver safety', 'Standard depots', 'Live traffic control', 'Self-driving fleets'] },
    industry:  { base: 5e6,  names: ['Better tools', 'Zero waste', 'Safety sensors', 'Building blocks', 'Robot arms', 'Factories that run at night'] },
    energy:    { base: 15e6, names: ['Better surveys', 'Waste heat', 'Storm-proof sites', 'Modular plants', 'Smart grid', 'Fusion power'] },
    tech:      { base: 10e6, names: ['Faster testing', 'Green data centres', 'Cyber shield', 'Reusable code', 'Custom chips', 'Quantum computers'] },
    finance:   { base: 8e6,  names: ['Digital records', 'Paperless offices', 'Fraud alarms', 'Standard branches', 'Risk models', 'Predictive medicine'] },
    media:     { base: 6e6,  names: ['Audience data', 'Shared studios', 'Crowd safety', 'Ready-to-build sets', 'Loyalty club', 'Virtual worlds'] },
  },
  // The group's own branch, one after the other.
  group: [
    { id: 'lab2',   name: 'Second lab',        icon: 'atom',   price: 500e6, hours: 12, text: 'Research two things at once' },
    { id: 'campus', name: 'Research campus',   icon: 'building', price: 10e9, hours: 24, text: 'Research is 15% faster' },
    { id: 'lab3',   name: 'Third lab',         icon: 'atom',   price: 300e9, hours: 48, text: 'Research three things at once' },
    { id: 'minds',  name: 'The best minds',    icon: 'brain',  price: 5e12,  hours: 72, text: '+2% income for every company' },
  ],
  faster: 0.85, minds: 0.02,
  todoAt: 0.2,                       // Today mentions a free lab when a step costs less than this part of your cash
};
