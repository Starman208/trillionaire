# Code map and checklist (read when building or changing rules; not needed for small fixes)

## Checklist: adding a business or merger
A new business type touches more than its own files. Go through every line. **The exact
code for each line is in `docs/RECIPE.md`**; keep it up to date if a pattern changes.
- [ ] `js/biz/<mech>.js` (rules, `Economy.register`) and `js/screens/<mech>.js`
      (`CompanyScreens.<mech> = {render, live, actions}`); add both to `index.html` and `sw.js`.
- [ ] `js/data.js`: only the type's line in `businessTypes` with its `mechanic` (merger:
      `merger: true`). Its numbers go in a new file `js/data/<id>.js` (`GameData.<id> = {…}`),
      also added to `index.html` and `sw.js`.
- [ ] Its tests go in a new file `tools/tests/<id>.js`, named in `TEST_FILES` (tools/test.js).
- [ ] Every new time field goes in `Economy.shiftTime` and be tested.
- [ ] Timers that can be finished with Stars: `timers(c,t)` → `{key,label,rate,endsAt,set}`; `rate` = 'small' (small job, 30 min per Star),
      'part' (adding a part, 20) or 'big' (big step, 10; also when left out). Show a price with `E.timerCost(x, t, s)`.
- [ ] Building, upgrading, developing or researching something: `now + E.quick(s, hours) * HOUR`, and
      show it with `View.hours(hours)` (headquarters → Research makes it shorter). Not for contracts or luck.
- [ ] Every price that makes the company bigger for good goes through `E.up(c, price)` or `E.upOf(c, step)`, in the rules and on
      the screen; add it to the list in `tools/tests/board.js`. Not for vehicles, stock or staff.
- [ ] If it can sit idle: an entry in `js/todo.js`, worded in `js/screens/today.js` → `todoText`
      (completely empty: `EMPTY` in todo.js + `IDLE` in today.js).
      One to-do about several companies also needs `uids: […]`, for the dots on the Business tab.
- [ ] Daily goals: call `Economy.did(s, what, n, at)` (pass the company as 5th arg for money); add to `KINDS` (goals.js) and `WORDS`
      (screens/goals.js). One-off sales are counted as `'sale:' + type` already.
- [ ] Managers: a job in `JOBS` (and `GROW` if it can expand) in managers.js, words in
      `WORDS`/`DID` in screens/managers.js. Mark pointless messages `job: 'routine'`/`'big'`.
      "Does a manager do this?" = `E.working(c)` (`E.managed(c)` = hired, maybe only for tax).
- [ ] Company history: a new kind of entry needs a line in `ROWS` and `FILTERS`
      (screens/story.js); log with `Economy.note(s, at, {k, …})`.
- [ ] Merger: a perk in data.js → `perks` (agree it with Tushar); a new requirement kind
      needs code in biz/mergers.js. It must clearly earn more than what it uses up: check
      with `tools/balance.js`.
- [ ] Phone calls: add the new type to the `types` of 2 or 3 stories in `js/data/office.js`.
- [ ] Big purchases or sales outside `earnLump`: call `E.deal(s, text, amount)` (weekly report).
- [ ] Showing one of the player's companies: `View.logo(c)`, not `View.typeIcon(c.type)`.
- [ ] Anything that uses sideways drags: list it in ui.js `usesSideways`.
- [ ] New core business (not a merger): a line in `js/paths.js` → `FULL`, what "fully built" means (a test checks it).
- [ ] Should it be able to expand? Core businesses can by themselves (they use `FULL` in paths.js); a merger needs a line in
      `js/expansion.js` → `FULL` (ask Tushar first). Both need their id in a group in `js/data/expansion.js` (by own income).
- [ ] Bump `CACHE` in `sw.js` and the version in `js/screens/profile.js` ("Version 3.5"). Run the tests.

## How the code fits together
- **Rules (no screen code):** `js/economy.js` is the core (state, slots, time passing, tax,
  net worth, badges). Each mechanic is a file in `js/biz/` and plugs in with
  `Economy.register(name, {create, incomePerHr, nextEvent, applyEvents, value, ...})`.
  Numbers live in `js/data.js`, newer businesses in `js/data/<id>.js` (`businessTypes[].mechanic`; `'soon'` = greyed out).
- `Economy.advance(state, now)` walks from event to event (upgrade done, vehicle worn out,
  tax deadline), so long offline gaps are exact. Optional mechanic hooks:
  `incomeBetween(c,t0,t1)` for income that grows (stop at each bend in `nextEvent`);
  `costPerHr(c,t)` + `stopWork(c,t)` for running costs (cash stops at $0, work pauses);
  `closing(s,c)` just before the company is closed.
- Selling businesses use `Economy.earnLump` / the `earn()` callback (tax = `lumpTaxRate`;
  money earned while frozen waits in `c.held`).
- Investing (real estate, shares) plugs in with `Economy.registerPortfolio` (advance,
  `value(s,t)`, shiftTime, optional `id` and `report` for "Welcome back").
- Repeatable randomness: `Economy.mix(a, b, …)` (whole numbers → same number every time) or a
  seed in the save (`c.seed`). Use it for anything that must look the same after reloading.
- Perks: `Economy.perk(s, 'space').flights || 1`. Fleet prices/life need the save:
  `F.priceOf(s, m)`, `F.lifeHours(type, m, s)`.
- Managers: `Economy.advance` calls `Managers.work` after every event; the manager's share is
  taken in `credit` and `netIncomePerHr` (`incomePerHr`, tax and `earned` use the full income).
  Manager work is muted in `Economy.did`.
- World events (`js/events.js`, saved in `s.events`) count like boosts: `boostFor` adds them, so
  `advance`, `earnLump` and `incomePerHr(c,t,s)` already include them. Dividend season goes
  through `portMult`. Add a new event in data.js → `worldEvents` only.
- Takeovers (`js/takeovers.js`): a bought company has `c.strength`; read it with `E.strength(c)`. Pass the
  company to `E.taxPerk(s, c)`, `E.taxHours(c)` and `F.lifeHours(type, m, s, c)`.
- Suppliers (`js/suppliers.js`, who supplies whom in `js/data/suppliers.js`): the customer stores `c.supply`; the
  bonus is part of `boostFor`. How many customers: `Suppliers.most(s)`.
- Robot teams (`js/teams.js`): the company they work in stores `c.bots` (end times); also part of `boostFor`.
- Big orders (`js/orders.js`): the only thing that lowers income; `boostFor` includes it, `bonusFor` is without it (for showing).
- The weekly rival (`js/rival.js`): `Rival.pace(s, t)` = steady income, no boosts. Prizes: `s.cash` + `s.prizes`, never `totalEarned`.
- Two paths (`js/paths.js`, numbers in `js/data/paths.js`): `c.path`, read with `E.path(c)` in `perkIncome`, `taxHours`
  and `Managers.share`.
- Staged programmes (`js/biz/programme.js`): one company type can add its own part with `plug(type, rules)`; read it with
  `E.mechanics.programme.extra(c)`. Only the Space agency does (`js/biz/launches.js`), never the Holding.
- Expansion levels (`js/expansion.js`, numbers in `js/data/expansion.js`): a fixed extra income. A company's income before boosts is
  `E.ownPerHr(c, t)`, not the mechanic's `incomePerHr`; an average that also works for selling businesses: `E.usualPerHr(c, t, s)`.
- Super mergers (`super: true` in data.js → `mergers`): need `built` companies. The expansions of what was used up live in `c.moved[type]`, so read
  steps with `Expansion.rec(c, type)`, never `c.expand` directly. Its type also belongs in none of the groups in `js/data/expansion.js`.
- Items tab (`js/items.js`): things for sale in `js/data.js`, `js/data/cars.js` and `js/data/vanity.js` (also the filter groups). A new item
  needs an id in one group there. `Items.taken` = one of a kind and already yours.
- Board of directors (`js/board.js`): `E.board(s, 'tax')` = one multiplier; keys in `js/data/board.js`.
- Headquarters (`js/hq.js`) plugs in with `Economy.registerOffice`: `E.taxPerk`, `E.quick`, `E.callBonus`.
- Extras (`js/calls.js`, `js/weekly.js`) plug in with `Economy.registerExtra` (hooks listed there).
- Boosts (`s.boosts`) apply in `advance` and `earnLump`; `E.incomePerHr(c,t,s)` includes them
  when given `s`. `uid` 0 = every company, -1 = Empire boost (also rent and dividends).
- Today tab (`js/screens/today.js`): anything that wants the player's attention goes here, not on Business.
  Its icon's number is `Todo.count`; a new kind of card also needs a line in `pageKey`.
- Going through the to-dos: `js/round.js` (rules) and `js/screens/round.js` (the bar, `UI.strip`). Order of My companies: `js/sorting.js`.
- Company screens show `View.money3(c)` (Invested / Earned / Paid back). Spending that should
  count as Invested but isn't in `c.invested` goes in the mechanic's `putIn(c)`.
- **Screens:** `js/ui.js` = machinery (a screen stack per tab, sheets, toasts, delegated
  `data-act` taps, swiping). Screens rebuild HTML only after a tap; `live()` updates
  `data-live` / `data-w` / `data-dis` / `data-show` 5×/sec. **Never rebuild buttons on a
  timer: iOS loses taps.** `render` and `live` get the screen's `p` as 4th argument.
- `js/screens/common.js` = shared pieces (`View`): `hero`, `qtySheet` ("how many?"),
  `numPicker(key, {…})` (type-in + slider + chips, value in `p[key]`), `openBoost`.
  Text boxes in sheets: `data-text="name"` stores what's typed in `p.name`; clean it before
  showing it. Screen files may add `status`, `rowRight`, `rowLive` for list rows.
- `js/save.js` = everything stored on the phone: save/load, daily copies, backups (no screen);
  its screen is `js/screens/backup.js`.
- `js/main.js` = start-up, welcome-back sheet, game clock, service worker.
- `sw.js` = offline cache. **Bump `CACHE` (trillionaire-v3-N) whenever files change.**
  Wikimedia photos use a separate cache kept across versions.
