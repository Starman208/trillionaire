# Handover: start here in a new session

Written 17 Dec 2026, after batch 8 went live. Update it when a batch ships.

- `CLAUDE.md` (loaded automatically) = how the code works.
- `docs/SPEC.md` = what to build. The section that matters now is **Build order**,
  near the end.
- This file = where we are, how Tushar likes to work, and traps already found.

## Where we are

| | |
|---|---|
| Live version | Cache `trillionaire-v2-22` (batch 8: Managers, and smoother swiping) |
| Not published yet | Nothing |
| Half-built code | None |
| Tests | All passing |
| Next | **Nothing until Tushar has reviewed batches 9 to 14.** He paused the updates after batch 8 |

Done from the expansion plan: Level skip, Ride-hailing app, Car maker, batch 1 (swiping,
repeat IT projects, to-do list, replace all worn-out vehicles), batches 2 to 8.

Swiping: Tushar tried it on the iPhone; it worked but wiggled when the finger paused. Fixed on
17 Dec 2026 (the glide from the previous swipe was never switched off). How the fix feels on the
iPhone still has to be confirmed by him. The numbers to change are in `js/ui.js`: `EDGE` (28px,
the left edge for going back), `SLACK` (1.5px a resting finger may tremble), and in `swipeEnd`
the distance (28% of the width) and flick speed (0.4 px/ms).

Still open from batch 2: sliding along the chart was only tested with a mouse and simulated
touches, and filling in an older save only with an invented one.

## How Tushar likes to work

1. **One batch at a time.** Don't start the next one unasked.
2. **Suggest the details and wait for an OK** before writing code: what it does, where it
   goes, the numbers, and what happens to the existing save.
3. Build it, run the tests, then check it in the browser at iPhone size.
4. **Publish only when Tushar says so**, each time. Nothing goes live before that.
5. Explain in plain language, and keep code comments in the same "learning mode" style.
   Point to one small thing in the code worth reading.
6. Say clearly what wasn't tested. The save on the iPhone can't be tested from here.
7. Before suggesting a feature, check the game doesn't already have it.

## Testing

Rules and pacing:

```bash
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/test.js
```

It should end with "All checks passed". The pacing robot currently says $100K in 5.5h, $1M in
13.0h and $10M in 30.5h; those shouldn't move unless the balance was meant to change.

In the browser (the steps are in CLAUDE.md → Testing):
- Use a **new port** each session (8652 was the last one). A fresh port means a fresh save and
  no old cached files.
- After editing a file, refresh the browser's copy with
  `await fetch('js/…', { cache: 'reload' })`, then reload the page.
- `UI.state()` gives the live save, so a test game can be set up from the console. To skip
  time: `Economy.shiftTime(s, hours * 3.6e6)`, then `Economy.advance(s, Date.now())`.
- "An unknown error occurred when fetching the script" appears on every load in the built-in
  browser, with older versions too. It isn't from our code.
- Check the light theme as well, and that nothing is wider than 375px.
- Offline mode has not been tested in this browser.

## Publishing (only after Tushar says so)

```bash
zsh tools/publish.sh "what changed"
```

Then wait a minute or two and check that the live `sw.js` shows the new `CACHE` number and
that the changed files match the local ones. The script uploads **every** changed file to a
public repository, so look at `git status` first.

After publishing: tick the batch off in SPEC.md, add what the next session needs to CLAUDE.md,
and update "Where we are" above.

## Batch 9 and later (on hold)

Tushar wants to review these first: see SPEC.md → Build order. Reminders for later batches:
- Every merger must clearly earn more than what it uses up: check with `tools/balance.js`.
- A new business that can sit idle should get an entry in `js/todo.js`, and a daily goal
  (CLAUDE.md → Batch 4 says how).
- A new business needs a manager's job and its words (CLAUDE.md → Batch 8).
- Every new merger needs a perk in data.js → perks (agree it with Tushar first).
- Still open from batches 5 to 7: merger perks for an older save were only tested with invented
  saves, and the AI lab's slider only with simulated touches.
