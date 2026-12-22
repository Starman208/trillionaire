/* =====================================================================
   data/resort.js — NUMBERS FOR THE RESORT GROUP (batch 26)
   Rules: js/biz/resort.js.
     peak    the day of the year when it is busiest (15 = 15 January)
     swing   how much the season matters: 0.8 = from 180% down to 20%
     price   opening it; making it bigger costs `sizes[].price` × this
   ===================================================================== */
GameData.resort = {
  price: 30e9,
  base: 20e9,                                    // the travel company itself, per hour
  local: 1.6e9,                                  // guests who come by themselves: per size, × season
  flown: 4.9e9,                                  // one planeload, per hour, × season × wish
  wish: { wanted: 2, other: 1, unwanted: 0.5 },  // does the resort suit this group?
  groupHours: 8,                                 // then a new group of travellers comes
  kinds: [
    { id: 'beach',  name: 'Beach',  icon: 'sun' },
    { id: 'ski',    name: 'Ski',    icon: 'mountain' },
    { id: 'city',   name: 'City',   icon: 'building' },
    { id: 'safari', name: 'Safari', icon: 'leaf' },
  ],
  places: [                                      // cheapest first; the first one is yours from the start
    { id: 'paris',      name: 'Paris',      where: 'France',       kind: 'city',   peak: 170, swing: 0.2, price: 0,     wiki: 'Paris' },
    { id: 'goldcoast',  name: 'Gold Coast', where: 'Australia',    kind: 'beach',  peak: 359, swing: 0.5, price: 60e9,  wiki: 'Gold_Coast,_Queensland' },
    { id: 'zermatt',    name: 'Zermatt',    where: 'Switzerland',  kind: 'ski',    peak: 25,  swing: 0.8, price: 80e9,  wiki: 'Zermatt' },
    { id: 'kruger',     name: 'Kruger',     where: 'South Africa', kind: 'safari', peak: 240, swing: 0.3, price: 100e9, wiki: 'Kruger_National_Park' },
    { id: 'santorini',  name: 'Santorini',  where: 'Greece',       kind: 'beach',  peak: 205, swing: 0.7, price: 120e9, wiki: 'Santorini' },
    { id: 'queenstown', name: 'Queenstown', where: 'New Zealand',  kind: 'ski',    peak: 210, swing: 0.8, price: 140e9, wiki: 'Queenstown,_New_Zealand' },
    { id: 'tokyo',      name: 'Tokyo',      where: 'Japan',        kind: 'city',   peak: 95,  swing: 0.2, price: 160e9, wiki: 'Tokyo' },
    { id: 'serengeti',  name: 'Serengeti',  where: 'Tanzania',     kind: 'safari', peak: 220, swing: 0.4, price: 180e9, wiki: 'Serengeti_National_Park' },
    { id: 'aspen',      name: 'Aspen',      where: 'USA',          kind: 'ski',    peak: 20,  swing: 0.8, price: 200e9, wiki: 'Aspen,_Colorado' },
    { id: 'maldives',   name: 'Maldives',   where: 'Indian Ocean', kind: 'beach',  peak: 40,  swing: 0.3, price: 240e9, wiki: 'Maldives' },
  ],
  leastPrice: 60e9,                              // Paris was free, but growing it isn't
  // A resort of size n has room for n planeloads of guests.
  sizes: [
    { name: 'Small', price: 1, hours: 24 },
    { name: 'Large', price: 2, hours: 36 },
    { name: 'Grand', price: 3, hours: 48 },
  ],
  teams: 2,                                      // building sites at the same time
  startPlanes: 2,
  planePrices: [40e9, 60e9, 80e9, 100e9, 120e9, 140e9, 160e9, 180e9, 200e9, 220e9],   // up to 12 planes
  // Who is travelling (only words).
  groups: ['Families from Canada', 'Students from Spain', 'Couples from Brazil', 'A choir from Wales', 'Teachers from India',
    'Honeymooners from Korea', 'Retired neighbours from Norway', 'Football fans from Mexico', 'Nurses from Ireland', 'A chess club from Poland'],
  todoAt: 0.1,                                   // remind you when other routes would earn 10% more
};
