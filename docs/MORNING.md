# Good morning

**Status: paused after 4 of 8 features**, because you asked to pause and review. Everything is on the branch
`overnight-dec30`, committed and pushed. `main` and the live game were not touched.

## Play it on your Mac
From the project folder, with the branch `overnight-dec30` checked out:

```bash
python3 -m http.server 8700 --bind 127.0.0.1
```

Then open http://127.0.0.1:8700. It starts as a new game with its own save. To try it with your real game: in the
live game use Profile → Backup & restore to save a file, then restore that file here. To see everything quickly, switch on
Profile → Settings → Developer mode.

The new page is **Business → Run the group**.

## What is built
| Feature | What it does |
|---|---|
| Loans and credit rating | Borrow against a company, pay back daily. Rating 300 to 850 sets the limit and interest. Three missed payments in a row bankrupt the company. |
| Quarterly reports | Every 3 days: profit and loss, cash flow, balance sheet. Every 4th one adds a letter to shareholders. |
| Supply chains | 11 chains. Owning neighbours cuts the costs of both; a complete chain saves more. |
| Research | Seven sectors with six steps each, plus four for the whole group. |

## Not built yet, in this order
Disasters and insurance, Reputation, Licences and lobbying, Global expansion, then polish and balance rounds.

## Good to know
- **One research step does nothing yet.** The "safe" step in each sector (such as Cyber shield) promises fewer disasters, but
  disasters aren't built. Its price is still charged, and you need it for the steps after it.
- A few names in the code already point to later features (insurance share, licences, countries, reputation). They do nothing until those are built.
- Not tested: an iPhone, the light themes on the new pages, and your real save. Loading an older save is tested with made-up ones only.

## Go back to stable-before-dec30
`main` is still exactly that version, so this one command is enough. Nothing is deleted:

```bash
git switch main
```

## For the next session
Read this file, `docs/OVERNIGHT-DECISIONS.md`, the comment "The big systems" in `js/economy.js`, and one finished feature
(`js/data/research.js`, `js/systems/research.js`, `js/screens/systems/research.js`, `tools/tests/research.js`).
- A new system needs: its script tags in `index.html`, its files in `FILES` in `sw.js`, its data and rules in `tools/systems.js`,
  its test name in `SYSTEM_TESTS` (tools/test.js), a line in `tools/plays.js`, a tile and to-do words (`GroupView`), history rows
  in `js/screens/story.js`, new save fields in `Economy.newGame`, and its times moved in `shift`.
- Hooks waiting to be used: `slow` and `share` (disasters, insurance), `tax` (lobbying), `blocks` (licences), `Research.knows(s, type, 'safe')`,
  `Reputation.change(s, points, t)` (loans already call it if it exists), a portfolio with id `abroad` and `book(s, 'abroad', …)` (reports show it).
- Check with `jsc tools/test.js` and `jsc tools/pacing.js`. Never push to `main`; no `tools/publish.sh` on this branch.

## Decisions
Say "change 4 and 9" to have any of these done differently.
## Safety and set-up
1. **Nothing was uncommitted on main**, so the tag `stable-before-dec30` points at the live v3.11.
2. **The beta has its own saves, daily copies, photo look-ups and offline cache** (all start with `trillionaire-beta-`). It starts as a new game; bring your real game in with Backup & restore.
3. **The offline cache only cleans up names starting with `trillionaire-beta-`**, and only reads its own copy.
4. **All 8 features live on one new page, "Run the group"**, opened from the Business tab. Things that need you also show on Today. No new tab.
5. **The old checks run without the new systems; the new ones load after them** (like world events did). `tools/pacing.js` measures the pace with everything on.

## Loans and credit rating
6. **You borrow against one company, one loan each**, paid back in equal daily parts over 3, 7 or 14 days.
7. **Limit = the smaller of some hours of its income (2 to 24) and part of its worth (20% to 90%)**, depending on your rating. Interest is 2% to 16% a day. Keeps loans useful without skipping the early game ($1M in 12.5h instead of 13h).
8. **Rating runs 300 to 850 and starts at 620.** On time: up to +6. Paid off: up to +10. Missed: −55 and a 10% fee. Bankruptcy: −180. Tiny loans give fewer points, so you can't farm them.
9. **Borrowing over half of your limit lowers the rating for as long as it lasts** (up to 60 points).
10. **Three missed payments in a row bankrupt the company**: the bank sells it. Your last earning company is never taken; the debt is spread over 7 days at the worst rate.
11. **Payments are automatic by default**, so being away doesn't cost you a company as long as you have the cash.
12. **Closing or merging a company doesn't cancel its loan**: it becomes a group loan.
13. **Debt is taken off your net worth.**

## Quarterly reports
14. **A quarter is 3 real days, a year 12 days**, so you see a full year in under two weeks.
15. **Sales are worked out from what companies earn.** The game has always shown income after normal costs, so each kind of business got a realistic cost share (30% to 70%) and sales = earned ÷ (1 − cost share). Your income itself didn't change.
16. **Tax counts in the quarter it was earned in**, even if you pay later. The balance sheet shows tax owed as a debt (your net worth on Profile still doesn't, as before).
17. **"Bought and built" in the cash flow is everything not named elsewhere**, so it always adds up to your real cash.
18. **The last 12 quarters and 6 yearly letters are kept**, to keep the save small.
19. **No reward for good quarters**: reports are for insight. Stars stay with goals and milestones.

## Supply chains
20. **11 chains of 3 to 5 steps.** Buyers save 2% of their costs, sellers 1%, and everyone in a complete chain 2% more. Top limit: 10% of a company's costs, so at most about 23% more income (Airline and other high-cost businesses gain the most).
21. **It works by itself** for every company you own, and disappears when you close the neighbour.
22. **Merged companies can fill a step** (a Food giant counts where a Restaurant does), so merging doesn't break a chain.
23. **The older "supply another company" deals stay as they are** and come on top.
24. **Savings count in the weekly race and in the price of hiring directors**, because they are steady income.

## Research (R&D tree)
25. **Seven sectors with the same six-step tree, plus four steps for the whole group** (46 steps in all). A finished sector earns 19% more, has 4% lower costs and 6% cheaper upgrades.
26. **One lab at first; the group branch adds a second ($500M) and a third ($300B).**
27. **Prices run from $2M to $1.5T** ($5T for the last group step), so there is always a next step to save for. In the pacing check the first 26 hours are unchanged; after 96 hours you have less cash (about $1.7B instead of $2.4B) but 9% more income.
28. **Research is a cost, not something you own**, so your net worth drops by the price when you start.
29. **The Holding company is in no sector.** Otherwise one step would be worth far too much there. Only "The best minds" (+2%) counts for it.
30. **Research works on top of the headquarters' Research department**, which still shortens the time.
