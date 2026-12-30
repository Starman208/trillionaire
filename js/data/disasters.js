/* =====================================================================
   data/disasters.js — DISASTERS AND INSURANCE. Rules: js/systems/disasters.js
   ===================================================================== */
GameData.disasters = {
  minCompanies: 3,                 // nothing happens while you own fewer
  calmHours: 48,                   // …or in the first two days
  risk: 0.03,                      // the chance per company per day (about once a month each)
  maxRisk: 0.9,                    // and never more than one new disaster a day
  safe: { risk: 2 / 3, hours: 0.5 },   // the "safe" research step of a sector
  /* lose = part of its income that is gone while it lasts.
     bill = what fixing it at once costs, in hours of that company's income. */
  kinds: [
    { id: 'fire',   name: 'Fire',        icon: 'flame',     lose: 0.5,  hours: 24, bill: 5, fix: 'Pay for repairs',   sectors: ['retail', 'industry', 'media', 'energy', 'tech'] },
    { id: 'strike', name: 'Strike',      icon: 'megaphone', lose: 0.6,  hours: 30, bill: 7, fix: 'Agree to a raise',  sectors: ['transport', 'industry', 'energy', 'media', 'retail', 'finance'] },
    { id: 'cyber',  name: 'Cyberattack', icon: 'lock',      lose: 0.7,  hours: 16, bill: 5, fix: 'Hire experts',      sectors: ['tech', 'finance', 'media'] },
    { id: 'storm',  name: 'Storm',       icon: 'wind',      lose: 0.35, hours: 36, bill: 6, fix: 'Rebuild faster',    sectors: ['energy', 'transport', 'retail', 'industry'] },
  ],
  /* part = the premium, as a part of the company's income. bill = what you
     still pay yourself for fixing it. hours = how long it lasts compared
     with no cover (Full: the insurer has it fixed within an hour). */
  covers: [
    { name: 'None',  part: 0,     bill: 1,   hours: 1,   text: 'You pay for everything yourself.' },
    { name: 'Basic', part: 0.004, bill: 0.5, hours: 0.5, text: 'Over in half the time, and fixing it at once costs half.' },
    { name: 'Full',  part: 0.012, bill: 0,   within: 1,  text: 'Fixed within an hour. You pay nothing.' },
  ],
  ownInsurer: 0.6,                 // your own Insurance company covers the others 40% cheaper
};
