/* =====================================================================
   data/tvnet.js — NUMBERS FOR THE TV NETWORK (batch 23)
   Rules: js/biz/tvnet.js. A channel's income is what it earns with three
   ordinary, new shows in their best slots.
   ===================================================================== */
GameData.tvnet = {
  price: 400e6,
  channels: [                                    // bought in this order
    { id: 'local',     name: 'Local',     price: 0,   income: 15e6 },
    { id: 'national',  name: 'National',  price: 1e9, income: 40e6 },
    { id: 'streaming', name: 'Streaming', price: 3e9, income: 100e6 },
    { id: 'world',     name: 'World',     price: 6e9, income: 200e6 },
  ],
  slots: [                                       // part = share of the channel's income
    { id: 'morning', name: 'Morning', icon: 'sun',  part: 0.25 },
    { id: 'evening', name: 'Evening', icon: 'tv',   part: 0.55 },
    { id: 'night',   name: 'Night',   icon: 'moon', part: 0.20 },
  ],
  // fit = how well it does in the morning, evening and at night
  kinds: [
    { id: 'news',   name: 'News',      fit: [1, 0.7, 0.4],   names: ['First Light', 'The Daily Brief', 'World at Eight', 'Front Page', 'On the Hour', 'City Report'] },
    { id: 'kids',   name: 'Kids',      fit: [1, 0.4, 0.1],   names: ['Bubble Club', 'Captain Sock', 'Tiny Planet', 'Dino Friends', 'The Paint Box', 'Robot Pals'] },
    { id: 'drama',  name: 'Drama',     fit: [0.4, 1, 0.7],   names: ['Harbour Street', 'The Last Heir', 'Cold Water', 'Glass Houses', 'Northbound', 'Family Matters'] },
    { id: 'quiz',   name: 'Quiz',      fit: [0.7, 1, 0.4],   names: ['Beat the Clock', 'Double Down', 'Name That Place', 'The Big Board', 'Final Answer', 'Brain Race'] },
    { id: 'talk',   name: 'Talk show', fit: [0.7, 0.4, 1],   names: ['Up Late', 'The Red Sofa', 'Tell Me More', 'Midnight Guests', 'One on One', 'After Hours'] },
    { id: 'horror', name: 'Horror',    fit: [0.1, 0.7, 1],   names: ['The Cellar', 'Do Not Answer', 'Black Lake', 'Room Nine', 'The Quiet Ones', 'Nightfall'] },
  ],
  startShows: ['news', 'drama', 'talk'],         // one for each slot of the first channel
  same: 0.2,                                     // −20% for each other channel with the same kind in that slot
  ratings: [                                     // worst first; chance when a new show is made
    { id: 'flop', name: 'Flop',     mult: 0.6, chance: 0.25 },
    { id: 'ok',   name: 'Ordinary', mult: 1,   chance: 0.5 },
    { id: 'hit',  name: 'Hit',      mult: 1.5, chance: 0.25 },
  ],
  makeHours: 6,                                  // a show or a new season
  costHours: 8,                                  // a show costs this many hours of the slot's income
  season: { part: 0.5, drop: 0.25 },             // half the price; 1 in 4 drops one step
  fresh: { low: 0.4, days: 8, stale: 0.7, below: 0.95 },   // stale = time to renew; not above 95%
  nameMax: 20,
};
