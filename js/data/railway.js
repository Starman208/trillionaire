/* =====================================================================
   data/railway.js — NUMBERS FOR THE RAILWAY (batch 31)
   Rules: js/biz/railway.js.
   ===================================================================== */
GameData.railway = {
  price: 35e9,
  base: 0.5e9,                     // per hour, before any track pays
  perSize: 45e6,                   // a track earns this × the sizes of its two cities, per hour
  perKm: 20e6,                     // price of a kilometre of track
  kmPerHour: 40,                   // how fast a team builds
  teams: 2,                        // tracks being built at the same time
  dayFrom: 8, nightFrom: 20,       // the clock: day 8:00 to 20:00, then night
  trains: 10,                      // you split these: passengers or cargo
  start: { day: 7, night: 3 },     // passenger trains at first = the best split without any news
  // Share of the income left when the split is 0, 1, 2… trains off.
  keep: [1, 0.93, 0.82, 0.7, 0.58, 0.47, 0.38, 0.3, 0.25, 0.22, 0.2],
  todoAt: 0.85,                    // remind you when less than this is left
  /* The news, different every day and every night.
     Travellers: -2 … +2 passenger trains. Cargo: -1 … +1 cargo trains. */
  travel: ['Hardly anyone is travelling', 'Fewer travellers than usual', 'The usual number of travellers', 'More travellers than usual', 'A big holiday rush: stations are packed'],
  cargo: ['Few goods to move', 'The usual amount of goods', 'Harbours are full of goods to move'],
  // size: how much a city brings in. lon, lat: where it is on the map.
  cities: [
    { id: 'lon', name: 'London',     size: 5, lon: -0.1, lat: 51.5 },
    { id: 'par', name: 'Paris',      size: 5, lon: 2.3,  lat: 48.9 },
    { id: 'bru', name: 'Brussels',   size: 2, lon: 4.4,  lat: 50.8 },
    { id: 'ams', name: 'Amsterdam',  size: 3, lon: 4.9,  lat: 52.4 },
    { id: 'ber', name: 'Berlin',     size: 4, lon: 13.4, lat: 52.5 },
    { id: 'cop', name: 'Copenhagen', size: 2, lon: 12.6, lat: 55.7 },
    { id: 'war', name: 'Warsaw',     size: 3, lon: 21,   lat: 52.2 },
    { id: 'pra', name: 'Prague',     size: 2, lon: 14.4, lat: 50.1 },
    { id: 'mun', name: 'Munich',     size: 3, lon: 11.6, lat: 48.1 },
    { id: 'vie', name: 'Vienna',     size: 3, lon: 16.4, lat: 48.2 },
    { id: 'bud', name: 'Budapest',   size: 2, lon: 19,   lat: 47.5 },
    { id: 'mil', name: 'Milan',      size: 3, lon: 9.2,  lat: 45.5 },
    { id: 'rom', name: 'Rome',       size: 4, lon: 12.5, lat: 41.9 },
    { id: 'bar', name: 'Barcelona',  size: 3, lon: 2.2,  lat: 41.4 },
    { id: 'mad', name: 'Madrid',     size: 4, lon: -3.7, lat: 40.4 },
    { id: 'lis', name: 'Lisbon',     size: 2, lon: -9.1, lat: 38.7 },
  ],
  // [from, to, km]. The first one is there from the start.
  tracks: [
    ['lon', 'par', 490], ['par', 'bru', 310], ['bru', 'ams', 210], ['ams', 'ber', 660], ['par', 'mun', 830],
    ['par', 'bar', 1040], ['par', 'mil', 850], ['bar', 'mad', 620], ['mad', 'lis', 630], ['ber', 'pra', 350],
    ['ber', 'war', 570], ['ber', 'cop', 440], ['ber', 'mun', 620], ['mun', 'vie', 440], ['mun', 'mil', 490],
    ['mil', 'rom', 570], ['vie', 'pra', 330], ['vie', 'bud', 240], ['war', 'pra', 680], ['ams', 'cop', 790],
    ['bar', 'mil', 980], ['bud', 'war', 700],
  ],
  // The map: # = land. Left edge and top in degrees, then the size of one dot.
  map: {
    lon: -11, lat: 60, dLon: 1.25, dLat: 0.8,
    rows: [
      '.............##########........',
      '.............###..####......###',
      '....###...........####......###',
      '....###.........#.####....#.###',
      '....###........##..##.....#####',
      '.....##........##.##......#####',
      '..#..###.......###......#######',
      '.###..##........###############',
      '.###.####....##################',
      '.###.#####..###################',
      '......####.####################',
      '.....####.#####################',
      '.........######################',
      '........#######################',
      '......#########################',
      '......#########################',
      '.......########################',
      '........#######################',
      '........###########.###########',
      '........###########..##########',
      '.......########..###..#########',
      '..#########.......##...########',
      '..#########.......###...#######',
      '..#########........###..#######',
      '.#########.....#.....##..###...',
      '.########......#.....#...###...',
      '.########............#...##....',
      '.#######...........###....#....',
      '..######............#.....#....',
      '...##.....########.............',
    ],
  },
};
