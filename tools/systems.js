/* =====================================================================
   tools/systems.js — LOADS THE BIG SYSTEMS (loans, reports, research…)
   ---------------------------------------------------------------------
   Used by tools/test.js and tools/pacing.js. The systems are loaded after
   all older checks, because they change what companies earn: that way the
   old checks keep testing the old rules by themselves.
   ===================================================================== */
const SYSTEM_FILES = ['js/data/sectors.js', 'js/data/loans.js', 'js/data/reports.js', 'js/data/chains.js', /*DATA*/ 'js/systems/sectors.js', 'js/systems/loans.js', 'js/systems/reports.js', 'js/systems/chains.js', /*RULES*/];
for (const f of SYSTEM_FILES) load(f);
