/* =====================================================================
   biz/chips.js — RULES FOR THE CHIP MAKER
   ---------------------------------------------------------------------
   Each production line makes one kind of chip. What it earns is

     base × research × yield × price × crowding

     yield     the share of chips that work. It starts at 40% and climbs
               4 points an hour up to 90%. Switching chips starts over.
     price     every kind of chip gets dearer or cheaper every 3 days
     crowding  each extra line on the same chip lowers its price by 10%
     research  28nm → 2nm: every step makes all your chips worth more

   So there is a choice: chase the chip that's expensive now, or keep a
   line that already works well. Numbers are in data.js → chips.

   The company stores:
     seed      decides the prices (worked out from it, never saved)
     node      research steps done (0 = 28nm)
     research  when the next step is ready (0 = none going)
     lines     [{ chip, y, at }]  y = the yield at the moment `at`
                                  (chip null = the line stands still)
     switches  total for the Numbers card
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.chips, HOUR = E.HOUR, Y = K.yield;

  const kind = id => K.kinds.find(x => x.id === id);

  /* ---------- Prices ---------- */

  // Which 3-day block we're in, counted from when the company opened.
  const LEN = K.priceDays * 24 * HOUR;
  const block = (c, t) => Math.floor((t - c.createdAt) / LEN);
  const nextPricesAt = (c, t) => c.createdAt + (block(c, t) + 1) * LEN;
  // A chip's price right now: 1 = normal, 1.3 = 30% more.
  function priceOf(c, id, t) {
    const k = kind(id), u = E.mix(c.seed, K.kinds.indexOf(k) + 1, block(c, t) + 1);
    return 1 + k.swing * (2 * u - 1);
  }

  /* ---------- What a line earns ---------- */

  const yieldOf = (l, t) => Math.min(Y.max, l.y + Y.perHour * Math.max(0, t - l.at) / HOUR);
  const fullAt = l => l.at + Math.max(0, Y.max - l.y) / Y.perHour * HOUR;     // when it reaches 90%
  const crowd = (c, id) => Math.max(0, 1 - K.crowd * (c.lines.filter(l => l.chip === id).length - 1));
  // Income of a line if every chip worked.
  const perfect = (c, l, t) => K.base * Math.pow(K.growth, c.node) * priceOf(c, l.chip, t) * crowd(c, l.chip);
  const lineIncome = (c, l, t) => (l.chip ? perfect(c, l, t) * yieldOf(l, t) : 0);

  // Put a line on another chip (free, but its yield starts again).
  function switchTo(c, i, id, now) {
    const l = c.lines[i];
    if (!l || !kind(id) || l.chip === id) return false;
    if (l.chip) c.switches++;
    c.lines[i] = { chip: id, y: Y.start, at: now };
    return true;
  }

  const nextLinePrice = c => E.up(c, K.linePrices[c.lines.length - K.startLines.length] ?? null);
  function buyLine(s, c) {
    const p = nextLinePrice(c);
    if (p === null || s.cash < p) return false;
    s.cash -= p;
    c.invested += p;
    c.lines.push({ chip: null, y: 0, at: 0 });
    return true;
  }

  /* ---------- Research ---------- */

  const nextStep = c => E.upOf(c, K.steps[c.node + 1], 'cost');
  const canResearch = (s, c) => !!nextStep(c) && !c.research && s.cash >= nextStep(c).cost;
  function startResearch(s, c, now) {
    if (!canResearch(s, c)) return false;
    const x = nextStep(c);
    s.cash -= x.cost;
    c.invested += x.cost;
    c.research = now + E.quick(s, x.hours) * HOUR;
    E.did(s, 'research', 1, now);           // for the daily goals
    return true;
  }

  // What a line earns from now until prices change next, if it makes `id`
  // from now on (so switching lines is judged with its slow start).
  function until(c, i, id, t) {
    const end = nextPricesAt(c, t), l = c.lines[i].chip === id ? c.lines[i] : { chip: id, y: Y.start, at: t };
    const x = { ...c, lines: c.lines.map((y, j) => (j === i ? l : y)) };
    const full = Math.max(t, Math.min(end, fullAt(l)));       // the yield climbs up to here, then stays
    return perfect(x, l, t) * ((yieldOf(l, t) + yieldOf(l, full)) / 2 * (full - t) + Y.max * (end - full)) / HOUR;
  }
  // For the to-do list: lines standing still, and lines that would earn at
  // least 15% more until the next prices if they switched now.
  const advice = (c, t) => ({
    empty: c.lines.filter(l => !l.chip).length,
    low: c.lines.filter((l, i) => l.chip && K.kinds.some(k => until(c, i, k.id, t) > until(c, i, l.chip, t) * 1.15)).length,
  });

  E.register('chips', {
    create: (typeId, variantId, now) => ({
      price: K.price,
      baseName: 'Chip maker',
      fields: {
        seed: Math.floor(Math.random() * 1e9), node: 0, research: 0, switches: 0,
        lines: K.startLines.map(id => ({ chip: id, y: Y.start, at: now || 0 })),
      },
    }),
    incomePerHr: (c, t) => c.lines.reduce((a, l) => a + lineIncome(c, l, t), 0),
    // The yield climbs in a straight line, so the average of start and end
    // is exact. nextEvent stops where a line reaches 90% or prices change.
    incomeBetween: (c, t0, t1) => c.lines.reduce((a, l) =>
      a + (l.chip ? perfect(c, l, t0) * (yieldOf(l, t0) + yieldOf(l, t1)) / 2 : 0), 0) * (t1 - t0) / HOUR,
    nextEvent(c, t) {
      let n = nextPricesAt(c, t);
      if (c.research > t) n = Math.min(n, c.research);
      for (const l of c.lines) if (l.chip && fullAt(l) > t) n = Math.min(n, fullAt(l));
      return n;
    },
    applyEvents(c, t, report) {
      if (c.research && c.research <= t) {
        c.node++;
        c.research = 0;
        report.events.push({ uid: c.uid, icon: 'chip', text: `${c.name}: ${K.steps[c.node].name} chips are here`, sub: 'Every line earns more' });
      }
    },
    value: c => c.invested,
    timers: c => (c.research ? [{ key: 'research', label: `${nextStep(c).name} research`, endsAt: c.research, set: t => { c.research = t; } }] : []),
    shift(c, back) {
      c.research = back(c.research);
      for (const l of c.lines) l.at = back(l.at);
    },

    // Extra helpers the screens use:
    kind, nextPricesAt, priceOf, yieldOf, fullAt, crowd, lineIncome, switchTo, nextLinePrice, buyLine, nextStep, canResearch, startResearch, until, advice,
  });
})();
