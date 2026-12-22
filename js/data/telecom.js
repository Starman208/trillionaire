/* =====================================================================
   data/telecom.js — NUMBERS FOR THE TELECOM COMPANY (batch 23)
   Rules: js/biz/telecom.js.
     fullIncome  the whole map on 6G, without the mobile masts
     people      how many live on one square (only the proportions count)
     reach       'round' = 8 squares around, 'cross' = 4 next to it
   ===================================================================== */
GameData.telecom = {
  price: 2.5e9,
  size: 8,                                       // the map is 8×8
  fullIncome: 3e9,
  cities: 5, towns: 14,                          // squares of each on the map
  people: { sea: 0, country: 1, town: 3, city: 6 },
  start: { towers: 3, share: 0.2 },              // the first towers reach about 20% of the people
  signals: [
    { g: 4, name: '4G', licence: 0,    price: 1e9,   hours: 2, reach: 'round', pay: 0.1 },
    { g: 5, name: '5G', licence: 10e9, price: 2e9,   hours: 4, reach: 'cross', pay: 0.3 },
    { g: 6, name: '6G', licence: 40e9, price: 2.5e9, hours: 8, reach: 'none',  pay: 1 },
  ],
  teams: 4,                                      // towers being built at the same time
  masts: 3, mastBonus: 0.05,                     // each mast in a busy square: +5% income
  busyHours: 12,
  busy: ['Concert', 'Football match', 'Festival', 'Marathon', 'Street market', 'Royal visit', 'Air show', 'Protest'],
  managerPayback: 200,                           // hours: a manager builds nothing slower than this
};
