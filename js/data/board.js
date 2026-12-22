/* =====================================================================
   data/board.js — THE BOARD OF DIRECTORS (batch 34). Rules: js/board.js.
   ---------------------------------------------------------------------
   Eight made-up people. Everything except good/bad is a multiplier
   (0.85 = 15% less, 1.06 = 6% more), and leaving one out means "no change":
     tax       every tax bill
     income    everything: companies, rent and dividends
     business  companies only
     invest    rent and dividends only
     upgrades  the price of making a company bigger (see Economy.up)
     time      new timers
     manager   the share of managers with a real job
     fees      merger fees and takeovers
     events    the bonus of world events
   ===================================================================== */
GameData.board = {
  seats: 3,
  hireHours: 12,         // hiring costs this many hours of your income
  swapDays: 7,           // a seat can change hands once in this many days
  directors: [
    { id: 'finance',  role: 'Finance',    name: 'Ines Halvorsen', color: '#4fbf9f', tax: 0.85, upgrades: 1.05,     good: 'Tax 15% lower',                          bad: 'Upgrades cost 5% more' },
    { id: 'growth',   role: 'Growth',     name: 'Tariq Bello',    color: '#e0803b', income: 1.06, tax: 1.1,        good: 'Income 6% higher',                       bad: 'Tax 10% higher' },
    { id: 'builder',  role: 'Builder',    name: 'Greta Lindholm', color: '#d9a23a', time: 0.9, income: 0.98,       good: 'Timers 10% shorter',                     bad: 'Income 2% lower' },
    { id: 'people',   role: 'People',     name: 'Samuel Adeyo',   color: '#e07a7a', manager: 0.8, time: 1.05,      good: 'Managers take 8% instead of 10%',        bad: 'Timers 5% longer' },
    { id: 'investor', role: 'Investor',   name: 'Mei Tanabe',     color: '#3b9fe0', invest: 1.15, business: 0.98,  good: 'Dividends and rent 15% higher',          bad: 'Business income 2% lower' },
    { id: 'dealer',   role: 'Deal maker', name: 'Rafael Quint',   color: '#9b7fe0', fees: 0.9, tax: 1.05,          good: 'Merger fees and takeovers 10% cheaper',  bad: 'Tax 5% higher' },
    { id: 'events',   role: 'Events',     name: 'Noor Hadley',    color: '#e06fb0', events: 1.25, upgrades: 1.05,  good: 'World event bonuses 25% stronger',       bad: 'Upgrades cost 5% more' },
    { id: 'thrifty',  role: 'Thrifty',    name: 'Olive Penrow',   color: '#8fb04a', upgrades: 0.92, income: 0.98,  good: 'Upgrades cost 8% less',                  bad: 'Income 2% lower' },
  ],
};
