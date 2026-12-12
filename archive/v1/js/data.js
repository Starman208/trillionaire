/* =====================================================================
   data.js — ALL THE GAME'S NUMBERS LIVE HERE
   ---------------------------------------------------------------------
   This file has no logic, only lists of things: businesses, mergers,
   luxury items and badges. If you want to change a price, rename a
   business or add a new yacht, this is the file to edit.

   Units used everywhere in the code:
     - money is in dollars (10_000 means $10,000 — the underscores are
       just for readability, JavaScript ignores them)
     - income is in dollars PER SECOND
     - time is in SECONDS
   ===================================================================== */

const GameData = {

  /* Money a brand-new player starts with. */
  startingCash: 10_000,

  /* ------------------------------------------------------------------
     UPGRADES
     Every business starts at level 1 when you buy it.
     Income grows in a straight line with level (level 20 earns 20x
     level 1) and is then multiplied at each "milestone" level below.

     Cost of going from level L to L+1:
         upgradeBase × upgradeCostFirst × upgradeCostGrowth^(L-1)
     so each level costs 13% more than the one before.
     ------------------------------------------------------------------ */
  maxLevel: 100,
  upgradeCostFirst: 2,      // the first upgrade costs 2x the business price
  upgradeCostGrowth: 1.13,  // each next level is 13% pricier

  /* Reaching a milestone level doubles that business's income, but the
     upgrade INTO that level takes real time ("expanding") — this is the
     "achievement" moment. While expanding, the business keeps earning. */
  milestones: [
    { level: 10,  name: 'Bronze',   mult: 2, seconds: 30 },
    { level: 25,  name: 'Silver',   mult: 2, seconds: 5 * 60 },
    { level: 50,  name: 'Gold',     mult: 2, seconds: 30 * 60 },
    { level: 75,  name: 'Platinum', mult: 2, seconds: 60 * 60 },
    { level: 100, name: 'Diamond',  mult: 2, seconds: 2 * 60 * 60 },
  ],

  /* ------------------------------------------------------------------
     SOFT TAX
     Taken automatically from income, like a marginal income-tax slab:
     only the part of your hourly income inside each band is taxed at
     that band's rate. It never stops your income.
     ------------------------------------------------------------------ */
  taxBands: [
    { upToPerHour: 10e6,     rate: 0.00 },  // first $10M/hr is tax-free
    { upToPerHour: 10e9,     rate: 0.05 },
    { upToPerHour: 10e12,    rate: 0.08 },
    { upToPerHour: Infinity, rate: 0.10 },
  ],

  /* ------------------------------------------------------------------
     THE BUSINESS LADDER
     Each rung costs 2.5–6x the previous one. "incomePerSec" is what it
     earns at level 1. Payback time (cost ÷ income) starts at 1 minute
     and stretches to ~46 hours at the top, so early game is snappy and
     late game is about planning.
     industry: used for colours and for which businesses can merge.
     ------------------------------------------------------------------ */
  businesses: [
    { id: 'shop',         name: 'Corner Shop',        emoji: '🏪', industry: 'retail',      cost: 10_000,  incomePerSec: 170,         blurb: 'Where every empire begins.' },
    { id: 'foodtruck',    name: 'Food Truck',         emoji: '🚚', industry: 'food',        cost: 40_000,  incomePerSec: 180,         blurb: 'Tacos on wheels. Lines around the block.' },
    { id: 'cafe',         name: 'Café',               emoji: '☕', industry: 'food',        cost: 100_000, incomePerSec: 220,         blurb: 'Overpriced lattes, loyal regulars.' },
    { id: 'taxi',         name: 'Taxi Company',       emoji: '🚕', industry: 'transport',   cost: 250_000, incomePerSec: 330,         blurb: 'A fleet that never sleeps.' },
    { id: 'retail',       name: 'Retail Chain',       emoji: '🛍️', industry: 'retail',      cost: 1e6,     incomePerSec: 740,         blurb: 'Stores in every mall in the city.' },
    { id: 'factory',      name: 'Factory',            emoji: '🏭', industry: 'industry',    cost: 5e6,     incomePerSec: 2_200,       blurb: 'Make it yourself, keep the margin.' },
    { id: 'shipping',     name: 'Shipping Company',   emoji: '🚢', industry: 'transport',   cost: 25e6,    incomePerSec: 6_900,       blurb: 'Containers across every ocean.' },
    { id: 'construction', name: 'Construction Firm',  emoji: '🏗️', industry: 'industry',    cost: 100e6,   incomePerSec: 19_000,      blurb: 'Skylines are built on your cranes.' },
    { id: 'hotel',        name: 'Hotel Chain',        emoji: '🏨', industry: 'hospitality', cost: 500e6,   incomePerSec: 56_000,      blurb: 'Five stars, fifty cities.' },
    { id: 'bank',         name: 'Bank',               emoji: '🏦', industry: 'finance',     cost: 2.5e9,   incomePerSec: 170_000,     blurb: 'Other people’s money, your profit.' },
    { id: 'tech',         name: 'Tech Company',       emoji: '💻', industry: 'tech',        cost: 15e9,    incomePerSec: 630_000,     blurb: 'An app on every phone on Earth.' },
    { id: 'airline',      name: 'Airline',            emoji: '✈️', industry: 'transport',   cost: 75e9,    incomePerSec: 2e6,         blurb: 'Hubs on six continents.' },
    { id: 'oil',          name: 'Oil & Gas',          emoji: '🛢️', industry: 'energy',      cost: 400e9,   incomePerSec: 7e6,         blurb: 'The world runs on what you pump.' },
    { id: 'media',        name: 'Media Network',      emoji: '📺', industry: 'tech',        cost: 2e12,    incomePerSec: 24e6,        blurb: 'You decide what the world watches.' },
    { id: 'satellite',    name: 'Satellite Network',  emoji: '🛰️', industry: 'tech',        cost: 10e12,   incomePerSec: 83e6,        blurb: 'Internet from orbit, everywhere.' },
    { id: 'fusion',       name: 'Fusion Energy',      emoji: '⚛️', industry: 'energy',      cost: 50e12,   incomePerSec: 300e6,       blurb: 'Limitless clean power. Limitless profit.' },
  ],

  /* ------------------------------------------------------------------
     MERGERS
     Merging permanently uses up the ingredient businesses (you can buy
     fresh level-1 copies again afterwards) and creates an exclusive
     business that starts at level 1 and upgrades like any other.
     "needs": [businessId, minimum level]
     "upgradeBase" sets how expensive its upgrades are (like "cost" for
     normal businesses).
     ------------------------------------------------------------------ */
  mergers: [
    { id: 'fashion',  name: 'Fashion House',    emoji: '👗', industry: 'retail',
      blurb: 'Your shops, your factory, your label.',
      needs: [['shop', 25], ['retail', 25], ['factory', 10]],
      fee: 50e6,  incomePerSec: 1.2e6,  upgradeBase: 4e9 },

    { id: 'foodempire', name: 'Food Empire',    emoji: '🍔', industry: 'food',
      blurb: 'From one truck to a global restaurant group.',
      needs: [['foodtruck', 25], ['cafe', 25], ['shipping', 10]],
      fee: 250e6, incomePerSec: 2.9e6,  upgradeBase: 16e9 },

    { id: 'travel',   name: 'Travel Empire',    emoji: '🌍', industry: 'transport',
      blurb: 'Taxi to hotel to plane — every trip pays you.',
      needs: [['taxi', 50], ['hotel', 25], ['airline', 10]],
      fee: 500e9, incomePerSec: 820e6,  upgradeBase: 46e12 },

    { id: 'holding',  name: 'Holding Company',  emoji: '🏛️', industry: 'finance',
      blurb: 'You don’t run companies. You own them.',
      needs: [['bank', 50], ['oil', 25], ['media', 25]],
      fee: 100e12, incomePerSec: 12e9,  upgradeBase: 1.5e15 },

    { id: 'space',    name: 'Space Agency',     emoji: '🚀', industry: 'tech',
      blurb: 'Private rockets, orbital cities, moon mining.',
      needs: [['construction', 50], ['tech', 25], ['satellite', 10]],
      fee: 200e12, incomePerSec: 33e9,  upgradeBase: 5.9e15 },
  ],

  /* ------------------------------------------------------------------
     LUXURY — earns nothing, but counts toward net worth. This is where
     the endless late game goes.
     ------------------------------------------------------------------ */
  luxuryCategories: [
    { id: 'homes',   name: 'Homes',   emoji: '🏠' },
    { id: 'cars',    name: 'Cars',    emoji: '🏎️' },
    { id: 'planes',  name: 'Planes',  emoji: '🛩️' },
    { id: 'yachts',  name: 'Yachts',  emoji: '🛥️' },
    { id: 'art',     name: 'Art',     emoji: '🖼️' },
    { id: 'legacy',  name: 'Legacy',  emoji: '🌌' },
  ],

  luxury: [
    // Homes
    { id: 'studio',     cat: 'homes',  emoji: '🏢', name: 'City Studio',         price: 60_000 },
    { id: 'condo',      cat: 'homes',  emoji: '🏙️', name: 'Downtown Condo',      price: 450_000 },
    { id: 'villa',      cat: 'homes',  emoji: '🏡', name: 'Suburban Villa',      price: 2.5e6 },
    { id: 'beachhouse', cat: 'homes',  emoji: '🏖️', name: 'Beach House',         price: 15e6 },
    { id: 'penthouse',  cat: 'homes',  emoji: '🌆', name: 'Sky Penthouse',       price: 90e6 },
    { id: 'chalet',     cat: 'homes',  emoji: '🏔️', name: 'Alpine Chalet',       price: 400e6 },
    { id: 'chateau',    cat: 'homes',  emoji: '🏰', name: 'French Château',      price: 2e9 },
    { id: 'estate',     cat: 'homes',  emoji: '🌳', name: 'Private Estate',      price: 12e9 },
    { id: 'palace',     cat: 'homes',  emoji: '🕌', name: 'Royal Palace',        price: 80e9 },
    // Cars
    { id: 'hatch',      cat: 'cars',   emoji: '🚗', name: 'Shiny Hatchback',     price: 18_000 },
    { id: 'coupe',      cat: 'cars',   emoji: '🚙', name: 'Sports Coupe',        price: 140_000 },
    { id: 'sedan',      cat: 'cars',   emoji: '🚘', name: 'Executive Sedan',     price: 300_000 },
    { id: 'supercar',   cat: 'cars',   emoji: '🏎️', name: 'Supercar',            price: 2.5e6 },
    { id: 'hypercar',   cat: 'cars',   emoji: '⚡', name: 'Hypercar',            price: 18e6 },
    { id: 'classic',    cat: 'cars',   emoji: '🏁', name: 'Vintage Racer',       price: 75e6 },
    { id: 'oneofone',   cat: 'cars',   emoji: '💠', name: 'One-of-One Concept',  price: 500e6 },
    // Planes
    { id: 'cessna',     cat: 'planes', emoji: '🛩️', name: 'Light Aircraft',      price: 700_000 },
    { id: 'heli',       cat: 'planes', emoji: '🚁', name: 'Private Helicopter',  price: 6e6 },
    { id: 'bizjet',     cat: 'planes', emoji: '✈️', name: 'Business Jet',        price: 70e6 },
    { id: 'longjet',    cat: 'planes', emoji: '🛫', name: 'Long-Range Jet',      price: 450e6 },
    { id: 'airliner',   cat: 'planes', emoji: '🛬', name: 'Private Airliner',    price: 6e9 },
    { id: 'supersonic', cat: 'planes', emoji: '🚀', name: 'Supersonic Jet',      price: 50e9 },
    // Yachts
    { id: 'speedboat',  cat: 'yachts', emoji: '🚤', name: 'Speedboat',           price: 350_000 },
    { id: 'sailyacht',  cat: 'yachts', emoji: '⛵', name: 'Sailing Yacht',       price: 9e6 },
    { id: 'motoryacht', cat: 'yachts', emoji: '🛥️', name: 'Motor Yacht',         price: 100e6 },
    { id: 'superyacht', cat: 'yachts', emoji: '🛳️', name: 'Superyacht',          price: 1e9 },
    { id: 'gigayacht',  cat: 'yachts', emoji: '⚓', name: 'Gigayacht',           price: 15e9 },
    { id: 'floatcity',  cat: 'yachts', emoji: '🌊', name: 'Floating City',       price: 400e9 },
    // Art
    { id: 'print',      cat: 'art',    emoji: '🎨', name: 'Street Art Print',    price: 35_000 },
    { id: 'abstract',   cat: 'art',    emoji: '🟥', name: 'Modern Abstract',     price: 1.2e6 },
    { id: 'sculpture',  cat: 'art',    emoji: '🗿', name: 'Marble Sculpture',    price: 30e6 },
    { id: 'impress',    cat: 'art',    emoji: '🌻', name: 'Impressionist Garden',price: 250e6 },
    { id: 'renais',     cat: 'art',    emoji: '🖼️', name: 'Renaissance Portrait',price: 3e9 },
    { id: 'lostmaster', cat: 'art',    emoji: '👑', name: 'The Lost Masterpiece',price: 40e9 },
    // Legacy — the absurd end game
    { id: 'island',     cat: 'legacy', emoji: '🏝️', name: 'Private Island',      price: 100e9 },
    { id: 'archipel',   cat: 'legacy', emoji: '🗺️', name: 'Tropical Archipelago',price: 2e12 },
    { id: 'orbital',    cat: 'legacy', emoji: '🛰️', name: 'Orbital Hotel Suite', price: 50e12 },
    { id: 'moonbase',   cat: 'legacy', emoji: '🌕', name: 'Moon Base',           price: 1e15 },
    { id: 'mars',       cat: 'legacy', emoji: '🔴', name: 'Mars Colony',         price: 50e15 },
    { id: 'ringworld',  cat: 'legacy', emoji: '🪐', name: 'Saturn Ring Resort',  price: 2e18 },
    { id: 'dyson',      cat: 'legacy', emoji: '☀️', name: 'Dyson Sphere',        price: 100e18 },
    { id: 'galaxy',     cat: 'legacy', emoji: '🌌', name: 'Your Own Galaxy',     price: 1e21 },
  ],

  /* ------------------------------------------------------------------
     BADGES — checked automatically by economy.js (see checkBadges).
     ------------------------------------------------------------------ */
  badges: [
    { id: 'first',     emoji: '🔑', name: 'Open for Business', desc: 'Own your first business' },
    { id: 'million',   emoji: '💵', name: 'Millionaire',       desc: 'Net worth of $1 million' },
    { id: 'billion',   emoji: '💰', name: 'Billionaire',       desc: 'Net worth of $1 billion' },
    { id: 'trillion',  emoji: '👑', name: 'Trillionaire',      desc: 'Net worth of $1 trillion' },
    { id: 'quad',      emoji: '🌠', name: 'Quadrillionaire',   desc: 'Net worth of $1 quadrillion' },
    { id: 'bronze',    emoji: '🥉', name: 'Bronze Star',       desc: 'Any business at level 10' },
    { id: 'gold',      emoji: '🥇', name: 'Gold Star',         desc: 'Any business at level 50' },
    { id: 'diamond',   emoji: '💎', name: 'Diamond Star',      desc: 'Any business at level 100' },
    { id: 'merger',    emoji: '🔗', name: 'Deal Maker',        desc: 'Complete your first merger' },
    { id: 'allmerge',  emoji: '🏛️', name: 'Conglomerate',      desc: 'Complete every merger' },
    { id: 'ladder',    emoji: '🪜', name: 'Top of the Ladder', desc: 'Own Fusion Energy' },
    { id: 'collector', emoji: '🛍️', name: 'Collector',         desc: 'Own 10 luxury items' },
    { id: 'lifestyle', emoji: '🌌', name: 'Has Everything',    desc: 'Own every luxury item' },
  ],
};

// Lets the balancing simulator (tools/simulate.js) load this file in Node.
if (typeof module !== 'undefined') module.exports = GameData;
