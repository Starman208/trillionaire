/* =====================================================================
   biz/pharma.js — RULES FOR THE PHARMA COMPANY
   ---------------------------------------------------------------------
   Each lab tests one drug in three phases. You start (and pay for) every
   phase. When it ends the drug passes or fails:
     failed        the drug is dropped and the lab is free again, but you
                   learned something: the next one for that illness has a
                   better chance, until one succeeds
     passed all 3  it goes on sale until its patent runs out
   Several drugs for one illness share the patients, so each extra one
   earns 30% less. Numbers are in data/pharma.js.

   The company stores:
     seed      decides the luck, together with a drug's id and phase
     nextId    number for the next drug
     spent     paid for trials
     labs      [{ drug, failed }]
                 drug    { id, area, name, phase 0…2, until, chance } or null
                         until = 0: this phase still has to be started
                 failed  { name, phase } the last drug that failed here
     sale      [{ id, area, name, until }]   until = end of the patent
     fails     { area: failures since the last success }
     approved  { area: drugs approved so far }
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.pharma, HOUR = E.HOUR, LAST = K.phases.length - 1;

  const area = id => K.areas.find(a => a.id === id);
  const sold = (c, id) => c.sale.filter(d => d.area === id).length;

  /* ---------- Income ---------- */

  // What drug d earns: less for every older drug against the same illness.
  function drugIncome(c, d) {
    const older = c.sale.slice(0, c.sale.indexOf(d)).filter(x => x.area === d.area).length;
    return area(d.area).sales * Math.pow(K.same, older);
  }
  const income = c => K.everyday + c.sale.reduce((a, d) => a + drugIncome(c, d), 0);

  /* ---------- Trials ---------- */

  const chance = (c, id, phase) => Math.min(0.97, area(id).chance[phase] + K.learn.step * Math.min(K.learn.max, c.fails[id] || 0));
  const phaseCost = (id, phase) => area(id).sales * K.phases[phase].cost;
  const overall = (c, id) => K.phases.reduce((a, x, i) => a * chance(c, id, i), 1);
  const cleanName = name => String(name || '').replace(/[<>&"`]/g, '').replace(/\s+/g, ' ').trim().slice(0, K.nameMax);
  // A ready-made name that isn't in use yet.
  function suggestName(c, id) {
    const names = area(id).names, from = Math.floor(E.mix(c.seed, c.nextId, 7) * names.length);
    const used = [...c.sale, ...c.labs.map(l => l.drug).filter(Boolean)].map(d => d.name);
    const list = names.map((n, i) => names[(from + i) % names.length]);
    return list.find(n => !used.includes(n)) || `${list[0]} ${c.nextId}`;
  }

  // Starts the phase a lab is waiting for.
  function run(s, c, i, now) {
    const d = c.labs[i] && c.labs[i].drug;
    if (!d || d.until || s.cash < phaseCost(d.area, d.phase)) return false;
    s.cash -= phaseCost(d.area, d.phase);
    c.spent += phaseCost(d.area, d.phase);
    d.chance = chance(c, d.area, d.phase);         // fixed now, so what you saw is what you get
    d.until = now + K.phases[d.phase].hours * HOUR;
    E.did(s, 'trial', 1, now);                     // for the daily goals
    return true;
  }
  // A new drug in a free lab: starts phase 1 right away.
  function begin(s, c, i, id, name, now) {
    const lab = c.labs[i];
    if (!lab || lab.drug || !area(id) || s.cash < phaseCost(id, 0)) return false;
    lab.drug = { id: c.nextId, area: id, name: cleanName(name) || suggestName(c, id), phase: 0, until: 0, chance: 0 };
    lab.failed = null;
    c.nextId++;
    return run(s, c, i, now);
  }
  // Drops a drug that waits for its next phase.
  function drop(c, i) {
    const lab = c.labs[i];
    if (!lab || !lab.drug || lab.drug.until) return false;
    lab.drug = null;
    return true;
  }

  const labPrice = c => E.up(c, K.labPrices[c.labs.length - K.labs] ?? null);
  function buyLab(s, c) {
    const price = labPrice(c);
    if (price === null || s.cash < price) return false;
    s.cash -= price;
    c.invested += price;
    c.labs.push({ drug: null, failed: null });
    return true;
  }

  /* The illness that should earn most per hour in the lab: what a success
     brings in, times its chance, minus the trials, divided by how long the
     lab is busy on average (most failures end early). `money`: only drugs
     whose three phases you could pay for. */
  function best(c, money) {
    let top = null, score = 0;
    for (const a of K.areas) {
      const cost = K.phases.reduce((x, p, i) => x + phaseCost(a.id, i), 0);
      if (cost > money) continue;
      const same = sold(c, a.id) + c.labs.filter(l => l.drug && l.drug.area === a.id).length;
      let reach = 1, hours = 0, paid = 0;
      K.phases.forEach((p, i) => { hours += reach * p.hours; paid += reach * phaseCost(a.id, i); reach *= chance(c, a.id, i); });
      const v = (reach * a.sales * Math.pow(K.same, same) * K.patentDays * 24 - paid) / hours;
      if (v > score) { score = v; top = a.id; }
    }
    return top;
  }
  // Labs that need you: numbers of the free ones and the ones waiting.
  const advice = c => ({
    free: c.labs.map((l, i) => (l.drug ? -1 : i)).filter(i => i >= 0),
    ready: c.labs.map((l, i) => (l.drug && !l.drug.until ? i : -1)).filter(i => i >= 0),
  });

  E.register('pharma', {
    create: () => ({
      price: E.type('pharma').from, baseName: 'Pharma company',
      fields: {
        seed: Math.floor(Math.random() * 1e9), nextId: 1, spent: 0, sale: [], fails: {}, approved: {},
        labs: Array.from({ length: K.labs }, () => ({ drug: null, failed: null })),
      },
    }),
    incomePerHr: income,
    nextEvent(c, t) {
      let n = Infinity;
      for (const x of [...c.sale, ...c.labs.map(l => l.drug).filter(Boolean)]) if (x.until > t && x.until < n) n = x.until;
      return n;
    },
    applyEvents(c, t, report, earn, s) {
      const say = (icon, text, sub) => report.events.push({ job: 'routine', uid: c.uid, icon, text, sub: `${c.name}. ${sub}` });
      for (const d of c.sale.filter(x => x.until <= t)) say('pill', `The patent on ${d.name} ran out`, 'Other companies sell it now');
      c.sale = c.sale.filter(x => x.until > t);
      for (const lab of c.labs) {
        const d = lab.drug;
        if (!d || !d.until || d.until > t) continue;
        const at = d.until;
        d.until = 0;
        // The luck is fixed by the drug's number, so reloading can't change it.
        if (E.mix(c.seed, d.id, d.phase + 1) >= d.chance) {
          c.fails[d.area] = Math.min(K.learn.max, (c.fails[d.area] || 0) + 1);
          lab.failed = { name: d.name, phase: d.phase };
          lab.drug = null;
          say('alert', `${d.name} failed phase ${d.phase + 1}`, `The next drug for ${area(d.area).name.toLowerCase()} has a better chance`);
        } else if (d.phase < LAST) {
          d.phase++;
          say('check', `${d.name} passed phase ${d.phase}`, `Start phase ${d.phase + 1}`);
        } else {
          lab.drug = null;
          c.fails[d.area] = 0;
          c.approved[d.area] = (c.approved[d.area] || 0) + 1;
          c.sale.push({ id: d.id, area: d.area, name: d.name, until: at + K.patentDays * 24 * HOUR });
          if (s && c.approved[d.area] === 1) E.note(s, at, { k: 'drug', name: d.name, area: d.area });
          say('pill', `${d.name} is approved`, `On sale for ${K.patentDays} days`);
        }
      }
    },
    value: c => c.invested,
    putIn: c => c.spent,
    timers: c => c.labs.map((l, i) => ({ d: l.drug, i })).filter(x => x.d && x.d.until)
      .map(({ d, i }) => ({ key: 'lab-' + i, label: `${d.name}, phase ${d.phase + 1}`, endsAt: d.until, set: t => { d.until = t; } })),
    shift(c, back) {
      for (const x of c.sale) x.until = back(x.until);
      for (const l of c.labs) if (l.drug) l.drug.until = back(l.drug.until);
    },

    // Extra helpers the screens, managers and goals use:
    area, sold, drugIncome, chance, phaseCost, overall, cleanName, suggestName, run, begin, drop, labPrice, buyLab, best, advice,
  });
})();
