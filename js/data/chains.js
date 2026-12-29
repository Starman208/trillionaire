/* =====================================================================
   data/chains.js — SUPPLY CHAINS. Rules: js/systems/chains.js
   ---------------------------------------------------------------------
   Each chain is a row of steps; one step sells to the next. A step can be
   filled by any one of the businesses named in it.
   ===================================================================== */
GameData.chains = {
  buyer: 0.02,       // costs saved by a company that buys from your own (2% of its costs)
  seller: 0.01,      // …and by the one that sells to it: a sure customer
  full: 0.02,        // extra for everyone in a chain without gaps
  max: 0.1,          // never more than this part of a company's costs
  list: [
    { id: 'food',    name: 'Farm to table',    icon: 'utensils', color: '#7bb04a', steps: [['farm'], ['restaurant', 'foodgiant'], ['shipping', 'delivery'], ['shop', 'megastore']] },
    { id: 'wheels',  name: 'Steel to street',  icon: 'car',      color: '#d06a5a', steps: [['mining'], ['factory'], ['carmaker'], ['dealership'], ['taxi', 'ridehail', 'robotaxi']] },
    { id: 'build',   name: 'Ore to office',    icon: 'crane',    color: '#c9a24a', steps: [['mining'], ['factory'], ['construction']] },
    { id: 'fashion', name: 'Thread to shelf',  icon: 'shirt',    color: '#d4729b', steps: [['factory'], ['clothing'], ['shop', 'megastore']] },
    { id: 'travel',  name: 'Fuel to holiday',  icon: 'plane',    color: '#4ba3e3', steps: [['oil'], ['airline'], ['resort'], ['themepark']] },
    { id: 'digital', name: 'Power to people',  icon: 'chip',     color: '#5aa0c8', steps: [['power'], ['chips'], ['telecom'], ['it', 'ailab']] },
    { id: 'machine', name: 'Chip to orbit',    icon: 'robot',    color: '#6d9fd8', steps: [['chips'], ['robots'], ['space']] },
    { id: 'freight', name: 'Rails to door',    icon: 'train',    color: '#6fa86a', steps: [['power'], ['railway'], ['shipping', 'delivery']] },
    { id: 'money',   name: 'Vault to till',    icon: 'bank',     color: '#3fb67b', steps: [['bank'], ['payments'], ['insurance']] },
    { id: 'care',    name: 'Lab to patient',   icon: 'hospital', color: '#e07a7a', steps: [['insurance'], ['hospital'], ['pharma']] },
    { id: 'screen',  name: 'Signal to show',   icon: 'tv',       color: '#c56be0', steps: [['telecom'], ['tvnet'], ['mediagroup'], ['themepark']] },
  ],
};
