# Recipe: adding a business (read this instead of an existing business)

Everything a new business needs, with the exact shape of each piece. Fill in the blanks.
Taken from the Farm (batch 10), which is the newest and smallest full example. Only open
`js/biz/farm.js` / `js/screens/farm.js` if something here isn't enough, and then only the part
you need (`grep -n`). For a merger, the closest example is `js/biz/foodgiant.js`.

Replace `xx` with the business id (e.g. `farm`) and `X` with a 2-letter prefix for its
`data-act` / `data-live` names (the farm uses `fa`). Prefixes must be unique: `grep -n "data-act=\"X"` first.

**New features get their own files** (agreed 21 Dec 2026, saves tokens): numbers in `js/data/xx.js`,
tests in `tools/tests/xx.js`. Don't add sections to `js/data.js` or blocks to `tools/test.js`, and
don't move the old ones out. (Small changes to an existing feature stay where that feature is.)

## 1. Numbers: one line in `js/data.js`, the rest in `js/data/xx.js`
```js
// js/data.js, in businessTypes (keep the list in price order):
{ id: 'xx', name: 'Name', icon: 'iconName', accent: '#rrggbb', mechanic: 'xx', from: 350_000 },
// merger: add  merger: true
// js/data/xx.js (new file, loaded right after data.js). Start with a short comment, then:
GameData.xx = { price: 350_000, lumpTaxRate: 0.08, /* … */ };
```

## 2. `js/biz/xx.js`: the rules (no screen code)
```js
/* ===== biz/xx.js — RULES FOR THE XX =====
   What the player does, in 3–5 plain lines.
   The company stores:  field  what it means   (one line each) */
(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.xx, HOUR = E.HOUR;

  // Actions: return false / a reason string when they can't happen; never throw.
  // Pay with s.cash; upgrades also add to c.invested.
  // One-off sales: E.earnLump(s, c, amount, now, null)  (taxed; held while tax is overdue)
  // Daily goals: E.did(s, 'what', n, now)   History: E.note(s, now, { k: 'kind', name: c.name, … })
  // Repeatable randomness: E.mix(c.seed, a, b)  (0…1, same every time)

  E.register('xx', {
    create: () => ({ price: K.price, baseName: 'Xx', fields: { seed: Math.floor(Math.random() * 1e9), /* … */ } }),
    incomePerHr: (c, t) => 0,              // steady income; 0 if it only earns by selling
    lumpTaxRate: K.lumpTaxRate,            // only if it sells (earnLump)
    nextEvent(c, t) { return Infinity; },  // the next time something changes by itself
    applyEvents(c, t, report, earn, s) {            // things that happened; tell the player once
      // report.events.push({ job: 'routine', uid: c.uid, icon, text, sub })
      // job: 'routine' = a manager handles it, 'big' = always worth saying
    },
    value: c => c.invested,                // for net worth
    timers(c) { return []; },              // Stars can finish: { key, label, rate: 'small'|'part'|'big', endsAt, set: t => {…} }
    shift(c, back) { /* x.at = back(x.at) for EVERY saved time field */ },
    // optional: incomeBetween(c,t0,t1), costPerHr(c,t)+stopWork(c,t), putIn(c)
    // …then list the helpers screens/managers/goals use:
    // plant, harvest, sell, …
  });
})();
```

## 3. `js/screens/xx.js`: the screen
```js
(() => {
  const E = Economy, K = E.D.xx, F = () => E.mechanics.xx;
  CompanyScreens.xx = {
    status: (c, t) => `<span>${Icon('iconName', 13)} …</span>`,           // line under the name in lists
    rowRight: c => `${Fmt.money(c.sales)}<div class="sub">sales</div>`,    // optional
    render(c, s, t) {
      return `${View.hero(c, 'Xx · subtitle', t, { value: Fmt.money(…), label: '…' })}
        ${View.section('Title', 'right side')}
        <div class="list">… rows: <div class="item"><div class="badge-ic">${Icon(…, 20)}</div>
          <div class="grow"><div class="name">…</div><div class="sub">…</div></div>
          <button class="btn small primary" data-act="Xdo" data-arg="…" data-dis="X:n:Xdo">…</button></div></div>
        ${View.money3(c)}${View.closeButton(c)}`;
    },
    // 5×/sec: only update text (data-live), bar widths 0…1 (data-w), disabled (data-dis), shown (data-show).
    // NEVER rebuild buttons here. If the screen must change shape, keep a `shown` note and call
    // setTimeout(() => UI.render()) once.
    live: (c, s, t) => ({ 'X:n:Xdo': s.cash < K.price }),
    actions: {
      Xdo(c, arg) { if (F().doIt(UI.state(), c, arg, UI.now())) UI.toast('icon', 'Title', 'sub'); },
    },
  };
})();
```
Sheet ("pick one" popups): `UI.sheet({ render(p, s, t), live: (p, s) => ({…}), actions: { pick(id, el, p) { p.x = id; return 'keep'; }, go(a, el, p) {…} } }, startingP)`.
Screen helpers like `plural` are not shared: define them at the top of the file (the tests don't open screens, so
a missing one only shows in the browser). Map: `View.dotMap` (screens/dotmap.js).
Shared pieces: `View.numPicker`, `View.qtySheet`, `View.openBoost` (see screens/common.js header).

## 4. Hook-ups in shared files (one small edit each)
| File | Add |
|---|---|
| `index.html` | `<script src="js/data/xx.js">` right after `js/data.js`; `<script src="js/biz/xx.js">` before `biz/mergers.js`; `<script src="js/screens/xx.js">` before `screens/items.js` |
| `sw.js` | all three paths in `FILES` (same places), and bump `CACHE` |
| `tools/test.js` | `js/data/xx.js` (right after data.js) and `js/biz/xx.js` in the file list near the top **and** as `require`s; `'xx'` in `TEST_FILES` at the bottom |
| `tools/balance.js` | the same two paths in its file list (line 4) |
| `js/icons.js` | new icons: `name: '<path d="…"/>'` (24×24, stroke) |
| `js/screens/business.js` → about text | `if (typeId === 'xx') return { text: '…', rows: View.kv('Comes with', '…') };` |
| `js/todo.js` | `for (const c of ofKind('xx')) if (…) out.push({ kind: 'xx', uid: c.uid, … });` plus a line in its header comment. Skip what a manager does (`E.working(c)`) |
| `js/screens/today.js` → `todoText` | `case 'xx': return { icon, tone: 'accent', go: toCompany, title: '…', sub: \`${c.name}. …\` };` |
| `js/goals.js` → `KINDS` | `what: { size: 'medium', on: 'what', need: (s, t, left) => 0 or a number }` (need = how many are possible now) |
| `js/screens/goals.js` → `WORDS` | `what: n => ({ icon: '…', title: \`Do ${plural(n, 'thing')}\` }),` |
| `js/managers.js` → `JOBS` | `xx(w) { const { s, c, t } = w; …; if (n) w.note('what', n); }`. Paying: `w.pay(cost, 'what', 1, () => doIt())`; expensive jobs: `w.invest(…)`, which leaves enough for the tax |
| `js/managers.js` → `GROW` | only if it can expand: same shape, `w.pay(price, 'what', 1, () => …, true)` |
| `js/screens/managers.js` | `JOBS`-words: `xx: { jobs: ['…'], grow: ['…', '…'] }`; `DID`: `what: n => \`did ${many(n, 'thing', 'things')}\`` |
| `js/screens/story.js` | new history kind: a line in `ROWS` (`kind: x => ({ icon, color: E.type('xx').accent, title, sub })`) and its id in a `FILTERS` `kinds` list |
| `js/ui.js` → `usesSideways` | only if the screen has sideways drags |
| `js/paths.js` → `FULL` | not a merger: `xx: c => [step('What', c.have, needed)],` = what "fully built" means |
| merger | a perk in data.js → `perks` (agreed with Tushar); requirement kind `built` = fully built, for a super merger (`super: true`; example `js/biz/megastore.js`); a new requirement kind needs code in `biz/mergers.js`; a perk that changes income goes in `perkIncome` in economy.js |

## 5. Tests and balance
- New file `tools/tests/xx.js` (runs last, after the pacing robot; keep the wrapper so names don't clash):
```js
/* ---- Batch N: Xx ---- */
(() => {
  const XX = E.mechanics.xx, K = D.xx, T0 = 1e12;
  const g = E.newGame(T0); g.cash = 1e9; let t = T0;
  const c = E.startCompany(g, 'xx', null, t);
  check('what it should do, in words', /* true/false */);
  E.advance(g, t += 2 * H);            // let time pass
  // always test: buying, each action + its "can't", events told once, shift (fast-forward),
  // timers().set, managers, todo, a goal counting, an old save without the new fields.
})();
```
- `tools/balance.js`: one `print(…)` line with price, income and payback.
- Run tests: `jsc tools/test.js` (quiet; prints only failures). `jsc tools/test.js -- -v` lists every check.
