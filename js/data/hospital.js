/* =====================================================================
   data/hospital.js — NUMBERS FOR THE HOSPITAL GROUP (batch 22)
   Rules: js/biz/hospital.js.
     patients  how many doctors a department can keep busy on average
     season    how much of that follows the calendar (+ winter, − summer)
     swing     how much of it is luck, new every `demandHours`
   ===================================================================== */
GameData.hospital = {
  price: 35e6,
  startDoctors: 10, maxDoctors: 200, doctorPrice: 3e6,
  demandHours: 8,
  idle: 0.25,                 // a doctor without enough patients earns this share
  depts: [
    { id: 'emergency', name: 'Emergency',   icon: 'activity', price: 0,     rate: 175e3, patients: 45, season: 0.2,  swing: 0.2 },
    { id: 'children',  name: 'Children\'s', icon: 'users',    price: 0,     rate: 175e3, patients: 35, season: 0.2,  swing: 0.2 },
    { id: 'surgery',   name: 'Surgery',     icon: 'scissors', price: 40e6,  rate: 200e3, patients: 35, season: -0.2, swing: 0.2 },
    { id: 'maternity', name: 'Maternity',   icon: 'baby',     price: 60e6,  rate: 220e3, patients: 30, season: 0,    swing: 0.4 },
    { id: 'heart',     name: 'Heart',       icon: 'heart',    price: 120e6, rate: 250e3, patients: 30, season: 0,    swing: 0.4 },
    { id: 'cancer',    name: 'Cancer care', icon: 'ribbon',   price: 250e6, rate: 300e3, patients: 25, season: 0,    swing: 0.4 },
  ],
  todoAt: 0.1,                // remind you when sharing out again would earn 10% more
};
