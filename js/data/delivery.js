/* =====================================================================
   data/delivery.js — NUMBERS FOR THE DELIVERY GIANT (batch 31)
   Rules: js/biz/delivery.js. A merger: Restaurant + Railway + Shipping.
   ===================================================================== */
GameData.delivery = {
  price: 60e9,
  base: 8.5e9,                     // per hour, whatever you promise
  perSize: 2.85e9,                 // a place earns this × its size, per hour, with same-day on a usual day
  warehouse: 12.5e9,               // price of a warehouse, × the size of the place
  hours: 8,                        // to build one
  teams: 4,                        // warehouses being built at the same time
  most: 5,                         // warehouses in one place
  roundHours: 12,                  // then the number of orders changes
  /* Same-day needs 5 on a usual day and `most` is 5: so even when everything is
     built, busy days need a slower promise. That keeps the choice alive. */
  // need: warehouses on a usual day. pay: share of the full income.
  promises: [
    { name: '3-day',    need: 1, pay: 0.25 },
    { name: 'Next-day', need: 2, pay: 0.55 },
    { name: 'Same-day', need: 5, pay: 1 },
  ],
  broken: 0.2,                     // pay when you promised too much
  orders: [
    { name: 'Quiet',   mult: 0.75 },
    { name: 'Usual',   mult: 1 },
    { name: 'Busy',    mult: 1.25 },
    { name: 'Rush',    mult: 1.5 },
  ],
  december: { orders: 1.2, pay: 1.25 },   // more orders, and gifts pay better
  todoAt: 0.85,                    // remind you when you earn less than this share of what you could
  start: 'london',                 // one warehouse here from the start
  places: [
    { id: 'london',    name: 'London',      size: 10, lon: 0,    lat: 51 },
    { id: 'newyork',   name: 'New York',    size: 12, lon: -74,  lat: 41 },
    { id: 'la',        name: 'Los Angeles', size: 10, lon: -118, lat: 34 },
    { id: 'mexico',    name: 'Mexico City', size: 6,  lon: -99,  lat: 19 },
    { id: 'saopaulo',  name: 'São Paulo',   size: 8,  lon: -47,  lat: -23 },
    { id: 'frankfurt', name: 'Frankfurt',   size: 11, lon: 14,   lat: 48 },
    { id: 'lagos',     name: 'Lagos',       size: 5,  lon: 4,    lat: 7 },
    { id: 'dubai',     name: 'Dubai',       size: 6,  lon: 55,   lat: 25 },
    { id: 'mumbai',    name: 'Mumbai',      size: 10, lon: 73,   lat: 19 },
    { id: 'shanghai',  name: 'Shanghai',    size: 12, lon: 121,  lat: 31 },
    { id: 'tokyo',     name: 'Tokyo',       size: 8,  lon: 140,  lat: 36 },
    { id: 'sydney',    name: 'Sydney',      size: 5,  lon: 151,  lat: -34 },
  ],
  map: {
    lon: -168, lat: 76, dLon: 6, dLat: 6,
    rows: [
      '..................######................###########.......',
      '##############.....####.......############################',
      '.############..#...##........##..#######################..',
      '......############.........#.#.####################...#...',
      '.......###########..........#######################.......',
      '.......##########.........##..####################.#......',
      '........#######...........##....################.#........',
      '.........#####............#####...##############..........',
      '..........##..............###########..#########..........',
      '...........###...........############...##..##............',
      '.............#...........##########.........##..#.........',
      '...............###........##########......................',
      '...............#####..........#####.........#.##..........',
      '..............########........#####................#......',
      '...............#######........#####.......................',
      '................######........#####.............####......',
      '................#####.........####.#...........######.....',
      '................####...........##..............######.....',
      '................###................................##.....',
      '................##........................................',
      '................#.........................................',
      '................#.........................................',
    ],
  },
};
