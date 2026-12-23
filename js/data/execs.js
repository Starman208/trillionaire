/* =====================================================================
   data/execs.js — IT EXECUTIVES (batch 39). Rules: js/biz/it.js.
   ---------------------------------------------------------------------
   They belong to YOU, not to one company: they help every IT company
   and are never lost in a merger. Pay once per rank, no salary.
     what    which work gets faster
     ranks   speed 2 = done in half the time
   ===================================================================== */
GameData.execs = [
  { id: 'cto', name: 'Chief Technology Officer', short: 'CTO', icon: 'laptop', what: 'Projects',
    ranks: [ { price: 2e9, speed: 1.25 }, { price: 10e9, speed: 1.5 }, { price: 50e9, speed: 2 } ] },
  { id: 'coo', name: 'Chief Operating Officer', short: 'COO', icon: 'users', what: 'Office upgrades',
    ranks: [ { price: 1e9, speed: 1.25 }, { price: 5e9, speed: 1.5 }, { price: 25e9, speed: 2 } ] },
];

/* "Hire the whole team" (js/biz/it.js → hireTeams). Which developers it
   hires follows the Fastest / Cheapest choice.
     minSkill   a recruiter only brings people this good
     0          normal interviews: cheaper, but skill is down to luck
   The team lead is always just good enough for the project. */
GameData.teamTerms = {
  fast:  { dev: { role: 'senior', minSkill: 36 }, design: { role: 'designer', minSkill: 18 }, test: { role: 'tester', minSkill: 15 } },
  cheap: { dev: { role: 'middle', minSkill: 0 },  design: { role: 'designer', minSkill: 0 },  test: { role: 'tester', minSkill: 0 } },
};
