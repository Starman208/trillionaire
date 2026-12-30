/* =====================================================================
   data/government.js — LICENCES AND LOBBYING. Rules: js/systems/government.js
   ===================================================================== */
GameData.government = {
  /* A business you may only open with a licence. part = the fee, as a part
     of what the business costs. You keep the licence for good. */
  licences: [
    { type: 'bank',    name: 'Banking licence',          part: 0.05, hours: 12, why: 'People must be able to trust you with their savings.' },
    { type: 'telecom', name: 'Telecom operator licence', part: 0.05, hours: 16, why: 'A country only has room for a few networks.' },
    { type: 'airline', name: 'Air operator certificate', part: 0.05, hours: 16, why: 'Inspectors check that you can fly safely.' },
  ],
  least: 25,                       // regulators below this score refuse to look at it
  faster: 0.4,                     // regulators at 100: 40% quicker, at 0: 40% slower
  /* Tax laws: now and then parliament votes on the tax of one sector. */
  minCompanies: 3, calmDays: 3,
  every: [4, 6],                   // days between two proposals
  voteHours: 48, lawDays: 8,
  change: 0.3,                     // 30% more or less tax for that sector
  chance: 0.5, trust: 0.1,         // regulators who love you add 10 points to your side
  // hours = the price, in hours of that sector's income. shift = what it does to the chance.
  efforts: [
    { id: 1, name: 'Write to every member', hours: 0.5, shift: 0.2 },
    { id: 2, name: 'Hire the best lobbyists', hours: 1.2, shift: 0.35 },
  ],
  angry: -2,                       // customers don't like the biggest one
  // [a law that raises the tax, a law that lowers it]
  laws: {
    retail:    ['Sugar tax', 'High street relief'],
    transport: ['Road toll law', 'Green transport bonus'],
    industry:  ['Factory smoke tax', 'Made at home bonus'],
    energy:    ['Windfall tax', 'Energy security deal'],
    tech:      ['Digital services tax', 'Innovation credit'],
    finance:   ['Bank levy', 'Savings and care bill'],
    media:     ['Ticket tax', 'Culture fund'],
  },
};
