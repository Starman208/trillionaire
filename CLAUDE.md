# Trillionaire — handover notes for Claude Code

A business-empire idle game for iPhone, built as a web app (PWA) and played
from the Home Screen. Owner: Tushar. He is learning to code, so explain changes
in plain language and keep the code commented in the same "learning mode" style.

**The plan for v2 is `docs/SPEC.md`** (Tushar's decisions; don't change them
without asking) and `docs/MOCKUPS.md` (what each screenshot in
`Reference Images/` shows). **Starting a new session? Read `docs/HANDOVER.md` first**:
where we are, how Tushar likes to work, and what's next. The original v1 code is kept in `archive/v1/`.

## Where v2 stands (Dec 2026)
SPEC.md build order, steps 1–10 are done, plus Real estate and Shares:
- [x] 1. Dark design system, 6 themes, flat icons (drawn in js/icons.js), screen
      stack with back arrow per tab. v2 is a fresh save (see "Save format").
- [x] 2. Several companies per type, business slots (3 free, then priced),
      per-company tax with the 72h deadline + Taxes screen, close company (30%).
- [x] 3. Shop, Factory, Taxi, Shipping, with real car/truck names and
      Wikipedia photos (js/media.js) + Photo credits screen.
- [x] 4. Construction (crafting: materials → buildings → sell) and Car
      dealership (buy used → diagnose → repair → list → sold in 30 min).
- [x] 5. IT company (hire staff with random skill/wage, teams on projects,
      hourly wages) and Bank (vault fills, two rate dials, 35 levels).
- [x] 6. Oil & Gas (wells + drilling timer, 62 supply contracts made by a
      formula in biz/oil.js) and Airline (7 regions, 42 real airports,
      112 domestic + 21 long-haul flights worked out from real distances,
      4 real plane models, 48h maintenance).
- [x] 7. Mergers (js/biz/mergers.js + screens/mergers.js): requirements
      picked automatically (one company per requirement), merging uses
      them up, fee + their unpaid tax; new company's value = fee + their
      value. Merged types are in businessTypes with `merger: true` (hidden
      from "Start a business"). Clothing brand = mechanic `clothing`
      (3 trends per 12h from a seed + the clock, configurator, one launch
      per 8h, payback ×0.5…×1.9 over 48h as extra income). Space agency
      and Holding = mechanic `programme` (12 stages, one at a time).
      Holding needs $40B of shares (requirement kind `shares`, checked
      but not used up).
- [x] 8. Items (js/items.js + screens/items.js): Car showroom (29 real
      cars, engine/equipment options), Aircraft, Yachts, Residences,
      Art market (30 public-domain paintings, one of a kind). Saved in
      `s.items`; value = price paid, selling gives back 70%. Net worth
      includes items (`E.itemsValue`). No coins/retro cars yet.
- [x] 9. Profile: fortune bar split by category, world rich-list rank
      (a rough formula, profile.js `richRank`), more statistics, 5 new
      badges, 2 new milestone ladders (mergers, items).
- [x] 10. Balance pass (Dec 2026): bank upgrades now cost 25% → 100% of
      the new vault (was always 25%; a maxed bank paid back in ~12h vs
      Oil/Airline 25–150h). Space agency base $150M → $250M/hr so it beats
      what it replaces. Script: tools/balance.js (payback per business).

- [x] 11. Real estate (Investing tab, Dec 2026): js/realestate.js +
      js/screens/realestate.js. 6 categories (Apartments, Houses, Shops &
      malls, Offices, Hotels, Skyscrapers) × 7 real places = 42, each one
      of a kind (data.js → realEstate). Rent = price ÷ category payback
      (24h flats … 60h skyscrapers). 5 improvements per category (one at a
      time, timed, Finish now with Stars), all done = 2.2× rent. Market
      value = price + improvements; selling keeps 88% (12% sales tax).
      No slot, no tax bill on rent, no boosts. Saved in `s.props`
      `{id, at, spent, ups, work}`, `s.rentEarned`, `s.propsSpent`.
      Plugs into the clock via `Economy.registerPortfolio` (advance,
      net worth, shiftTime); Shares use the same hook.

**Next up:** SPEC.md → "Expansion plan" (agreed 16 Dec 2026): 6 new core
businesses, 9 new mergers, Shares, plus smaller updates. Follow its build order and tick items off there.
- [x] Level skip: `mergerSkip: 5` in data.js. Functions in biz/mergers.js take an
      optional `skips` list (requirement numbers the player chose to skip);
      `progress` rows have `ok` (really met), `done` (met or skipped), `skipCost`.
      The choice lives in the Mergers screen's `p.skips`, never in the save.
- [x] Ride-hailing app (merger): biz/ridehail.js + screens/ridehail.js, numbers in
      data.js → ridehail. Share is saved as it was last set; `shareOf(x, t)` works out
      the slipping from `holdUntil`, and each point lost is an event, so offline time is
      exact. Clues come from `seed` + 12h blocks since `createdAt` (not saved). New merger
      requirement kind `cars`.
- [x] Car maker (merger): biz/carmaker.js + screens/carmaker.js, numbers in data.js →
      carmaker. Sales fade in a straight line, so `incomeBetween` is exact and `nextEvent`
      stops at each bend. Tastes come from `seed` + 7-day blocks since `createdAt` (not
      saved); a design's `match` is fixed when development starts. Car drawings are SVG paths
      in the screen file (`ART`). New merger requirement kind `sold`. Text boxes in sheets:
      `data-text="name"` stores what's typed in `p.name`; clean typed text before showing it.
- [x] Batch 1, quicker check-ins (17 Dec 2026):
      - `js/todo.js`: `Todo.list(s,t)` works out the to-do entries (nothing saved);
        business.js → `todoText` words them. **A new business that can sit idle should
        add an entry here.**
      - IT: `c.recent` `[{id, proj, staff:[{id,r,s}]}]` is written when a project is
        delivered; `repeatPlan/repeat/repeatable/repeatAll` in biz/it.js. `team()` takes
        `base` (people already chosen) and `avoid` (ids to leave alone).
      - `replacePlan/replaceEverywhere` in biz/fleet.js cover every fleet.
      - Swiping: end of ui.js. Listeners sit on the touched element because a redraw in
        mid-swipe removes it from the page. While a finger drags the page, `render` and
        `refresh` wait (`swipe.late`). Swiping lands on a tab's main page; tapping
        a tab still returns to where you were in it.
- [x] Batch 2, your story (17 Dec 2026): js/story.js (rules) + js/screens/story.js
      (chart, history page). Saved in `s.story` `{past, pts, log, best}`.
      - Points: `advance` reads the net worth at every whole hour inside a stretch with
        `worthDuring`, without stopping there, so income and tax are exactly as before.
      - Log something with `Economy.note(s, at, {k, …})`. **A new kind needs a line in
        `ROWS` and in `FILTERS`** (screens/story.js). New mergers are logged already.
      - Older saves: `Save.migrate` calls `Story.begin` once, when there's no `s.story`.
      - `countSales` (carmaker) adds up `car.sales` for the best-selling car.
      - Anything that uses sideways drags itself must be listed in ui.js `usesSideways`.
      - Also fixed: `checkBadges` crashed if you owned a Bank without the "maxed" badge.
- [x] Batch 3, Shares (17 Dec 2026): js/shares.js + screens/shares.js, numbers in data.js →
      shares. Saved: `s.shares` `{id: {n, paid, gain, at}}`, `s.sharesSeed`, `s.dividends`,
      `s.sharesGain`. Prices are NOT saved: `Shares.price(s,id,t)` works them out from the
      seed + time since `createdAt`. Portfolio hooks now get `value(s,t)`, and can set
      `id` (for `E.portfolioValue`) and `report` (own line in "Welcome back").
      `Chart.block(s,t,true,shareId)` draws a share price with the same chart.
- [x] Batch 4, Daily goals (17 Dec 2026): js/goals.js (rules) + js/screens/goals.js (the card,
      used by the Business tab and the Stars screen), numbers in data.js → goals. Saved in
      `s.goals` `{list: [{id, need, have, paid}], until, swapped, bonus, last}`; size = place in
      the list. 75 Stars a day.
      - Rules call `Economy.did(s, what, n, at)` when the player does something; goals listen.
        One-off sales are counted in `earnLump` as `'sale:' + type`. **A new business should
        call `did` and get an entry in `KINDS` (goals.js) and `WORDS` (screens/goals.js).**
      - `need(s, t, left)` returns 0 when a goal can't be done today.
      - Income counts up to midnight without making midnight an event, so tax stays the same.
      - `Goals.update` (once a second + on return) pays first, then brings new goals.
- [x] Batches 5, 6, 7 (17 Dec 2026): Mining, Power company, merger perks, Chip maker, AI lab.
      - Rules in biz/mining.js, power.js, chips.js, ailab.js, screens of the same names,
        numbers in data.js.
      - `Economy.mix(a, b, …)` = a random-looking number from whole numbers, always the same.
        Use it for anything that can be worked out again (wind, chip prices, ride-hail clues).
      - Power uses the phone's own clock: every full hour is an event. Fast-forward doesn't
        change the clock's hour, so it jumps ahead but the hour on screen stays the same.
      - Perks: `s.perks` `{mergerType: time}`, numbers in data.js → perks, read with
        `Economy.perk(s, 'space').flights || 1`. **A new merger needs an entry in `perks`**
        (its Mergers card shows it). `perkIncome(s,c)` and `taxPerk(s)` are applied in the core.
        Fleet prices and life need the save: `F.priceOf(s, m)`, `F.lifeHours(type, m, s)`.
        `Save.migrate` fills in perks for older saves (`Economy.perksFromHistory`).
      - New requirement kinds: `grid` (MW) and `node` (research step).
      - Company screens now get the screen's `p` as 4th argument of `render` and `live`
        (the AI lab slider lives in `p.split`).
- [x] Batch 8, Managers (17 Dec 2026): js/managers.js (rules) + js/screens/managers.js (button on
      every company, sheet, Managers page, "Welcome back" lines), numbers in data.js → managers.
      Saved in `c.manager` (missing = never hired; `on` = working now) and `s.keepCash`.
      - `Economy.advance` calls `Managers.work` after every event, and `Managers.nextEvent`
        stops the clock for tax, dealership rounds and "there should be enough cash now".
      - The share comes off in `credit` and `netIncomePerHr`; `incomePerHr`, tax and `earned`
        stay on the full income.
      - **A new business needs a job in `JOBS` (managers.js) and words in `WORDS`/`DID`
        (screens/managers.js)**, or its manager only pays tax. Mark messages a manager makes
        pointless with `job: 'routine'` or `'big'` in applyEvents.
      - Manager work is muted in `Economy.did`, so it never counts towards goals.
      - Growing (17 Dec 2026): the manager's `expand` switch now also covers IT desks (when every
        desk is taken), dealership showroom/bay (when full), mining crews (all busy), chip lines and
        AI data centres. Rules in `GROW` (managers.js), run after all routine and big jobs; words in
        `WORDS[mech].grow` and `DID`. The "ready" messages for these are `job: 'big'`.
      Next: batches 9 to 14 are on hold until Tushar has reviewed them; see docs/HANDOVER.md.

Dec 2026 change batch (Tushar), done:
- Bottom tabs: Investing, Business, Items, Profile. Crypto removed entirely:
  Investing = shares + real estate. Items gets Residences (vanity, no income).
- Expansions take time: fleet places (`expandUntil/expandAdd`), IT desks
  (`deskUntil/deskAdd`), dealership bays/showroom.
- Construction: pin favourite buildings (`pins`), "Build ×n" for pinned
  ones (`plan`/`buildMany`); auto-buying materials shows its 7% fee.
- IT rework: no job seekers. Hire by interviews (fee per hire) or advanced
  hiring (min skill / max wage; costs interview ×4 ÷ √chance). Bulk fire by
  "skill below" or "wage above". Projects need fixed skill per area; extra
  people don't speed them up, only developer seniority does (junior 0.6×,
  middle 1×, senior 1.6×). Teams are picked automatically with least wasted
  skill (`pickFrom`). Pin projects + "Start ×n".
- Stars (premium currency, `s.stars`): milestone ladders in data.js
  (`stars.milestones`, measured in economy.js `MEASURES`, paid once each,
  kept in `s.milestones`). Spend on "Finish now" (1 Star / 10 min; each
  mechanic lists `timers(c,t)` → `{key,label,endsAt,set}`) or boosts
  (`s.boosts` `{uid (0 = all), pct, endsAt}`; company boosts bigger/longer,
  all-business smaller/shorter; they add up). Boosts apply in `advance` and
  `earnLump`; `E.incomePerHr(c,t,s)` includes them when given `s`. Dev game
  gets 100K Stars and no milestones. Screen: js/screens/stars.js.

Open questions for Tushar (defaults chosen, easy to change):
- v1 save: v2 starts fresh; the v1 save is left untouched in localStorage.
- Number format: a setting (Short $4.1M default / Full / Full Indian).
- Ads replacement (free cooldown boost) not built yet.

## Decisions (v2)
- Dark first, themes via `<html data-theme>`; flat line icons, no emoji.
- Real car/truck names; photos loaded at runtime from Wikipedia's REST API
  (`page/summary/<title>` → thumbnail). Wikimedia only serves standard thumb
  widths (330, 500, 960…): we ask for 500px and fall back to the given size.
- Tax: each company owes a % of what it earns (4%…16% by its own hourly
  income). Unpaid tax for 72h → that company stops earning until paid. Safety
  net: if everything is frozen and you can't afford any bill, paying settles it
  with whatever cash you have (Economy.canSettle).
- No tapping, no ads, no accounts, no server. Saved in localStorage.
- Hosting: GitHub Pages (Dec 2026). Public repo github.com/Starman208/trillionaire
  (branch main, root folder; `.nojekyll` serves files as they are). Live at
  https://starman208.github.io/trillionaire/ . Publish: `zsh tools/publish.sh "message"`
  (commit + push). gh CLI is at ~/.local/bin/gh (not on PATH). `.gitignore` keeps
  `Reference Images/` and the PDF off GitHub (they're from another game).
  Commits use the GitHub no-reply email.
- Income numbers were raised vs the PDF (shops ×3, fleets/factories ×2)
  because there's no tap income. Pacing robot in tools/test.js: $100K ≈ 5.5h,
  $1M ≈ 13h, $10M ≈ 28.5h (checks in every 30 min, sleeps 8h). Rebalance in step 10.
- Price ladder (Tushar, Dec 2026): each business type costs ~3× the one
  before: Shop $4.9K, Taxi $20K, Shipping $60K, Factory $200K (large $1.5M),
  Construction $600K, Dealership $1.5M, IT $5M, Bank $20M (PDF said $10M),
  Oil & Gas $64M, Mining $160M, Power $1B, Chip maker $6B, Airline $13B. Factory income/upgrades were raised ×3 with
  its ×8 price.

## How the code fits together
- **Rules (no screen code):** `js/economy.js` is the core (state, slots,
  time passing, tax, net worth, badges). Each business *mechanic* is its own
  file in `js/biz/` and plugs in with `Economy.register(name, {create,
  incomePerHr, nextEvent, applyEvents, value, ...helpers})`. Data lives in
  `js/data.js` (`businessTypes[].mechanic` says which rule file runs a type;
  `'soon'` = greyed out). To add a business: write `js/biz/<mech>.js`, its
  screen in `js/screens/<mech>.js` (`CompanyScreens.<mech> = {render, live,
  actions}`), add both to index.html and sw.js, set its mechanic in data.js.
- `Economy.advance(state, now)` walks from event to event (upgrade done,
  vehicle worn out, tax deadline) so long offline gaps are exact.
- Businesses that earn by selling (Construction, Dealership) call
  `Economy.earnLump` / the `earn()` callback in applyEvents: tax is the
  mechanic's `lumpTaxRate`, and money earned while the company is frozen
  is kept in `c.held` and paid out when its tax is paid.
- Screen files can add `status(c,t)` (line under the name in lists),
  `rowRight(c,t)` (right side instead of income/hr) and `rowLive`.
  `View.hero(c, sub, t, big)` takes a custom big number. `View.qtySheet`
  is the shared "how many?" buying sheet.
- Running costs: a mechanic can define `costPerHr(c,t)` (IT wages).
  `advance` pays them from cash; if they'd take cash below $0 that moment
  is an event, cash stops at $0 and the mechanic's `stopWork(c,t)` runs
  (IT: staff stop, projects pause until "Pay staff & resume").
- Number pickers: `View.numPicker(key, {label, value, min, max, step,
  chips, maxChip, prefix})` = type-in box + slider + quick chips, value in
  the screen's (or sheet's) `p[key]`. ui.js handles input/change events:
  while dragging only data-live text updates; on release it re-renders.
  Long ranges (>200 steps) use a log slider. Used by IT hiring and drilling.
- Airline photos: where an airport's Wikipedia lead image is just a logo,
  data.js uses the city's article instead.
- Growing income: a mechanic can define `incomeBetween(c,t0,t1)` for the
  exact amount over a stretch (Bank: the vault fills in a straight line;
  `nextEvent` stops at the moment it's full, so the average is exact).
- Dealership randomness uses a seeded generator stored in the save
  (`c.seed`), so the same save always shows the same offers. Asking price
  is below the car's worst-case value, so a car can't lose money; the
  test checks 40 cars each make a profit.
- Fleets store vehicles as batches `{model, n, boughtAt, endsAt}`; worn-out
  batches keep their places until replaced or scrapped.
- **Screens:** `js/ui.js` = machinery (screen stacks per tab, sheets, toasts,
  delegated `data-act` taps). Screens rebuild HTML only after a tap;
  `live()` values update `data-live` / `data-w` / `data-dis` / `data-show`
  elements 5×/sec (never rebuild buttons on a timer: iOS loses taps).
  `js/screens/common.js` has shared pieces (`View`).
- `js/main.js` = save/load, welcome-back sheet, game clock, service worker.
- `sw.js` = offline cache. **Bump `CACHE` (trillionaire-v2-N) whenever files
  change.** Wikimedia photos go to a separate cache kept across versions.

## Testing
- Payback per business: `jsc tools/balance.js` (same jsc path as below).
- Rules + pacing: `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/test.js`
  (macOS's built-in JS engine; there's no Node on this Mac). Run after
  changing numbers in data.js; update expected numbers in the test if needed.
- In the browser: the preview tool can't read the Desktop folder, so start
  `python3 -m http.server 8642 --bind 127.0.0.1` from Bash (background) and
  open http://127.0.0.1:8642/ at mobile size. To fake time passing, override
  `Date.now` in the console and dispatch a `visibilitychange` event.

## Developer mode (Profile → Settings → Developer mode)
A separate test game: $1 quadrillion, all slots unlocked, buttons to refill
cash and fast-forward 1h/24h/72h, a DEV pill in the top bar. It has its own
save (`trillionaire-save-dev`); the on/off flag is `trillionaire-dev-on`.
`Save.write` picks the slot from `state.dev`, and `Main.replaceState` sets
`state.dev` from the flag, so the test game can never overwrite the real one.
No badges are awarded in dev mode. Fast-forward uses `Economy.shiftTime`,
which moves every time field in the save back: **when a new mechanic adds a
time field, add it to shiftTime** (and to the test in tools/test.js).

## Save format
localStorage key `trillionaire-save-v2` (v1 used `-v1`, left untouched;
developer mode uses `trillionaire-save-dev`).
State has `version: 2`; `Save.migrate` fills in missing fields from
`Economy.newGame`, so adding a new field with a default needs no extra code.
Changing the meaning of an existing field needs a real migration in main.js.
Backup codes = base64 of the JSON state. Photo look-ups are cached under
`trillionaire-media-v2`.
