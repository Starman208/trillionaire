/* =====================================================================
   data/rival.js — THE WEEKLY RIVAL (batch 33). Rules: js/rival.js.
   The rivals are the people on the rich list (data/takeovers.js).
   ===================================================================== */
GameData.rival = {
  minDays: 3,            // a race is never shorter than this
  weeks: 3,              // the target looks at your last 3 weeks
  first: 0.1,            // the target when we know nothing about you yet: +10%
  target: [0.02, 3],     // always between +2% and +300%
  won: 1.1,              // after a win the next target is 10% harder…
  lost: 0.85,            // …after a loss 15% easier
  level: [0.6, 1.6],     // how far easier and harder can go
  prizeHours: 6,         // prize = this many hours of your income
};
