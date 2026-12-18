# Trillionaire: notes for Claude Code

A business-empire idle game for iPhone, built as a web app (PWA) and played from the Home
Screen. Owner: Tushar. He is learning to code, so explain changes in plain language and keep
code comments in the same "learning mode" style (short is fine).

## Docs: what to read
- **This file** (loaded automatically): how Tushar works, where we are, how the code fits.
- **`docs/SPEC.md`**: Tushar's decisions (don't change without asking) and the work still
  to come. Read the part about the current batch.
- `docs/RECIPE.md`: the exact code shapes for adding a business. Read it in build sessions.
- `docs/spec-done.md`: finished features in detail, plus technical notes per feature.
  **Don't read it whole**: search it for the feature you're touching.
- `docs/MOCKUPS.md`: what each screenshot in `Reference Images/` shows. Only for new screens.
- v1 code is kept in `archive/v1/`; ignore it.

## Where we are (update when a batch ships)

| | |
|---|---|
| Live version | Cache `trillionaire-v2-26` (batch 11: World events) |
| Not published yet | Nothing |
| Half-built code | None |
| Tests | All passing |
| Next | Nothing agreed. Batches 12 to 15 stay on hold until Tushar has reviewed them |

Not yet confirmed or tested:
- Swiping: the fix for the wiggle when a finger pauses (17 Dec) still has to be tried on the
  iPhone by Tushar. Numbers to tweak are in `js/ui.js`: `EDGE` (28px, left edge for going
  back), `SLACK` (1.5px), and in `swipeEnd` the distance (28% of the width) and flick speed
  (0.4 px/ms).
- Sliding along the net worth chart and the AI lab slider were only tested with a mouse and
  simulated touches. Filling in an older save (story, merger perks) only with invented saves.
- Offline mode has not been tested in the built-in browser.
- Batch 9's skip time, Empire boost and "Paid back" were tested with invented saves only, not
  on Tushar's real save.
- Batch 10 (Farm, Food giant): tapped through in the browser at iPhone size with an invented
  save; typing a brand name not tried with the iPhone keyboard.

- Batch 11 (World events): banner and history line checked in the browser at iPhone size with
  an invented save; the heads-up wording and timing not seen over real days.

Open questions for Tushar (defaults chosen, easy to change): v2 started fresh (the v1 save is
left untouched in localStorage); number format is a setting (Short $4.1M default / Full /
Full Indian); the ads replacement (free cooldown boost) isn't built.

## How Tushar likes to work
Two kinds of session, so he sends as few messages as possible:

**Planning session** (the only place his answers are needed)
- Suggest the details of one or more batches and wait for his OK: what it does, where it
  goes, the numbers, and what happens to the existing save. Before suggesting a feature,
  check the game doesn't already have it.
- Ask everything at once, not one question per message.
- Write the agreed details into SPEC.md. Don't build in this session.

**Build session** ("build batch N": details already agreed in SPEC.md)
Do all of this **without asking**, then report once:
1. Build it, following the checklist below.
2. Run the tests and `tools/balance.js`; check it in the browser at iPhone size. Fix what
   you find.
3. Update the docs: tick the batch in SPEC.md, move its details to spec-done.md (Part B),
   add technical notes there (Part C) and only lasting rules here, update "Where we are".
   Don't read spec-done.md to do this: insert the Part B section right after the
   `# Part B` line (find it with `grep -n`) and add Part C notes at the end of the file.
4. Bump `CACHE` in `sw.js`, look at `git status` (nothing private or unrelated), then
   publish (see Publishing). Check the live `sw.js` shows the new `CACHE`.
5. Final report, in plain language: what was built, what to try on the iPhone, what wasn't
   tested (the save on the iPhone can't be tested from here), and one small thing in the
   code worth reading.

Only stop mid-build if something would change what was agreed: a number that doesn't
balance, or a choice the details didn't cover. Then ask, and wait. Don't publish if tests
fail. Never start the next batch unasked.

**Saving tokens** (a build should cost well under 10% of Tushar's 5-hour limit). Every file
read stays in the conversation and is paid for again on every later step, so:
- For a new business, read **`docs/RECIPE.md`** (exact code shapes for every checklist line)
  instead of reading an existing business. If you still need an example, `grep -n` the Farm
  files and read only that part.
- Never read `js/data.js`, `tools/test.js`, `js/economy.js` or `docs/spec-done.md` whole:
  `grep -n` for the spot, then `sed -n 'a,bp'` just those lines. Same for any file >10KB.
- Make edits from what you already know. Don't read a file back after editing it.
- Tests are quiet (only failures print). Don't add `-v` unless a check fails and you need it.
- Browser: one `get_page_text` per new screen, `read_console_messages` with `onlyErrors`,
  and one screenshot at the end. No `read_page` on whole screens, no screenshot per step.
- Don't use subagents for a build: each one starts from nothing and reads everything again.

## Checklist: adding a business or merger
A new business type touches more than its own files. Go through every line. **The exact
code for each line is in `docs/RECIPE.md`**; keep it up to date if a pattern changes.
- [ ] `js/biz/<mech>.js` (rules, `Economy.register`) and `js/screens/<mech>.js`
      (`CompanyScreens.<mech> = {render, live, actions}`); add both to `index.html` and `sw.js`.
- [ ] `js/data.js`: the type in `businessTypes` with its `mechanic` (merger: `merger: true`),
      and its numbers in their own section.
- [ ] Every new time field goes in `Economy.shiftTime` and its test in `tools/test.js`.
- [ ] Timers that can be finished with Stars: `timers(c,t)` → `{key,label,endsAt,set}`.
- [ ] If it can sit idle: an entry in `js/todo.js`, worded in business.js → `todoText`.
- [ ] Daily goals: call `Economy.did(s, what, n, at)`; add to `KINDS` (goals.js) and `WORDS`
      (screens/goals.js). One-off sales are counted as `'sale:' + type` already.
- [ ] Managers: a job in `JOBS` (and `GROW` if it can expand) in managers.js, words in
      `WORDS`/`DID` in screens/managers.js. Mark pointless messages `job: 'routine'`/`'big'`.
- [ ] Company history: a new kind of entry needs a line in `ROWS` and `FILTERS`
      (screens/story.js); log with `Economy.note(s, at, {k, …})`.
- [ ] Merger: a perk in data.js → `perks` (agree it with Tushar); a new requirement kind
      needs code in biz/mergers.js. It must clearly earn more than what it uses up: check
      with `tools/balance.js`.
- [ ] Anything that uses sideways drags: list it in ui.js `usesSideways`.
- [ ] Bump `CACHE` in `sw.js`. Run the tests.

## How the code fits together
- **Rules (no screen code):** `js/economy.js` is the core (state, slots, time passing, tax,
  net worth, badges). Each mechanic is a file in `js/biz/` and plugs in with
  `Economy.register(name, {create, incomePerHr, nextEvent, applyEvents, value, ...})`.
  Numbers live in `js/data.js` (`businessTypes[].mechanic`; `'soon'` = greyed out).
- `Economy.advance(state, now)` walks from event to event (upgrade done, vehicle worn out,
  tax deadline), so long offline gaps are exact. Optional mechanic hooks:
  `incomeBetween(c,t0,t1)` for income that grows (stop at each bend in `nextEvent`);
  `costPerHr(c,t)` + `stopWork(c,t)` for running costs (cash stops at $0, work pauses).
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
- Boosts (`s.boosts`) apply in `advance` and `earnLump`; `E.incomePerHr(c,t,s)` includes them
  when given `s`. `uid` 0 = every company, -1 = Empire boost (also rent and dividends).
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
- `js/main.js` = save/load, welcome-back sheet, game clock, service worker.
- `sw.js` = offline cache. **Bump `CACHE` (trillionaire-v2-N) whenever files change.**
  Wikimedia photos use a separate cache kept across versions.

## Lasting decisions (more in SPEC.md)
- Tax: each company owes 4%…16% of what it earns (by its own hourly income). Unpaid for 72h →
  it stops earning until paid. Safety net: `Economy.canSettle`.
- Photos come from Wikipedia's REST API at runtime (`page/summary/<title>`, 500px thumbs).
  Where an airport's lead image is a logo, data.js uses the city's article.
- Price ladder (~3× each): Shop $4.9K, Taxi $20K, Shipping $60K, Factory $200K (large $1.5M),
  Farm $350K, Construction $600K, Dealership $1.5M, IT $5M, Bank $20M, Oil & Gas $64M, Mining $160M,
  Power $1B, Chip maker $6B, Airline $13B. Tushar likes the pacing: don't rebalance existing
  businesses to make room.

## Testing
- Rules + pacing (no Node on this Mac; use macOS's built-in engine):
  `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/test.js`
  It prints only failures and ends with "All checks passed (N)" (add `-- -v` to list every check). Pacing robot: $100K in 5.5h, $1M in 13.0h, $10M in
  30.5h; these shouldn't move unless the balance was meant to change.
- Payback per business: same `jsc` with `tools/balance.js`.
- Browser: the preview tool can't read the Desktop folder, so run
  `python3 -m http.server <port> --bind 127.0.0.1` from Bash (background) and open it at
  mobile size. **Use a new port each session** (last used: 8656) for a fresh save and no old
  cached files. After editing a file: `await fetch('js/…', { cache: 'reload' })`, then reload.
- `UI.state()` gives the live save. Skip time: `Economy.shiftTime(s, hours * 3.6e6)`, then
  `Economy.advance(s, Date.now())`.
- "An unknown error occurred when fetching the script" shows on every load in the built-in
  browser; it isn't from our code.
- Check the light theme too, and that nothing is wider than 375px.

## Publishing (automatic at the end of every build session; Tushar agreed 18 Dec 2026)
`zsh tools/publish.sh "what changed"` commits and pushes **every** changed file to the public
repo github.com/Starman208/trillionaire (GitHub Pages, branch main; live at
https://starman208.github.io/trillionaire/), so look at `git status` first. Only publish when
all tests pass. Wait a minute or two, then check the live `sw.js` shows the new `CACHE`
number. gh CLI: `~/.local/bin/gh`. `.gitignore` keeps `Reference Images/` and the PDF off
GitHub. Commits use the GitHub no-reply email.

## Developer mode (Profile → Settings → Developer mode)
A separate test game ($1 quadrillion, all slots, 100K Stars, refill cash, fast-forward
1h/24h/72h, DEV pill). Own save `trillionaire-save-dev`; flag `trillionaire-dev-on`.
`Save.write` picks the slot from `state.dev`, so it can never overwrite the real game. No
badges, milestones or goal Stars in dev mode. Fast-forward uses `Economy.shiftTime`.

## Save format
localStorage key `trillionaire-save-v2` (v1's `-v1` left untouched). `Save.migrate` fills in
missing fields from `Economy.newGame`, so a new field with a default needs no extra code.
Changing the meaning of an existing field needs a real migration in main.js. Backup codes =
base64 of the JSON state. Photo look-ups are cached under `trillionaire-media-v2`.
