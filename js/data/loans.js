/* =====================================================================
   data/loans.js — LOANS AND YOUR CREDIT RATING. Rules: js/systems/loans.js
   ===================================================================== */
GameData.loans = {
  start: 620, min: 300, max: 850,          // the credit rating, like a real one
  /* Best band first. hours and part = the most you can borrow against one
     company: that many hours of its income, and never more than that part
     of what it is worth. rate = interest per day on what is left to pay. */
  bands: [
    { from: 800, name: 'Excellent', tone: 'green', hours: 24, part: 0.9, rate: 0.02 },
    { from: 740, name: 'Very good', tone: 'green', hours: 18, part: 0.8, rate: 0.03 },
    { from: 670, name: 'Good',      tone: 'green', hours: 12, part: 0.7, rate: 0.045 },
    { from: 600, name: 'Fair',      tone: 'amber', hours: 8,  part: 0.6, rate: 0.065 },
    { from: 500, name: 'Poor',      tone: 'red',   hours: 4,  part: 0.4, rate: 0.1 },
    { from: 0,   name: 'Bad',       tone: 'red',   hours: 2,  part: 0.2, rate: 0.16 },
  ],
  terms: [3, 7, 14],                        // days; one instalment a day
  smallest: 1000,                           // no loan below this
  points: { paid: 6, done: 10, missed: -55, bankrupt: -180 },
  fullSize: 0.25,                           // a loan this big (part of the limit) or bigger gives all the points
  usage: { from: 0.5, points: 60 },         // borrowing more than half of what you may costs up to this many points
  lateFee: 0.1,                             // on a missed instalment
  misses: 3,                                // this many in a row = bankrupt
};
