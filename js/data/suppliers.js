/* =====================================================================
   data/suppliers.js — WHO CAN SUPPLY WHOM (batch 29)
   Rules: js/suppliers.js. Left: the supplier. Right: its customers.
   ===================================================================== */
GameData.suppliers = {
  pct: 0.05,            // extra income for the customer…
  bigPct: 0.1,          // …or this, when the supplier is big enough:
  bigAt: 0.1,           // it earns at least a tenth of what the customer does
  customers: 2,         // at most, for each supplier
  changeHours: 24,      // a link stays for at least a day
  supplies: {
    farm:    ['restaurant', 'foodgiant', 'themepark', 'megastore'],
    oil:     ['airline', 'taxi', 'shipping'],
    mining:  ['construction', 'factory', 'carmaker'],
    power:   ['factory', 'chips', 'ailab', 'robotaxi'],
    chips:   ['it', 'telecom', 'carmaker', 'robotaxi'],
    telecom: ['ridehail', 'tvnet', 'bank', 'robotaxi'],
  },
};
