/* =====================================================================
   data/reputation.js — WHAT PEOPLE THINK OF YOU. Rules: js/systems/reputation.js
   ---------------------------------------------------------------------
   Three groups, each with a score from 0 to 100. 50 = neutral: nothing
   changes. most = what a score of 100 does (0 does the opposite).
   ===================================================================== */
GameData.reputation = {
  drift: 0.04,                     // every day a score moves 4% back towards 50
  groups: [
    { id: 'customers',  name: 'Customers',  icon: 'heart',   color: '#e0699a', most: 0.06, ad: { name: 'Advertise', icon: 'megaphone', hours: 1 } },
    { id: 'regulators', name: 'Regulators', icon: 'receipt', color: '#5b8def', most: 0.1,  ad: { name: 'Open your books', icon: 'search', hours: 0.2 } },
    { id: 'staff',      name: 'Staff',      icon: 'users',   color: '#3fb67b', most: 0.2,  ad: { name: 'Throw a staff party', icon: 'star', hours: 0.25 } },
  ],
  strikes: 0.6,                    // at 100 a strike is 60% less likely, at 0 60% more
  adPoints: 8, adWait: 24,         // what a campaign adds, and hours before the next one for that group
  bands: [
    { from: 80, name: 'Love you',     tone: 'green' },
    { from: 60, name: 'Like you',     tone: 'green' },
    { from: 40, name: 'Neutral',      tone: '' },
    { from: 20, name: 'Dislike you',  tone: 'amber' },
    { from: 0,  name: 'Can\'t stand you', tone: 'red' },
  ],
  frozen: -3,                      // regulators, for every day a company's tax is overdue
  charity: { perDay: 20, max: 10 },   // giving a full day of income = 20 points, at most 10 a day
  worry: 35,                       // below this Today suggests a campaign
  scandal: {
    minCompanies: 3, calmDays: 4,
    every: [5, 9],                 // days between two scandals
    answerHours: 24,
    ownUp: -3, ownUpCost: 1.5,     // points, and the price compared with a campaign
    quiet: -9, caught: -18,
    believed: [0.3, 0.4],          // chance they believe you: 30% + 40% × score ÷ 100
  },
  // who = the group that is angry. sectors = where it can happen (none = anywhere).
  scandals: [
    { id: 'data',   who: 'customers',  title: 'Customer data was stolen',      text: 'Names and addresses are for sale online.',         sectors: ['tech', 'finance', 'retail'] },
    { id: 'unsafe', who: 'customers',  title: 'A product turned out unsafe',   text: 'It broke within a week, and people are angry.',    sectors: ['retail', 'industry'] },
    { id: 'advert', who: 'customers',  title: 'An advert went wrong',          text: 'It was meant to be funny. Nobody is laughing.' },
    { id: 'river',  who: 'regulators', title: 'A river was polluted',          text: 'Inspectors traced it back to one of your sites.',  sectors: ['energy', 'industry'] },
    { id: 'prices', who: 'regulators', title: 'A secret price deal',           text: 'Emails show rivals agreed on prices together.',    sectors: ['energy', 'transport', 'finance'] },
    { id: 'books',  who: 'regulators', title: 'Questions about your books',    text: 'A newspaper found numbers that do not add up.' },
    { id: 'shifts', who: 'staff',      title: 'Staff work too many hours',     text: 'A film of a tired night team is everywhere.',      sectors: ['transport', 'retail', 'industry', 'media'] },
    { id: 'bonus',  who: 'staff',      title: 'The bosses got huge bonuses',   text: 'The staff got a card and a pen.' },
  ],
};
