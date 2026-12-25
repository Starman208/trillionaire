/* =====================================================================
   data/office.js — LOGOS, PHONE CALLS, WEEKLY REPORT (batch 20)
   ---------------------------------------------------------------------
   names    what you can pick when you edit a company (js/names.js)
   calls    the phone calls and their stories (js/calls.js)
   weekly   when the newspaper comes out (js/weekly.js)
   ===================================================================== */

GameData.names = {
  max: 20,          // longest company name
  icons: ['briefcase', 'building', 'crown', 'star', 'shield', 'gem', 'rocket', 'globe', 'anchor', 'heart', 'flame', 'sun',
    'leaf', 'zap', 'atom', 'trophy', 'truck', 'plane', 'factory', 'coins', 'home', 'tower', 'cog', 'utensils'],
  colors: ['#e05a5a', '#e38a4f', '#e3b341', '#7bb04a', '#3fb67b', '#2fa6a0', '#4ba3e3', '#5b6ff0', '#9b7bea', '#e0699a'],
};

GameData.calls = {
  minCompanies: 3,  // nobody rings before you own this many
  waitHours: 24,    // how long a call waits for your answer
  cashHours: 1,     // "cash now" = this many hours of the company's income
  pct: 0.10, hours: 24,             // the other choice: +10% income for 24 hours
  stars: 5, starsChance: 0.25,      // 1 in 4 calls offers Stars in place of the cash
  // The phone rings twice a day, on your own clock: [earliest hour, latest hour]
  ring: [[8, 13], [15, 21]],
  /* types: the businesses a story can be about (none = any business)
     text   {co} becomes the company's name
     now    why you get cash (or Stars)   later  why income goes up */
  stories: [
    { id: 'film', icon: 'megaphone', who: 'A film crew', types: ['robots', 'railway', 'resort', 'pharma', 'themepark', 'hospital', 'factory', 'construction', 'mining', 'power', 'chips', 'carmaker'],
      text: 'We want to shoot a chase scene at {co}. We can pay you, or put your name in every trailer.', now: 'Take the rent', later: 'Star in the trailers' },
    { id: 'tv', icon: 'activity', who: 'A TV reporter',
      text: 'We are making a programme about {co}. Shall we pay for your time, or show the whole company?', now: 'Take the fee', later: 'Show everything' },
    { id: 'wedding', icon: 'heart', who: 'A wedding planner', types: ['themepark', 'taxi', 'dealership', 'airline', 'farm', 'ridehail'],
      text: 'A famous couple wants {co} for their big day. Pay up front, or be tagged in every photo?', now: 'Take the booking', later: 'Be in the photos' },
    { id: 'football', icon: 'trophy', who: 'A football captain', types: ['resort', 'mediagroup', 'tvnet', 'shop', 'clothing', 'foodgiant', 'dealership', 'shipping', 'carmaker'],
      text: 'The team loves {co}. We can buy in bulk today, or wear your name in the next match.', now: 'Sell in bulk', later: 'Go on the shirts' },
    { id: 'festival', icon: 'flame', who: 'A festival organiser', types: ['shop', 'taxi', 'ridehail', 'farm', 'foodgiant', 'clothing', 'restaurant'],
      text: '80,000 people are coming this weekend. {co} can sell us a package, or run a stand of its own.', now: 'Sell the package', later: 'Run a stand' },
    { id: 'minister', icon: 'bank', who: 'A minister', types: ['railway', 'insurance', 'payments', 'pharma', 'telecom', 'hospital', 'bank', 'oil', 'power', 'mining', 'construction', 'space', 'shipping'],
      text: 'The country needs {co} for an urgent job. One payment now, or priority on every order until tomorrow?', now: 'Take the payment', later: 'Take priority' },
    { id: 'professor', icon: 'brain', who: 'A professor', types: ['robots', 'pharma', 'hospital', 'it', 'chips', 'ailab', 'space', 'power', 'oil', 'farm'],
      text: 'My students have studied {co}. I can buy your data, or they can fix what slows you down.', now: 'Sell the data', later: 'Let them help' },
    { id: 'gamer', icon: 'laptop', who: 'A game studio', types: ['payments', 'mediagroup', 'themepark', 'it', 'chips', 'ailab', 'taxi', 'carmaker', 'airline', 'construction'],
      text: 'We are putting {co} in our next game. A licence fee, or a level all about you?', now: 'Take the fee', later: 'Get your own level' },
    { id: 'rival', icon: 'users', who: 'A rival boss', types: ['megastore', 'robotaxi', 'robots', 'railway', 'delivery', 'insurance', 'payments', 'tvnet', 'telecom', 'bank', 'holding', 'shipping', 'factory', 'oil', 'mining', 'airline', 'shop'],
      text: 'We are closing for a day. Pay you to cover for us, or send all our customers to {co}?', now: 'Get paid to cover', later: 'Take the customers' },
    { id: 'chef', icon: 'utensils', who: 'A star chef', types: ['farm', 'foodgiant', 'shop', 'shipping', 'airline', 'restaurant'],
      text: 'I only cook with the best, and that is {co}. A big order today, or a page in my new cookbook?', now: 'Take the order', later: 'Be in the book' },
    { id: 'influencer', icon: 'phone', who: 'An influencer', types: ['megastore', 'robotaxi', 'delivery', 'resort', 'mediagroup', 'tvnet', 'telecom', 'clothing', 'shop', 'ridehail', 'dealership', 'foodgiant', 'taxi', 'restaurant'],
      text: '40 million people follow me and I adore {co}. Shall I buy a truckload, or post about you all day?', now: 'Sell the truckload', later: 'Get the posts' },
    { id: 'investor', icon: 'coins', who: 'An old investor',
      text: 'I like how you run {co}. I can thank you now, or tell all my friends to use it.', now: 'Take the thank-you', later: 'Meet the friends' },
  ],
};

GameData.weekly = { hour: 9, keep: 8 };   // Sundays at 9:00, the last 8 are kept
