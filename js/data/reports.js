/* =====================================================================
   data/reports.js — QUARTERLY REPORTS. Rules: js/systems/reports.js
   ---------------------------------------------------------------------
   A quarter is 3 real days, so a year for your group is 12 days.
   costs = the kinds of money out that lower your profit, in the order the
   report shows them (the names are what Economy.book is called with).
   ===================================================================== */
GameData.reports = {
  days: 3, perYear: 4,
  keep: 12, keepLetters: 6,
  costs: [
    { id: 'fees',     name: 'Managers' },
    { id: 'wages',    name: 'IT wages' },
    { id: 'cover',    name: 'Insurance' },
    { id: 'repairs',  name: 'Repairs' },
    { id: 'research', name: 'Research' },
    { id: 'ads',      name: 'Reputation' },
    { id: 'licence',  name: 'Licences' },
    { id: 'lobby',    name: 'Lobbying' },
    { id: 'charity',  name: 'Charity' },
    { id: 'interest', name: 'Loan interest' },
  ],
};
