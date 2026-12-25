/* =====================================================================
   data/robotaxi.js — NUMBERS FOR THE ROBOTAXI COMPANY (batch 42)
   Rules: js/biz/robotaxi.js.
     price   the cars for a city       perHr   what it earns at 100%
     streets easy, normal or busy: changes every chance in that city
   ===================================================================== */
GameData.robotaxi = {
  base: 4e9,                                     // your app with human drivers, per hour, for good
  grades: [                                      // pay × perHr, and the chance to reach that grade
    { pay: 0.7,  chance: 1 },
    { pay: 0.9,  chance: 0.95 },
    { pay: 1.1,  chance: 0.85 },
    { pay: 1.35, chance: 0.72 },
    { pay: 1.65, chance: 0.58 },
  ],
  incident: 2,                                   // grades an incident costs (never below grade 1)
  streets: { easy: { name: 'Easy streets', add: 0.1 }, normal: { name: 'Normal streets', add: 0 }, busy: { name: 'Busy streets', add: -0.1 } },
  testHours: 8, teams: 3,
  licenceHours: 240,                             // 10 days
  software: { add: 0.02, prices: [25e9, 45e9, 75e9, 105e9, 135e9] },
  labAdd: 0.05,                                  // while you own an AI lab
  manager: { grade: 3, leadHours: 48 },          // stops at this grade, tests this long before a licence ends
  soonHours: 24,                                 // the to-do "a licence ends within a day"
  cities: [                                      // cheapest first
    { id: 'lisbon',   name: 'Lisbon',      wiki: 'Lisbon',        streets: 'easy',   price: 7e9,   perHr: 700e6 },
    { id: 'istanbul', name: 'Istanbul',    wiki: 'Istanbul',      streets: 'normal', price: 11e9,  perHr: 1e9 },
    { id: 'jakarta',  name: 'Jakarta',     wiki: 'Jakarta',       streets: 'busy',   price: 17e9,  perHr: 1.3e9 },
    { id: 'mexico',   name: 'Mexico City', wiki: 'Mexico_City',   streets: 'easy',   price: 26e9,  perHr: 1.8e9 },
    { id: 'saopaulo', name: 'São Paulo',   wiki: 'São_Paulo',     streets: 'normal', price: 40e9,  perHr: 2.4e9 },
    { id: 'mumbai',   name: 'Mumbai',      wiki: 'Mumbai',        streets: 'busy',   price: 63e9,  perHr: 3.3e9 },
    { id: 'la',       name: 'Los Angeles', wiki: 'Los_Angeles',   streets: 'easy',   price: 97e9,  perHr: 4.6e9 },
    { id: 'paris',    name: 'Paris',       wiki: 'Paris',         streets: 'normal', price: 150e9, perHr: 6.2e9 },
    { id: 'london',   name: 'London',      wiki: 'London',        streets: 'busy',   price: 233e9, perHr: 8.5e9 },
    { id: 'shanghai', name: 'Shanghai',    wiki: 'Shanghai',      streets: 'easy',   price: 361e9, perHr: 11.6e9 },
    { id: 'tokyo',    name: 'Tokyo',       wiki: 'Tokyo',         streets: 'normal', price: 560e9, perHr: 15.9e9 },
    { id: 'newyork',  name: 'New York',    wiki: 'New_York_City', streets: 'busy',   price: 868e9, perHr: 21.7e9 },
  ],
  // What goes wrong now and then. Nobody is ever hurt.
  incidents: ['It scratched a bumper while parking', 'It stopped at a broken traffic light and waited for an hour', 'It followed a marching band across town',
    'It gave way to a statue', 'It took a flock of pigeons for a queue', 'It got lost in a car park', 'It drove around the same roundabout nine times'],
};
