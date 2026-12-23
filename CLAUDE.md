# Trillionaire: notes for Claude Code

A business-empire idle game for iPhone, built as a web app (PWA) and played from the Home
Screen. Owner: Tushar. He is learning to code, so explain changes in plain language and keep
code comments in the same "learning mode" style (short is fine).

## Docs: what to read
- **This file** (loaded automatically on every turn, so keep it short): how Tushar works and where we are.
- `docs/CODE-MAP.md`: checklist for new businesses and how the code fits together. Build sessions.
- `docs/STATUS.md`: what isn't tested yet, open questions. Only when asked.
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
| Live version | v3.6.1, cache `trillionaire-v3-8` (batch 39: Faster IT company, plus two small fixes) |
| Not published yet | Nothing |
| Half-built code | None |
| Tests | All passing |
| Next | Nothing agreed yet: plan the next batch first. Mars colony is parked. Numbers = build order; "build the next batch" = the lowest one that is ready (SPEC.md → "What's next") |

Not yet confirmed / open questions: see `docs/STATUS.md` (read it only if asked about status).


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
1. Build it, following the checklist in `docs/CODE-MAP.md`.
2. Run the tests and `tools/balance.js`. Fix what you find. Only open the browser when the
   change is something you can see (a new screen or layout); no screenshots.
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
- New features get their own files: numbers in `js/data/<id>.js`, tests in `tools/tests/<id>.js`
  (shapes in RECIPE.md). Don't grow `js/data.js` or `tools/test.js`; leave the old parts there.
- Make edits from what you already know. Don't read a file back after editing it.
- Tests are quiet (only failures print). Don't add `-v` unless a check fails and you need it.
- Browser (only for visible changes): one `get_page_text` per new screen and
  `read_console_messages` with `onlyErrors`. **No screenshots** (Tushar doesn't use them and
  they cost a lot), no `read_page` on whole screens.
- Don't use subagents for a build: each one starts from nothing and reads everything again.

## Code map and checklist
In `docs/CODE-MAP.md`: the checklist for adding a business or merger, and how the rules, screens
and boosts fit together. Read it when building or changing rules; skip it for small fixes.


## Lasting decisions (more in SPEC.md)
- Stars a day (batch 26): check-in streak 20→50, daily goals 200 (250 a day together), weekly challenge 150, world
  event goal 40, endless milestones. None of it pays in dev mode.
- At most 3 boosts on one company at a time; all-business and Empire boosts have no limit.
- Every new core business must be an ingredient of a merger.
- Managers must usually do a real job, not just pay tax (SPEC.md → "Rule for managers").
- Tax: each company owes 4%…16% of what it earns (by its own hourly income). Unpaid for 72h →
  it stops earning until paid. Safety net: `Economy.canSettle`.
- Takeovers (batch 27): sellers are made-up people, never real billionaires. A bought company's
  strength is lost in a merger.
- Two paths (batch 32): free, permanent, never for merged companies. A new core business needs a line in
  `js/paths.js` → `FULL` (what "fully built" means).
- Big orders and the weekly rival (batch 33) pay cash, never Stars. Losing or ignoring them costs nothing.
- Expansion levels (batches 36, 38): fixed income by size group (5 groups), one company per type, never for the later mergers, never lost in a merger.
- IT executives (batch 39): belong to the player, work for every IT company, never lost in a merger, no salary.
- Themes (batch 37): all free; income green, warnings amber, overdue red in every theme; text at least 4.5:1 contrast.
- Board of directors (batch 34): not a boost. Upgrade prices go through `E.up(c, price)` (CODE-MAP.md).
- Photos come from Wikipedia's REST API at runtime (`page/summary/<title>`, 500px thumbs).
  Where an airport's lead image is a logo, data.js uses the city's article.
- Price ladder (~3× each): Shop $4.9K, Taxi $20K, Shipping $60K, Restaurant $110K, Factory $200K (large $1.5M),
  Farm $350K, Construction $600K, Dealership $1.5M, IT $5M, Theme park $10M, Bank $20M, Hospital group $35M, Oil & Gas $64M, Mining $160M, Insurance $250M,
  TV network $400M, Power $1B, Telecom $2.5B, Chip maker $6B, Airline $13B, Railway $35B. Tushar likes the pacing: don't rebalance existing
  businesses to make room.

## Testing
- Rules + pacing (no Node on this Mac; use macOS's built-in engine):
  `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/test.js`
  It prints only failures and ends with "All checks passed (N)" (add `-- -v` to list every check). Pacing robot: $100K in 5.5h, $1M in 13.0h, $10M in
  27.5h (was 30.5h before the 5 free slots); these shouldn't move unless the balance was meant to change.
- Payback per business: same `jsc` with `tools/balance.js`.
- Browser: the preview tool can't read the Desktop folder, so run
  `python3 -m http.server <port> --bind 127.0.0.1` from Bash (background) and open it at
  mobile size. **Use a new port each session** (last used: 8684) for a fresh save and no old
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
number. gh CLI: `~/.local/bin/gh`. `.gitignore` keeps `Reference Images/`, `Backups (iPhone)/` (private saves) and the PDF off
GitHub. Commits use the GitHub no-reply email.

## Developer mode (Profile → Settings → Developer mode)
A separate test game ($1 quadrillion, all slots, 100K Stars, refill cash, fast-forward
1h/24h/72h, DEV pill). Own save `trillionaire-save-dev`; flag `trillionaire-dev-on`.
`Save.write` picks the slot from `state.dev`, so it can never overwrite the real game. No
badges, milestones or goal Stars in dev mode. Fast-forward uses `Economy.shiftTime`.

## Save format
localStorage key `trillionaire-save-v2` (v1's `-v1` left untouched). `Save.migrate` fills in
missing fields from `Economy.newGame`, so a new field with a default needs no extra code.
Changing the meaning of an existing field needs a real migration in save.js. Backup codes =
base64 of the JSON state; backup files = the JSON itself. Daily copies and the last-backup time
have their own keys (top of save.js): never put them in the save. Photo look-ups are cached under `trillionaire-media-v2`.
