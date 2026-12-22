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
- [ ] 30. Insurance company + Payments company (**agreed 22 Dec 2026, ready to build**; details below)
- [ ] 31. Railway + Delivery giant (**agreed 22 Dec 2026, ready to build**; details below)
- [ ] 32. Robot maker + Two paths (**agreed 22 Dec 2026, ready to build**; details below)
- Later, no number yet: Big orders, a rival, board of directors (news about them goes in the Today tab; hiring the board gets its own page)
- Mars colony: **parked**, no number, until the game reaches its endgame; don't suggest it before then

### Batches 30 to 32: agreed with Tushar, 22 Dec 2026
Numbers marked ~ are first guesses: tune them with `tools/balance.js` while building. Existing saves
lose nothing; everything here is an addition. Every business also gets the usual extras from the
checklist (to-dos on Today, daily goals, calls, history, manager job for 10%, light theme).

### Batch 30 details: Insurance company + Payments company
**Insurance company** ($250M, up to ~$250M/hr; merges into the Payments company)
- Every 8 hours 6 customers apply, each with 3 clues about their risk. Accept, charge more or refuse.
- Policies run for 3 days. Claims can shrink the profit, never below zero.
- Starts with cars; homes, travel, ships and satellites are unlocked later.
- Manager: decides for you, but is less sharp on tricky cases.

**Payments company** (merger, ~$12B fee, starts ~$4B/hr, up to ~$80B/hr)
- Needs: Insurance that has earned $10B, Bank with $50B in the vault, IT that has earned $2B.
- Sign up shops, set how strict fraud checks are: too strict loses customers, too loose lets fraud
  in. The best setting moves every 8 hours, with hints.
- Manager: adjusts the checks. Signing up shops is a switch.
- Perk: buildings, used cars, IT projects and crops sell for 10% more.

### Batch 31 details: Railway + Delivery giant
**Railway** ($35B, up to ~$7B/hr; merges into the Delivery giant)
- Join 16 real cities in **Europe** with track. Split trains between passengers (busy by day) and
  cargo (busy at night).
- Manager: re-splits the trains. Building track is a switch.

**Delivery giant** (merger, ~$60B fee, starts ~$15B/hr, up to ~$250B/hr)
- Needs: Restaurant with 10 branches, Railway with 10 cities, Shipping with 500 trucks.
- Place warehouses on a world map and promise 3-day, next-day or same-day delivery. Faster pays more
  but needs more warehouses. A broken promise pays less. December is busier.
- Manager: sets promises you can keep. Building warehouses is a switch.
- Perk: every supplier can have 3 customers.
- Building it: remove the Restaurant exception in `tools/tests/resort.js` ("used in a merger").

### Batch 32 details: Robot maker + Two paths
**Robot maker** (merger, ~$80B fee, starts ~$15B/hr, up to ~$350B/hr)
- Needs: Chip maker that can make 5nm chips, Large factory at stage 50, Mining that has earned $2B.
- Build 5 kinds of robot. Sell them as prices move, or put them to work in your own companies: +2%
  per team, at most +10% per company and 20 teams in total. Teams wear out after 14 days.
- Manager: builds, sells and replaces worn-out teams.
- Perk: finishing a timer with Stars costs 20% less.

**Two paths** (free and permanent; only fully built companies that aren't mergers)
- Luxury: +20% income, but tax is due every 48 hours.
- Easy: +8% income, tax is due every 7 days, and its manager takes half the usual share.
- The path is lost when the company is used up in a merger (warn first, like a takeover's strength).
- Not for merged companies: +20% on the Holding company would dwarf everything else.

**Used-up companies stay used up** (Tushar agreed): the Robot maker and AI lab each need their own Chip
maker, Payments and Holding each their own Bank.

### Ideas for later (Tushar liked them, 22 Dec 2026; details not agreed)
- **Big orders** (later): a customer needs several of your companies at once, within 48 hours.
  Missing one costs nothing.
- **A rival** (later): someone from the rich list races you each week for a prize; you never lose anything.
- **Board of directors** (later): hire 3 people with empire-wide skills, each with a trade-off.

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
