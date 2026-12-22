/* =====================================================================
   data/paths.js — NUMBERS FOR THE TWO PATHS (batch 32)
   ---------------------------------------------------------------------
   Rules: js/paths.js. Multipliers: income, manager (its share).
   taxHours = how long it has to pay its tax (normally 72 hours).
   ===================================================================== */
GameData.paths = {
  luxury: { name: 'Luxury', icon: 'crown', income: 1.2,  taxHours: 48,  text: 'Earns 20% more, but tax is due every 48 hours' },
  easy:   { name: 'Easy',   icon: 'sofa',  income: 1.08, taxHours: 168, manager: 0.5, text: 'Earns 8% more, tax is due every 7 days, and its manager takes half the usual share' },
  leastHours: 24,                // after choosing you always have this long to pay a running tax bill
};
