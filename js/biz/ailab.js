/* =====================================================================
   biz/ailab.js — RULES FOR THE AI LAB (a merged company)
   ---------------------------------------------------------------------
   The lab has one pool of computing power and a slider. Part of it
   serves customers, which is your income. The rest trains the next
   model, and every new model earns 25% more than the last.

     - A training run costs a fee and needs a set amount of computing.
     - Training speed is the SQUARE ROOT of the share you give it: 25%
       of the power trains at 50% speed, 81% at 90%. So a little training
       is cheap, and the last bit is hardly worth it.
     - Data centres add 15% computing power each, which helps both.
     - With no run going, everything serves customers: nothing is lost.
   Numbers are in data.js → ailab.

   The company stores:
     train       the slider: % of computing power used for training
     model       better models finished so far (0 = your first model)
     run         { done, at } or null. done = hours of full computing
                 power put in by the moment `at` (then it grows steadily)
     centres, centreUntil   data centres, and one being built
     trainSpent  total for the Numbers card
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.ailab, HOUR = E.HOUR;
  const curve = (a, b, k, n) => a * Math.pow(b / a, k / n);

  const compute = c => Math.pow(1 + K.centreGain, c.centres);
  // Income if every computer served customers.
  const full = c => K.base * Math.pow(1 + K.gain, c.model) * compute(c);
  const earning = (c, train = c.train) => full(c) * (c.run ? 1 - train / 100 : 1);

  /* ---------- Training ---------- */

  const isDone = c => c.model >= K.models;
  const need = c => curve(K.need1, K.needLast, c.model, K.models - 1);       // hours at full power
  const speed = (c, train = c.train) => Math.sqrt(train / 100) * compute(c);  // hours of work per hour
  const doneAt = (c, t) => Math.min(need(c), c.run.done + speed(c) * Math.max(0, t - c.run.at) / HOUR);
  const endsAt = c => c.run.at + (need(c) - c.run.done) / speed(c) * HOUR;
  // Write down the work done so far, before anything changes the speed.
  function rebase(c, t) { if (c.run) c.run = { done: doneAt(c, t), at: t }; }

  const fee = c => full(c) * K.gain * K.feeHours;
  const canTrain = (s, c) => !isDone(c) && !c.run && s.cash >= fee(c);
  function startRun(s, c, now) {
    if (!canTrain(s, c)) return false;
    s.cash -= fee(c);
    c.trainSpent += fee(c);
    c.run = { done: 0, at: now };
    E.did(s, 'train', 1, now);              // for the daily goals
    return true;
  }
  function setTrain(c, x, now) {
    if (!isFinite(x)) return;
    rebase(c, now);
    c.train = Math.max(K.train.min, Math.min(K.train.max, Math.round(x)));
  }

  /* ---------- Data centres ---------- */

  const centreCost = c => E.up(c, full(c) * K.centreGain * K.centreHours);
  const centreHours = (c, s) => E.quick(s, curve(K.centreTime1, K.centreTimeLast, c.centres, K.centres - 1));
  const canBuild = (s, c) => c.centres < K.centres && !c.centreUntil && s.cash >= centreCost(c);
  function build(s, c, now) {
    if (!canBuild(s, c)) return false;
    const cost = centreCost(c);
    s.cash -= cost;
    c.invested += cost;
    c.centreUntil = now + centreHours(c, s) * HOUR;
    return true;
  }

  E.register('ailab', {
    create: () => ({
      price: E.type('ailab').from,
      baseName: 'AI lab',
      fields: { train: K.train.start, model: 0, run: null, centres: 0, centreUntil: 0, trainSpent: 0 },
    }),
    incomePerHr: c => earning(c),
    nextEvent(c, t) {
      let n = c.centreUntil > t ? c.centreUntil : Infinity;
      if (c.run && endsAt(c) > t) n = Math.min(n, endsAt(c));
      return n;
    },
    applyEvents(c, t, report) {
      if (c.run && endsAt(c) <= t) {
        c.run = null;
        c.model++;
        report.events.push({ job: 'big', uid: c.uid, icon: 'brain', text: `${c.name}: model ${c.model + 1} is ready`, sub: `Earns ${K.gain * 100}% more than the last one` });
      }
      if (c.centreUntil && c.centreUntil <= t) {
        rebase(c, t);                         // at the old speed up to now
        c.centres++;
        c.centreUntil = 0;
        report.events.push({ job: 'big', uid: c.uid, icon: 'chip', text: `${c.name}: data centre ${c.centres} is running`, sub: `${K.centreGain * 100}% more computing power` });
      }
    },
    value: c => c.invested,
    timers(c) {
      const out = [];
      if (c.run) out.push({ key: 'run', label: `Training model ${c.model + 2}`, rate: 'big', endsAt: endsAt(c), set: t => { c.run = { done: need(c), at: t }; } });
      if (c.centreUntil) out.push({ key: 'centre', label: `Data centre ${c.centres + 1}`, rate: 'big', endsAt: c.centreUntil, set: t => { c.centreUntil = t; } });
      return out;
    },
    shift(c, back) {
      if (c.run) c.run.at = back(c.run.at);
      c.centreUntil = back(c.centreUntil);
    },

    // Extra helpers the screens use:
    compute, full, earning, isDone, need, speed, doneAt, endsAt, fee, canTrain, startRun, setTrain, centreCost, centreHours, canBuild, build,
  });
})();
