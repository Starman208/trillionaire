/* =====================================================================
   events.js — WORLD EVENTS (bonuses that come and go by themselves)
   ---------------------------------------------------------------------
   Time is cut into 72-hour slots. Each slot can hold one event:
     heads-up  0 to 12 hours into the slot (you see "starts tomorrow")
     starts    12 hours after the heads-up (12 to 24 hours into the slot)
     lasts     24 to 48 hours
   So two events never overlap. All the dice rolls come from
   Economy.mix(seed, slot, …), so the same save always gets the same
   events, even after a long time offline.

   What an event is is chosen at the heads-up, from the events that help
   something you own right then. If nothing fits, that slot stays quiet.

   After a time skip the slots are looked at again; ones that would overlap an
   event we already have are ignored.
   Saved in s.events: { slot: last slot looked at, list: [{ id, from, to, logged }] }
   Only bonuses, never penalties. Counted like a boost (Economy.boostFor).
   The banner is in js/screens/business.js.
   ===================================================================== */

const Events = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const D = E.D, HOUR = E.HOUR, SLOT = 72 * HOUR, HEADS_UP = 12 * HOUR;

  const byId = id => D.worldEvents.find(e => e.id === id);
  const slotOf = t => Math.floor(t / SLOT);

  // When slot k's event is announced, starts and ends (same answer every time).
  function plan(s, k) {
    const from = k * SLOT + (12 + Math.floor(E.mix(s.sharesSeed, k, 1) * 13)) * HOUR;
    const to = from + (24 + Math.floor(E.mix(s.sharesSeed, k, 2) * 25)) * HOUR;
    return { notice: from - HEADS_UP, from, to };
  }

  // Does this event help anything you own right now?
  const helps = (s, ev) => Object.keys(ev.bonus).some(k =>
    k === 'dividends' ? Object.keys(s.shares || {}).length > 0 : s.companies.some(c => c.type === k));

  const state = s => s.events || (s.events = { list: [], slot: null });

  // Called all the time: announces new events and logs ones that began.
  function update(s, t) {
    const st = state(s);
    if (st.slot == null) st.slot = slotOf(t) - 1;
    for (let guard = 0; guard < 1000 && plan(s, st.slot + 1).notice <= t; guard++) {
      const k = ++st.slot, p = plan(s, k);
      if (p.to <= t) continue;                       // already over (first look at an old save)
      if (st.list.some(x => x.from < p.to && p.from < x.to)) continue;   // never two at once (after a time skip)
      const last = st.list.length ? st.list[st.list.length - 1].id : null;
      let pool = D.worldEvents.filter(e => helps(s, e));
      if (pool.length > 1) pool = pool.filter(e => e.id !== last);   // not the same twice running
      if (!pool.length) continue;
      const ev = pool[Math.floor(E.mix(s.sharesSeed, k, 3) * pool.length)];
      st.list.push({ id: ev.id, from: p.from, to: p.to, logged: false });
      st.list.sort((a, b) => a.from - b.from);
    }
    for (const x of st.list) {
      if (!x.logged && x.from <= t) { x.logged = true; E.note(s, x.from, { k: 'event', id: x.id }); }
    }
    if (st.list.length > 6) st.list.splice(0, st.list.length - 6);
  }

  // The next moment something changes: a heads-up, a start or an end.
  function nextEvent(s, t) {
    const st = state(s);
    let next = st.slot == null ? Infinity : plan(s, st.slot + 1).notice;
    for (const x of st.list) {
      if (x.from > t && x.from < next) next = x.from;
      if (x.to > t && x.to < next) next = x.to;
    }
    return next;
  }

  const running = (s, t) => state(s).list.filter(x => x.from <= t && t < x.to);
  const upcoming = (s, t) => state(s).list.filter(x => x.from > t);
  const sum = (list, key) => list.reduce((a, x) => a + (byId(x.id).bonus[key] || 0), 0);

  // Extra income for one company right now (0.4 = +40%). A director can make it stronger.
  const pct = (s, c, t) => sum(running(s, t), c.type) * E.board(s, 'events');
  const dividends = (s, t) => sum(running(s, t), 'dividends') * E.board(s, 'events');

  // "tomorrow at 9:00", "Thursday at 21:00", "today at 18:00"
  function when(at, t) {
    const d = new Date(at), n = new Date(t), day = x => Math.round(new Date(x.getFullYear(), x.getMonth(), x.getDate()) / 864e5);
    const diff = day(d) - day(n);
    const word = diff <= 0 ? 'today' : diff === 1 ? 'tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long' });
    return `${word} at ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // A time skip or fast-forward moves every saved time back. The hours it
  // skips over get their own events, so look at those slots again
  // (update() ignores any that would overlap an event we already have).
  function shift(s, back) {
    const st = state(s);
    for (const x of st.list) { x.from = back(x.from); x.to = back(x.to); }
    st.slot = slotOf(s.lastTick) - 1;
  }

  E.registerEvents({ update, nextEvent, pct, dividends, shift });

  return { byId, plan, update, running, upcoming, pct, dividends, when };
})();

if (typeof module !== 'undefined') module.exports = Events;
