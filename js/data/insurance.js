/* =====================================================================
   data/insurance.js — NUMBERS FOR THE INSURANCE COMPANY (batch 30)
   Rules: js/biz/insurance.js.
   ===================================================================== */
GameData.insurance = {
  price: 250e6,
  base: 5e6,                       // the office's own income per hour
  roundHours: 8,                   // new customers come this often…
  perRound: 6,                     // …this many…
  waitRounds: 3,                   // …and wait for three rounds (a day)
  policyHours: 72,
  // points = what the three clues add up to (see the clues below).
  //   claim  chance of a claim in any 8 hours
  //   stays  chance they still sign when you charge more
  risks: {
    low:    { name: 'Low risk',    claim: 0.03, stays: 0.35 },   // -2 points or less
    normal: { name: 'Normal risk', claim: 0.08, stays: 0.8 },
    high:   { name: 'High risk',   claim: 0.4,  stays: 0.95 },   // 2 points or more
  },
  claimCost: 6,                    // a claim costs 6 × the normal price, for those 8 hours
  more: 1.4,                       // "charge more" = 40% more
  /* What you can insure. pay = the normal price per hour (± 20%).
     clues: groups of facts about one thing, so two clues never contradict
     each other. A customer shows one fact from three different groups.
     The number is how much it says: 2 = a lot, 0 = nothing at all;
     minus = safer, plus = riskier. */
  lines: [
    { id: 'cars', name: 'Cars', icon: 'car', pay: 1.5e6,
      who: ['Amina K.', 'Lucas B.', 'Mei W.', 'Omar S.', 'Sofia R.', 'Ravi P.', 'Hanna L.', 'Diego M.'],
      clues: [
        [[-2, 'No accidents in 20 years'], [2, 'Three crashes last year']],
        [[-1, 'Only drives to work'], [1, 'Drives all night for work']],
        [[-1, 'Parks in a locked garage'], [1, 'Parks on a busy street']],
        [[-1, 'Drives slowly'], [2, 'Races the car at weekends']],
        [[0, 'Has a red car'], [0, 'Sings while driving']],
      ] },
    { id: 'homes', name: 'Homes', icon: 'home', pay: 3e6, price: 400e6, hours: 6,
      who: ['Grace O.', 'Pavel N.', 'Yuki T.', 'Elena V.', 'Samuel A.', 'Nadia F.', 'Tom H.', 'Leila Z.'],
      clues: [
        [[-2, 'No claims in 25 years'], [2, 'Two kitchen fires last year']],
        [[-1, 'Smoke alarms in every room'], [1, 'No smoke alarms']],
        [[-1, 'House on a hill'], [2, 'Next to a river that floods']],
        [[-1, 'New electric wiring'], [1, 'Wiring from 1950']],
        [[0, 'Blue front door'], [0, 'Has three cats']],
      ] },
    { id: 'travel', name: 'Travel', icon: 'plane', pay: 5e6, price: 900e6, hours: 8,
      who: ['Ingrid D.', 'Kofi E.', 'Clara J.', 'Arjun G.', 'Marta C.', 'Ben Y.', 'Zara I.', 'Felix U.'],
      clues: [
        [[-2, '40 trips without a claim'], [2, 'A claim on each of the last 4 trips']],
        [[-1, 'A quiet week by a lake'], [2, 'Climbing an 8,000 m mountain']],
        [[-1, 'Fit and healthy'], [1, 'Often ill on holiday']],
        [[-1, 'One direct flight'], [1, 'Five short connections']],
        [[0, 'Always takes a window seat'], [0, 'Travels with a guitar']],
      ] },
    { id: 'ships', name: 'Ships', icon: 'anchor', pay: 11e6, price: 1.8e9, hours: 12,
      who: ['Northwind Lines', 'Blue Pelican', 'Harbour & Sons', 'Coral Freight', 'Polar Cargo', 'Silver Wave'],
      clues: [
        [[-2, 'The best captain in the business'], [2, 'A new crew without training']],
        [[-1, 'Calm coastal route'], [2, 'Sails through pirate waters']],
        [[-1, 'Built two years ago'], [1, 'The ship is 35 years old']],
        [[-1, 'Inspected every month'], [1, 'Missed its last inspection']],
        [[0, 'Painted green'], [0, 'Named after an aunt']],
      ] },
    { id: 'satellites', name: 'Satellites', icon: 'antenna', pay: 21e6, price: 3e9, hours: 24,
      who: ['SkyView 3', 'Comet TV', 'WeatherEye', 'Orbit Maps', 'StarPhone', 'DeepBlue 7'],
      clues: [
        [[-2, 'Rocket with 100 good launches'], [2, 'First flight of a new rocket']],
        [[-1, 'Passed every test'], [2, 'Failed a test last month']],
        [[-1, 'Quiet, high orbit'], [1, 'Orbit full of space junk']],
        [[-1, 'Two of every important part'], [1, 'No spare parts on board']],
        [[0, 'Gold-coloured panels'], [0, 'A very long name']],
      ] },
  ],
};
