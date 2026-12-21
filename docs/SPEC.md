# Trillionaire v2: what to build

Only decisions and work still to come. Finished work is described in `docs/spec-done.md`
(search it for a feature's name when you need its details).

## Decisions from Tushar (do not change without asking)

| Topic | Decision |
|---|---|
| Platform | iPhone Home Screen web app (PWA), static files, no server, no accounts |
| Look | **Dark mode first**: black / dark-grey backgrounds; blue accent (like the mockups' blue) |
| Themes | Theme picker in Settings with several dark themes (e.g. OLED Black, Graphite, Midnight Blue, Forest, Plum) and optionally one light theme. Implement with CSS variables on `<html data-theme="…">`, saved in the save file |
| Icons | Minimalist **flat 2D line/solid icons**, no 3D renders. Bundle an open-source SVG set locally (e.g. Tabler Icons or Lucide, MIT) so it works offline. Replace v1's emoji |
| Real media | **Real names and real photos** for cars (and trucks, planes, airports, paintings where it fits). See spec-done.md → "Real-world media" |
| Taxes | **Tax deadline is ON**: tax accrues per business; must be paid by hand at least every 72 h, or that income stops until paid. Show a Taxes screen like `8D0034C8`. Rates by hourly income like the PDF (4% … 16%). Add a clear warning/notification well before the deadline. Optional "auto-pay" upgrade can be considered later, ask first |
| Tapping | **No** tap-to-earn screen |
| Ads | **None.** Where the mockups use "watch ad" (income ×2, speed-ups), either drop the button or replace with a free cooldown-based boost |
| Offline | Money keeps accruing while the app is closed (subject to the tax rule) |
| Ending | None. Endless; luxury items / collections are the long tail |
| Scope this round | New look + **all** detailed businesses (early and late). **Investing tab (shares and real estate; crypto removed by Tushar, Dec 2026) is a later round**: show it as "Coming soon" |

(Scope row: done. Investing, i.e. shares + real estate, was built in Dec 2026.)

## Expansion plan (Tushar, 16 Dec 2026)
The ideas, recipes and build order are agreed. Already built: Farm, Mining, Power company, Chip
maker, Food giant, Ride-hailing app, Car maker, AI lab (details in spec-done.md). Prices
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
- [ ] 21. Better managers (**ready**, details below)
- [ ] 22. Theme park, Hospital group (**ready**, details below)
- [ ] 23. TV network, Telecom (needs planning)
- [ ] 24. Pharma company, Media group (needs planning)
- [ ] 25. Headquarters, Charitable foundation (needs planning)
- [ ] 26. Resort group (needs planning)
- [ ] 27. Takeovers (needs planning)
- Mars colony: **parked**, no number, until the game reaches its endgame; don't suggest it before then

### Rule for managers (Tushar, 22 Dec 2026)
A manager should usually do more than pay tax. Every new business or merger gets a real
manager job (its repeat check-in, also while the game is closed) for the usual 10%, plus
"off until switched on" switches for expensive steps. Doing it by hand 4 times a day should
still earn a little more. Agree the job in the batch's planning session.

### Batch 21 details: Better managers (agreed 22 Dec 2026)
Six companies have a manager that only pays tax (3%). Real jobs for them:
- Power company: runs the best mix of the plants you own. Switch: builds plants, grows the grid.
- Clothing brand: launches a collection every 8 hours, decent but not perfect guesses.
- Ride-hailing app: promos where your share is slipping. Switch: launches new cities.
- Car maker: replaces a fading model with a refreshed version of the same car. Switch: new lines.
- Space agency, Holding: tax only. Switch: starts the next stage when affordable.
- All switches are off at first. Doing it by hand 4 times a day should still earn a little more.
- Fee 10% for the first four; Space agency and Holding 3%, or 10% while the switch is on.
- Existing save: managers already hired stay tax only at 3% until switched to the new job.

### Batch 22 details: Theme park and Hospital group (agreed 22 Dec 2026)
Small number changes are fine if tools/balance.js shows one is off. Both get tax, to-do
reminders and a manager like the other businesses.

**Theme park** ($10M, starts with 8 plots)

| Ride | Plots | Price | Build time | Income when new |
|---|---|---|---|---|
| Carousel | 1 | $1M | 2h | $80K/hr |
| Ferris wheel | 2 | $4M | 4h | $280K/hr |
| Log flume | 3 | $10M | 8h | $650K/hr |
| Roller coaster | 4 | $25M | 12h | $1.5M/hr |
| Themed land | 6 | $60M | 24h | $3.4M/hr |

- At most 3 of each ride. Land grows 4 plots at a time to 32: $5M, $10M, $20M, $35M, $50M, $80M.
- Novelty: a ride slides from 100% to 50% of its income over 10 days. A refresh costs 15% of
  its price and takes 2 hours.
- Ticket price, share of normal income: weekdays Low 90%, Normal 100%, High 80%; weekends
  Low 95%, Normal 110%, High 125%.
- Fully built: about $15M/hr for about $465M.
- Manager: refreshes rides that have lost their novelty and sets the best ticket price for the
  day. Switch (off at first): builds new rides and buys land.

**Hospital group** ($35M, starts with 2 departments and 10 doctors)

| Department | Opening price | Income per busy doctor |
|---|---|---|
| Emergency, Children's | included | $175K/hr |
| Surgery | $40M | $200K/hr |
| Maternity | $60M | $220K/hr |
| Heart | $120M | $250K/hr |
| Cancer care | $250M | $300K/hr |

- Doctors cost $3M each, up to 200. You share them out between departments.
- Demand changes every 8 hours (up to about 40% either way) and follows the real calendar:
  flu in winter (Emergency, Children's), injuries in summer (Surgery). Average demand for all
  6 departments together is about 200 doctors. Doctors without enough patients earn 25%.
- Fully built: about $40M/hr for about $1.1B.
- Manager: shares the doctors out again whenever demand changes. Switch (off at first): hires
  doctors and opens departments.

**World events:** School holidays (Theme park +40%), Flu wave (Hospital group +30%).

### Ideas chosen (Tushar, 21 Dec 2026): noted only, details not agreed
Tushar picked these from a list of suggestions. The numbers are examples, not decisions.

**Requested by Tushar:** more cars, shorter "Earned by": built as batch 19.

**Picked from Claude's suggestions**
- Phone calls, weekly report, company names and logos: built as batch 20.
- **Takeovers:** people on the World rich list own companies you can buy. You offer, they counter,
  you raise or walk away. A bought company can have an odd strength (a taxi firm whose cars last
  20% longer).
- **Headquarters:** one building of your own in a real city. Add floors: legal (slightly lower
  tax), research (shorter timers), trophy lobby. Somewhere to spend spare cash.
- **Charitable foundation:** give money to hospitals, schools or a vaccine. Earns nothing; adds a
  "lives changed" score and entries in Company history.

Suggested but not picked: research tree, taking a company public, mega projects, auction house,
your own museum. Don't build these.

Changed by Tushar (19 Dec 2026): 8 free business slots (`freeSlots: 8`), because slots got too
expensive for expanding. The old paid prices now start at slot 9 ($25K) and run to slot 30,
which is the ceiling (was 25). Old saves just get 5 extra free slots.

To explore later, not agreed: start again with a permanent income boost once everything is
built (after Mars colony).

Numbers marked ~ are first guesses: tune them with `tools/balance.js` so payback sits
next to the neighbouring businesses. Ask Tushar only if one can't balance.

### Batch 11 details: World events (agreed 18 Dec 2026)
- About every 3 days an event runs for 24 to 48 hours. Only bonuses, never penalties.
- 12-hour heads-up before it starts ("Travel boom starts tomorrow at 9:00").
- Picked only from events that help something you own (at the time it's chosen). Repeatable:
  chosen from the save's seed + time, so reloads and long offline gaps give the same events.
- Shown as a banner on the Business tab and a line in Company history (`Economy.note`).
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
