# Trillionaire v2: what to build

Only decisions and work still to come. Finished work is described in `docs/spec-done.md`
(search it for a feature's name when you need its details).

## Decisions from Tushar (do not change without asking)

| Topic | Decision |
|---|---|
| Platform | iPhone Home Screen web app (PWA), static files, no server, no accounts |
| Look | **Dark mode first**: black / dark-grey backgrounds; blue accent (like the mockups' blue) |
| Themes | Theme picker in Settings with several dark themes (e.g. OLED Black, Graphite, Midnight Blue, Forest, Plum) and three light ones (Light, plus Ivory and Blush in batch 37). All free. Implement with CSS variables on `<html data-theme="…">`, saved in the save file |
| Icons | Minimalist **flat 2D line/solid icons**, no 3D renders. Bundle an open-source SVG set locally (e.g. Tabler Icons or Lucide, MIT) so it works offline. Replace v1's emoji |
| Real media | **Real names and real photos** for cars (and trucks, planes, airports, paintings where it fits). See spec-done.md → "Real-world media" |
| Taxes | **Tax deadline is ON**: tax accrues per business; must be paid by hand at least every 72 h, or that income stops until paid. Show a Taxes screen like `8D0034C8`. Rates by hourly income like the PDF (4% … 16%). Add a clear warning/notification well before the deadline. Optional "auto-pay" upgrade can be considered later, ask first |
| Tapping | **No** tap-to-earn screen |
| Ads | **None.** Where the mockups use "watch ad" (income ×2, speed-ups), either drop the button or replace with a free cooldown-based boost |
| Offline | Money keeps accruing while the app is closed (subject to the tax rule) |
| Ending | None. Endless; luxury items / collections are the long tail |
| Scope this round | New look + **all** detailed businesses (early and late). **Investing tab (shares and real estate; crypto removed by Tushar, Dec 2026) is a later round**: show it as "Coming soon" |

(Scope row: done. Investing, i.e. shares + real estate, was built in Dec 2026.)

## Feature decisions (do not change without asking)
Lasting decisions about one feature each. Every batch adds its own here, one or two lines.
- Stars a day (batch 26): check-in streak 20→50, daily goals 200 (250 a day together), weekly challenge 150, world
  event goal 40, endless milestones. None of it pays in dev mode.
- Takeovers (batch 27): sellers are made-up people, never real billionaires. A bought company's
  strength is lost in a merger.
- Two paths (batch 32): free, permanent, never for merged companies. A new core business needs a line in
  `js/paths.js` → `FULL` (what "fully built" means).
- Big orders and the weekly rival (batch 33) pay cash, never Stars. Losing or ignoring them costs nothing.
- Expansion levels (batches 36, 38): fixed income by size group (5 groups), one company per type, never for the later mergers, never lost in a merger.
- IT executives (batch 39): belong to the player, work for every IT company, never lost in a merger, no salary.
- Themes (batch 37): all free; income green, warnings amber, overdue red in every theme; text at least 4.5:1 contrast.
- Rocket launches (batch 40): Space agency only. Launching is free, the forecast is always right, Stars can't speed one up, and a
  failure never costs a pad or a stage. The manager never books below an 80% chance; "Book launches" stays off for managers hired before it.
- Board of directors (batch 34): not a boost. Upgrade prices go through `E.up(c, price)` (CODE-MAP.md).
- Photos come from Wikipedia's REST API at runtime (`page/summary/<title>`, 500px thumbs).
  Where an airport's lead image is a logo, data.js uses the city's article.

## Expansion plan (Tushar, 16 Dec 2026)
The ideas, recipes and build order are agreed. Already built: Farm, Theme park, Hospital group, TV network, Telecom, Mining, Power company, Chip
maker, Food giant, Ride-hailing app, Car maker, AI lab, Pharma company, Media group (details in spec-done.md). Prices
and fees marked ~ are first guesses: tune them with `tools/balance.js`. Tushar likes
the current pacing, so don't rebalance existing businesses to make room.

### New core businesses
These fill the price gap between Oil & Gas ($64M) and Airline ($13B), plus one early one.

| Business | Price | Mechanic | Merges into |
|---|---|---|---|
| Farm | ~$350K | Plant crops with different growing times; store or sell as prices move | Food giant |
| Mining | ~$160M | Survey sites, choose where to dig, move on when a site runs out | Car maker |
| Theme park | ~$10M | Build rides on a limited plot, set the ticket price; rides lose novelty, so refresh them | Resort group |
| Hospital group | ~$35M | Open departments, share out doctors as demand shifts with the seasons | Pharma company |
| TV network | ~$400M | Fill morning, evening and night slots with shows; audiences differ by slot, shows go stale | Media group |
| Power company | ~$1B | Mix solar, wind, gas and nuclear to match demand through the day | AI lab |
| Telecom | ~$2.5B | Cover a map with towers; upgrade 4G → 5G → 6G | Media group |
| Chip maker | ~$6B | Choose which chips to make; improve the share that come out working | AI lab |

### New mergers

| Merger | Made from | Fee | Mechanic |
|---|---|---|---|
| Food giant | Farm + Large chain shop + Shipping | ~$60M | Create food brands, win supermarket shelf space |
| Ride-hailing app | Taxi (100 cars) + IT company | ~$150M | Launch city by city against a rival; promos win market share, which slips if ignored |
| Car maker | Large factory + Dealership + Shipping (+ Mining once it exists) | ~$600M | Design and name a car (body, engine, price); sales fade with age, so plan the next model |
| Pharma company | Hospital group + Large factory + Bank | ~$8B | Run several drugs through 3 trial phases; each can fail, a success pays for days |
| Media group | TV network + Telecom + IT | ~$20B | Bid for sports and film rights, sell subscriptions |
| Resort group | Theme park + Airline + Construction + a hotel owned in Real estate (checked only, you keep it) | ~$30B | Build resorts in real places; seasons follow the real calendar |
| AI lab | IT + Power company + Chip maker | ~$50B | Split computing power between earning now and training the next model |
| Mars colony | Space agency + AI lab | ~$5T | Balance power, water, food and people as the colony grows (endgame, after Holding) |

Still to decide when each is built: the exact level / size each ingredient needs.

**Dropped by Tushar (22 Dec 2026), don't suggest again:** Football club, Film studio (boring).
Suggested but not picked: Games studio, Cruise line.


### Rules for every merger
- It must earn clearly more than the companies it uses up.
- Bad luck can mean a smaller profit or a delay, never a wiped-out company.
- Check-ins about every 8 hours; nobody is punished for sleeping.
- Each should play differently: no more "start a stage, wait, repeat" programmes like
  Space agency and Holding.
- Each merger gets a small permanent perk (e.g. Car maker makes vehicles 10% cheaper): see
  spec-done.md → "Batches 5, 6 and 7 details" and data.js → perks.

### Build order (agreed with Tushar, 16 Dec 2026)
One batch at a time: agree the details, build, check the balance, then Tushar decides when
to publish.

Done: Level skip, Ride-hailing app, Car maker (16 Dec 2026); batches 1–8 (17 Dec 2026):
quicker check-ins, your story, Shares, daily goals, Mining + Power, merger perks,
Chip maker + AI lab, Managers; batch 9 (18 Dec 2026): Stars & polish; batch 10 (18 Dec 2026):
Farm and Food giant; batch 11 (19 Dec 2026): World events; batch 16 (20 Dec 2026): More Stars a day; batch 17 (20 Dec 2026): Food giant fixes; batch 18 (21 Dec 2026): Safer backups (v2.1); batch 19 (22 Dec 2026): Small changes.

- [x] 9. Stars & polish (built 18 Dec 2026; details in spec-done.md)
- [x] 10. Farm, Food giant (built 18 Dec 2026; details in spec-done.md)
- [x] 11. World events (built 19 Dec 2026; details in spec-done.md)

- [x] 16. More Stars a day (built 20 Dec 2026; details in spec-done.md)
- [x] 17. Food giant fixes: equal categories, discontinue a brand (built 20 Dec 2026; details in spec-done.md)
- [x] 18. Safer backups, v2.1 (built 21 Dec 2026; details in spec-done.md)

**What's next (agreed with Tushar, 22 Dec 2026).** Renumbered so the number is the build order:
always build the lowest unticked one that is ready. "Build the next batch" means that one.
Older notes may use the old numbers (12 to 15 and 20 to 23 meant other things).

- [x] 20. Names, phone calls, weekly report (built 22 Dec 2026; details in spec-done.md)
- [x] 21. Better managers (built 22 Dec 2026; details in spec-done.md)
- [x] 22. Theme park, Hospital group (built 22 Dec 2026; details in spec-done.md)
- [x] 23. TV network, Telecom (built 22 Dec 2026; details in spec-done.md)
- [x] 24. Pharma company, Media group (built 22 Dec 2026; details in spec-done.md)
- [x] 25. Headquarters, Charitable foundation (built 22 Dec 2026; details in spec-done.md)
- [x] 26. Resort group, 250 Stars a day, Oil & Gas in the Space agency, stronger boosts (built 22 Dec 2026; details in spec-done.md)
- [x] 27. Takeovers (built 22 Dec 2026; details in spec-done.md)
- [x] 28. Today tab; Empire boost moves to the Stars screen (built 22 Dec 2026; details in spec-done.md)
- [x] 29. Suppliers + Restaurant chain (built 22 Dec 2026; details in spec-done.md)
- [x] 30. Insurance company + Payments company (built 22 Dec 2026; details in spec-done.md)
- [x] 31. Railway + Delivery giant (built 22 Dec 2026; details in spec-done.md)
- [x] 32. Robot maker + Two paths (built 22 Dec 2026; details in spec-done.md)
- [x] 33. Big orders + A rival (built 22 Dec 2026; details in spec-done.md)
- [x] 34. Board of directors (built 22 Dec 2026; details in spec-done.md)
- [x] 35. Testing and polish, released as v3.0 (built 22 Dec 2026; details in spec-done.md)
- [x] 36. Expansion levels + smaller Holding, v3.3 (built 22 Dec 2026; details in spec-done.md)
- [x] 37. More themes: 8 new ones, 14 in all, v3.4 (built 22 Dec 2026; details in spec-done.md)
- [x] 38. Expansion by business size, v3.5 (built 22 Dec 2026; details in spec-done.md)
- [x] 39. Faster IT company: executives, bigger offices, one-tap teams, shorter big projects, v3.6 (built 23 Dec 2026; details in spec-done.md)
- [x] 40. Real rocket launches for the Space agency, v3.7 (built 25 Dec 2026; details in spec-done.md)
- [ ] 41. Faster check-ins: Next button, sorting My companies, v3.8 (agreed 24 Dec 2026; details below)
- [ ] 42. Super mergers: Online megastore, Robotaxi company, v3.9 (agreed 24 Dec 2026; details below)
- Mars colony: **parked**, no number, until the game reaches its endgame; don't suggest it before then

**Rule (Tushar, 22 Dec 2026):** every new core business must be an ingredient of a merger. Agree
which one in the batch's planning session.

### Rule for managers (Tushar, 22 Dec 2026)
A manager should usually do more than pay tax. Every new business or merger gets a real
manager job (its repeat check-in, also while the game is closed) for the usual 10%, plus
"off until switched on" switches for expensive steps. Doing it by hand 4 times a day should
still earn a little more. Agree the job in the batch's planning session.

### Ideas chosen (Tushar, 21 Dec 2026): noted only, details not agreed
Tushar picked these from a list of suggestions. The numbers are examples, not decisions.

**Requested by Tushar:** more cars, shorter "Earned by": built as batch 19.

**Picked from Claude's suggestions**
- Phone calls, weekly report, company names and logos: built as batch 20.
- Takeovers: built as batch 27.
- **Headquarters:** one building of your own in a real city. Add floors: legal (slightly lower
  tax), research (shorter timers), trophy lobby. Somewhere to spend spare cash.
- **Charitable foundation:** give money to hospitals, schools or a vaccine. Earns nothing; adds a
  "lives changed" score and entries in Company history.

**Liked by Tushar (24 Dec 2026), noted only, details not agreed**
- **Startups** (Investing): founders pitch, you read the clues and buy a small share; later sell, hold on or put in
  more. Most fail, a few become huge. You can only lose what you put in.
- **Empire map** (Profile): a world map that lights up with headquarters, properties, resorts and airports. Looks only;
  `View.dotMap` already draws a world map.
- **Real holidays** (Today): world events on real dates (New Year, Holi, Eid, Diwali, Christmas), each with a small bonus and
  a keepsake for that week, back the next year.
- **Challenge runs:** a separate short game with a twist ("$10M in 3 days without managers") while the main game keeps
  running; a win puts a trophy in it. Needs its own save, like developer mode.

Suggested but not picked: research tree, taking a company public, mega projects, auction house,
your own museum. Don't build these.

Changed by Tushar (19 Dec 2026): 8 free business slots (`freeSlots: 8`), because slots got too
expensive for expanding. The old paid prices now start at slot 9 ($25K) and run to slot 30,
which is the ceiling (was 25). Old saves just get 5 extra free slots.

Changed by Tushar (22 Dec 2026): smaller vaults for two mergers. Payments needs $20B in the vault (was $50B)
and Holding $200B (was $420B), so a bank at level 25 and 32 is enough (was 28 and 35). The bank itself is unchanged.

Changed by Tushar (22 Dec 2026, v3.2): cheaper slots from 15 on, because businesses never earned enough for the old
prices. Slot 15 $250M, 20 $6B, 25 $45B, 30 $250B, 36 $2T (was $400Qi); about $6.8T for all of 15 to 36. Slots 9 to 14
and the limit of 36 are unchanged. Slots bought at the old prices are paid back once (`slotRefund` in the save).

To explore later, not agreed: start again with a permanent income boost once everything is
built (after Mars colony).

Numbers marked ~ are first guesses: tune them with `tools/balance.js` so payback sits
next to the neighbouring businesses. Ask Tushar only if one can't balance.

### Batch 11 details: World events (agreed 18 Dec 2026)
- About every 3 days an event runs for 24 to 48 hours. Only bonuses, never penalties.
- 12-hour heads-up before it starts ("Travel boom starts tomorrow at 9:00").
- Picked only from events that help something you own (at the time it's chosen). Repeatable:
  chosen from the save's seed + time, so reloads and long offline gaps give the same events.
- Shown as a banner on the Today tab and a line in Company history (`Economy.note`).
  Counts like a boost: in `advance`, `earnLump` and `incomePerHr(c,t,s)`.
- Events:

  | Event | Bonus |
  |---|---|
  | Oil price spike | Oil & Gas +50% |
  | Travel boom | Airline +40%, Taxi and Ride-hailing +30% |
  | Housing boom | Building sales +25% |
  | Car craze | Dealership and Car maker +30% |
  | Tech rush | IT and Chip maker +40% |
  | Heatwave | Power +40% |
  | Gold rush | Mining +50% |
  | Fashion week | Clothing +40% |
  | Shopping season | Shops +40% |
  | Harvest festival | Farm +50% |
  | Dividend season | Dividends +50% |

### Batch 41 details: Faster check-ins, v3.8 (agreed with Tushar, 24 Dec 2026)
No prices, income or balance change.

**Next button (Today tab)**
- With 2 or more to-dos the To do card gets a button "Go through all 8". It opens the first one.
- A slim bar above the tabs then shows the next to-do and how many are left, with a Next button and a cross to stop.
- Next goes straight to the most urgent to-do that is still open. One you leave undone is skipped for this round
  only: it stays on the list.
- After the last one you're back on Today: "All done", or "2 left for later". Going back also ends the round.
- Phone calls, big orders and the newspaper aren't part of it: they are already on Today.

**My companies (Business tab)**
- Three pills above the list: **My order** (as now), **Income** (highest first) and **To do** (companies that need you
  first). The game remembers the choice.
- A small dot on every company with a to-do, in all three orders.
- The order is worked out when the screen opens, so rows never jump while you're tapping.

**Existing save:** one new setting, "My order" to start with, so the list looks the same as now.

**For the build:** `Todo.list` already gives the order. Where you are in the round is kept by the screen, never saved.

### Batch 42 details: Super mergers, v3.9 (agreed with Tushar, 24 Dec 2026)
Numbers come from a rough simulation: small changes are fine if `tools/balance.js` shows one is off.

**Rules for a super merger**
- Made from two **fully built** merged companies, plus a fee. Fully built means the same as for expansions: Clothing
  brand 10 collections launched, Food giant 6 regions and 6 brands, Ride-hailing app 12 cities, Car maker 6
  production lines.
- Both companies are used up, so a business slot comes free. Their perks stay for good, and either can be started
  again from scratch.
- **Expansions move into the new company** and keep paying there. Steps not bought yet can still be bought there, at the
  same price. A new company of the old type can't expand a second time (one per type, as now).
- Only these two. Pharma and everything later never merge again. Mars colony stays parked.
- No paths and no expansion steps of their own, like the other later mergers.
- Own section "Super mergers" under the 13 mergers. The confirm sheet lists what is used up and what is kept. New
  badge for the first one: "Merger of mergers".

**Online megastore** ($5B fee, starts at $600M/hr, up to ~$30B/hr)
- Made from the Clothing brand and the Food giant.
- 10 departments. Fashion and Groceries are open from the start. A department earns 20% more while you own a company
  that makes its products.

  | Department | Price | Opens in | Earns | Own products from |
  |---|---|---|---|---|
  | Fashion | open | | $200M/hr | (the Clothing brand you merged) |
  | Groceries | open | | $400M/hr | (the Food giant you merged) |
  | Home & garden | $3.5B | 4h | $250M/hr | Factory or Construction |
  | Fresh food | $7B | 5h | $410M/hr | Farm or Restaurant chain |
  | Health | $14B | 7h | $660M/hr | Hospital group or Pharma |
  | Jewellery | $28B | 9h | $1.1B/hr | Mining |
  | Films & music | $56B | 11h | $1.8B/hr | TV network or Media group |
  | Phones | $110B | 14h | $2.9B/hr | Telecom |
  | Computers | $225B | 18h | $4.7B/hr | Chip maker or AI lab |
  | Trips | $450B | 24h | $7.7B/hr | Airline or Resort group |

- Each department has a **wish list** that fills up in 24 hours while it's off the front page. On the front page people
  buy what's on their list: a full list means 3 times the sales for those 8 hours, then it starts at empty again.
- Front page: 1 spot, 2 from 4 departments, 3 from 7. It changes every 8 hours.
- Each time 2 departments are hot (wish lists sell 1.6 times as much) and 3 are quiet (half). You see this front page
  and the next two and can plan all three, so once a day is enough.
- Nothing planned: the old front page stays and every department sells as normal. Nothing is lost.
- Simulated: ~$31B/hr by hand, ~$37B owning all 8 suppliers, ~$27B with a manager after the fee, $20B if the front page
  is never used.
- Manager: plans every front page, hot departments first, then the fullest lists. Switch: opens departments.
- Perk: everything in the Items tab costs 10% less.

**Robotaxi company** ($15B fee, starts at $4B/hr, up to ~$90B/hr)
- Made from the Ride-hailing app and the Car maker. Starts with your own app, your own cars and human drivers
  ($4B/hr, for good). Then you go driverless in the same 12 cities.
- Buy the cars for a city, then test-drive there. After every 8-hour test you choose: **take the licence now, or drive on
  for a better grade**.

  | Grade | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | The city earns | 70% | 90% | 110% | 135% | 165% |
  | Chance to reach it | always | 95% | 85% | 72% | 58% |

- An incident (a scratched bumper, a confused traffic light: nobody is ever hurt) ends the test and costs two grades,
  never below 1. Easy streets add 10 points to every chance, busy streets take 10 off.
- A finished test waits for your answer. A licence lasts 10 days, then the city drops to grade 1, never to zero. You can
  test for the next one early: the old one counts until the new one starts.
- 3 test teams, one city each.

  | City | Streets | Cars | Earns at 100% | | City | Streets | Cars | Earns at 100% |
  |---|---|---|---|---|---|---|---|---|
  | Lisbon | easy | $7B | $700M/hr | | Los Angeles | easy | $97B | $4.6B/hr |
  | Istanbul | normal | $11B | $1B/hr | | Paris | normal | $150B | $6.2B/hr |
  | Jakarta | busy | $17B | $1.3B/hr | | London | busy | $233B | $8.5B/hr |
  | Mexico City | easy | $26B | $1.8B/hr | | Shanghai | easy | $361B | $11.6B/hr |
  | São Paulo | normal | $40B | $2.4B/hr | | Tokyo | normal | $560B | $15.9B/hr |
  | Mumbai | busy | $63B | $3.3B/hr | | New York | busy | $868B | $21.7B/hr |

- Driving software: 5 levels, 2 points on every chance each ($25B, $45B, $75B, $105B, $135B). Owning an AI lab adds 5.
- Simulated: ~$87B/hr by hand, ~$98B with the best software, ~$75B with a manager after the fee.
- Manager: tests again before a licence ends and always stops at grade 3. Switch: buys cars for new cities and software.
- Perk: companies on a big order are back after 3 hours instead of 6.

**Also:** Shopping season gives the megastore +30%, Travel boom the Robotaxi company +30%. Suppliers: a Farm can supply
the megastore; Power, Chip maker and Telecom can supply the Robotaxi company. To-dos: "Plan the front page", "A test
drive is finished: your call", "A licence ends within a day". Test drives can't be sped up with Stars.

**Existing save:** nothing changes until the player merges.

**For the build:** requirement kind `built` (uses `Expansion.needs` / `isFull`). In `Mergers.merge`, a super merger moves
the steps into the new company instead of calling `Expansion.keep`. Front pages and test results from `E.mix`.
