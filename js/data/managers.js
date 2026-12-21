/* =====================================================================
   data/managers.js — NUMBERS FOR THE BATCH 21 MANAGER JOBS
   ---------------------------------------------------------------------
   The shares managers take (10% and 3%) are in data.js → managers.
   How the jobs work: js/managers.js.
   ===================================================================== */
GameData.managerJobs = {
  // Clothing brand: the analyst gives 2 of the 4 answers. How often the
  // manager guesses each of the other two right (1 = always).
  clothingGuess: 0.85,
  // Ride-hailing app: a new promo once a city has slipped this many points.
  promoAt: 1,
  // Car maker: the price a manager picks for the first car on a new line.
  carPrice: 'fair',
  // Power company: plants are ordered in steps of this share of the grid,
  // as long as they earn themselves back within `payback` hours.
  // Nothing worth building left? Then the grid grows.
  power: { step: 0.1, payback: 130 },
};
