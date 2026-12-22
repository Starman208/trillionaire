/* =====================================================================
   biz/hospital.js — RULES FOR THE HOSPITAL GROUP
   ---------------------------------------------------------------------
   Hire doctors and share them out between your departments. Every
   department has a number of patients, counted as "how many doctors
   they keep busy". A busy doctor earns the full rate, one without
   enough patients only 25%.
   Patients change every 8 hours, and follow the calendar: flu in winter
   (Emergency, Children's), injuries in summer (Surgery).
   Numbers are in data/hospital.js.

   The company stores:
     seed      makes its patients different from another group's
     doctors   how many you have in all
     at        { deptId: doctors }   only open departments are in here
               (doctors who aren't in any department are resting)
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.hospital, HOUR = E.HOUR, BLOCK = K.demandHours * HOUR;

  const dept = id => K.depts.find(d => d.id === id);
  const isOpen = (c, id) => c.at[id] !== undefined;
  const open = c => K.depts.filter(d => isOpen(c, d.id));
  // The best-paying departments first.
  const byRate = c => open(c).sort((a, b) => b.rate - a.rate);
  const resting = c => c.doctors - Object.values(c.at).reduce((a, n) => a + n, 0);

  /* ---------- Patients ---------- */

  // Which 8-hour block we're in, counted from when the group was opened
  // (so developer fast-forward brings new patients too).
  const block = (c, t) => Math.floor((t - c.createdAt) / BLOCK);
  const nextDemandAt = (c, t) => c.createdAt + (block(c, t) + 1) * BLOCK;
  // The time of year: 1 in the middle of January, −1 in the middle of July.
  function winter(t) {
    const d = new Date(t), day = (d - new Date(d.getFullYear(), 0, 15)) / (24 * HOUR);
    return Math.cos(day / 365 * 2 * Math.PI);
  }
  // Same group, same block → same number (E.mix), so it needn't be saved.
  function patients(c, id, t) {
    const d = dept(id), b = block(c, t), luck = 2 * E.mix(c.seed, K.depts.indexOf(d) + 1, b + 1) - 1;
    return Math.round(d.patients * (1 + d.season * winter(c.createdAt + b * BLOCK) + d.swing * luck));
  }

  /* ---------- Income ---------- */

  const earns = (d, n, want) => d.rate * (Math.min(n, want) + K.idle * Math.max(0, n - want));
  const deptIncome = (c, id, t, n = c.at[id]) => earns(dept(id), n, patients(c, id, t));
  const incomeOf = (c, at, t) => open(c).reduce((a, d) => a + deptIncome(c, d.id, t, at[d.id]), 0);
  const income = (c, t) => incomeOf(c, c.at, t);

  /* ---------- Sharing out the doctors ---------- */

  // Puts n more doctors in `at`: first where patients are waiting (best pay
  // first), and whoever is left goes where an extra doctor earns most.
  function place(c, at, n, t) {
    const list = byRate(c);
    for (const d of list) {
      const k = Math.min(n, Math.max(0, patients(c, d.id, t) - at[d.id]));
      at[d.id] += k;
      n -= k;
    }
    at[list[0].id] += n;
    return at;
  }
  const bestShare = (c, t) => place(c, Object.fromEntries(open(c).map(d => [d.id, 0])), c.doctors, t);
  // How much more the best way to share them out would earn per hour.
  const gain = (c, t) => Math.max(0, incomeOf(c, bestShare(c, t), t) - income(c, t));
  function shareOut(c, t) {
    if (gain(c, t) < 1) return false;
    c.at = bestShare(c, t);
    return true;
  }
  // Give one department n doctors; extra ones come from those resting.
  const mostFor = (c, id) => c.at[id] + resting(c);
  function assign(c, id, n) {
    if (!isOpen(c, id) || !Number.isInteger(n) || n < 0 || n > mostFor(c, id)) return false;
    c.at[id] = n;
    return true;
  }

  /* ---------- Growing ---------- */

  const canHire = (s, c) => Math.max(0, Math.min(K.maxDoctors - c.doctors, Math.floor(s.cash / K.doctorPrice)));
  function hire(s, c, n, now) {
    if (!Number.isInteger(n) || n < 1 || n > canHire(s, c)) return false;
    s.cash -= n * K.doctorPrice;
    c.invested += n * K.doctorPrice;
    c.doctors += n;
    place(c, c.at, n, now);                    // they start where they're needed
    E.did(s, 'doctor', n, now);
    return true;
  }
  const nextDept = c => E.upOf(c, K.depts.find(d => !isOpen(c, d.id)));      // the cheapest closed one
  function openDept(s, c, id, now) {
    const d = E.upOf(c, dept(id));
    if (!d || isOpen(c, id) || s.cash < d.price) return false;
    s.cash -= d.price;
    c.invested += d.price;
    c.at[id] = 0;
    E.note(s, now, { k: 'dept', name: c.name, dept: id });
    return true;
  }
  // Doctors the open departments can keep busy on average.
  const roomFor = c => Math.min(K.maxDoctors, open(c).reduce((a, d) => a + d.patients, 0));

  E.register('hospital', {
    create: () => ({
      price: K.price, baseName: 'Hospital group',
      fields: {
        seed: Math.floor(Math.random() * 1e9), doctors: K.startDoctors,
        at: { emergency: K.startDoctors / 2, children: K.startDoctors / 2 },
      },
    }),
    incomePerHr: income,                       // steady inside one 8-hour block
    nextEvent: nextDemandAt,
    applyEvents() {},
    value: c => c.invested,
    timers: () => [],
    shift() {},                                // everything counts from createdAt

    // Extra helpers the screens, managers and goals use:
    dept, isOpen, open, resting, block, nextDemandAt, winter, patients, deptIncome, bestShare, gain, shareOut,
    mostFor, assign, canHire, hire, nextDept, openDept, roomFor,
  });
})();
