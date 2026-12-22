/* =====================================================================
   data/payments.js — NUMBERS FOR THE PAYMENTS COMPANY (batch 30)
   Rules: js/biz/payments.js. A merger: Insurance + Bank + IT.
   ===================================================================== */
GameData.payments = {
  price: 12e9,
  base: 6e9,                       // per hour, with perfect checks
  roundHours: 8,                   // then the best setting moves
  least: 1, most: 9, start: 5,     // how strict the checks can be
  // Share of the income left when the setting is 0, 1, 2… steps off.
  keep: [1, 0.92, 0.78, 0.62, 0.5, 0.4, 0.33, 0.28, 0.25],
  todoAt: 0.8,                     // remind you when less than this is left
  /* The two hints. Each has 5 levels, -2 … +2.
     Best setting = 5 + fraud level - hurry level. */
  fraud: ['Stolen cards are very rare', 'Few stolen cards around', 'The usual number of stolen cards', 'More stolen cards than usual', 'A big gang is using stolen cards'],
  hurry: ['Shoppers have all the time in the world', 'Shoppers are patient', 'Shoppers are in a normal hurry', 'Shoppers are in a hurry', 'Sale day: shoppers want to pay in a second'],
  // Who you sign up, in this order, one at a time. income per hour.
  shops: [
    { name: 'Corner cafés',       icon: 'store',     price: 12e9,  hours: 4,  income: 1e9 },
    { name: 'Market stalls',      icon: 'basket',    price: 22e9,  hours: 6,  income: 1.5e9 },
    { name: 'Restaurants',        icon: 'utensils',  price: 34e9,  hours: 8,  income: 2e9 },
    { name: 'Fashion stores',     icon: 'shirt',     price: 60e9,  hours: 12, income: 3e9 },
    { name: 'Pharmacies',         icon: 'pill',      price: 90e9,  hours: 12, income: 4e9 },
    { name: 'Cinemas and shows',  icon: 'film',      price: 125e9, hours: 16, income: 5e9 },
    { name: 'Petrol stations',    icon: 'droplet',   price: 165e9, hours: 16, income: 6e9 },
    { name: 'Hotels',             icon: 'bed',       price: 240e9, hours: 20, income: 8e9 },
    { name: 'Supermarkets',       icon: 'tag',       price: 290e9, hours: 20, income: 9e9 },
    { name: 'Airlines',           icon: 'plane',     price: 380e9, hours: 24, income: 11e9 },
    { name: 'Online shops',       icon: 'globe',     price: 440e9, hours: 24, income: 12e9 },
    { name: 'City tax offices',   icon: 'bank',      price: 520e9, hours: 24, income: 13.5e9 },
  ],
};
