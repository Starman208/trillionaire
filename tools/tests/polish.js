/* ---- Batch 35 (v3.0): testing and polish ---- */
(() => {
  const T0 = new Date(2026, 11, 14, 8).getTime(), H = E.HOUR;
  const idle = s => Todo.list(s, s.lastTick).filter(x => x.kind === 'idle').length;
  const make = (type, variant) => {
    const s = E.newGame(T0); s.cash = 1e15; s.events = { list: [], slot: 1e9 };
    return { s, c: E.startCompany(s, type, variant, T0) };
  };
  for (const type of ['it', 'construction', 'oil', 'airline', 'taxi', 'dealership']) {
    check(`polish: an empty ${type} company is a to-do`, idle(make(type).s) === 1);
  }
  check('polish: a shop never stands still', idle(make('shop', 'local').s) === 0);
  const { s, c } = make('taxi');
  E.mechanics.fleet.buy(s, c, 'corolla', 1, T0);
  check('polish: one taxi is enough', idle(s) === 0);
  const it = make('it');
  Managers.hire(it.c, T0);
  check('polish: an IT manager does not hire, so it stays a to-do', idle(it.s) === 1);

  // Typing money (js/format.js → parse). A fresh copy: the tests don't load it.
  const F = new Function((typeof readFile !== 'undefined' ? readFile('js/format.js') : require('fs').readFileSync('js/format.js', 'utf8')) + '; return Fmt;')();
  const typed = { '20B': 20e9, '$1.5t': 1.5e12, '500 million': 5e8, '2,000,000': 2e6, '0': 0, '1.2Qa': 1.2e15, '3bn': 3e9 };
  check('polish: typed money is understood', Object.entries(typed).every(([k, x]) => F.parse(k) !== null && near(F.parse(k), x)));
  check('polish: nonsense is not money', ['', 'abc', '5X', '-3', '1.2.3', 'B'].every(k => F.parse(k) === null));

  // Offline: every file the page loads must be in sw.js, or the game
  // would open half-empty without internet.
  const read = f => (typeof readFile !== 'undefined' ? readFile(f) : require('fs').readFileSync(f, 'utf8'));
  const sw = read('sw.js'), files = [...read('index.html').matchAll(/(?:src|href)="((?:js|css)\/[^"?]+)/g)].map(m => m[1]);
  const missing = files.filter(f => !sw.includes(`'${f}'`));
  check('polish: every game file is kept for offline ' + missing, files.length > 100 && !missing.length);
  const listed = [...sw.matchAll(/'((?:js|css)\/[^']+)'/g)].map(m => m[1]);
  check('polish: nothing in sw.js is missing from the page', listed.every(f => files.includes(f)));
})();
