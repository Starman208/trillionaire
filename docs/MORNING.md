# Good morning

**Status: all 8 features are built.** Everything is on the branch `overnight-dec30`, committed and pushed. `main` and the
live game were not touched.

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
| Disasters and insurance | Fires, strikes, cyberattacks and storms cut one company's income for a while. Pay to fix it, wait, or insure it (None, Basic, Full). |
| Reputation | Customers, regulators and staff each have an opinion of you. Campaigns, charity and scandals move it. |
| Licences and lobbying | Bank, Telecom and Airline need a licence first. Parliament votes on sector taxes, and you can lobby. |
| Global expansion | Take a sector to ten countries, each with its own tax, tariff and currency. |

## Good to know
- **Checked with your real backups** of 21 and 22 December (read on this Mac only): they load, the bank keeps its licence, and 15 simulated days run
  without problems.
- **All 14 colour themes** were checked on the new pages for readable text, and nothing is wider than an iPhone screen.
- **Not tested:** a real iPhone, and how it feels over weeks of play.
- **Restoring a real save:** the first disaster, scandal or vote can come within a few days. Nothing happens in the first 24 hours.

## Go back to stable-before-dec30
`main` is still exactly that version, so this one command is enough. Nothing is deleted:

```bash
git switch main
```

## For the next session
Left from the overnight brief: more polish and balance rounds, and whatever Tushar wants changed. Publishing needs his OK, and before
that the beta names (`trillionaire-beta-` in js/save.js, js/media.js and sw.js) must go back to the real ones, with the version and cache number raised.
- A system is: its script tags in `index.html`, its files in `FILES` in `sw.js`, its data and rules in `tools/systems.js`, its test name in
  `SYSTEM_TESTS` (tools/test.js), a line in `tools/plays.js`, a tile and to-do words (`GroupView`), history rows in `js/screens/story.js`, new save fields
  in `Economy.newGame`, and its times moved in `shift`. The hooks are explained at "The big systems" in `js/economy.js`.
- Check with `jsc tools/test.js` and `jsc tools/pacing.js` (they can run at the same time). Never push to `main`; no `tools/publish.sh` on this branch.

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

## Disasters and insurance
31. **At most one new disaster a day, about one a month per company**, and none while you own fewer than 3 companies or in the first two days. They also happen while you're away.
32. **A disaster lowers one company's income for 16 to 36 hours.** You can pay to end it at once, or wait. The page shows what each costs, and the to-do list only asks when paying is cheaper.
33. **Cover: Basic takes 0.4% of a company's income, Full 1.2%.** Full costs a bit less than what a player who never looks would lose, and a bit more than what a careful one would. So it buys peace of mind, not profit.
34. **Owning an Insurance company makes cover 40% cheaper.**
35. **The dice are fixed per save**, so opening the game again never changes what happens.

## Reputation
36. **Three separate scores from 0 to 100, starting at a neutral 50.** Customers change income (up to 6% either way), regulators change tax (up to 10%), staff change how often strikes happen (up to 60%) and how long research takes (up to 20%).
37. **Every day each score moves 4% back to 50.** A campaign every two or three days is about the best value; one every day costs almost as much as it brings in.
38. **Campaigns cost 0.2 to 1 hour of your income** and give up to 8 points, less when a score is already high. One a day per group.
39. **A scandal every 5 to 9 days**, once you own 3 companies and have played 4 days. You have 24 hours: own up (costs money, 3 points), deny (free if believed, 18 points if caught) or say nothing (9 points). No answer counts as silence.
40. **Charity, strikes, late tax, missed loans and bankruptcies count too.** Charity gives at most 10 points a day.

## Licences and lobbying
41. **Three businesses need a licence: Bank, Telecom and Airline.** It costs 5% of the price once, takes 12 to 16 hours, and you keep it for good. Companies you already own keep theirs, takeovers bring their own, and mergers never need one.
42. **No luck involved in a licence.** Regulators decide the speed (up to 40% faster or slower) and refuse only when their score is under 25.
43. **Every 4 to 6 days parliament votes on 30% more or less tax for one sector you earn in**, for 8 days. The odds start at 50%; lobbying adds 20 or 35 points, and regulators up to 10 either way.
44. **Lobbying costs 0.5 or 1.2 hours of that sector's income.** The page shows what the law would cost or save you, because for a low-tax sector it often isn't worth it. The biggest campaign costs 2 points with customers.
45. **Licences and laws share one page, "Government".**

## Global expansion
46. **Ten countries, from Mexico ($100M) to Australia ($400B).** You take one sector you already own into each and grow it in five steps. No business slot needed, and no tax at home.
47. **Each country has its own tax, tariff and currency.** Tax is fixed. Tariffs change with a trade deal every 6 days and only hit goods (food & retail, industry, energy). Services pay none but earn 15% less.
48. **Building a plant ends the tariff for good.** It is a late choice: worth more the bigger you are there.
49. **Money comes home by itself, or waits until you like the rate.** Currencies swing 5% to 24% around normal and always come back, so waiting pays a little. The Emirates' currency never moves.
50. **A country pays itself back in 7 to 11 days.** My first version took 4 to 6 days, and on your December backup it made ten times your income in 20 days, so I slowed it down and lowered the prices of the later countries. Now it is about as good as shares, with room for more money.
51. **Leaving gives back half of what you put in.** Net worth counts all of it, as with companies.
