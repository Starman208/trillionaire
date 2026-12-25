/* =====================================================================
   data.js — ALL THE GAME'S NUMBERS AND NAMES (v2)
   ---------------------------------------------------------------------
   Businesses added from Dec 2026 on keep their numbers in their own
   file, js/data/<id>.js, so this one stops growing.

   No logic here, only lists. To change a price, rename a car or add a
   truck, this is the file to edit. After changing numbers, run the
   balance test (see CLAUDE.md → "Testing").

   Units used in this file:
     - money is in dollars (10_000 = $10,000; the underscores are only
       for readability, JavaScript ignores them)
     - income is in dollars PER HOUR (like the game shows it)
     - upgrade timers are in SECONDS
     - vehicle lifespans are in HOURS (trucks: km, see kmPerHour)

   Numbers started from docs/Full_Game_Breakdown.pdf but were raised:
   that game lets you tap for money early on, ours doesn't, so early
   businesses here pay back in roughly 1–3 hours instead of days.

   THE PRICE LADDER: each business type costs about 3× the one before
   (Shop $4.9K → Taxi $20K → Shipping $60K → Factory $200K →
   Construction $600K → Car dealership $1.5M → IT $5M → Bank $20M →
   Oil & Gas $64M → Mining $160M → Power $1B → Chip maker $6B →
   Airline $13B), so opening the next one is a goal.
   Factory income was raised ×3 to go with its ×8 price.
   ===================================================================== */

const GameData = {

  startingCash: 10_000,

  /* ------------------------------------------------------------------
     BUSINESS SLOTS ("My companies 8/8")
     Every company you own takes one slot. The first 8 are free; each
     next slot costs the price below (slot 9 costs $25K, and so on).
     36 slots at most.
     ------------------------------------------------------------------ */
  freeSlots: 8,
  slotPrices: [
    25e3, 150e3, 1e6, 5e6, 25e6, 100e6, 250e6, 500e6,     // slots 9–16
    1e9, 2e9, 3.5e9, 6e9, 10e9, 15e9, 22e9, 32e9,          // slots 17–24
    45e9, 65e9, 90e9, 130e9, 180e9, 250e9,                 // slots 25–30
    350e9, 500e9, 700e9, 1e12, 1.4e12, 2e12,               // slots 31–36
  ],
  // What slots 9–36 cost before v3.2. Only used once per save, to pay
  // back the difference (see migrate in save.js).
  slotPricesOld: [
    25e3, 150e3, 1e6, 5e6, 25e6, 100e6, 500e6, 2e9,
    8e9, 20e9, 40e9, 60e9, 80e9, 1.5e12, 5e12, 20e12,
    80e12, 300e12, 1e15, 5e15, 20e15, 100e15,
    400e15, 1.5e18, 6e18, 25e18, 100e18, 400e18,
  ],

  /* ------------------------------------------------------------------
     TAXES (the "Basic" scheme from the PDF)
     Each company builds up tax debt as it earns. The rate depends on
     that company's own hourly income. You must pay by hand at least
     once every 72 hours; after that a company with unpaid tax stops
     earning until you pay it.
     ------------------------------------------------------------------ */
  taxDeadlineHours: 72,
  taxWarnHours: 12,          // show the amber warning this long before
  taxRates: [                // first band whose upTo covers the income
    { upToPerHour: 200e3,    rate: 0.04 },
    { upToPerHour: 1e6,      rate: 0.06 },
    { upToPerHour: 20e6,     rate: 0.08 },
    { upToPerHour: 100e6,    rate: 0.11 },
    { upToPerHour: 1e9,      rate: 0.13 },
    { upToPerHour: Infinity, rate: 0.16 },
  ],

  /* ------------------------------------------------------------------
     BUSINESS TYPES (the "Start a business" grid)
     mechanic: which rule set runs it (see js/biz/*.js)
       'leveled' – buy, then open stages/levels on a timer (Shop, Factory)
       'fleet'   – buy vehicles that earn and wear out (Taxi, Shipping)
       'construction' – buy materials, build, sell the building
       'dealership'   – buy used cars, inspect, repair, sell
       'soon'    – not built yet; shown greyed out
     accent: colour of the header band on its screen
     icon:   name of a flat icon in js/icons.js
     ------------------------------------------------------------------ */
  businessTypes: [
    { id: 'shop',         name: 'Shop',             icon: 'store',     accent: '#e0699a', mechanic: 'leveled', from: 4_899 },
    { id: 'taxi',         name: 'Taxi company',     icon: 'taxi',      accent: '#e3b341', mechanic: 'fleet',   from: 20_000 },
    { id: 'shipping',     name: 'Shipping company', icon: 'truck',     accent: '#e38a4f', mechanic: 'fleet',   from: 60_000 },
    { id: 'restaurant',   name: 'Restaurant chain', icon: 'utensils',  accent: '#e07b5a', mechanic: 'restaurant', from: 110_000 },
    { id: 'factory',      name: 'Factory',          icon: 'factory',   accent: '#5b8def', mechanic: 'leveled', from: 199_999 },
    { id: 'farm',         name: 'Farm',             icon: 'sprout',    accent: '#7bb04a', mechanic: 'farm',    from: 350_000 },
    { id: 'construction', name: 'Construction',     icon: 'crane',     accent: '#c9a24a', mechanic: 'construction', from: 600_000 },
    { id: 'dealership',   name: 'Car dealership',   icon: 'key',       accent: '#4fb5a5', mechanic: 'dealership', from: 1_500_000 },
    { id: 'it',           name: 'IT company',       icon: 'laptop',    accent: '#9b7bea', mechanic: 'it',      from: 5e6 },
    { id: 'themepark',    name: 'Theme park',       icon: 'ferris',    accent: '#e0739e', mechanic: 'themepark', from: 10e6 },
    { id: 'bank',         name: 'Bank',             icon: 'bank',      accent: '#3fb67b', mechanic: 'bank',    from: 20e6 },
    { id: 'hospital',     name: 'Hospital group',   icon: 'hospital',  accent: '#e07a7a', mechanic: 'hospital', from: 35e6 },
    { id: 'oil',          name: 'Oil & Gas',        icon: 'droplet',   accent: '#2fa6a0', mechanic: 'oil',    from: 64e6 },
    { id: 'mining',       name: 'Mining',           icon: 'pickaxe',   accent: '#b98a5e', mechanic: 'mining',  from: 160e6 },
    { id: 'insurance',    name: 'Insurance company', icon: 'shield',   accent: '#5f9ad6', mechanic: 'insurance', from: 250e6 },
    { id: 'tvnet',        name: 'TV network',       icon: 'tv',        accent: '#c56be0', mechanic: 'tvnet',   from: 400e6 },
    { id: 'power',        name: 'Power company',    icon: 'zap',       accent: '#d9b23a', mechanic: 'power',   from: 1e9 },
    { id: 'telecom',      name: 'Telecom',          icon: 'antenna',   accent: '#4bb8c9', mechanic: 'telecom', from: 2.5e9 },
    { id: 'chips',        name: 'Chip maker',       icon: 'chip',      accent: '#5aa0c8', mechanic: 'chips',   from: 6e9 },
    { id: 'airline',      name: 'Airline',          icon: 'plane',     accent: '#4ba3e3', mechanic: 'airline',    from: 13e9 },
    { id: 'railway',      name: 'Railway',          icon: 'train',     accent: '#6fa86a', mechanic: 'railway',    from: 35e9 },
    // Merged companies: never on the "Start a business" grid, only made
    // on the Mergers screen (merger: true). `from` = the opening fee.
    { id: 'clothing',     name: 'Clothing brand',   icon: 'shirt',     accent: '#d4729b', mechanic: 'clothing',  from: 25e6, merger: true },
    { id: 'foodgiant',    name: 'Food giant',       icon: 'basket',   accent: '#d98a3a', mechanic: 'foodgiant', from: 60e6, merger: true },
    { id: 'ridehail',     name: 'Ride-hailing app', icon: 'phone',    accent: '#e0a03c', mechanic: 'ridehail',  from: 150e6, merger: true },
    { id: 'carmaker',     name: 'Car maker',        icon: 'car',      accent: '#d06a5a', mechanic: 'carmaker',  from: 600e6, merger: true },
    { id: 'space',        name: 'Space agency',     icon: 'rocket',    accent: '#7b8cf0', mechanic: 'programme', from: 2e9, merger: true },
    { id: 'pharma',       name: 'Pharma company',   icon: 'pill',      accent: '#4fbf9f', mechanic: 'pharma',    from: 8e9, merger: true },
    { id: 'payments',     name: 'Payments company', icon: 'receipt',   accent: '#58b58a', mechanic: 'payments',  from: 12e9, merger: true },
    { id: 'mediagroup',   name: 'Media group',      icon: 'film',      accent: '#d8635f', mechanic: 'mediagroup', from: 20e9, merger: true },
    { id: 'resort',       name: 'Resort group',     icon: 'palm',      accent: '#2fb0a8', mechanic: 'resort',    from: 30e9, merger: true },
    { id: 'ailab',        name: 'AI lab',           icon: 'brain',     accent: '#8f7af0', mechanic: 'ailab',     from: 50e9, merger: true },
    { id: 'delivery',     name: 'Delivery giant',   icon: 'box',       accent: '#d99a4a', mechanic: 'delivery',  from: 60e9, merger: true },
    { id: 'robots',       name: 'Robot maker',      icon: 'robot',     accent: '#6d9fd8', mechanic: 'robots',    from: 80e9, merger: true },
    { id: 'holding',      name: 'Holding company',  icon: 'building',  accent: '#b08a5a', mechanic: 'programme', from: 100e9, merger: true },
    // Super mergers: made from two merged companies (js/biz/mergers.js).
    { id: 'megastore',    name: 'Online megastore', icon: 'cart',      accent: '#e08a5c', mechanic: 'megastore', from: 5e9, merger: true },
    { id: 'robotaxi',     name: 'Robotaxi company', icon: 'selfdrive', accent: '#4fb3a5', mechanic: 'robotaxi',  from: 15e9, merger: true },
  ],

  /* ------------------------------------------------------------------
     LEVELED BUSINESSES: Shop and Factory
     Each comes in variants you pick when buying (e.g. Local shop).
     A variant has:
       price      – what it costs to open
       maxLevel   – last level / stage
       income1    – income per hour at level 1
       incomeMax  – income per hour at the max level
                    (levels in between grow by the same % each step)
       upCost1    – price of the first upgrade (level 1 → 2)
       upGrowth   – each next upgrade costs this many times the last
       timer1 / timerMax – seconds the first / last upgrade takes
                    (also grows evenly in between)
     While an upgrade timer runs, the business keeps earning at its
     old level.
     ------------------------------------------------------------------ */
  leveled: {
    shop: {
      stageWord: 'Level',
      variants: [
        { id: 'local', name: 'Local shop',  price: 4_899,  maxLevel: 10,
          income1: 7_200,  incomeMax: 72_000,
          upCost1: 4_900,  upGrowth: 1.40, timer1: 120, timerMax: 3600 },
        { id: 'small', name: 'Small chain', price: 12_999, maxLevel: 10,
          income1: 16_500,  incomeMax: 210_000,
          upCost1: 13_000,  upGrowth: 1.40, timer1: 120, timerMax: 2 * 3600 },
        { id: 'large', name: 'Large chain', price: 54_999, maxLevel: 10,
          income1: 60_000, incomeMax: 900_000,
          upCost1: 55_000, upGrowth: 1.42, timer1: 120, timerMax: 4.3 * 3600 },
      ],
    },
    factory: {
      stageWord: 'Stage',   // "Opening of new workshops"
      variants: [
        // Price ×8 vs before (the ladder), income and upgrades ×3: each
        // upgrade pays back as fast as before, the factory itself is a
        // bigger step (pays back in ~4h instead of ~1.5h).
        { id: 'small', name: 'Small factory', price: 199_999,  maxLevel: 20,
          income1: 54_000,  incomeMax: 1_200_000,
          upCost1: 56_250, upGrowth: 1.20, timer1: 180, timerMax: 3 * 3600 },
        { id: 'large', name: 'Large factory', price: 1_499_999, maxLevel: 50,
          income1: 360_000, incomeMax: 93e6,
          upCost1: 207_000, upGrowth: 1.135, timer1: 300, timerMax: 3 * 3600 },
      ],
    },
  },

  /* ------------------------------------------------------------------
     FLEET BUSINESSES: Taxi and Shipping
     The company comes with `startCapacity` parking places. Expansion
     packs add more places (fixed prices, like the mockups) up to
     `maxCapacity`. Vehicles earn a fixed income per hour until their
     lifespan runs out; then they must be replaced.
     ------------------------------------------------------------------ */
  fleet: {
    taxi: {
      price: 20_000,
      vehicleWord: 'car',
      startCapacity: 5,
      maxCapacity: 500,
      // minutes: how long the builders take to add the places
      packs: [ { add: 5, price: 17_500, minutes: 20 }, { add: 10, price: 50_000, minutes: 60 }, { add: 20, price: 140_000, minutes: 180 } ],
      // Car classes: cheaper cars return more per dollar and last longer;
      // pricier cars earn more per parking place.
      classes: [
        { id: 'economy',  name: 'Economy'  },
        { id: 'comfort',  name: 'Comfort'  },
        { id: 'comfortp', name: 'Comfort+' },
        { id: 'business', name: 'Business' },
        { id: 'premier',  name: 'Premier'  },
        { id: 'elite',    name: 'Elite'    },
      ],
      // wiki = exact Wikipedia article title, used to load a real photo.
      models: [
        { id: 'corolla',  cls: 'economy',  name: 'Toyota Corolla',        wiki: 'Toyota_Corolla',        price: 6_000,   incomeHr: 2_000,  lifeHr: 48 },
        { id: 'elantra',  cls: 'economy',  name: 'Hyundai Elantra',       wiki: 'Hyundai_Elantra',       price: 5_500,   incomeHr: 2_000,  lifeHr: 40 },
        { id: 'polo',     cls: 'economy',  name: 'Volkswagen Polo',       wiki: 'Volkswagen_Polo',       price: 6_600,   incomeHr: 2_000,  lifeHr: 56 },
        { id: 'camry',    cls: 'comfort',  name: 'Toyota Camry',          wiki: 'Toyota_Camry',          price: 14_000,  incomeHr: 4_000,  lifeHr: 44 },
        { id: 'octavia',  cls: 'comfort',  name: 'Škoda Octavia',         wiki: 'Škoda_Octavia',         price: 13_000,  incomeHr: 4_000,  lifeHr: 38 },
        { id: 'accord',   cls: 'comfort',  name: 'Honda Accord',          wiki: 'Honda_Accord',          price: 15_500,  incomeHr: 4_000,  lifeHr: 50 },
        { id: 'passat',   cls: 'comfortp', name: 'Volkswagen Passat',     wiki: 'Volkswagen_Passat',     price: 24_000,  incomeHr: 6_000,  lifeHr: 40 },
        { id: 'sonata',   cls: 'comfortp', name: 'Hyundai Sonata',        wiki: 'Hyundai_Sonata',        price: 22_000,  incomeHr: 6_000,  lifeHr: 34 },
        { id: 'model3',   cls: 'comfortp', name: 'Tesla Model 3',         wiki: 'Tesla_Model_3',         price: 27_000,  incomeHr: 6_000,  lifeHr: 46 },
        { id: 'eclass',   cls: 'business', name: 'Mercedes-Benz E-Class', wiki: 'Mercedes-Benz_E-Class', price: 60_000,  incomeHr: 12_000,  lifeHr: 36 },
        { id: 'bmw5',     cls: 'business', name: 'BMW 5 Series',          wiki: 'BMW_5_Series',          price: 56_000,  incomeHr: 12_000,  lifeHr: 32 },
        { id: 'a6',       cls: 'business', name: 'Audi A6',               wiki: 'Audi_A6',               price: 64_000,  incomeHr: 12_000,  lifeHr: 40 },
        { id: 'sclass',   cls: 'premier',  name: 'Mercedes-Benz S-Class', wiki: 'Mercedes-Benz_S-Class', price: 150_000, incomeHr: 25_000, lifeHr: 32 },
        { id: 'bmw7',     cls: 'premier',  name: 'BMW 7 Series',          wiki: 'BMW_7_Series',          price: 140_000, incomeHr: 25_000, lifeHr: 28 },
        { id: 'lexusls',  cls: 'premier',  name: 'Lexus LS',              wiki: 'Lexus_LS',              price: 160_000, incomeHr: 25_000, lifeHr: 36 },
        { id: 'ghost',    cls: 'elite',    name: 'Rolls-Royce Ghost',     wiki: 'Rolls-Royce_Ghost',     price: 400_000, incomeHr: 60_000, lifeHr: 24 },
        { id: 'spur',     cls: 'elite',    name: 'Bentley Flying Spur',   wiki: 'Bentley_Flying_Spur',   price: 380_000, incomeHr: 60_000, lifeHr: 22 },
        { id: 'phantom',  cls: 'elite',    name: 'Rolls-Royce Phantom',   wiki: 'Rolls-Royce_Phantom',   price: 440_000, incomeHr: 60_000, lifeHr: 28 },
      ],
    },

    shipping: {
      price: 60_000,
      vehicleWord: 'truck',
      startCapacity: 5,
      maxCapacity: 1_000,
      packs: [ { add: 5, price: 30_000, minutes: 20 }, { add: 10, price: 80_000, minutes: 60 }, { add: 20, price: 200_000, minutes: 180 },
               // opensAt: only for a company that already has this many places
               { add: 100, price: 2e6, minutes: 240, opensAt: 100 }, { add: 250, price: 8e6, minutes: 360, opensAt: 250 } ],
      classes: [
        { id: 'city', name: 'City' },
        { id: 'long', name: 'Long distance' },
      ],
      // Trucks wear out by distance. They drive day and night, so a
      // truck's lifespan in hours = lifeKm ÷ kmPerHour of its class.
      kmPerHour: { city: 15_000, long: 25_000 },
      models: [
        { id: 'transit',  cls: 'city', name: 'Ford Transit',            wiki: 'Ford_Transit',            price: 24_000,  incomeHr: 5_600,  lifeKm: 750_000 },
        { id: 'daily',    cls: 'city', name: 'Iveco Daily',             wiki: 'Iveco_Daily',             price: 27_000,  incomeHr: 6_400,  lifeKm: 850_000 },
        { id: 'crafter',  cls: 'city', name: 'Volkswagen Crafter',      wiki: 'Volkswagen_Crafter',      price: 31_000,  incomeHr: 7_200,  lifeKm: 950_000 },
        { id: 'sprinter', cls: 'city', name: 'Mercedes-Benz Sprinter',  wiki: 'Mercedes-Benz_Sprinter',  price: 35_000,  incomeHr: 8_000,  lifeKm: 1_050_000 },
        { id: 'elf',      cls: 'city', name: 'Isuzu Elf',               wiki: 'Isuzu_Elf',               price: 40_000,  incomeHr: 9_000,  lifeKm: 1_200_000 },
        { id: 'daf',      cls: 'long', name: 'DAF XF',                  wiki: 'DAF_XF',                  price: 90_000,  incomeHr: 16_000,  lifeKm: 1_200_000 },
        { id: 'tgx',      cls: 'long', name: 'MAN TGX',                 wiki: 'MAN_TGX',                 price: 100_000, incomeHr: 18_000,  lifeKm: 1_400_000 },
        { id: 'actros',   cls: 'long', name: 'Mercedes-Benz Actros',    wiki: 'Mercedes-Benz_Actros',    price: 115_000, incomeHr: 20_400, lifeKm: 1_600_000 },
        { id: 'volvofh',  cls: 'long', name: 'Volvo FH',                wiki: 'Volvo_FH',                price: 130_000, incomeHr: 23_000, lifeKm: 1_800_000 },
        { id: 'scania',   cls: 'long', name: 'Scania R-series',         wiki: 'Scania_R-series',         price: 150_000, incomeHr: 26_000, lifeKm: 2_000_000 },
        { id: 'cascadia', cls: 'long', name: 'Freightliner Cascadia',   wiki: 'Freightliner_Cascadia',   price: 160_000, incomeHr: 28_000, lifeKm: 2_100_000 },
      ],
    },
  },

  /* ------------------------------------------------------------------
     CONSTRUCTION — crafting
     Buy materials and hire builders, then start a building. Materials
     are used up; builders are hired once and come back when a building
     is finished. Finished buildings are sold by you (tap Sell).
     Any number of buildings can go up at the same time.
     Bigger buildings unlock after you've finished enough of the one
     before (`unlock: ['hotel', 25]` = finish 25 hotels first).
     "Buy what's missing & build" buys the shortfall with a 7% fee.
     ------------------------------------------------------------------ */
  construction: {
    price: 600_000,
    lumpTaxRate: 0.04,       // tax on each sale
    refillFee: 0.07,
    resources: [
      { id: 'builders', name: 'Builders', unit: '',   icon: 'users', price: 2_650, reusable: true },
      { id: 'metal',    name: 'Metal',    unit: 't',  icon: 'box',   price: 1_710 },
      { id: 'wood',     name: 'Wood',     unit: 'm³', icon: 'layers', price: 324 },
      { id: 'concrete', name: 'Concrete', unit: 'm³', icon: 'grid',  price: 47 },
    ],
    buildings: [
      { id: 'house',     name: 'Private house',     hours: 3,  sale: 59_200,
        needs: { builders: 4,      metal: 10,     wood: 30,      concrete: 240 } },
      { id: 'office',    name: 'Office building',   hours: 10, sale: 385_000,   unlock: ['house', 3],
        needs: { builders: 12,     metal: 60,     wood: 175,     concrete: 1_450 } },
      { id: 'trade',     name: 'Trade center',      hours: 12, sale: 644_000,   unlock: ['office', 3],
        needs: { builders: 20,     metal: 97,     wood: 285,     concrete: 2_350 } },
      { id: 'apartment', name: 'Apartment block',   hours: 20, sale: 4.16e6,    unlock: ['trade', 5],
        needs: { builders: 80,     metal: 608,    wood: 1_785,   concrete: 14_750 } },
      { id: 'tower',     name: 'Skyscraper',        hours: 35, sale: 20.5e6,    unlock: ['apartment', 5],
        needs: { builders: 300,    metal: 2_916,  wood: 8_550,   concrete: 70_700 } },
      { id: 'hotel',     name: 'Five-star hotel',   hours: 24, sale: 115.4e6,   unlock: ['tower', 5],
        needs: { builders: 2_900,  metal: 15_735, wood: 46_135,  concrete: 381_640 } },
      { id: 'tower68',   name: '68-floor skyscraper', hours: 16, sale: 328.9e6, unlock: ['hotel', 25],
        needs: { builders: 6_000,  metal: 45_553, wood: 133_565, concrete: 1_104_894 } },
      { id: 'district',  name: 'Business district', hours: 36, sale: 624e6,     unlock: ['tower68', 40],
        needs: { builders: 12_000, metal: 84_211, wood: 246_914, concrete: 2_042_553 } },
    ],
  },

  /* ------------------------------------------------------------------
     CAR DEALERSHIP — buy, inspect, repair, sell
     The market offers used cars. Each car has 6 parts, each in some
     condition from 0% to 100%. You only see a RANGE for each part
     (e.g. 40–75%); paying for diagnostics shows the exact number.
     A car's sale value = value × (valueFloor + (1 − valueFloor) × average
     condition), so a perfect car sells for its full value.
     Asking prices are set from the WORST case of the ranges you see, so
     a car is never worth less than you paid: profit is certain, only
     its size varies. Repairing a part brings it to 100%; it costs a fixed
     labour charge + `rate` × value × (how broken it is). Repairs on parts
     that are already good can cost more than they add: diagnose first.
     Repairing a part type 5 times levels up that skill, which makes the
     ranges you see on new offers narrower.
     ------------------------------------------------------------------ */
  dealership: {
    price: 1_500_000,
    lumpTaxRate: 0.03,
    marketSize: 6,          // offers on the market at the start (the car lot upgrades raise it)
    marketMinutes: 30,      // a fresh set of offers every 30 minutes
    sellMinutes: 30,        // a listed car sells after 30 minutes
    repairMinutes: 10,      // per part repaired
    switchHours: 1,         // changing specialisation closes the market this long
    valueFloor: 0.3,
    askDiscount: 0.95,      // asking price = worst-case value × this
    labour: 0.01,           // fixed charge per part repair (× car value)
    diagnose: 0.002,        // diagnostics per part (× car value); all 6 cost less than the 5% discount
    condMin: 0.1,           // parts on offered cars are between 10% and 100%
    skillEvery: 5,
    rangeWidth: [0.40, 0.33, 0.26, 0.20, 0.14, 0.09, 0.05],  // by skill level 0–6
    parts: [
      { id: 'engine',       name: 'Engine',       icon: 'cog',      rate: 0.09 },
      { id: 'transmission', name: 'Transmission', icon: 'sliders',  rate: 0.08 },
      { id: 'chassis',      name: 'Chassis',      icon: 'link',     rate: 0.05 },
      { id: 'body',         name: 'Body',         icon: 'shield',   rate: 0.05 },
      { id: 'electrics',    name: 'Electrics',    icon: 'zap',      rate: 0.04 },
      { id: 'interior',     name: 'Interior',     icon: 'seat',     rate: 0.03 },
    ],
    // Service bay = cars you own that aren't for sale yet.
    // Showroom = cars listed for sale. Upgrades take 50 minutes.
    bay:      { start: 5, upgrades: [{ to: 10, price: 30_000 }, { to: 40, price: 120_000 }, { to: 100, price: 1.3e6 }] },
    showroom: { start: 5, upgrades: [{ to: 10, price: 20_000 }, { to: 40, price: 80_000 },  { to: 100, price: 1e6 }] },
    // Car lot = how many used cars the market offers at once.
    lot:      { start: 6, upgrades: [{ to: 10, price: 25_000 }, { to: 20, price: 100_000 }, { to: 40, price: 400_000 }, { to: 100, price: 1.2e6 }] },
    upgradeMinutes: 50,
    // value = what the car sells for in perfect condition.
    specialisations: [
      { id: 'mass', name: 'Mass market', models: [
        { id: 'clio',    name: 'Renault Clio',       wiki: 'Renault_Clio',        value: 17_000 },
        { id: 'focus',   name: 'Ford Focus',         wiki: 'Ford_Focus',          value: 20_000 },
        { id: 'corolla', name: 'Toyota Corolla',     wiki: 'Toyota_Corolla',      value: 22_000 },
        { id: 'mazda3',  name: 'Mazda3',             wiki: 'Mazda3',              value: 23_000 },
        { id: 'civic',   name: 'Honda Civic',        wiki: 'Honda_Civic',         value: 24_000 },
        { id: 'golf',    name: 'Volkswagen Golf',    wiki: 'Volkswagen_Golf',     value: 26_000 },
        { id: 'sportage', name: 'Kia Sportage',      wiki: 'Kia_Sportage',        value: 27_000 },
        { id: 'tucson',  name: 'Hyundai Tucson',     wiki: 'Hyundai_Tucson',      value: 28_000 },
      ] },
      { id: 'luxury', name: 'Luxury & sport', models: [
        { id: 'm3',       name: 'BMW M3',             wiki: 'BMW_M3',              value: 75_000 },
        { id: 'corvette', name: 'Chevrolet Corvette', wiki: 'Chevrolet_Corvette',  value: 80_000 },
        { id: 'ftype',    name: 'Jaguar F-Type',      wiki: 'Jaguar_F-Type',       value: 90_000 },
        { id: 'lc',       name: 'Lexus LC',           wiki: 'Lexus_LC',            value: 100_000 },
        { id: 'rangerover', name: 'Range Rover',      wiki: 'Range_Rover',         value: 120_000 },
        { id: 'amggt',    name: 'Mercedes-AMG GT',    wiki: 'Mercedes-AMG_GT',     value: 150_000 },
        { id: 'r8',       name: 'Audi R8',            wiki: 'Audi_R8',             value: 160_000 },
        { id: 'p911',     name: 'Porsche 911',        wiki: 'Porsche_911',         value: 180_000 },
      ] },
      { id: 'premium', name: 'Premium & collector', models: [
        { id: '300sl',    name: 'Mercedes-Benz 300 SL', wiki: 'Mercedes-Benz_300_SL', value: 1.5e6 },
        { id: 'p918',     name: 'Porsche 918 Spyder',   wiki: 'Porsche_918_Spyder',   value: 1.8e6 },
        { id: 'veyron',   name: 'Bugatti Veyron',       wiki: 'Bugatti_Veyron',       value: 2e6 },
        { id: 'f40',      name: 'Ferrari F40',          wiki: 'Ferrari_F40',          value: 3e6 },
        { id: 'huayra',   name: 'Pagani Huayra',        wiki: 'Pagani_Huayra',        value: 3e6 },
        { id: 'chiron',   name: 'Bugatti Chiron',       wiki: 'Bugatti_Chiron',       value: 3.2e6 },
        { id: 'laferrari', name: 'LaFerrari',           wiki: 'LaFerrari',            value: 3.5e6 },
        { id: 'mclarenf1', name: 'McLaren F1',          wiki: 'McLaren_F1',           value: 15e6 },
      ] },
    ],
  },

  /* ------------------------------------------------------------------
     IT COMPANY
     Hire staff by holding interviews: each interview costs a fee and
     brings in one person with a random skill and hourly wage. Advanced
     hiring lets you set a minimum skill and a maximum wage; it costs
     more per hire, and the pickier you are, the more it costs.
     Projects need a minimum total skill in Development, Design and
     Testing, plus ONE team lead with at least the lead skill shown.
     Extra people don't make a project faster; what decides the time
     is WHICH developers do it: seniors work fastest (speed 1.6),
     juniors slowest (0.6). `hours` is the time for middle developers.
     Wages are paid every hour whether staff are busy or not. If your
     cash runs out, staff stop working until you pay them.
     ------------------------------------------------------------------ */
  it: {
    price: 5e6,
    lumpTaxRate: 0.06,           // tax on project payouts
    seatsStart: 10,              // desks in the first office
    seatsMax: 5000,
    // minutes: how long fitting out the new desks takes (one at a time)
    seatPacks: [ { add: 15, price: 150e3, minutes: 30 }, { add: 70, price: 1.5e6, minutes: 120 }, { add: 250, price: 15e6, minutes: 240 },
                 { add: 1000, price: 60e6, minutes: 360 } ],
    advancedFactor: 4,           // advanced hiring: fee × 4 ÷ √(chance a random person qualifies)
    advancedMinChance: 0.002,    // stricter than this is refused ("nobody like that applies")
    areas: [
      { id: 'dev',    name: 'Development', icon: 'laptop' },
      { id: 'design', name: 'Design',      icon: 'palette' },
      { id: 'lead',   name: 'Team lead',   icon: 'crown' },
      { id: 'test',   name: 'Testing',     icon: 'search' },
    ],
    // skill and wage ($/hour) are random within these ranges (a better
    // hire usually asks for more, with some luck either way).
    // interview: the fee for one interview (= one hire).
    // speed (developers only): how fast they work. Seniors cost much
    // more per skill point, but finish sooner and use fewer desks.
    roles: [
      { id: 'junior',   name: 'Junior developer', area: 'dev',    skill: [4, 10],  wage: [400, 900],      interview: 8_000,  speed: 0.6 },
      { id: 'middle',   name: 'Middle developer', area: 'dev',    skill: [10, 22], wage: [1_500, 3_400],  interview: 30_000, speed: 1 },
      { id: 'senior',   name: 'Senior developer', area: 'dev',    skill: [22, 45], wage: [5_000, 11_000], interview: 100_000, speed: 1.6 },
      { id: 'designer', name: 'Designer',         area: 'design', skill: [6, 25],  wage: [900, 3_800],    interview: 25_000 },
      { id: 'lead',     name: 'Team lead',        area: 'lead',   skill: [5, 60],  wage: [1_000, 9_000],  interview: 60_000 },
      { id: 'tester',   name: 'Tester',           area: 'test',   skill: [5, 20],  wage: [600, 2_600],    interview: 18_000 },
    ],
    // need: total skill per area (lead = the one team lead's own skill)
    // hours: time with middle developers (seniors ÷1.6, juniors ÷0.6).
    projects: [
      { id: 'layout',  name: 'Interface layout',  hours: 1,  pay: 30e3,   need: { dev: 20,    design: 10,   lead: 5,  test: 0 } },
      { id: 'landing', name: 'Landing page',      hours: 2,  pay: 140e3,  need: { dev: 40,    design: 25,   lead: 8,  test: 10 } },
      { id: 'store',   name: 'Online store',      hours: 4,  pay: 620e3,  need: { dev: 120,   design: 40,   lead: 12, test: 40 } },
      { id: 'app',     name: 'Mobile app',        hours: 6,  pay: 2.2e6,  need: { dev: 300,   design: 100,  lead: 18, test: 120 } },
      { id: 'crm',     name: 'CRM system',        hours: 10, pay: 7.6e6,  need: { dev: 700,   design: 150,  lead: 25, test: 300 } },
      { id: 'game',    name: 'Video game',        hours: 16, pay: 28e6,   need: { dev: 1_500, design: 500,  lead: 32, test: 800 } },
      { id: 'cloud',   name: 'Cloud platform',    hours: 30, pay: 137e6,  need: { dev: 4_000, design: 900,  lead: 40, test: 2_500 } },
      { id: 'search',  name: 'Search engine',     hours: 36, pay: 500e6,  need: { dev: 9_000, design: 2_000, lead: 48, test: 6_000 } },
      { id: 'os',      name: 'Operating system',  hours: 60, pay: 2.2e9,  need: { dev: 20_000, design: 5_000, lead: 55, test: 15_000 } },
    ],
  },

  /* ------------------------------------------------------------------
     BANK
     Customers put deposits in your vault; you lend them out. Your
     income is the vault's money × the gap between the loan rate and
     the deposit rate. Two dials:
       - a higher DEPOSIT rate attracts savers: the vault fills faster
       - a lower LOAN rate makes loans popular: the vault fills faster
     So a wide gap earns the most per dollar but fills slowly; a
     reversed gap earns nothing but fills fast (handy before a merger
     that needs a big vault).
     35 levels; each makes the vault bigger, from $15M to $520B.
     ------------------------------------------------------------------ */
  bank: {
    price: 20e6,
    levels: 35,
    vault1: 15e6,                // vault size at level 1
    vaultMax: 520e9,             // …and at level 35
    // An upgrade costs a share of the new vault size: 25% for level 2,
    // rising evenly to 100% for level 35 (balance pass, Dec 2026: before,
    // it was always 25%, and a maxed bank paid back in ~12h, far faster
    // than Oil & Gas or the Airline).
    upCostShare: 0.25,
    upCostShareMax: 1.0,
    timer1: 30 * 60,             // upgrade timers grow from 30 minutes…
    timerMax: 8.75 * 3600,       // …to 8h45m (seconds)
    deposit: { min: 6.3, max: 8.5, start: 7.0 },   // % per year, shown on the dial
    loan:    { min: 7.2, max: 10.8, start: 9.5 },
    step: 0.1,
    incomeK: 1.8,                // income/hr = vault × gap% × this
    fillBase: 0.04,              // share of the vault filled per hour at the widest gap
  },

  /* ------------------------------------------------------------------
     MERGERS. Merging USES UP the companies listed (they disappear) and
     opens one exclusive company that earns far more. You pay the
     opening fee plus any tax the merged companies still owe.
     Kinds of requirement (worked out in js/biz/mergers.js):
       level   a company of `type`/`variant` at `level` or higher
               (the only kind you can pay to skip, see mergerSkip)
       trucks  a shipping company with `long` + `city` trucks running
       cars    a taxi (or shipping) company with `count` vehicles running (if several have
               enough, the one with the fewest cars is used)
       sold    a car dealership that has sold `count` cars
       earned  a company of `type` that has earned `amount` in total
       vault   a bank with `amount` in its vault
       doctors a hospital group with `count` doctors
       channels a TV network with `count` channels
       grid    a power company with a grid of `amount` MW
       node    a chip maker whose research reached step `step`
       fields  a farm with `count` fields
       plots   a theme park with `count` plots of land
       branches a restaurant chain with `count` branches
       cities  a railway that joins `count` cities
       flights an airline with `count` flights launched
       shares  your shares are worth `amount` (you keep them)
       hotel   you own a hotel in Real estate (you keep it)
       built   a merged company that is fully built (js/expansion.js)
     ------------------------------------------------------------------ */
  // Level skip: instead of waiting for a building's levels you can pay
  // this many times the price of the upgrades it is still missing.
  mergerSkip: 5,
  mergers: [
    { id: 'clothing', type: 'clothing', fee: 25e6,
      effect: 'Earns $5M/hr from the start, more than the three companies it replaces. Launch a clothing collection every 8 hours: guess the trend right and it pays back up to nearly twice what you put in.',
      needs: [
        { kind: 'level', type: 'shop', variant: 'large', level: 10, label: 'Large chain shop at level 10' },
        { kind: 'level', type: 'factory', variant: 'small', level: 20, label: 'Small factory at stage 20' },
        { kind: 'trucks', type: 'shipping', long: 2, city: 8, label: 'Shipping company: 2 long-distance + 8 city trucks' },
      ] },
    { id: 'foodgiant', type: 'foodgiant', fee: 60e6,
      effect: 'Earns $8M/hr from the start. Create your own food brands and win shelf space in 6 regions: about $140M/hr with every shelf full. What shoppers want changes every 8 hours; put the brand that fits at eye level.',
      needs: [
        { kind: 'fields', type: 'farm', count: 6, label: 'Farm with 6 fields' },
        { kind: 'level', type: 'shop', variant: 'large', level: 10, label: 'Large chain shop at level 10' },
        { kind: 'cars', type: 'shipping', count: 20, label: 'Shipping company with 20 trucks running' },
      ] },
    { id: 'ridehail', type: 'ridehail', fee: 150e6,
      effect: 'Earns $20M/hr from the start. Launch it in 12 cities and run promos to take the market from a rival: about $500M/hr with half of every city, $800M/hr at the top. Your share slips if you ignore a city for long.',
      needs: [
        { kind: 'cars', type: 'taxi', count: 100, label: 'Taxi company with 100 cars running' },
        { kind: 'earned', type: 'it', amount: 50e6, label: 'IT company that has earned $50M' },
      ] },
    { id: 'carmaker', type: 'carmaker', fee: 600e6,
      effect: 'Earns $100M/hr from the start. Design and name your own cars for 6 kinds of buyer: about $1.6B/hr with 6 fresh models on sale. Sales fade as a car gets old, so plan the next one.',
      needs: [
        { kind: 'level', type: 'factory', variant: 'large', level: 40, label: 'Large factory at stage 40' },
        { kind: 'sold', type: 'dealership', count: 50, label: 'Car dealership that has sold 50 cars' },
        { kind: 'trucks', type: 'shipping', long: 50, city: 20, label: 'Shipping company: 50 long-distance + 20 city trucks' },
        { kind: 'earned', type: 'mining', amount: 500e6, label: 'Mining company that has earned $500M' },
      ] },
    { id: 'space', type: 'space', fee: 2e9,
      effect: 'Earns $250M/hr from the start. A 12-stage space programme (research, licences, rockets, launches…) raises it to about $20B/hr. From stage 4 you also launch rockets for customers.',
      needs: [
        { kind: 'level', type: 'factory', variant: 'large', level: 50, label: 'Large factory at stage 50' },
        { kind: 'earned', type: 'oil', amount: 500e6, label: 'Oil & Gas company that has earned $500M' },
        { kind: 'earned', type: 'construction', amount: 1e9, label: 'Construction company that has earned $1B' },
        { kind: 'trucks', type: 'shipping', long: 250, city: 100, label: 'Shipping company: 250 long-distance + 100 city trucks' },
      ] },
    { id: 'pharma', type: 'pharma', fee: 8e9,
      effect: 'Earns $1.5B/hr from the start. Take new drugs through 3 trial phases: each can fail, but a success sells for 10 days. The first week is slow; with 6 labs and a mix of illnesses it reaches about $65B/hr after the cost of trials.',
      needs: [
        { kind: 'doctors', type: 'hospital', count: 100, label: 'Hospital group with 100 doctors' },
        { kind: 'level', type: 'factory', variant: 'large', level: 40, label: 'Large factory at stage 40' },
        { kind: 'vault', type: 'bank', amount: 5e9, label: 'Bank with $5B in the vault' },
      ] },
    { id: 'payments', type: 'payments', fee: 12e9,
      effect: 'Earns about $6B/hr from the start. Sign up 12 kinds of shop and set how strict the fraud checks are: the best setting moves every 8 hours, and two hints tell you where to. With everyone signed up it reaches about $80B/hr.',
      needs: [
        { kind: 'earned', type: 'insurance', amount: 10e9, label: 'Insurance company that has earned $10B' },
        { kind: 'vault', type: 'bank', amount: 20e9, label: 'Bank with $20B in the vault' },
        { kind: 'earned', type: 'it', amount: 2e9, label: 'IT company that has earned $2B' },
      ] },
    { id: 'mediagroup', type: 'mediagroup', fee: 20e9,
      effect: 'Earns $15B/hr from the start. Bid against a rival for sports and film rights that bring in subscribers. With room for 10 rights it reaches about $125B/hr after paying for them.',
      needs: [
        { kind: 'channels', type: 'tvnet', count: 4, label: 'TV network with all 4 channels' },
        { kind: 'earned', type: 'telecom', amount: 100e9, label: 'Telecom that has earned $100B' },
        { kind: 'earned', type: 'it', amount: 1e9, label: 'IT company that has earned $1B' },
      ] },
    { id: 'resort', type: 'resort', fee: 30e9,
      effect: 'Earns over $20B/hr from the start. Build resorts in 10 real places and fly holidaymakers in: every 8 hours a new group wants a different kind of trip, and the seasons follow the real calendar. Fully built it reaches about $180B/hr.',
      needs: [
        { kind: 'plots', type: 'themepark', count: 32, label: 'Theme park with all 32 plots of land' },
        { kind: 'flights', type: 'airline', count: 50, label: 'Airline with 50 flights launched' },
        { kind: 'earned', type: 'construction', amount: 5e9, label: 'Construction company that has earned $5B' },
        { kind: 'hotel', label: 'Any hotel in Real estate (you keep it)' },
      ] },
    { id: 'ailab', type: 'ailab', fee: 50e9,
      effect: 'Earns $12B/hr from the start. Split its computing power between serving customers now and training the next model. With 12 better models and 8 data centres it reaches about $530B/hr.',
      needs: [
        { kind: 'earned', type: 'it', amount: 5e9, label: 'IT company that has earned $5B' },
        { kind: 'grid', type: 'power', amount: 20000, label: 'Power company with a 20,000 MW grid' },
        { kind: 'node', type: 'chips', step: 3, label: 'Chip maker that can make 5nm chips' },
      ] },
    { id: 'delivery', type: 'delivery', fee: 60e9,
      effect: 'Earns about $15B/hr from the start. Build warehouses in 12 places around the world and promise 3-day, next-day or same-day delivery: orders change every 12 hours, and a promise you can\'t keep pays little. Fully built it reaches about $250B/hr.',
      needs: [
        { kind: 'branches', type: 'restaurant', count: 10, label: 'Restaurant chain with 10 branches' },
        { kind: 'cities', type: 'railway', count: 10, label: 'Railway that joins 10 cities' },
        { kind: 'cars', type: 'shipping', count: 500, label: 'Shipping company with 500 trucks running' },
      ] },
    { id: 'robots', type: 'robots', fee: 80e9,
      effect: 'Earns about $15B/hr from the start. Build 5 kinds of robot and sell them when their price is high, or put them to work in your other companies: each team there adds 2% income for 14 days. Fully built it reaches about $350B/hr.',
      needs: [
        { kind: 'node', type: 'chips', step: 3, label: 'Chip maker that can make 5nm chips' },
        { kind: 'level', type: 'factory', variant: 'large', level: 50, label: 'Large factory at stage 50' },
        { kind: 'earned', type: 'mining', amount: 2e9, label: 'Mining company that has earned $2B' },
      ] },
    { id: 'holding', type: 'holding', fee: 100e9,
      effect: 'Earns $60B/hr from the start. 12 stages of acquisitions raise it to about $800B/hr.',
      needs: [
        { kind: 'vault', type: 'bank', amount: 200e9, label: 'Bank with $200B in the vault' },
        { kind: 'shares', amount: 40e9, label: 'Shares worth $40B (you keep them)' },
      ] },
    // Super mergers (batch 42): two fully built merged companies. Their expansions move along.
    { id: 'megastore', type: 'megastore', fee: 5e9, super: true,
      effect: 'Earns $600M/hr from the start. Open 10 departments and choose what goes on the front page every 8 hours: people buy what is on their wish list. With every department open it sells about $31B/hr, and more if you own the companies that make its products.',
      needs: [
        { kind: 'built', type: 'clothing', label: 'Clothing brand, fully built: 10 collections launched' },
        { kind: 'built', type: 'foodgiant', label: 'Food giant, fully built: 6 regions and 6 brands' },
      ] },
    { id: 'robotaxi', type: 'robotaxi', fee: 15e9, super: true,
      effect: 'Earns $4B/hr from the start, with human drivers. Then go driverless in 12 cities: after every 8-hour test drive you take the licence, or drive on for a better grade. With cars in every city it earns about $87B/hr.',
      needs: [
        { kind: 'built', type: 'ridehail', label: 'Ride-hailing app, fully built: 12 cities' },
        { kind: 'built', type: 'carmaker', label: 'Car maker, fully built: 6 production lines' },
      ] },
  ],

  /* ------------------------------------------------------------------
     MANAGERS (js/managers.js). What they take of a company's income.
       taxOnlyShare   for businesses where tax is the only routine job
       taxHoursEarly  they pay tax this long before the deadline
       roundMinutes   Car dealership: how often they buy and list cars
     ------------------------------------------------------------------ */
  managers: { share: 0.10, taxOnlyShare: 0.03, taxHoursEarly: 24, roundMinutes: 120 },

  /* ------------------------------------------------------------------
     MERGER PERKS. The first time you make a merger you get its perk, and
     you keep it for good, even if that company is closed or used up
     later. Each kind counts once. Which ones you have is saved in
     s.perks; the rules read the numbers below with Economy.perk().
     ------------------------------------------------------------------ */
  perks: {
    clothing: { upgradeTime: 0.75,  text: 'Shop and factory upgrades are 25% faster' },
    foodgiant: { shops: 1.1,        text: 'All shops earn 10% more' },
    ridehail: { vehicleLife: 1.25,  text: 'New taxis and trucks last 25% longer' },
    carmaker: { vehiclePrice: 0.9,  text: 'Taxis and trucks cost 10% less' },
    space:    { flights: 1.1,       text: 'Airline flights earn 10% more' },
    pharma:   { managerShare: 0.8,  text: 'Managers take 8% instead of 10%' },
    payments: { sales: 1.1, types: ['construction', 'dealership', 'it', 'farm'], text: 'Buildings, used cars, IT projects and crops sell for 10% more' },
    mediagroup: { boostTime: 1.25,  text: 'Boosts you buy with Stars last 25% longer' },
    resort:   { rent: 1.1,          text: 'Rent from Real estate is 10% higher' },
    ailab:    { everything: 1.03,   text: 'Every company earns 3% more' },
    delivery: { customers: 3,       text: 'Every supplier can have 3 customers' },
    robots:   { rush: 0.8,          text: 'Finishing a timer with Stars costs 20% less' },
    holding:  { tax: 0.9,           text: 'All tax bills are 10% smaller' },
    megastore: { items: 0.9,        text: 'Everything in the Items tab costs 10% less' },
    robotaxi: { orderTime: 0.5,     text: 'Companies on a big order are back after 3 hours instead of 6' },
  },

  /* ------------------------------------------------------------------
     FARM ($350K). Plant crops in fields; ripe crops wait (they never
     rot). Harvests go to the silo; sell them when the price is good.
       crops     hours to grow, seed money per field, price per tonne.
                 Longer crops earn more per field-hour (after seeds):
                 lettuce ~$14K, potatoes $16K, wheat $18K,
                 strawberries $20K, grapes $22K per field per hour.
       yield     tonnes a field gives (tractors: ×1.25)
       swing     prices move up to ±40% around their usual price,
                 a new price every priceHours
       fieldPrices  fields 5…12
       silo      tonnes the silo holds at each level; siloPrices = the
                 price of level 2, 3, 4
       irrigation  crops planted afterwards grow 20% faster
     ------------------------------------------------------------------ */
  farm: {
    price: 350_000,
    startFields: 4,
    fieldPrices: [100e3, 120e3, 150e3, 180e3, 220e3, 260e3, 310e3, 370e3],
    yield: 10,
    swing: 0.4, priceHours: 4,
    silo: [60, 120, 240, 480], siloPrices: [150e3, 400e3, 1e6],
    irrigation: { price: 400e3, speed: 1.2 },
    tractors: { price: 600e3, harvest: 1.25 },
    crops: [
      { id: 'lettuce',      name: 'Lettuce',      icon: 'leaf',    hours: 2,  seed: 7_000,   perTonne: 3_600 },
      { id: 'potatoes',     name: 'Potatoes',     icon: 'circle',  hours: 4,  seed: 16_000,  perTonne: 8_000 },
      { id: 'wheat',        name: 'Wheat',        icon: 'wheat',   hours: 8,  seed: 36_000,  perTonne: 18_000 },
      { id: 'strawberries', name: 'Strawberries', icon: 'heart',   hours: 12, seed: 60_000,  perTonne: 30_000 },
      { id: 'grapes',       name: 'Grapes',       icon: 'grapes',  hours: 24, seed: 130_000, perTonne: 67_000 },
    ],
    lumpTaxRate: 0.04,
  },

  /* ------------------------------------------------------------------
     FOOD GIANT (merger, $60M). Create food brands and put them on
     supermarket shelves in up to 6 regions.
       base      income from the start, without any brands
       unit      what a brand of power 1 earns per hour on a middle
                 shelf in the home region
       spots     each region's aisle: eye level, middle, bottom
       match     a brand that has what the region's shoppers want earns
                 this many times more; wants change every wantHours
       regions   mult = how big its shoppers' market is; fee and hours
                 to get listed there (home: you start in it)
       Brand power = quality × price (every category is 1 since batch
       17, so a category only picks the tag). Its tags: the
       category's own tag, + budget for a low price, + premium for
       finest quality at a high price.
       brandCost   launch price for power-1 "good" quality; × category
                   power × quality cost
     ------------------------------------------------------------------ */
  foodgiant: {
    base: 8e6,
    unit: 1e6,
    spots: [
      { id: 'eye',    name: 'Eye level', mult: 2 },
      { id: 'middle', name: 'Middle',    mult: 1 },
      { id: 'bottom', name: 'Bottom',    mult: 0.6 },
    ],
    match: 1.5,
    wantHours: 8,
    maxBrands: 8,
    nameMax: 20,
    brandCost: 6e6,
    refund: 0.25,   // discontinuing a brand gives back this share of its launch cost
    tags: [
      { id: 'healthy', name: 'Healthy', icon: 'leaf' },
      { id: 'budget',  name: 'Budget',  icon: 'tag' },
      { id: 'treats',  name: 'Treats',  icon: 'heart' },
      { id: 'premium', name: 'Premium', icon: 'crown' },
    ],
    cats: [
      { id: 'snacks', name: 'Snacks',       power: 1,     tag: 'treats',  names: ['Crunchy Bits', 'Snack Attack', 'Golden Crisps'] },
      { id: 'drinks', name: 'Drinks',       power: 1,     tag: 'treats',  names: ['Fizz Up', 'Sunny Squeeze', 'Cool Splash'] },
      { id: 'frozen', name: 'Frozen meals', power: 1,     tag: 'budget',  names: ['Quick Plate', 'Freezer Feast', 'Dinner Done'] },
      { id: 'cereal', name: 'Cereal',       power: 1,     tag: 'healthy', names: ['Morning Oats', 'Bran Bright', 'Sunrise Flakes'] },
      { id: 'baby',   name: 'Baby food',    power: 1,     tag: 'healthy', names: ['Little Spoon', 'Tiny Tummy', 'First Bites'] },
    ],
    qualities: [
      { id: 'basic',  name: 'Basic',  power: 0.8,  cost: 0.6 },
      { id: 'good',   name: 'Good',   power: 1,    cost: 1 },
      { id: 'finest', name: 'Finest', power: 1.25, cost: 1.8 },
    ],
    prices: [
      { id: 'low',  name: 'Low',  power: 0.9 },
      { id: 'fair', name: 'Fair', power: 1 },
      { id: 'high', name: 'High', power: 1.1 },
    ],
    regions: [
      { id: 'home',    name: 'Home town',    mult: 1,   fee: 0,      hours: 0 },
      { id: 'north',   name: 'The North',    mult: 1.5, fee: 30e6,   hours: 4 },
      { id: 'south',   name: 'The South',    mult: 2.5, fee: 90e6,   hours: 6 },
      { id: 'coast',   name: 'The Coast',    mult: 4,   fee: 250e6,  hours: 8 },
      { id: 'capital', name: 'Capital city', mult: 6,   fee: 600e6,  hours: 10 },
      { id: 'abroad',  name: 'Abroad',       mult: 9,   fee: 1.5e9,  hours: 12 },
    ],
  },

  /* ------------------------------------------------------------------
     MINING ($160M). Survey for a mineral to find 3 sites, pick one, and
     send a crew. Every mine runs dry after a few days.
       perHr        income of an average mine (a site gives 80%…120%)
       hours        how long opening a mine takes
       digHours     opening costs this many hours of the mineral's income
       surveyHours  a survey costs this many hours of it, and takes
                    surveyTime hours; a closer look costs lookHours
     You first see a site's numbers as a range (blur = how wide it is);
     a closer look gives the exact ones.
     ------------------------------------------------------------------ */
  mining: {
    price: 160e6,
    startCrews: 2,
    crewPrices: [250e6, 600e6, 1.5e9, 3e9],      // crews 3…6
    startMine: { mineral: 'iron', rich: 1, days: 5 },
    digHours: 20,
    surveyHours: 1, surveyTime: 1, sitesPerSurvey: 3, maxSites: 6,
    lookHours: 1, lookTime: 1,
    days: [3, 8], rich: [0.8, 1.2],
    blur: { days: 2.5, rich: 0.2 },
    minerals: [
      { id: 'iron',     name: 'Iron ore', icon: 'box',      perHr: 4e6,  hours: 4 },
      { id: 'copper',   name: 'Copper',   icon: 'link',     perHr: 8e6,  hours: 5 },
      { id: 'nickel',   name: 'Nickel',   icon: 'coins',    perHr: 14e6, hours: 6 },
      { id: 'lithium',  name: 'Lithium',  icon: 'zap',      perHr: 24e6, hours: 8 },
      { id: 'gold',     name: 'Gold',     icon: 'award',    perHr: 40e6, hours: 10 },
      { id: 'diamonds', name: 'Diamonds', icon: 'gem',      perHr: 60e6, hours: 12 },
    ],
  },

  /* ------------------------------------------------------------------
     POWER COMPANY ($1B). Sell electricity to a grid whose demand changes
     every hour, on the phone's own clock.
       pay      dollars per hour for each megawatt (MW) you deliver
       demand   share of the grid used in each hour, midnight first
       grid     grid sizes in MW. Growing costs gridPrice per extra MW
       plants   price per MW; gas burns `fuel` (60%) of what it sells
       wind     how strong the wind can be; it changes every 6 hours
     Solar follows the sun from 6:00 to 18:00. Nuclear never stops. Gas
     only runs when the others aren't enough. Power nobody needs is lost.
     ------------------------------------------------------------------ */
  power: {
    price: 1e9,
    pay: 60e3,
    startPlants: { nuclear: 0, solar: 0, wind: 0, gas: 1000 },
    demand: [0.50, 0.46, 0.44, 0.43, 0.44, 0.50, 0.60, 0.72, 0.76, 0.75, 0.74, 0.75,
             0.76, 0.75, 0.74, 0.76, 0.82, 0.92, 1.00, 1.00, 0.96, 0.86, 0.72, 0.60],
    wind: [0.20, 0.35, 0.55, 0.70],
    grid: [1000, 1500, 2200, 3300, 5000, 8000, 13000, 20000, 30000, 42000, 58000],
    gridPrice: 500e3,
    gridHours1: 2, gridHoursLast: 16,
    unit: 100,                   // plants are ordered in blocks of 100 MW
    buildMinutes: 30,            // × (1 + log2 of the number of blocks)
    plants: [                    // also the order in which they are used
      { id: 'nuclear', name: 'Nuclear', icon: 'atom',  price: 2.4e6, slow: 3, note: 'Steady, day and night' },
      { id: 'solar',   name: 'Solar',   icon: 'sun',   price: 0.7e6, slow: 1, note: 'Only from 6:00 to 18:00' },
      { id: 'wind',    name: 'Wind',    icon: 'wind',  price: 1.1e6, slow: 1, note: 'Changes every 6 hours' },
      { id: 'gas',     name: 'Gas',     icon: 'flame', price: 0.6e6, slow: 1, fuel: 0.6, note: 'Fills gaps, but burns fuel' },
    ],
  },

  /* ------------------------------------------------------------------
     CHIP MAKER ($6B). Each production line makes one kind of chip.
       base     income of a line with every chip working, at 28nm
       steps    research: each one makes every chip worth `growth` more
       yield    the share of chips that work: starts at 40% and climbs 4
                points an hour to 90%. Switching chips starts it again
       swing    how far a chip's price can move (0.5 = ±50%). Prices
                change every `priceDays` days
       crowd    each extra line on the same chip lowers its price 10%
     ------------------------------------------------------------------ */
  chips: {
    price: 6e9,
    base: 100e6,
    growth: 1.6,
    yield: { start: 0.4, max: 0.9, perHour: 0.04 },
    priceDays: 3,
    crowd: 0.1,
    startLines: ['phone', 'car'],
    linePrices: [10e9, 20e9, 40e9, 80e9],        // lines 3…6
    steps: [
      { name: '28nm' },
      { name: '14nm', cost: 5e9,   hours: 6 },
      { name: '7nm',  cost: 12e9,  hours: 10 },
      { name: '5nm',  cost: 30e9,  hours: 16 },
      { name: '3nm',  cost: 70e9,  hours: 24 },
      { name: '2nm',  cost: 150e9, hours: 36 },
    ],
    kinds: [
      { id: 'memory',   name: 'Memory',   icon: 'layers', swing: 0.5 },
      { id: 'phone',    name: 'Phone',    icon: 'phone',  swing: 0.3 },
      { id: 'car',      name: 'Car',      icon: 'car',    swing: 0.15 },
      { id: 'graphics', name: 'Graphics', icon: 'image',  swing: 0.4 },
      { id: 'ai',       name: 'AI',       icon: 'brain',  swing: 0.4 },
    ],
  },

  /* ------------------------------------------------------------------
     AI LAB (merger). One pool of computing power, split by a slider:
     some serves customers (income now), the rest trains the next model.
       base      income if everything serves customers, with model 1
       gain      each new model earns this much more
       need1/needLast  hours of full computing power the 1st / last
                 training run needs
       Training speed = the square root of the share you give it. So the
                 first 20% helps a lot (45% speed), and going from 70% to
                 90% hardly does. No setting is best for everything.
       feeHours / centreHours  price, in hours of the extra income it brings
     With no run going, all the computing power serves customers.
     ------------------------------------------------------------------ */
  ailab: {
    base: 12e9,
    gain: 0.25,
    models: 12,
    need1: 30, needLast: 80,
    feeHours: 12,
    train: { min: 5, max: 90, start: 20, step: 5 },   // % of computing power
    centres: 8, centreGain: 0.15, centreHours: 60, centreTime1: 6, centreTimeLast: 24,
  },

  /* ------------------------------------------------------------------
     CLOTHING BRAND (merger). Earns `base` per hour. Every `trendHours`
     three new fashion trends appear. Launch a collection for one trend
     (at most one launch per `cooldownHours`): pick a style, quality,
     audience and price, and how much to invest (between the trend's
     min and max, which are hours of base income). The collection then
     sells for `sellHours`: it pays back invest × mult, spread evenly
     over those hours. mult depends on how many of the 4 choices match
     the trend (0…4 right). An analyst tells you 2 of the 4 answers.
     ------------------------------------------------------------------ */
  clothing: {
    base: 5e6,
    trendHours: 12,
    cooldownHours: 8,
    sellHours: 48,
    mult: [0.5, 0.8, 1.1, 1.45, 1.9],
    choices: {
      style:    { name: 'Style',    options: ['Classic', 'Casual', 'Sporty', 'Bold'] },
      quality:  { name: 'Quality',  options: ['Budget', 'Standard', 'Premium', 'Luxury'] },
      audience: { name: 'Audience', options: ['Teens', 'Students', 'Professionals', 'Families'] },
      price:    { name: 'Price',    options: ['Low', 'Mid', 'High', 'Exclusive'] },
    },
    // Each trend: the right answers (style, quality, audience, price as
    // option numbers 0…3), invest range in hours of base income. Each
    // description hints at all 4 answers with words like the option names.
    trends: [
      { name: "Rock 'n' roll", desc: 'Leather jackets and band tees are back: loud and bold, decent standard quality, for teenagers, at mid-range prices.', a: [3, 1, 0, 1], min: 2, max: 20 },
      { name: 'Quiet luxury', desc: 'No logos, perfect cashmere, beige everything: timeless classic cuts in luxury fabrics, for professionals, at exclusive prices.', a: [0, 3, 2, 3], min: 4, max: 30 },
      { name: 'Athleisure', desc: 'Leggings to lectures and trainers everywhere: sporty and comfy, premium fabrics, for students, at mid-range prices.', a: [2, 2, 1, 1], min: 2, max: 24 },
      { name: 'Streetwear drop', desc: 'Limited runs and long queues: bold graphics, premium quality, made for teens, at high prices.', a: [3, 2, 0, 2], min: 3, max: 24 },
      { name: 'Back to school', desc: 'Parents are shopping for the new term: casual and sturdy, standard quality, for families, at low prices.', a: [1, 1, 3, 0], min: 1, max: 16 },
      { name: 'Old money', desc: 'Blazers, loafers and tennis whites: classic looks, premium quality, for professionals, at high prices.', a: [0, 2, 2, 2], min: 3, max: 26 },
      { name: 'Y2K revival', desc: 'Low-rise jeans and tiny sunglasses: bold and fun, budget quality, for teens, at low prices.', a: [3, 0, 0, 0], min: 1, max: 14 },
      { name: 'Coastal summer', desc: 'Linen shirts and sandals for holidays by the sea: casual and relaxed, premium linen, for families, at mid-range prices.', a: [1, 2, 3, 1], min: 2, max: 20 },
      { name: 'Techwear', desc: 'Waterproof, lots of pockets, all black: sporty and practical, luxury tech fabrics, for students on the move, at high prices.', a: [2, 3, 1, 2], min: 3, max: 22 },
      { name: 'Workwear chic', desc: 'Canvas jackets and boots built to last: casual looks, premium quality, for professionals who never lift a hammer, at mid-range prices.', a: [1, 2, 2, 1], min: 2, max: 20 },
      { name: 'Festival season', desc: 'Bright prints, glitter and bucket hats: bold and loud, budget quality, for students at summer festivals, at low prices.', a: [3, 0, 1, 0], min: 1, max: 16 },
      { name: 'Red carpet', desc: 'Award season: bold gowns and tailored suits, luxury fabrics, for professionals in the spotlight, at exclusive prices.', a: [3, 3, 2, 3], min: 5, max: 36 },
      { name: 'Retro running', desc: '80s tracksuits and vintage trainers: sporty looks, standard quality, for students, at mid-range prices.', a: [2, 1, 1, 1], min: 2, max: 18 },
      { name: 'Family holidays', desc: 'Matching jumpers and warm coats for the winter break: classic and cosy, standard quality, for families, at mid-range prices.', a: [0, 1, 3, 1], min: 2, max: 18 },
    ],
  },

  /* ------------------------------------------------------------------
     RIDE-HAILING APP (merger). Earns `base` per hour plus your share of
     each city's `market` (what the whole city spends per hour).
     Launching a city costs `launchHours` × its market and takes the
     city's `hours`. Shares are in points: 20 = 20%.
     A promo costs `promoCostHours` × the market, runs `promoHours` and
     adds gainRight or gainWrong points. The share then holds for
     `holdHours` before it slips. How it works: js/biz/ridehail.js.
     clues: what the news says, and the promo (kind) that answers it.
     quiet: true = too many of these to list in Company history.
     wiki = Wikipedia article whose lead photo is shown.
     More items, the watches and the filters are in js/data/vanity.js.
     ------------------------------------------------------------------ */
  ridehail: {
    base: 20e6,
    rival: 'Zoomi',              // made up, not a real company
    startShare: 20, maxShare: 80,
    wonFloor: 50,                // lowest share once you've reached the maximum
    launchHours: 10,
    promoCostHours: 1, promoHours: 8, gainRight: 20, gainWrong: 8,
    holdHours: 8, slipPerHour: 1,
    clueHours: 12,
    promos: [
      { id: 'price',  name: 'Discounts', icon: 'tag',       long: 'Rider discounts' },
      { id: 'driver', name: 'Bonuses',   icon: 'users',     long: 'Driver bonuses' },
      { id: 'ads',    name: 'Ads',       icon: 'megaphone', long: 'Advertising' },
    ],
    clues: [
      { kind: 'price',  text: 'Zoomi has cut its fares and riders are comparing prices.' },
      { kind: 'price',  text: 'Commuters say an app ride every day costs too much.' },
      { kind: 'price',  text: 'Students are switching to whichever app is cheapest.' },
      { kind: 'driver', text: 'Drivers are leaving for better pay at Zoomi.' },
      { kind: 'driver', text: 'Riders wait 20 minutes at rush hour: too few cars on the road.' },
      { kind: 'driver', text: 'Drivers are striking over what they earn per trip.' },
      { kind: 'ads',    text: "Zoomi's posters are on every bus and metro station." },
      { kind: 'ads',    text: 'A survey finds half the city has never heard of your app.' },
      { kind: 'ads',    text: 'A famous singer was filmed getting out of a Zoomi.' },
    ],
    cities: [
      { id: 'lisbon',   name: 'Lisbon',      wiki: 'Lisbon',        market: 10e6,  hours: 1 },
      { id: 'istanbul', name: 'Istanbul',    wiki: 'Istanbul',      market: 14e6,  hours: 2 },
      { id: 'jakarta',  name: 'Jakarta',     wiki: 'Jakarta',       market: 20e6,  hours: 3 },
      { id: 'mexico',   name: 'Mexico City', wiki: 'Mexico_City',   market: 28e6,  hours: 4 },
      { id: 'saopaulo', name: 'São Paulo',   wiki: 'São_Paulo',     market: 38e6,  hours: 5 },
      { id: 'mumbai',   name: 'Mumbai',      wiki: 'Mumbai',        market: 50e6,  hours: 6 },
      { id: 'la',       name: 'Los Angeles', wiki: 'Los_Angeles',   market: 65e6,  hours: 7 },
      { id: 'paris',    name: 'Paris',       wiki: 'Paris',         market: 85e6,  hours: 8 },
      { id: 'london',   name: 'London',      wiki: 'London',        market: 110e6, hours: 9 },
      { id: 'shanghai', name: 'Shanghai',    wiki: 'Shanghai',      market: 140e6, hours: 10 },
      { id: 'tokyo',    name: 'Tokyo',       wiki: 'Tokyo',         market: 180e6, hours: 11 },
      { id: 'newyork',  name: 'New York',    wiki: 'New_York_City', market: 240e6, hours: 12 },
    ],
  },

  /* ------------------------------------------------------------------
     CAR MAKER (merger). Earns `base` per hour plus the sales of the
     cars you design. How it works: js/biz/carmaker.js.
     groups: who you can design for.
       market  income per hour from a perfect car at full sales
       hours   how long developing a car for them takes
               (the price is `devHours` × market)
       bodies / engines  what they like; they want one of each at a time
               and move to the next every `tasteDays`
     match:  share of the market with 0, 1 or 2 of body + engine right
     prices: income = × the market; sales stay full for `full` hours,
             then fade in a straight line and stop at `end` hours
     linePrices: production lines 3, 4, 5 and 6 (you start with 2).
     Car names are made up; you can type your own.
     ------------------------------------------------------------------ */
  carmaker: {
    base: 100e6,
    startLines: 2,
    linePrices: [2e9, 4e9, 8e9, 15e9],
    devHours: 20,
    tasteDays: 7,
    nameMax: 18,
    match: [0.5, 0.75, 1],
    bodies: [
      { id: 'hatch',  name: 'Hatchback' },
      { id: 'saloon', name: 'Saloon' },
      { id: 'suv',    name: 'SUV' },
      { id: 'pickup', name: 'Pickup' },
      { id: 'van',    name: 'Van' },
      { id: 'sports', name: 'Sports car' },
    ],
    engines: [
      { id: 'petrol',   name: 'Petrol' },
      { id: 'diesel',   name: 'Diesel' },
      { id: 'hybrid',   name: 'Hybrid' },
      { id: 'electric', name: 'Electric' },
    ],
    groups: [
      { id: 'students',  name: 'Students',       icon: 'laptop',    market: 60e6,  hours: 8,  bodies: ['hatch', 'van', 'saloon'],     engines: ['petrol', 'electric', 'hybrid'] },
      { id: 'commuters', name: 'Commuters',      icon: 'briefcase', market: 120e6, hours: 10, bodies: ['saloon', 'hatch', 'suv'],     engines: ['hybrid', 'electric', 'petrol'] },
      { id: 'families',  name: 'Families',       icon: 'home',      market: 200e6, hours: 12, bodies: ['suv', 'van', 'saloon'],       engines: ['hybrid', 'petrol', 'electric'] },
      { id: 'trades',    name: 'Tradespeople',   icon: 'wrench',    market: 260e6, hours: 15, bodies: ['pickup', 'van', 'suv'],       engines: ['diesel', 'hybrid', 'electric'] },
      { id: 'fans',      name: 'Car enthusiasts', icon: 'zap',      market: 350e6, hours: 19, bodies: ['sports', 'hatch', 'saloon'],  engines: ['petrol', 'hybrid', 'electric'] },
      { id: 'execs',     name: 'Executives',     icon: 'crown',     market: 500e6, hours: 24, bodies: ['saloon', 'suv', 'sports'],    engines: ['electric', 'hybrid', 'petrol'] },
    ],
    prices: [
      { id: 'low',  name: 'Low',  income: 0.8,  full: 5 * 24, end: 9 * 24 },
      { id: 'fair', name: 'Fair', income: 1,    full: 3 * 24, end: 7 * 24 },
      { id: 'high', name: 'High', income: 1.25, full: 2 * 24, end: 5 * 24 },
    ],
    colors: ['#d9534f', '#e08a3c', '#e2c044', '#4fa56b', '#3f8fd2', '#6f62c9', '#e9e9ee', '#5b616b'],
    names: ['Nova', 'Comet', 'Ridge', 'Breeze', 'Titan', 'Pulse', 'Harrier', 'Orbit', 'Vista', 'Falcon', 'Ember', 'Drift'],
  },

  /* ------------------------------------------------------------------
     ITEMS (the Items tab). Things you buy to show off: they earn
     nothing, but count toward your fortune at the price you paid.
     Selling gives back `sellBack` (70%) of that.
     Each category has a shop and a place where your things live
     (Garage, Hangar…). `options` are the configurator's choices: each
     choice adds a % to the price. Paintings are one of a kind
     (unique: true): once bought, they leave the market.
     wiki = Wikipedia article whose lead photo is shown.
     ------------------------------------------------------------------ */
  items: {
    sellBack: 0.7,
    cats: [
      { id: 'car', name: 'Cars', shop: 'Car showroom', place: 'Garage', icon: 'car', color: '#4b8df0', quiet: true,
        options: [
          { key: 'engine', name: 'Engine', choices: [['Standard', 0], ['Sport', 0.15], ['Performance', 0.35]] },
          { key: 'equip', name: 'Equipment', choices: [['Standard', 0], ['Premium', 0.40]] },
        ],
        list: [
          { id: 'supra',     brand: 'Toyota',        name: 'Toyota GR Supra',         wiki: 'Toyota_Supra',            price: 58_000 },
          { id: 'lc',        brand: 'Toyota',        name: 'Toyota Land Cruiser',     wiki: 'Toyota_Land_Cruiser',     price: 90_000 },
          { id: 'models',    brand: 'Tesla',         name: 'Tesla Model S',           wiki: 'Tesla_Model_S',           price: 85_000 },
          { id: 'cyber',     brand: 'Tesla',         name: 'Tesla Cybertruck',        wiki: 'Tesla_Cybertruck',        price: 100_000 },
          { id: 'm5',        brand: 'BMW',           name: 'BMW M5',                  wiki: 'BMW_M5',                  price: 120_000 },
          { id: 'x7',        brand: 'BMW',           name: 'BMW X7',                  wiki: 'BMW_X7',                  price: 85_000 },
          { id: 'm8',        brand: 'BMW',           name: 'BMW 8 Series',            wiki: 'BMW_8_Series',            price: 105_000 },
          { id: 'gclass',    brand: 'Mercedes-Benz', name: 'Mercedes-Benz G-Class',   wiki: 'Mercedes-Benz_G-Class',   price: 180_000 },
          { id: 'amggt',     brand: 'Mercedes-Benz', name: 'Mercedes-AMG GT',         wiki: 'Mercedes-AMG_GT',         price: 140_000 },
          { id: 'rr',        brand: 'Land Rover',    name: 'Range Rover',             wiki: 'Range_Rover',             price: 110_000 },
          { id: '911',       brand: 'Porsche',       name: 'Porsche 911',             wiki: 'Porsche_911',             price: 125_000 },
          { id: 'taycan',    brand: 'Porsche',       name: 'Porsche Taycan',          wiki: 'Porsche_Taycan',          price: 100_000 },
          { id: 'cayenne',   brand: 'Porsche',       name: 'Porsche Cayenne',         wiki: 'Porsche_Cayenne',         price: 90_000 },
          { id: 'db12',      brand: 'Aston Martin',  name: 'Aston Martin DB12',       wiki: 'Aston_Martin_DB12',       price: 3e6 },
          { id: 'contgt',    brand: 'Bentley',       name: 'Bentley Continental GT',  wiki: 'Bentley_Continental_GT',  price: 2e6 },
          { id: '296',       brand: 'Ferrari',       name: 'Ferrari 296',             wiki: 'Ferrari_296',             price: 6e6 },
          { id: 'sf90',      brand: 'Ferrari',       name: 'Ferrari SF90 Stradale',   wiki: 'Ferrari_SF90_Stradale',   price: 20e6 },
          { id: 'purosangue', brand: 'Ferrari',      name: 'Ferrari Purosangue',      wiki: 'Ferrari_Purosangue',      price: 10e6 },
          { id: 'huracan',   brand: 'Lamborghini',   name: 'Lamborghini Huracán',     wiki: 'Lamborghini_Huracán',     price: 3e6 },
          { id: 'urus',      brand: 'Lamborghini',   name: 'Lamborghini Urus',        wiki: 'Lamborghini_Urus',        price: 2e6 },
          { id: 'revuelto',  brand: 'Lamborghini',   name: 'Lamborghini Revuelto',    wiki: 'Lamborghini_Revuelto',    price: 25e6 },
          { id: '720s',      brand: 'McLaren',       name: 'McLaren 720S',            wiki: 'McLaren_720S',            price: 5e6 },
          { id: 'p1',        brand: 'McLaren',       name: 'McLaren P1',              wiki: 'McLaren_P1',              price: 200e6 },
          { id: 'cullinan',  brand: 'Rolls-Royce',   name: 'Rolls-Royce Cullinan',    wiki: 'Rolls-Royce_Cullinan',    price: 8e6 },
          { id: 'spectre',   brand: 'Rolls-Royce',   name: 'Rolls-Royce Spectre',     wiki: 'Rolls-Royce_Spectre',     price: 12e6 },
          { id: 'jesko',     brand: 'Koenigsegg',    name: 'Koenigsegg Jesko',        wiki: 'Koenigsegg_Jesko',        price: 1.5e9 },
          { id: 'huayra',    brand: 'Pagani',        name: 'Pagani Huayra',           wiki: 'Pagani_Huayra',           price: 2e9 },
          { id: 'chiron',    brand: 'Bugatti',       name: 'Bugatti Chiron',          wiki: 'Bugatti_Chiron',          price: 2.5e9 },
          { id: 'divo',      brand: 'Bugatti',       name: 'Bugatti Divo',            wiki: 'Bugatti_Divo',            price: 6e9 },
          // 50 more cars are added in js/data/cars.js
        ] },
      { id: 'plane', name: 'Aircraft', shop: 'Aircraft shop', place: 'Hangar', icon: 'plane', color: '#4ba3e3',
        options: [
          { key: 'cabin', name: 'Cabin', choices: [['Standard', 0], ['VIP', 0.40]] },
          { key: 'livery', name: 'Paint', choices: [['Factory', 0], ['Custom livery', 0.10]] },
        ],
        list: [
          { id: 'bell505',   name: 'Bell 505 Jet Ranger X',   wiki: 'Bell_505_Jet_Ranger_X',     price: 1.3e6 },
          { id: 'sf50',      name: 'Cirrus Vision SF50',      wiki: 'Cirrus_Vision_SF50',        price: 3.2e6 },
          { id: 'hondajet',  name: 'HondaJet',                wiki: 'Honda_HA-420_HondaJet',     price: 7e6 },
          { id: 'phenom',    name: 'Embraer Phenom 300',      wiki: 'Embraer_Phenom_300',        price: 11e6 },
          { id: 's76',       name: 'Sikorsky S-76',           wiki: 'Sikorsky_S-76',             price: 13e6 },
          { id: 'aw139',     name: 'AgustaWestland AW139',    wiki: 'AgustaWestland_AW139',      price: 15e6 },
          { id: 'ch300',     name: 'Bombardier Challenger 300', wiki: 'Bombardier_Challenger_300', price: 100e6 },
          { id: 'longitude', name: 'Cessna Citation Longitude', wiki: 'Cessna_Citation_Longitude', price: 150e6 },
          { id: 'falcon',    name: 'Dassault Falcon 7X',      wiki: 'Dassault_Falcon_7X',        price: 400e6 },
          { id: 'g650',      name: 'Gulfstream G650',         wiki: 'Gulfstream_G650',           price: 1e9 },
          { id: 'g7500',     name: 'Bombardier Global 7500',  wiki: 'Bombardier_Global_7500',    price: 1.5e9 },
          { id: 'bbj',       name: 'Boeing Business Jet',     wiki: 'Boeing_Business_Jet',       price: 4e9 },
          { id: 'acj',       name: 'Airbus ACJ320neo',        wiki: 'Airbus_Corporate_Jets',     price: 5e9 },
        ] },
      { id: 'yacht', name: 'Yachts', shop: 'Yacht shop', place: 'Harbour', icon: 'anchor', color: '#2fa6a0',
        options: [
          { key: 'interior', name: 'Interior', choices: [['Standard', 0], ['Designer', 0.40]] },
          { key: 'toys', name: 'Water toys', choices: [['None', 0], ['Tender and jet skis', 0.15]] },
        ],
        list: [
          { id: 'cruiser',   name: 'Bavaria Cruiser 45',          wiki: 'Yacht',            price: 450_000 },
          { id: 'racer',     name: 'Racing sailboat',             wiki: 'Sailing_yacht',    price: 900_000 },
          { id: 'princess',  name: 'Princess flybridge yacht',    wiki: 'Princess_Yachts',  price: 4.5e6 },
          { id: 'azimut',    name: 'Azimut Grande',               wiki: 'Azimut_Yachts',    price: 50e6 },
          { id: 'wally',     name: 'Wally sailing superyacht',    wiki: 'Wally_Yachts',     price: 400e6 },
          { id: 'huisman',   name: 'Royal Huisman sailing yacht', wiki: 'Royal_Huisman',    price: 1e9 },
          { id: 'superyacht', name: 'Sailing superyacht (106 m)', wiki: 'Superyacht',       price: 5e9 },
          { id: 'giga',      name: 'Lürssen gigayacht',           wiki: 'Lürssen',          price: 20e9 },
        ] },
      { id: 'home', name: 'Residences', shop: 'Estate agent', place: 'Residences', icon: 'home', color: '#c9a24a',
        options: [
          { key: 'furnish', name: 'Furnishing', choices: [['Unfurnished', 0], ['Designer furnished', 0.25]] },
        ],
        list: [
          { id: 'cotswolds', name: 'Cottage in the Cotswolds',     wiki: 'Cotswolds',                price: 1.2e6 },
          { id: 'mumbai',    name: 'Sea-view flat in Mumbai',      wiki: 'Marine_Drive,_Mumbai',     price: 2e6 },
          { id: 'soho',      name: 'Loft in SoHo, New York',       wiki: 'SoHo,_Manhattan',          price: 6e6 },
          { id: 'kyoto',     name: 'Townhouse in Kyoto',           wiki: 'Kyoto',                    price: 8e6 },
          { id: 'gstaad',    name: 'Chalet in Gstaad',             wiki: 'Gstaad',                   price: 50e6 },
          { id: 'malibu',    name: 'Beach house in Malibu',        wiki: 'Malibu,_California',       price: 100e6 },
          { id: 'jackson',   name: 'Ranch in Jackson Hole',        wiki: 'Jackson_Hole',             price: 200e6 },
          { id: 'mayfair',   name: 'Townhouse in Mayfair, London', wiki: 'Mayfair',                  price: 500e6 },
          { id: 'amalfi',    name: 'Villa on the Amalfi Coast',    wiki: 'Amalfi_Coast',             price: 800e6 },
          { id: 'monaco',    name: 'Penthouse in Monte Carlo',     wiki: 'Monte_Carlo',              price: 2e9 },
          { id: 'loire',     name: 'Château in the Loire Valley',  wiki: 'Loire_Valley',             price: 4e9 },
          { id: 'belair',    name: 'Estate in Bel Air',            wiki: 'Bel_Air,_Los_Angeles',     price: 15e9 },
          { id: 'palm',      name: 'Mansion on Palm Jumeirah',     wiki: 'Palm_Jumeirah',            price: 20e9 },
          { id: 'borabora',  name: 'Private island, Bora Bora',    wiki: 'Bora_Bora',                price: 60e9 },
        ] },
      // Paintings: real, public-domain works (the photos are public domain
      // too). In real life they hang in museums; here they're for sale.
      { id: 'art', name: 'Paintings', shop: 'Art market', place: 'My collection', icon: 'image', color: '#a274f5', unique: true,
        options: [],
        list: [
          { id: 'hokusai',   name: 'The Great Wave off Kanagawa', by: 'Hokusai, 1831',              wiki: 'The_Great_Wave_off_Kanagawa', price: 3e6 },
          { id: 'swing',     name: 'The Swing',                   by: 'Fragonard, 1767',            wiki: 'The_Swing_(Fragonard)', price: 35e6 },
          { id: 'gleaners',  name: 'The Gleaners',                by: 'Millet, 1857',               wiki: 'The_Gleaners',          price: 40e6 },
          { id: 'haywain',   name: 'The Hay Wain',                by: 'Constable, 1821',            wiki: 'The_Hay_Wain',          price: 50e6 },
          { id: 'wanderer',  name: 'Wanderer above the Sea of Fog', by: 'Friedrich, 1818',          wiki: 'Wanderer_above_the_Sea_of_Fog', price: 60e6 },
          { id: 'alyscamps', name: 'Les Alyscamps',               by: 'Van Gogh, 1888',             wiki: 'Les_Alyscamps',         price: 70e6 },
          { id: 'arnolfini', name: 'Arnolfini Portrait',          by: 'Van Eyck, 1434',             wiki: 'Arnolfini_Portrait',    price: 75e6 },
          { id: 'temeraire', name: 'The Fighting Temeraire',      by: 'Turner, 1839',               wiki: 'The_Fighting_Temeraire', price: 80e6 },
          { id: 'liberty',   name: 'Liberty Leading the People',  by: 'Delacroix, 1830',            wiki: 'Liberty_Leading_the_People', price: 90e6 },
          { id: 'parasol',   name: 'Woman with a Parasol',        by: 'Monet, 1875',                wiki: 'Woman_with_a_Parasol_–_Madame_Monet_and_Her_Son', price: 95e6 },
          { id: 'bedroom',   name: 'Bedroom in Arles',            by: 'Van Gogh, 1888',             wiki: 'Bedroom_in_Arles',      price: 150e6 },
          { id: 'haystacks', name: 'Haystacks',                   by: 'Monet, 1890',                wiki: 'Haystacks_(Monet_series)', price: 200e6 },
          { id: 'lilies',    name: 'Water Lilies',                by: 'Monet, 1906',                wiki: 'Water_Lilies_(Monet_series)', price: 300e6 },
          { id: 'irises',    name: 'Irises',                      by: 'Van Gogh, 1889',             wiki: 'Irises_(painting)',     price: 400e6 },
          { id: 'scream',    name: 'The Scream',                  by: 'Munch, 1893',                wiki: 'The_Scream',            price: 1e9 },
          { id: 'crows',     name: 'Wheatfield with Crows',       by: 'Van Gogh, 1890',             wiki: 'Wheatfield_with_Crows', price: 1.2e9 },
          { id: 'moulin',    name: 'Bal du moulin de la Galette', by: 'Renoir, 1876',               wiki: 'Bal_du_moulin_de_la_Galette', price: 1.5e9 },
          { id: 'cafe',      name: 'Café Terrace at Night',       by: 'Van Gogh, 1888',             wiki: 'Café_Terrace_at_Night', price: 2e9 },
          { id: 'impression', name: 'Impression, Sunrise',        by: 'Monet, 1872',                wiki: 'Impression,_Sunrise',   price: 3e9 },
          { id: 'gauguin',   name: 'Where Do We Come From?',      by: 'Gauguin, 1898',              wiki: 'Where_Do_We_Come_From?_What_Are_We?_Where_Are_We_Going?', price: 3.5e9 },
          { id: 'sunflowers', name: 'Sunflowers',                 by: 'Van Gogh, 1888',             wiki: 'Sunflowers_(Van_Gogh_series)', price: 5e9 },
          { id: 'cards',     name: 'The Card Players',            by: 'Cézanne, 1893',              wiki: 'The_Card_Players',      price: 6e9 },
          { id: 'jatte',     name: 'A Sunday on La Grande Jatte', by: 'Seurat, 1886',               wiki: 'A_Sunday_Afternoon_on_the_Island_of_La_Grande_Jatte', price: 7e9 },
          { id: 'milkmaid',  name: 'The Milkmaid',                by: 'Vermeer, 1658',              wiki: 'The_Milkmaid_(Vermeer)', price: 10e9 },
          { id: 'kiss',      name: 'The Kiss',                    by: 'Klimt, 1908',                wiki: 'The_Kiss_(Klimt)',      price: 20e9 },
          { id: 'pearl',     name: 'Girl with a Pearl Earring',   by: 'Vermeer, 1665',              wiki: 'Girl_with_a_Pearl_Earring', price: 40e9 },
          { id: 'starry',    name: 'The Starry Night',            by: 'Van Gogh, 1889',             wiki: 'The_Starry_Night',      price: 75e9 },
          { id: 'venus',     name: 'The Birth of Venus',          by: 'Botticelli, 1485',           wiki: 'The_Birth_of_Venus',    price: 100e9 },
          { id: 'nightwatch', name: 'The Night Watch',            by: 'Rembrandt, 1642',            wiki: 'The_Night_Watch',       price: 150e9 },
          { id: 'monalisa',  name: 'Mona Lisa',                   by: 'Leonardo da Vinci, 1503',    wiki: 'Mona_Lisa',             price: 1000e9 },
        ] },
    ],
  },

  /* ------------------------------------------------------------------
     REAL ESTATE (Investing tab) — property that pays rent every hour
     Properties don't use a business slot and need no looking after.
     Each listing is one real place, so once you buy it, it leaves the
     market (like the paintings).

     Categories go from cheap flats to skyscrapers. Inside a category
     each property earns price ÷ `payback` per hour, so a $40K flat with
     payback 24 pays about $1,670/hr and has paid for itself in 24 hours.
     Bigger categories pay back more slowly but earn far more per hour.

     IMPROVEMENTS: each category has 5. An improvement costs `cost` × the
     property's price, takes `min` × the category's `minutes` to finish,
     and then adds `add` × the base rent for good. One at a time per
     property. With all 5 done, rent is 2.2× the base.
       cost .05 → +10%, .10 → +15%, .15 → +20%, .25 → +30%, .40 → +45%

     MARKET VALUE = price paid + improvements paid. Selling gives the
     market value minus 12% sales tax. Rent has no tax bill: what you
     see is what you get.
     wiki = Wikipedia article whose lead photo is shown. Where that photo
     is a logo or a map, wiki is 'File:<name>' instead: one exact photo
     on Wikimedia Commons (see media.js).
     ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------
     SHARES (Investing tab). Made-up companies. Rules: js/shares.js.
       worth    what the whole company is worth at its normal price
       price    normal price of one share
       kind     calm / steady / wild, see `kinds`:
                payback  hours until dividends have paid back a share
                         bought at the normal price
                swing    the furthest the price goes from normal (0.15 = 15%)
       maxStake the most of one company you can own
       fee      share of the money that a purchase or sale costs
     ------------------------------------------------------------------ */
  shares: {
    fee: 0.01,
    maxStake: 0.10,
    kinds: {
      calm:   { name: 'Calm',   payback: 100, swing: 0.15 },
      steady: { name: 'Steady', payback: 130, swing: 0.30 },
      wild:   { name: 'Wild',   payback: 200, swing: 0.50 },
    },
    list: [
      { id: 'tidewell',   name: 'Tidewell Coffee',    about: 'Coffee shops',       icon: 'store',      color: '#c08a5a', kind: 'steady', worth: 50e6, price: 12 },
      { id: 'pixelfox',   name: 'Pixelfox Games',     about: 'Video games',        icon: 'zap',        color: '#e0664a', kind: 'wild',   worth: 90e6, price: 8 },
      { id: 'bramble',    name: 'Bramble Foods',      about: 'Supermarkets',       icon: 'utensils',   color: '#34a06a', kind: 'calm',   worth: 160e6, price: 24 },
      { id: 'loopride',   name: 'Loopride',           about: 'Electric scooters',  icon: 'activity',   color: '#f5a524', kind: 'wild',   worth: 280e6, price: 15 },
      { id: 'northbed',   name: 'Northbed Hotels',    about: 'Hotels',             icon: 'bed',        color: '#d36b9a', kind: 'steady', worth: 500e6, price: 36 },
      { id: 'clearbrook', name: 'Clearbrook Water',   about: 'Water supply',       icon: 'droplet',    color: '#4ba3e3', kind: 'calm',   worth: 900e6, price: 48 },
      { id: 'sunharbor',  name: 'Sunharbor',          about: 'Solar power',        icon: 'sun',        color: '#e3b341', kind: 'wild',   worth: 1.6e9, price: 30 },
      { id: 'brightline', name: 'Brightline Homes',   about: 'House building',     icon: 'home',       color: '#c9a24a', kind: 'steady', worth: 2.8e9, price: 55 },
      { id: 'evermed',    name: 'Evermed',            about: 'Medicines',          icon: 'shield',     color: '#2fb87f', kind: 'calm',   worth: 5e9, price: 80 },
      { id: 'skylark',    name: 'Skylark Airways',    about: 'Airline',            icon: 'plane',      color: '#5aa9e6', kind: 'steady', worth: 9e9, price: 42 },
      { id: 'orbitra',    name: 'Orbitra',            about: 'Satellites',         icon: 'rocket',     color: '#a274f5', kind: 'wild',   worth: 16e9, price: 65 },
      { id: 'ironvale',   name: 'Ironvale Steel',     about: 'Steel and metal',    icon: 'factory',    color: '#8a8f98', kind: 'steady', worth: 28e9, price: 70 },
      { id: 'quill',      name: 'Quill & Post',       about: 'Parcels and post',   icon: 'box',        color: '#b08a5a', kind: 'calm',   worth: 50e9, price: 95 },
      { id: 'novacell',   name: 'Novacell',           about: 'Batteries',          icon: 'cog',        color: '#2dd4bf', kind: 'wild',   worth: 90e9, price: 110 },
      { id: 'castle',     name: 'Castlegate Bank',    about: 'Banking',            icon: 'bank',       color: '#7c8cf8', kind: 'calm',   worth: 160e9, price: 140 },
      { id: 'petrona',    name: 'Petrona Energy',     about: 'Oil and gas',        icon: 'flame',      color: '#e38a4f', kind: 'steady', worth: 280e9, price: 125 },
      { id: 'wavelink',   name: 'Wavelink',           about: 'Phone networks',     icon: 'wifi',       color: '#4b8df0', kind: 'calm',   worth: 500e9, price: 160 },
      { id: 'chiply',     name: 'Chiply',             about: 'Computer chips',     icon: 'grid',       color: '#34d399', kind: 'wild',   worth: 1e12, price: 240 },
      { id: 'cartwheel',  name: 'Cartwheel',          about: 'Online shopping',    icon: 'tag',        color: '#f0605a', kind: 'steady', worth: 2e12, price: 310 },
      { id: 'cumulo',     name: 'Cumulo',             about: 'Cloud computing',    icon: 'laptop',     color: '#3b82f6', kind: 'steady', worth: 4e12, price: 450 },
    ],
  },

  realEstate: {
    salesTax: 0.12,
    cats: [
      { id: 'flat', name: 'Apartments', icon: 'building', color: '#5aa9e6', payback: 24, minutes: 10,
        ups: [
          { id: 'paint',   name: 'Fresh paint and floors', icon: 'wrench',   cost: 0.05, add: 0.10, min: 1 },
          { id: 'kitchen', name: 'New kitchen',            icon: 'utensils', cost: 0.10, add: 0.15, min: 2 },
          { id: 'furnish', name: 'Designer furniture',     icon: 'sofa',     cost: 0.15, add: 0.20, min: 4 },
          { id: 'smart',   name: 'Smart home',             icon: 'wifi',     cost: 0.25, add: 0.30, min: 8 },
          { id: 'terrace', name: 'Roof terrace',           icon: 'sun',      cost: 0.40, add: 0.45, min: 12 },
        ],
        list: [
          { id: 'barbican', name: 'Flat in the Barbican Estate',     where: 'London, UK',          wiki: 'Barbican_Estate',   price: 40e3 },
          { id: 'casamila', name: 'Flat in Casa Milà',               where: 'Barcelona, Spain',    wiki: 'Casa_Milà',         price: 90e3 },
          { id: 'habitat',  name: 'Home in Habitat 67',              where: 'Montreal, Canada',    wiki: 'Habitat_67',        price: 180e3 },
          { id: 'bosco',    name: 'Apartment in Bosco Verticale',    where: 'Milan, Italy',        wiki: 'Bosco_Verticale',   price: 350e3 },
          { id: 'dakota',   name: 'Apartment in The Dakota',         where: 'New York, USA',       wiki: 'The_Dakota',        price: 700e3 },
          { id: 'one57',    name: 'Penthouse in One57',              where: 'New York, USA',       wiki: 'One57',             price: 1.4e6 },
          { id: 'park432',  name: 'Penthouse at 432 Park Avenue',    where: 'New York, USA',       wiki: '432_Park_Avenue',   price: 3e6 },
        ] },
      { id: 'house', name: 'Houses', icon: 'home', color: '#e3b341', payback: 30, minutes: 15,
        ups: [
          { id: 'renovate', name: 'Full renovation',     icon: 'wrench',   cost: 0.05, add: 0.10, min: 1 },
          { id: 'garden',   name: 'Landscaped garden',   icon: 'sun',      cost: 0.10, add: 0.15, min: 2 },
          { id: 'solar',    name: 'Solar panels',        icon: 'zap',      cost: 0.15, add: 0.20, min: 4 },
          { id: 'cinema',   name: 'Home cinema',         icon: 'seat',     cost: 0.25, add: 0.30, min: 8 },
          { id: 'pool',     name: 'Swimming pool',       icon: 'droplet',  cost: 0.40, add: 0.45, min: 12 },
        ],
        list: [
          { id: 'painted',    name: 'Painted Lady house',          where: 'San Francisco, USA',  wiki: 'Painted_ladies',          price: 150e3 },
          { id: 'brownstone', name: 'Brownstone in Brooklyn Heights', where: 'New York, USA',    wiki: 'Brooklyn_Heights',        price: 350e3 },
          { id: 'nyhavn',     name: 'Harbour house on Nyhavn',     where: 'Copenhagen, Denmark', wiki: 'Nyhavn',                  price: 700e3 },
          { id: 'canal',      name: 'Canal house',                 where: 'Amsterdam, Netherlands', wiki: 'File:Herengracht 2010.JPG',  price: 1.5e6 },
          { id: 'hamptons',   name: 'Beach house in the Hamptons', where: 'New York, USA',       wiki: 'File:East Hampton, New York.jpg',            price: 3e6 },
          { id: 'austin',     name: 'Modern family villa',         where: 'Austin, Texas',       wiki: 'Austin,_Texas',           price: 6e6 },
          { id: 'miami',      name: 'Waterfront villa',            where: 'Miami Beach, Florida', wiki: 'Miami_Beach,_Florida',   price: 12e6 },
        ] },
      { id: 'retail', name: 'Shops & malls', icon: 'store', color: '#e38a4f', payback: 36, minutes: 20,
        ups: [
          { id: 'front',   name: 'New shop front',        icon: 'tag',      cost: 0.05, add: 0.10, min: 1 },
          { id: 'light',   name: 'Lighting and displays', icon: 'zap',      cost: 0.10, add: 0.15, min: 2 },
          { id: 'air',     name: 'Air conditioning',      icon: 'sliders',  cost: 0.15, add: 0.20, min: 4 },
          { id: 'storage', name: 'Bigger stock rooms',    icon: 'box',      cost: 0.25, add: 0.30, min: 8 },
          { id: 'parking', name: 'Customer car park',     icon: 'parking',  cost: 0.40, add: 0.45, min: 12 },
        ],
        list: [
          { id: 'portobello', name: 'Shop on Portobello Road',         where: 'London, UK',          wiki: 'File:Portobello Road, Notting Hill.jpg',               price: 600e3 },
          { id: 'ginza',      name: 'Boutique in Ginza',               where: 'Tokyo, Japan',        wiki: 'Ginza',                         price: 3e6 },
          { id: 'fifth',      name: 'Store on Fifth Avenue',           where: 'New York, USA',       wiki: 'Fifth_Avenue',                  price: 12e6 },
          { id: 'champs',     name: 'Flagship on the Champs-Élysées',  where: 'Paris, France',       wiki: 'Champs-Élysées',                price: 40e6 },
          { id: 'galleria',   name: 'Galleria Vittorio Emanuele II',   where: 'Milan, Italy',        wiki: 'Galleria_Vittorio_Emanuele_II', price: 120e6 },
          { id: 'moa',        name: 'Mall of America',                 where: 'Bloomington, Minnesota', wiki: 'Mall_of_America',            price: 350e6 },
          { id: 'dubaimall',  name: 'The Dubai Mall',                  where: 'Dubai, UAE',          wiki: 'The_Dubai_Mall',                price: 900e6 },
        ] },
      { id: 'office', name: 'Offices', icon: 'briefcase', color: '#7c8cf8', payback: 42, minutes: 30,
        ups: [
          { id: 'equip',     name: 'Install the latest equipment', icon: 'laptop', cost: 0.05, add: 0.10, min: 1 },
          { id: 'power',     name: 'Install backup generators',    icon: 'zap',    cost: 0.10, add: 0.15, min: 2 },
          { id: 'cowork',    name: 'Organise a coworking space',   icon: 'users',  cost: 0.15, add: 0.20, min: 4 },
          { id: 'lifts',     name: 'Faster lifts',                 icon: 'layers', cost: 0.25, add: 0.30, min: 8 },
          { id: 'security',  name: 'Security and reception desk',  icon: 'shield', cost: 0.40, add: 0.45, min: 12 },
        ],
        list: [
          { id: 'flatiron',     name: 'Office floor in the Flatiron Building', where: 'New York, USA',      wiki: 'Flatiron_Building',     price: 5e6 },
          { id: 'chrysler',     name: 'Offices in the Chrysler Building',      where: 'New York, USA',      wiki: 'File:Chrysler Building by David Shankbone Retouched.jpg',     price: 20e6 },
          { id: 'gherkin',      name: '30 St Mary Axe (the Gherkin)',          where: 'London, UK',         wiki: '30_St_Mary_Axe',        price: 80e6 },
          { id: 'transamerica', name: 'Transamerica Pyramid',                  where: 'San Francisco, USA', wiki: 'Transamerica_Pyramid',  price: 250e6 },
          { id: 'willis',       name: 'Willis Tower',                          where: 'Chicago, USA',       wiki: 'Willis_Tower',          price: 800e6 },
          { id: 'shard',        name: 'The Shard',                             where: 'London, UK',         wiki: 'The_Shard',             price: 2.5e9 },
          { id: 'hudson',       name: 'Hudson Yards',                          where: 'New York, USA',      wiki: 'Hudson_Yards,_Manhattan', price: 6e9 },
        ] },
      { id: 'hotel', name: 'Hotels', icon: 'bed', color: '#d36b9a', payback: 50, minutes: 45,
        ups: [
          { id: 'rooms',  name: 'Refurbish the rooms', icon: 'sofa',     cost: 0.05, add: 0.10, min: 1 },
          { id: 'food',   name: 'Fine-dining restaurant', icon: 'utensils', cost: 0.10, add: 0.15, min: 2 },
          { id: 'gym',    name: 'Fitness centre',      icon: 'activity', cost: 0.15, add: 0.20, min: 4 },
          { id: 'spa',    name: 'Spa and pool',        icon: 'droplet',  cost: 0.25, add: 0.30, min: 8 },
          { id: 'bar',    name: 'Rooftop bar',         icon: 'sun',      cost: 0.40, add: 0.45, min: 12 },
        ],
        list: [
          { id: 'chelsea',   name: 'Hotel Chelsea',            where: 'New York, USA',     wiki: 'File:Hotel Chelsea Exterior.jpg',           price: 50e6 },
          { id: 'coronado',  name: 'Hotel del Coronado',       where: 'San Diego, USA',    wiki: 'Hotel_del_Coronado',      price: 200e6 },
          { id: 'raffles',   name: 'Raffles Hotel',            where: 'Singapore',         wiki: 'File:Wikimania Singapore 2023 118.jpg',           price: 700e6 },
          { id: 'plaza',     name: 'The Plaza Hotel',          where: 'New York, USA',     wiki: 'File:New York - Manhattan - Plaza Hotel.jpg',             price: 2e9 },
          { id: 'tajmahal',  name: 'Taj Mahal Palace Hotel',   where: 'Mumbai, India',     wiki: 'Taj_Mahal_Palace_Hotel',  price: 6e9 },
          { id: 'burjalarab', name: 'Burj Al Arab',            where: 'Dubai, UAE',        wiki: 'Burj_Al_Arab',            price: 15e9 },
          { id: 'mbs',       name: 'Marina Bay Sands',         where: 'Singapore',         wiki: 'Marina_Bay_Sands',        price: 40e9 },
        ] },
      { id: 'tower', name: 'Skyscrapers', icon: 'tower', color: '#34d399', payback: 60, minutes: 60,
        ups: [
          { id: 'lobby',  name: 'Grand lobby',        icon: 'crown',  cost: 0.05, add: 0.10, min: 1 },
          { id: 'lifts',  name: 'High-speed lifts',   icon: 'layers', cost: 0.10, add: 0.15, min: 2 },
          { id: 'smart',  name: 'Smart building',     icon: 'wifi',   cost: 0.15, add: 0.20, min: 4 },
          { id: 'deck',   name: 'Observation deck',   icon: 'globe',  cost: 0.25, add: 0.30, min: 8 },
          { id: 'heli',   name: 'Rooftop helipad',    icon: 'plane',  cost: 0.40, add: 0.45, min: 12 },
        ],
        list: [
          { id: 'lakhta',   name: 'Lakhta Center',           where: 'Saint Petersburg, Russia', wiki: 'Lakhta_Center',           price: 20e9 },
          { id: 'taipei',   name: 'Taipei 101',              where: 'Taipei, Taiwan',      wiki: 'File:Taipei 101 from Xiangshan 20260927 (cropped).jpg',              price: 50e9 },
          { id: 'empire',   name: 'Empire State Building',   where: 'New York, USA',       wiki: 'Empire_State_Building',   price: 120e9 },
          { id: 'petronas', name: 'Petronas Towers',         where: 'Kuala Lumpur, Malaysia', wiki: 'File:Petronas Towers at sunset.JPG',      price: 300e9 },
          { id: 'wtc',      name: 'One World Trade Center',  where: 'New York, USA',       wiki: 'File:One World Trade Center, New York (33224081040).jpg',  price: 700e9 },
          { id: 'shanghai', name: 'Shanghai Tower',          where: 'Shanghai, China',     wiki: 'File:Shanghai tower 2021 summer.jpg',          price: 1.5e12 },
          { id: 'burj',     name: 'Burj Khalifa',            where: 'Dubai, UAE',          wiki: 'Burj_Khalifa',            price: 3e12 },
        ] },
    ],
  },

  /* ------------------------------------------------------------------
     STAGED PROGRAMMES (Space agency, Holding company). The company earns
     `base` per hour. Each stage costs money and time and adds income
     for good. Stage k costs cost1 × growth^k; it pays itself back in
     payback1 hours at first, rising to paybackLast for the last stage.
     Timers grow evenly from hours1 to hoursLast.
     ------------------------------------------------------------------ */
  programmes: {
    space: {
      base: 250e6, cost1: 2e9, growth: 1.6, payback1: 15, paybackLast: 60, hours1: 1, hoursLast: 24,
      stages: ['Research centre', 'Launch licence', 'Engine test stand', 'First rocket', 'Orbital launch', 'Satellite network',
        'Reusable boosters', 'Crewed capsule', 'Space station module', 'Moon lander', 'Moon base', 'Mars mission'],
    },
    holding: {
      base: 60e9, cost1: 75e9, growth: 1.6, payback1: 15, paybackLast: 60, hours1: 1, hoursLast: 24,
      stages: ['Market research', 'Board of directors', 'Stake in a car maker', 'Media group', 'Pharma takeover', 'Hotel chain',
        'Telecom network', 'Port operator', 'Chip maker', 'Global insurer', 'Sovereign partnerships', 'World conglomerate'],
    },
  },

  /* ------------------------------------------------------------------
     BADGES — checked automatically (see Economy.checkBadges).
     ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------
     OIL & GAS ($64M). Buy oil and gas wells (drilling takes time), then
     sign supply contracts one after another. Each contract needs a
     minimum daily production; once it has run its course it pays its
     amount every hour, for good. The company comes with 1 gas well.
     The 62 contracts are worked out by the formula below (oilContracts):
       pay      starts at $1.2M/hr and grows 12% per contract
       payback  the wells a contract needs cost about 25h of its pay at
                first, rising to 150h by the last one
       time     4 minutes for the first, up to 8 hours for the last
     All 62 together pay about $11B/hr (the PDF says $13B).
     ------------------------------------------------------------------ */
  oil: {
    price: 64e6,
    startWells: { oil: 0, gas: 1 },
    wells: {
      oil: { name: 'Oil well', price: 180e6, perDay: 1_184,   unit: 'bbl', icon: 'barrel' },
      gas: { name: 'Gas well', price: 64e6,  perDay: 215_000, unit: 'm³',  icon: 'flame' },
    },
    // Drilling n wells takes drillMinutes × (1 + log2 n): 20 min for one,
    // about 2.5h for 100, about 6.5h for 500,000. One order at a time.
    drillMinutes: 20,
    contracts: { count: 62, pay1: 1.2e6, growth: 1.12, payback1: 25, paybackLast: 150, minutes1: 4, minutesLast: 480 },
    // Made-up customers (the list repeats with "II", "III"…).
    customers: ['Northwind Power', 'Bluewater Utilities', 'Coastal Grid Co.', 'Ironridge Steelworks', 'Meridian Chemicals',
      'Harbor City Gas', 'Summit Refining', 'Polar Freight Lines', 'Redstone Cement', 'Silverline Energy Trading',
      'Eastgate Fertilizers', 'Atlas Plastics', 'Greenfield Heating', 'Orion Shipping', 'Crescent Airports Fuel',
      'Highland Glassworks', 'Pacific Rail Freight', 'Union Power Exchange', 'Sterling Aluminium', 'Global Energy Holdings'],
  },

  /* ------------------------------------------------------------------
     AIRLINE ($13B). Buy a domestic licence for a region, buy planes, and
     launch flights between the region's real airports. A launch takes
     the planes for good and runs a timer; after that the flight earns
     every hour. Launch all 112 domestic flights to unlock the
     International licence ($82.8B) and 21 long-haul flights between
     the regions' main hubs.
     Flight numbers come from the real distance between the airports:
       plane size  under 1,200 km small, 3,000 medium, 6,000 large, else XL
       planes      2 + 1 per 800 km (2…10); long-haul 3 + 1 per 2,500 km (4…10)
       launch fee  10% of the planes' price
       income      planes + fee pay back in 40h (long-haul 50h)
       launch time 1h + 1h per 1,500 km (long-haul 4h + 1h per 2,000 km)
     Fleet maintenance at least every 48h, or flights stop earning.
     It costs 0.5% of what the fleet is worth.
     ------------------------------------------------------------------ */
  airline: {
    price: 13e9,
    startPlanes: { S: 1 },
    serviceHours: 48,
    serviceShare: 0.005,
    payback: 40, paybackIntl: 50,
    feeShare: 0.10,
    intlLicence: 82.8e9,
    planes: [
      { size: 'S', name: 'Embraer ERJ 145', sizeName: 'Small',       price: 90e6,   wiki: 'Embraer_ERJ_family' },
      { size: 'M', name: 'Boeing 737-700',  sizeName: 'Medium',      price: 270e6,  wiki: 'Boeing_737_Next_Generation' },
      { size: 'L', name: 'Airbus A330-900', sizeName: 'Large',       price: 900e6,  wiki: 'Airbus_A330neo' },
      { size: 'XL', name: 'Boeing 747-8',   sizeName: 'Extra large', price: 1.26e9, wiki: 'Boeing_747-8' },
    ],
    // Each region: licence price and its airports (IATA code, city,
    // position for working out distances, Wikipedia article for a photo)
    // Where an airport's Wikipedia picture is only its logo, the city's
    // article is used instead (a skyline photo).
    regions: [
      { id: 'na', name: 'North America', licence: 4e9, airports: [
        ['LAX', 'Los Angeles', 33.94, -118.41, 'Los_Angeles'],
        ['JFK', 'New York', 40.64, -73.78, 'John_F._Kennedy_International_Airport'],
        ['ORD', 'Chicago', 41.97, -87.91, "O'Hare_International_Airport"],
        ['ATL', 'Atlanta', 33.64, -84.43, 'Hartsfield–Jackson_Atlanta_International_Airport'],
        ['DFW', 'Dallas', 32.90, -97.04, 'Dallas_Fort_Worth_International_Airport'],
        ['SFO', 'San Francisco', 37.62, -122.38, 'San_Francisco_International_Airport'],
        ['YYZ', 'Toronto', 43.68, -79.63, 'Toronto_Pearson_International_Airport'],
        ['MEX', 'Mexico City', 19.44, -99.07, 'Mexico_City']] },
      { id: 'eu', name: 'Europe', licence: 3e9, airports: [
        ['LHR', 'London', 51.47, -0.45, 'Heathrow_Airport'],
        ['CDG', 'Paris', 49.01, 2.55, 'Paris'],
        ['FRA', 'Frankfurt', 50.03, 8.57, 'Frankfurt'],
        ['AMS', 'Amsterdam', 52.31, 4.76, 'Amsterdam'],
        ['MAD', 'Madrid', 40.47, -3.56, 'Madrid'],
        ['FCO', 'Rome', 41.80, 12.25, 'Rome_Fiumicino_Airport'],
        ['IST', 'Istanbul', 41.26, 28.74, 'Istanbul_Airport']] },
      { id: 'as', name: 'Asia', licence: 2.5e9, airports: [
        ['HND', 'Tokyo', 35.55, 139.78, 'Haneda_Airport'],
        ['PEK', 'Beijing', 40.08, 116.58, 'Beijing_Capital_International_Airport'],
        ['PVG', 'Shanghai', 31.14, 121.81, 'Shanghai_Pudong_International_Airport'],
        ['HKG', 'Hong Kong', 22.31, 113.91, 'Hong_Kong_Island'],
        ['SIN', 'Singapore', 1.36, 103.99, 'Marina_Bay,_Singapore'],
        ['DEL', 'Delhi', 28.56, 77.10, 'Indira_Gandhi_International_Airport'],
        ['BOM', 'Mumbai', 19.09, 72.87, 'Chhatrapati_Shivaji_Maharaj_International_Airport']] },
      { id: 'sa', name: 'South America', licence: 900e6, airports: [
        ['GRU', 'São Paulo', -23.43, -46.47, 'São_Paulo/Guarulhos_International_Airport'],
        ['GIG', 'Rio de Janeiro', -22.81, -43.25, 'Rio_de_Janeiro/Galeão_International_Airport'],
        ['EZE', 'Buenos Aires', -34.82, -58.54, 'Ministro_Pistarini_International_Airport'],
        ['SCL', 'Santiago', -33.39, -70.79, 'Arturo_Merino_Benítez_International_Airport'],
        ['LIM', 'Lima', -12.02, -77.11, 'Lima'],
        ['BOG', 'Bogotá', 4.70, -74.15, 'El_Dorado_International_Airport']] },
      { id: 'af', name: 'Africa', licence: 300e6, airports: [
        ['JNB', 'Johannesburg', -26.14, 28.24, 'O._R._Tambo_International_Airport'],
        ['CAI', 'Cairo', 30.12, 31.41, 'Cairo_International_Airport'],
        ['LOS', 'Lagos', 6.58, 3.32, 'Lagos'],
        ['NBO', 'Nairobi', -1.32, 36.93, 'Jomo_Kenyatta_International_Airport'],
        ['ADD', 'Addis Ababa', 8.98, 38.80, 'Addis_Ababa_Bole_International_Airport'],
        ['CMN', 'Casablanca', 33.37, -7.59, 'Mohammed_V_International_Airport']] },
      { id: 'me', name: 'Middle East', licence: 600e6, airports: [
        ['DXB', 'Dubai', 25.25, 55.36, 'Dubai'],
        ['DOH', 'Doha', 25.27, 51.61, 'Hamad_International_Airport'],
        ['RUH', 'Riyadh', 24.96, 46.70, 'King_Khalid_International_Airport'],
        ['TLV', 'Tel Aviv', 32.01, 34.89, 'Ben_Gurion_Airport']] },
      { id: 'oc', name: 'Australia & Oceania', licence: 500e6, airports: [
        ['SYD', 'Sydney', -33.94, 151.18, 'Sydney_Airport'],
        ['MEL', 'Melbourne', -37.67, 144.84, 'Melbourne_Airport'],
        ['BNE', 'Brisbane', -27.38, 153.12, 'Brisbane'],
        ['AKL', 'Auckland', -37.01, 174.79, 'Auckland_Airport']] },
    ],
  },

  /* ------------------------------------------------------------------
     WORLD EVENTS (js/events.js)
     About every 3 days one runs for 24 to 48 hours. Only bonuses.
     bonus: business type id → extra income (0.5 = +50%); 'dividends'
     = what your shares pay. Picked only from events that help
     something you own.
     ------------------------------------------------------------------ */
  worldEvents: [
    { id: 'oil',      name: 'Oil price spike',  icon: 'droplet',     bonus: { oil: 0.5 },                           about: 'Oil & Gas +50%' },
    { id: 'travel',   name: 'Travel boom',      icon: 'plane',       bonus: { airline: 0.4, taxi: 0.3, ridehail: 0.3, resort: 0.3, robotaxi: 0.3 }, about: 'Airline +40%, Taxi, Ride-hailing, Robotaxis and Resorts +30%' },
    { id: 'housing',  name: 'Housing boom',     icon: 'crane',       bonus: { construction: 0.25 },                 about: 'Building sales +25%' },
    { id: 'cars',     name: 'Car craze',        icon: 'car',         bonus: { dealership: 0.3, carmaker: 0.3 },     about: 'Dealership and Car maker +30%' },
    { id: 'tech',     name: 'Tech rush',        icon: 'chip',        bonus: { it: 0.4, chips: 0.4 },                about: 'IT and Chip maker +40%' },
    { id: 'heat',     name: 'Heatwave',         icon: 'sun',         bonus: { power: 0.4 },                         about: 'Power +40%' },
    { id: 'gold',     name: 'Gold rush',        icon: 'pickaxe',     bonus: { mining: 0.5 },                        about: 'Mining +50%' },
    { id: 'fashion',  name: 'Fashion week',     icon: 'shirt',       bonus: { clothing: 0.4 },                      about: 'Clothing +40%' },
    { id: 'shopping', name: 'Shopping season',  icon: 'store',       bonus: { shop: 0.4, megastore: 0.3 },          about: 'Shops +40%, Online megastore +30%' },
    { id: 'harvest',  name: 'Harvest festival', icon: 'sprout',      bonus: { farm: 0.5 },                          about: 'Farm +50%' },
    { id: 'holidays', name: 'School holidays',  icon: 'ferris',      bonus: { themepark: 0.4 },                     about: 'Theme park +40%' },
    { id: 'flu',      name: 'Flu wave',         icon: 'hospital',    bonus: { hospital: 0.3 },                      about: 'Hospital group +30%' },
    { id: 'tourney',  name: 'Big tournament',   icon: 'trophy',      bonus: { tvnet: 0.4 },                         about: 'TV network +40%' },
    { id: 'newphone', name: 'New phone launch', icon: 'phone',       bonus: { telecom: 0.3 },                       about: 'Telecom +30%' },
    { id: 'medical',  name: 'Medical breakthrough', icon: 'pill',    bonus: { pharma: 0.3 },                        about: 'Pharma company +30%' },
    { id: 'awards',   name: 'Awards season',    icon: 'film',        bonus: { mediagroup: 0.3 },                    about: 'Media group +30%' },
    { id: 'dividend', name: 'Dividend season',  icon: 'trending-up', bonus: { dividends: 0.5 },                     about: 'Dividends +50%' },
  ],

  /* ------------------------------------------------------------------
     STARS — the premium currency. Earned from milestones (below), never
     bought. Spend them to finish a timer right away or to boost income.
     Boosts stack: two +50% boosts on a company = +100%. A company can
     have companyBoostMax of its own at a time; the others have no limit.
     A company boost is big and long; an all-business boost is smaller
     and shorter, but it covers every company.
     An Empire boost also raises rent and dividends.
     ------------------------------------------------------------------ */
  stars: {
    devStars: 100_000,           // the developer test game gets plenty
    // "Finish now": how many minutes 1 Star buys. Each timer says which rate
    // it uses (rate: 'small' in its timers list); no rate = a big step.
    starMinutes: { small: 30, part: 20, big: 10 },
    companyBoosts: [
      { id: 'c1', pct: 0.5, hours: 4,  stars: 10 },
      { id: 'c2', pct: 1.0, hours: 8,  stars: 25 },
      { id: 'c3', pct: 2.0, hours: 24, stars: 70 },
    ],
    companyBoostMax: 3,          // most boosts running on one company at a time
    globalBoosts: [
      { id: 'g1', pct: 0.50, hours: 1, stars: 15 },
      { id: 'g2', pct: 1.00, hours: 3, stars: 45 },
    ],
    // Empire boost (Profile): companies AND rent and dividends.
    empireBoosts: [
      { id: 'e1', pct: 0.60, hours: 4, stars: 40 },
      { id: 'e2', pct: 1.25, hours: 8, stars: 110 },
    ],
    // Skip time (Stars screen): the whole game jumps ahead.
    skips: [
      { hours: 1,  stars: 15 },
      { hours: 4,  stars: 50 },
      { hours: 12, stars: 120 },
    ],
    skipCapHours: 24,            // most hours you can skip in one real day
    /* Milestones: each line is a ladder; every step pays its stars once.
       endless: [times, stars] = after the last step the ladder keeps going:
       every further ×times pays that many stars (net worth ×10 → 50…).
       measure (worked out in economy.js → MEASURES) is compared with
       each step's goal. */
    milestones: [
      { id: 'networth', endless: [10, 50],  icon: 'coins',    name: 'Net worth',            money: true,
        steps: [[1e5, 5], [1e6, 10], [1e7, 15], [1e8, 20], [1e9, 30], [1e10, 40], [1e11, 50], [1e12, 75], [1e13, 100]] },
      { id: 'companies', icon: 'briefcase', name: 'Companies owned',
        steps: [[1, 5], [3, 5], [5, 10], [10, 20], [25, 40]] },
      { id: 'shoplevel', icon: 'store',    name: 'Highest shop level',
        steps: [[5, 5], [10, 15]] },
      { id: 'factory',   icon: 'factory',  name: 'Highest factory stage',
        steps: [[10, 5], [20, 15], [35, 25], [50, 50]] },
      { id: 'vehicles', endless: [2, 25],  icon: 'taxi',     name: 'Vehicles on the road',
        steps: [[10, 5], [50, 10], [100, 20], [250, 40], [500, 60]] },
      { id: 'buildings', endless: [2, 25], icon: 'crane',    name: 'Buildings sold',
        steps: [[1, 5], [10, 10], [50, 20], [200, 40]] },
      { id: 'cars', endless: [2, 25],      icon: 'key',      name: 'Used cars sold',
        steps: [[1, 5], [25, 15], [100, 30], [500, 50]] },
      { id: 'projects', endless: [2, 25],  icon: 'laptop',   name: 'IT projects delivered',
        steps: [[1, 5], [25, 15], [100, 30], [500, 50]] },
      { id: 'banklevel', icon: 'bank',     name: 'Highest bank level',
        steps: [[5, 10], [15, 20], [25, 40], [35, 80]] },
      { id: 'contracts', icon: 'droplet',  name: 'Oil & gas contracts',
        steps: [[1, 5], [10, 15], [30, 30], [62, 80]] },
      { id: 'flights',   icon: 'plane',    name: 'Flights launched',
        steps: [[1, 10], [25, 20], [112, 60], [133, 100]] },
      { id: 'mergers',   icon: 'merge',    name: 'Mergers completed',
        steps: [[1, 50], [2, 75], [3, 100]] },
      { id: 'items',     icon: 'gem',      name: 'Items owned',
        steps: [[1, 5], [5, 10], [20, 20], [50, 40]] },
      { id: 'property',  icon: 'building', name: 'Properties owned',
        steps: [[1, 5], [5, 10], [15, 20], [30, 40], [42, 80]] },
      { id: 'shares', endless: [10, 50],    icon: 'bar-chart', name: 'Value of your shares', money: true,
        steps: [[1e6, 5], [1e8, 10], [1e9, 20], [1e10, 30], [1e11, 50]] },
      { id: 'taxes', endless: [2, 25],     icon: 'receipt',  name: 'Tax bills paid',
        steps: [[10, 10], [50, 20], [200, 40]] },
    ],
  },

  /* ------------------------------------------------------------------
     DAILY GOALS: three a day, rules in js/goals.js. All three plus the
     bonus pay 200 Stars; with the streak at its top that is 250 a day. Also here: the daily check-in streak, the
     weekly challenge and the world event goal (all in js/goals.js).
     ------------------------------------------------------------------ */
  goals: {
    stars: { easy: 25, medium: 50, big: 75 },
    bonus: 50,                   // for finishing all three
    // Check-in streak: the first look on a new day pays 20, 25, 30… up to
    // 50 from day 7 on. Each missed day drops it back 2 days (not below 1).
    streak: { first: 20, step: 5, most: 50, missedDays: 2 },
    // Weekly challenge (Monday to Sunday): one of these, 150 Stars.
    week: { stars: 150, goals: 15, earnHours: 72, taxes: 10, boosts: 3 },
    // World event goal: earn `hours` of the boosted businesses' income.
    event: { stars: 40, hours: 8 },
    earnHours: { easy: 4, medium: 8, big: 12 },   // "earn this many hours' worth of income"
    fullDay: 15,                 // with fewer hours left than this, those amounts shrink
    budgetHours: 6,              // a goal may cost your cash + this many hours of income
  },

  badges: [
    { id: 'first',    icon: 'key',      name: 'Open for business', desc: 'Own your first company' },
    { id: 'million',  icon: 'coins',    name: 'Rich',              desc: 'Net worth of $1 million' },
    { id: 'billion',  icon: 'coins',    name: 'Billionaire',       desc: 'Net worth of $1 billion' },
    { id: 'trillion', icon: 'crown',    name: 'Trillionaire',      desc: 'Net worth of $1 trillion' },
    { id: 'fleet50',  icon: 'taxi',     name: 'Fleet owner',       desc: '50 vehicles on the road at once' },
    { id: 'maxed',    icon: 'trophy',   name: 'Top of the line',   desc: 'Any shop or factory at max level' },
    { id: 'taxes',    icon: 'receipt',  name: 'Model citizen',     desc: 'Pay your taxes 10 times' },
    { id: 'slots10',  icon: 'grid',     name: 'Conglomerate',      desc: 'Own 10 companies at once' },
    { id: 'merger',   icon: 'merge',    name: 'Deal maker',        desc: 'Complete a merger' },
    { id: 'supermerger', icon: 'layers', name: 'Merger of mergers', desc: 'Complete a super merger' },
    { id: 'allmerge', icon: 'crown',    name: 'Empire',            desc: 'Own a Clothing brand, Space agency and Holding company' },
    { id: 'garage',   icon: 'car',      name: 'Car collector',     desc: '10 cars in your garage' },
    { id: 'jetset',   icon: 'plane',    name: 'Jet set',           desc: 'Own a private aircraft and a yacht' },
    { id: 'art',      icon: 'image',    name: 'Patron of the arts', desc: '10 paintings in your collection' },
    { id: 'landlord', icon: 'building', name: 'Landlord',          desc: 'Own 10 properties' },
    { id: 'skyline',  icon: 'tower',    name: 'Skyline',           desc: 'Own a skyscraper' },
    { id: 'takeover', icon: 'briefcase', name: 'Dealmaker',        desc: 'Take over a company' },
    { id: 'raider',   icon: 'trophy',   name: 'Empire builder',    desc: 'Take over 5 companies' },
    { id: 'kind',     icon: 'heart',    name: 'Kind heart',        desc: 'Change 1 million lives' },
    { id: 'hope',     icon: 'sun',      name: 'Bringer of hope',   desc: 'Change 100 million lives' },
    { id: 'humanity', icon: 'globe',    name: 'Friend of humanity', desc: 'Change 1 billion lives' },
  ],
};

// Lets test tools (Node or macOS jsc) load this file too.
if (typeof module !== 'undefined') module.exports = GameData;
