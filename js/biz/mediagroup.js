/* =====================================================================
   biz/mediagroup.js — RULES FOR THE MEDIA GROUP
   ---------------------------------------------------------------------
   Subscribers bring in the money. 100 million are always there; rights
   to sports and films bring more for as long as you hold them.
     Auctions   every 8 hours three new rights: small, medium and big. You
                make one secret bid; so does a rival. When the round ends
                the highest wins. A losing bid is paid back in full.
     Fans       arrive and leave in a straight line: sports quickly,
                films slowly.
     Price      low, normal or high. How many people mind changes daily.
   Numbers are in data/mediagroup.js.

   The company stores:
     seed      decides the auctions and moods (so they needn't be saved)
     nextId    number for the next right
     spent     paid for rights
     price     'low', 'normal' or 'high'
     rooms     how many rights you can hold at once
     rights    [{ id, kind, size, name, people, paid, at, until }]
               (kept until the last fans have left)
     bids      [{ round, size, pay, manager }]   the cash is set aside
     last      [{ name, won, pay, rival }]  how the last round went
     wonBig    has it ever won a big one? (for Company history)
   Rounds and days count from the moment the group was opened.
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.mediagroup, HOUR = E.HOUR, ROUND = K.roundHours * HOUR;

  const kind = id => K.kinds.find(x => x.id === id);
  const size = id => K.sizes.find(x => x.id === id);
  const speed = x => K.speed[kind(x.kind).group];
  const round = (c, t) => Math.floor((t - c.createdAt) / ROUND);
  const roundEnd = (c, n) => c.createdAt + (n + 1) * ROUND;

  /* ---------- Subscribers and income ---------- */

  const goneAt = x => x.until + speed(x).out * HOUR;
  // How many of a right's fans are here at time t: 0…1.
  function share(x, t) {
    const v = speed(x);
    if (t <= x.until) return Math.min(1, Math.max(0, (t - x.at) / (v.in * HOUR)));
    return Math.max(0, 1 - (t - x.until) / (v.out * HOUR));
  }
  const fans = (c, t) => K.base + c.rights.reduce((a, x) => a + x.people * share(x, t), 0);

  // The mood holds for three rounds, a day. The same number → the same mood.
  const mood = (c, t) => K.moods[Math.floor(E.mix(c.seed, Math.floor(round(c, t) * K.roundHours / 24), 5) * K.moods.length)];
  const priceOf = id => K.prices.find(p => p.id === id);
  // What a price does to the income today: 1 = same as the normal price.
  const effect = (c, id, t) => priceOf(id).pay * priceOf(id).people[mood(c, t).id];
  const subscribers = (c, t) => fans(c, t) * priceOf(c.price).people[mood(c, t).id];
  const income = (c, t) => fans(c, t) * K.perMillion * effect(c, c.price, t);
  const bestPrice = (c, t) => K.prices.reduce((a, p) => (effect(c, p.id, t) > effect(c, a.id, t) ? p : a)).id;
  function setPrice(c, id) {
    if (!priceOf(id)) return false;
    c.price = id;
    return true;
  }

  /* ---------- Auctions ---------- */

  const held = (c, t) => c.rights.filter(x => x.until > t);
  // Room left when this round ends, not counting the bids you've made.
  const freeRooms = (c, t) => c.rooms - held(c, roundEnd(c, round(c, t))).length - c.bids.length;
  // How many people a right brings: 25% fewer for each one of that kind.
  const peopleFor = (c, kindId, sizeId, at) => size(sizeId).people * Math.pow(K.same, held(c, at).filter(x => x.kind === kindId).length);

  /* The three rights of a round. `rival` is what the other side bids:
     never show it before the round has ended. */
  function offers(c, n) {
    const first = Math.floor(E.mix(c.seed, n, 11) * K.kinds.length);
    return K.sizes.map((z, i) => {
      const k = K.kinds[(first + i * 3) % K.kinds.length];     // three different kinds
      const hot = K.interest[Math.floor(E.mix(c.seed, n, 21 + i) * K.interest.length)];
      const usual = z.people * K.perMillion * z.days * 24 * K.price.ratio * (1 + K.price.spread * (2 * E.mix(c.seed, n, 31 + i) - 1));
      const [lo, hi] = hot.rival;
      return { round: n, size: z.id, kind: k.id, name: k.names[i], interest: hot.id, usual, rival: usual * (lo + (hi - lo) * E.mix(c.seed, n, 41 + i)) };
    });
  }
  const bidOn = (c, n, sizeId) => c.bids.find(b => b.round === n && b.size === sizeId) || null;
  // What a right would earn you at the normal price, after today's rights.
  const worth = (c, o) => peopleFor(c, o.kind, o.size, roundEnd(c, o.round)) * K.perMillion * size(o.size).days * 24;

  function bidBlocker(s, c, sizeId, pay, t) {
    const old = bidOn(c, round(c, t), sizeId);
    if (!old && freeRooms(c, t) <= 0) return 'room';
    return s.cash + (old ? old.pay : 0) < pay ? 'cash' : '';
  }
  // Makes a bid, or changes the one you made. The cash is set aside now.
  function bid(s, c, sizeId, pay, now, manager = false) {
    if (!size(sizeId) || !(pay > 0) || bidBlocker(s, c, sizeId, pay, now)) return false;
    const old = bidOn(c, round(c, now), sizeId);
    if (old) cancel(s, c, sizeId, now);
    s.cash -= pay;
    c.bids.push({ round: round(c, now), size: sizeId, pay, manager });
    if (!old) E.did(s, 'bid', 1, now);           // for the daily goals
    return true;
  }
  function cancel(s, c, sizeId, now) {
    const b = bidOn(c, round(c, now), sizeId);
    if (!b) return false;
    s.cash += b.pay;
    c.bids = c.bids.filter(x => x !== b);
    return true;
  }

  const roomPrice = c => E.up(c, K.roomPrices[c.rooms - K.rooms] ?? null);
  function buyRoom(s, c) {
    const price = roomPrice(c);
    if (price === null || s.cash < price) return false;
    s.cash -= price;
    c.invested += price;
    c.rooms++;
    return true;
  }

  // The round is over: who won?
  function settle(s, c, b, report) {
    const o = offers(c, b.round).find(x => x.size === b.size), at = roundEnd(c, b.round), won = b.pay >= o.rival;
    c.last.push({ name: o.name, won, pay: b.pay, rival: o.rival });
    if (!won) {
      s.cash += b.pay;
      report.events.push({ job: 'routine', uid: c.uid, icon: 'film', text: `Outbid on ${o.name}`, sub: `${c.name}. Your money is back` });
      return;
    }
    c.rights.push({ id: c.nextId++, kind: o.kind, size: o.size, name: o.name, people: peopleFor(c, o.kind, o.size, at), paid: b.pay, at, until: at + size(o.size).days * 24 * HOUR });
    c.spent += b.pay;
    if (b.manager && c.manager) c.manager.spent += b.pay;
    E.deal(s, `Rights to ${o.name}`, b.pay);
    if (o.size === 'big' && !c.wonBig) { c.wonBig = true; E.note(s, at, { k: 'rights', name: o.name, co: c.name }); }
    report.events.push({ job: 'routine', uid: c.uid, icon: kind(o.kind).icon, text: `You won ${o.name}`, sub: `${c.name}. The fans are on their way` });
  }

  E.register('mediagroup', {
    create: () => ({
      price: E.type('mediagroup').from, baseName: 'Media group',
      fields: { seed: Math.floor(Math.random() * 1e9), nextId: 1, spent: 0, price: 'normal', rooms: K.rooms, rights: [], bids: [], last: [], wonBig: false },
    }),
    incomePerHr: income,
    // Fans come and go in straight lines: a stretch earns the average of its
    // start and end. nextEvent stops wherever a line bends or the mood changes.
    incomeBetween: (c, t0, t1) => (t1 - t0) / HOUR * (fans(c, t0) + fans(c, t1)) / 2 * K.perMillion * effect(c, c.price, t0),
    nextEvent(c, t) {
      let n = roundEnd(c, round(c, t));
      for (const x of c.rights) for (const y of [x.at + speed(x).in * HOUR, x.until, goneAt(x)]) if (y > t && y < n) n = y;
      return n;
    },
    applyEvents(c, t, report, earn, s) {
      const over = c.bids.filter(b => roundEnd(c, b.round) <= t);
      if (over.length) {
        c.last = [];
        c.bids = c.bids.filter(b => !over.includes(b));
        for (const b of over) settle(s, c, b, report);
      }
      for (const x of c.rights) if (x.until <= t && !x.told) {
        x.told = true;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'film', text: `${x.name} has ended`, sub: `${c.name}. There is room for something new` });
      }
      c.rights = c.rights.filter(x => goneAt(x) > t);
    },
    // Cash set aside for bids is still yours.
    value: c => c.invested + c.bids.reduce((a, b) => a + b.pay, 0),
    closing(s, c) { for (const b of c.bids) s.cash += b.pay; c.bids = []; },
    putIn: c => c.spent,
    // (Rounds follow c.createdAt, which shiftTime moves by itself.)
    shift(c, back) { for (const x of c.rights) { x.at = back(x.at); x.until = back(x.until); } },

    // Extra helpers the screens, managers and goals use:
    kind, size, speed, share, fans, mood, effect, subscribers, bestPrice, setPrice, held, freeRooms, peopleFor, offers, bidOn, worth,
    round, roundEnd, bidBlocker, bid, cancel, roomPrice, buyRoom,
  });
})();
