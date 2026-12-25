/* =====================================================================
   data/launches.js — NUMBERS FOR ROCKET LAUNCHES (batch 40)
   Only for the Space agency. Rules: js/biz/launches.js.
   "Stage" = how many of the 12 stages are done (data.js → programmes).
   ===================================================================== */
GameData.launches = {
  roundHours: 8,                   // new customers come this often…
  waitHours: 24,                   // …and wait this long
  payHours: 72,                    // cargo in space pays for 3 days
  spread: 0.15,                    // what customers pay differs by up to 15%
  insurance: 0.1,                  // a failed launch pays 10% of what the cargo would have earned
  windowHours: 6,                  // launches at 0:00, 6:00, 12:00 and 18:00 on the phone's clock
  aheadHours: 2,                   // book at least this long before
  forecastHours: 24,               // how far ahead you can see the weather (and book)
  managerChance: 0.8,              // a manager never takes a bigger risk than this
  goal: 2,                         // the daily goal: launch this many

  // How many customers come each round, from which stage on.
  customers: [{ stage: 4, n: 2 }, { stage: 7, n: 3 }, { stage: 9, n: 4 }],

  // The first launch pad comes with the stage "First rocket".
  pads: [{ stage: 4, price: 0 }, { stage: 6, price: 5e9 }, { stage: 9, price: 15e9 }],

  // share = how often it is like this (together 1).
  weather: [
    { id: 'clear',  name: 'Clear',  icon: 'sun',   share: 0.35 },
    { id: 'cloudy', name: 'Cloudy', icon: 'cloud', share: 0.3 },
    { id: 'windy',  name: 'Windy',  icon: 'wind',  share: 0.22 },
    { id: 'storm',  name: 'Storm',  icon: 'zap',   share: 0.13 },
  ],
  // The chance that a launch works, for each kind of weather.
  rockets: [
    { id: 'small',  name: 'Small',  stage: 4, carries: 1, chance: { clear: 0.97, cloudy: 0.93, windy: 0.85, storm: 0.65 } },
    { id: 'medium', name: 'Medium', stage: 5, carries: 2, chance: { clear: 0.96, cloudy: 0.88, windy: 0.7,  storm: 0.45 } },
    { id: 'heavy',  name: 'Heavy',  stage: 7, carries: 3, chance: { clear: 0.95, cloudy: 0.8,  windy: 0.55, storm: 0.25 } },
  ],

  newest: 3,                       // customers bring one of the 3 newest cargos
  // first = the first one ever gets a line in the company history.
  cargo: [
    { id: 'smallsat',  stage: 4,  name: 'Small satellite',     icon: 'antenna', pay: 45e6 },
    { id: 'weather',   stage: 5,  name: 'Weather satellite',   icon: 'cloud',   pay: 55e6 },
    { id: 'internet',  stage: 6,  name: 'Internet satellites', icon: 'wifi',    pay: 70e6 },
    { id: 'telescope', stage: 7,  name: 'Space telescope',     icon: 'star',    pay: 85e6 },
    { id: 'tourists',  stage: 8,  name: 'Space tourists',      icon: 'users',   pay: 110e6, first: 'tourists' },
    { id: 'supplies',  stage: 9,  name: 'Station supplies',    icon: 'box',     pay: 135e6 },
    { id: 'rover',     stage: 10, name: 'Moon rover',          icon: 'car',     pay: 185e6, first: 'moon' },
    { id: 'moonbase',  stage: 11, name: 'Moon base parts',     icon: 'moon',    pay: 250e6, first: 'moon' },
    { id: 'probe',     stage: 12, name: 'Mars probe',          icon: 'globe',   pay: 350e6, first: 'mars' },
  ],
  // Made-up customers.
  who: ['Skylark Networks', 'Aurora Weather', 'Blue Comet Labs', 'Northstar Institute', 'Cloudberry Maps', 'Ringside Travel',
    'Halo Broadband', 'Pebble Robotics', 'Far Side Mining', 'Zenith University', 'Tidewatch', 'Red Dune Society',
    'Lantern Observatory', 'Fernweh Tours', 'Polaris Foods', 'Quiet Orbit Co.'],
};
