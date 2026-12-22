/* =====================================================================
   data/mediagroup.js — NUMBERS FOR THE MEDIA GROUP (batch 24)
   Rules: js/biz/mediagroup.js. People are counted in millions.
   ===================================================================== */
GameData.mediagroup = {
  base: 100,                                     // subscribers who are always there
  perMillion: 0.15e9,                            // income an hour for each million
  roundHours: 8,                                 // a new auction
  sizes: [
    { id: 'small',  name: 'Small',  people: 25,  days: 3 },
    { id: 'medium', name: 'Medium', people: 80,  days: 5 },
    { id: 'big',    name: 'Big',    people: 200, days: 7 },
  ],
  // How many hours the fans take to arrive, and to leave when it ends.
  speed: { sport: { in: 12, out: 12 }, film: { in: 36, out: 48 } },
  kinds: [
    { id: 'football',  name: 'Football',     group: 'sport', icon: 'trophy',  names: ['City Cup', 'National League', 'World Championship'] },
    { id: 'tennis',    name: 'Tennis',       group: 'sport', icon: 'circle',  names: ['Indoor Open', 'Grass Court Tour', 'Grand Finals'] },
    { id: 'racing',    name: 'Motor racing', group: 'sport', icon: 'car',     names: ['Rally Weekend', 'Touring Series', 'World Grand Prix'] },
    { id: 'athletics', name: 'Athletics',    group: 'sport', icon: 'award',   names: ['City Marathon', 'Indoor Games', 'Summer World Games'] },
    { id: 'action',    name: 'Action films', group: 'film',  icon: 'flame',   names: ['Heist Night', 'Agent Trilogy', 'Hero Saga'] },
    { id: 'comedy',    name: 'Comedy films', group: 'film',  icon: 'users',   names: ['Holiday Laughs', 'Family Reunion Set', 'Comedy Greats'] },
    { id: 'drama',     name: 'Drama films',  group: 'film',  icon: 'film',    names: ['Festival Picks', 'Award Winners', 'Classics Library'] },
    { id: 'cartoon',   name: 'Animation',    group: 'film',  icon: 'castle',  names: ['Bedtime Stories', 'Animal Adventures', 'Magic Kingdom Set'] },
  ],
  same: 0.75,                                    // a second right of one kind brings 25% fewer people
  price: { ratio: 0.35, spread: 0.1 },           // usual price = 35% of what the right earns, give or take 10%
  interest: [                                    // the rival's secret bid, as a share of the usual price
    { id: 'quiet',  name: 'Quiet',  tone: 'green', rival: [0.6, 1] },
    { id: 'normal', name: 'Normal', tone: 'blue',  rival: [0.8, 1.2] },
    { id: 'hot',    name: 'Hot',    tone: 'red',   rival: [1, 1.5] },
  ],
  bid: { min: 50, max: 160, step: 5 },           // what you can bid, in % of the usual price
  rooms: 4, roomPrices: [75e9, 150e9, 300e9, 550e9, 950e9, 1.5e12],
  /* Subscription price. pay = what each person pays. Every day people care
     a lot, a bit or hardly at all about the price; people = how many stay
     on such a day. The best price is therefore a new choice each day. */
  prices: [
    { id: 'low',    name: 'Low',    pay: 0.8, people: { lot: 1.4, some: 1.2,  little: 1.05 } },
    { id: 'normal', name: 'Normal', pay: 1,   people: { lot: 1,   some: 1,    little: 1 } },
    { id: 'high',   name: 'High',   pay: 1.2, people: { lot: 0.65, some: 0.8, little: 0.93 } },
  ],
  moods: [
    { id: 'lot',    text: 'People watch their money today' },
    { id: 'some',   text: 'People care a bit about the price today' },
    { id: 'little', text: 'People hardly look at the price today' },
  ],
  manager: { noSmall: 7 },                       // with this many rooms a manager skips small rights
};
