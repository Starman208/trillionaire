/* =====================================================================
   shares.js — RULES FOR SHARES (Investing tab)
   ---------------------------------------------------------------------
   20 made-up companies (data.js → shares). Owning shares pays you a
   dividend every hour, with no tax bill and no business slot. Prices
   move, so you can also buy low and sell high.

   Each company you own shares of is saved in s.shares as
     chiply: { n: 1200, paid: 54000, gain: 0, at: <time first bought> }
   n = number of shares; paid = what those shares cost you, fees
   included; gain = profit already made on shares of it you sold.

   PRICES aren't saved. They are worked out from s.sharesSeed (a random
   number) and the clock, so the same moment always gives the same price:
   the game knows every price while the app is closed, and closing the
   app can't change your luck.
   ===================================================================== */

const Shares = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const D = E.D.shares, HOUR = E.HOUR;

  const list = D.list;
  const byId = id => list.find(x => x.id === id);
  const index = Object.fromEntries(list.map((x, i) => [x.id, i]));
  const kind = co => D.kinds[co.kind];

  /* ---------- Prices ---------- */

  // A fixed "random" number 0…1 for any three whole numbers.
  function dice(a, b, c) {
    let h = (a ^ Math.imul(b + 1, 374761393) ^ Math.imul(c + 7, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = Math.imul(h ^ (h >>> 16), 1597334677);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  }

  /* The mood of a company's price: −1 = as low as it goes, 0 = normal,
     1 = as high as it goes. It swings between highs and lows that are 1
     to 3 days apart (each company has its own rhythm) and are never
     equally strong. A smooth curve joins them, plus two small ripples. */
  function mood(s, co, t) {
    const i = index[co.id], seed = s.sharesSeed || 0;
    const gap = (24 + 48 * dice(seed, i, -1)) * HOUR;
    const x = (t - s.createdAt) / gap + dice(seed, i, -2) * 10;
    const k = Math.floor(x), f = x - k;
    const h = (t - s.createdAt) / HOUR;
    const turn = n => (n % 2 ? 1 : -1) * (0.4 + 0.52 * dice(seed, i, n));   // high, low, high…
    const ease = (1 - Math.cos(Math.PI * f)) / 2;
    return turn(k) + (turn(k + 1) - turn(k)) * ease + 0.05 * Math.sin(h * 0.71 + i) + 0.03 * Math.sin(h * 1.3 + i * i);
  }
  const price = (s, id, t) => { const co = byId(id); return co.price * (1 + kind(co).swing * mood(s, co, t)); };
  // Is it a good moment? Compares today's price with the normal one.
  function label(s, id, t) {
    const m = mood(s, byId(id), t);
    return m < -0.35 ? 'cheap' : m > 0.35 ? 'dear' : 'fair';
  }

  /* ---------- Owning ---------- */

  const own = (s, id) => (s.shares || {})[id] || null;
  const held = s => Object.keys(s.shares || {});
  // The most shares of one company you may own (10% of it).
  const maxOwn = id => { const co = byId(id); return Math.floor(co.worth / co.price * D.maxStake); };
  // Dividend per share per hour. It follows the normal price, so shares
  // bought while they're cheap pay back sooner.
  const dividend = id => { const co = byId(id); return co.price / kind(co).payback; };
  const income = s => held(s).reduce((a, id) => a + own(s, id).n * dividend(id), 0);
  const value = (s, t) => held(s).reduce((a, id) => a + own(s, id).n * price(s, id, t), 0);

  /* ---------- Buying and selling ---------- */

  const buyCost = (s, id, n, t) => n * price(s, id, t) * (1 + D.fee);
  const sellGets = (s, id, n, t) => n * price(s, id, t) * (1 - D.fee);
  // How many more you can buy right now: by your cash and by the limit.
  function maxBuy(s, id, t) {
    const x = own(s, id), room = maxOwn(id) - (x ? x.n : 0);
    return Math.max(0, Math.min(room, Math.floor(s.cash / buyCost(s, id, 1, t))));
  }

  // Returns how many shares were bought. The price may have moved since
  // you picked a number, so this buys fewer if you can't afford them all.
  function buy(s, id, n, t) {
    n = Math.min(Math.floor(n), maxBuy(s, id, t));
    if (!(n > 0)) return 0;
    const cost = buyCost(s, id, n, t);
    s.cash = Math.max(0, s.cash - cost);
    let x = own(s, id);
    if (!x) {
      x = s.shares[id] = { n: 0, paid: 0, gain: 0, at: t };
      E.note(s, t, { k: 'share', id, price: cost });
    }
    x.n += n;
    x.paid += cost;
    E.did(s, 'share', 1, t);                // for the daily goals
    E.deal(s, `Bought shares in ${byId(id).name}`, cost);
    return n;
  }

  // Profit of selling n shares now, against what they cost on average.
  const profit = (s, id, n, t) => { const x = own(s, id); return sellGets(s, id, n, t) - x.paid * n / x.n; };

  // Returns the money received (0 = nothing sold).
  function sell(s, id, n, t) {
    const x = own(s, id);
    n = x ? Math.min(Math.floor(n), x.n) : 0;
    if (!(n > 0)) return 0;
    const got = sellGets(s, id, n, t), won = profit(s, id, n, t);
    s.cash += got;
    s.sharesGain = (s.sharesGain || 0) + won;
    E.deal(s, `Sold shares in ${byId(id).name}`, got);
    x.gain += won;
    x.paid -= x.paid * n / x.n;
    x.n -= n;
    if (x.n === 0) {
      delete s.shares[id];
      E.note(s, t, { k: 'unshare', id, gain: x.gain });
    }
    return got;
  }

  /* ---------- Plugging into the game clock ---------- */
  E.registerPortfolio({
    id: 'shares',
    report: 'dividends',            // its own line in "Welcome back"
    incomePerHr: s => income(s),
    nextEvent: () => Infinity,      // dividends are steady: nothing to stop for
    applyEvents() {},
    value,
    earned: (s, amount) => { s.dividends = (s.dividends || 0) + amount; },
    // Prices count from s.createdAt, which fast-forward moves already.
    shift(s, back) { for (const id of held(s)) own(s, id).at = back(own(s, id).at); },
  });

  return { list, byId, kind, mood, price, label, own, held, maxOwn, dividend, income, value,
           buyCost, sellGets, maxBuy, buy, profit, sell };
})();

if (typeof module !== 'undefined') module.exports = Shares;
