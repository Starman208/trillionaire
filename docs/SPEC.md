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
| Football club | ~$400M | Build a squad, league matches in real time, promotion, sponsors | Media group |
| Power company | ~$1B | Mix solar, wind, gas and nuclear to match demand through the day | AI lab |
| Telecom | ~$2.5B | Cover a map with towers; upgrade 4G → 5G → 6G | Media group |
| Chip maker | ~$6B | Choose which chips to make; improve the share that come out working | AI lab |

### New mergers

| Merger | Made from | Fee | Mechanic |
|---|---|---|---|
| Food giant | Farm + Large chain shop + Shipping | ~$60M | Create food brands, win supermarket shelf space |
| Ride-hailing app | Taxi (100 cars) + IT company | ~$150M | Launch city by city against a rival; promos win market share, which slips if ignored |
| Film studio | IT + Construction + Large chain shop | ~$300M | Pick script, director, star and budget; flops or hits; hits unlock sequels |
| Car maker | Large factory + Dealership + Shipping (+ Mining once it exists) | ~$600M | Design and name a car (body, engine, price); sales fade with age, so plan the next model |
| Pharma company | Large factory + Bank + IT | ~$8B | Run several drugs through 3 trial phases; each can fail, a success pays for days |
| Media group | Football club + Film studio + Telecom | ~$20B | Bid for sports and film rights, sell subscriptions |
| Resort group | Airline + Construction + Oil & Gas + a hotel owned in Real estate | ~$30B | Build resorts in real places; seasons follow the real calendar |
| AI lab | IT + Power company + Chip maker | ~$50B | Split computing power between earning now and training the next model |
| Mars colony | Space agency + AI lab | ~$5T | Balance power, water, food and people as the colony grows (endgame, after Holding) |

Still to decide when each is built: the exact level / size each ingredient needs, and
whether Resort group uses up the hotel property or only checks that it is owned.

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
Farm and Food giant; batch 11 (19 Dec 2026): World events; batch 16 (20 Dec 2026): More Stars a day; batch 17 (20 Dec 2026): Food giant fixes; batch 18 (21 Dec 2026): Safer backups (v2.1).

- [x] 9. Stars & polish (built 18 Dec 2026; details in spec-done.md)
- [x] 10. Farm, Food giant (built 18 Dec 2026; details in spec-done.md)
- [x] 11. World events (built 19 Dec 2026; details in spec-done.md)

- [x] 16. More Stars a day (built 20 Dec 2026; details in spec-done.md)
- [x] 17. Food giant fixes: equal categories, discontinue a brand (built 20 Dec 2026; details in spec-done.md)
- [x] 18. Safer backups, v2.1 (built 21 Dec 2026; details in spec-done.md)

**Reviewed by Tushar (21 Dec 2026):** he likes batches 12 to 14 ("mostly good"), so they can be
planned. Mars colony is parked: it feels like the end of the game, and the game is mid-game now.
Nothing below is ready to build: each batch still needs a planning session for its details.

- [ ] 12. Football club, Telecom
- [ ] 13. Film studio, Media group
- [ ] 14. Pharma company, Resort group
- [ ] 15. Mars colony (**parked** until the game reaches its endgame; don't suggest it before then)

New, chosen by Tushar on 21 Dec 2026 (see "Ideas chosen" below). The numbering and order are
Claude's suggestion, not agreed yet:
- [ ] 19. Small changes: more cars to buy, shorter "Earned by" on Profile
- [ ] 20. Phone calls, weekly report, company names and logos
- [ ] 21. Takeovers
- [ ] 22. Headquarters
- [ ] 23. Charitable foundation

### Ideas chosen (Tushar, 21 Dec 2026): noted only, details not agreed
Tushar picked these from a list of suggestions. The numbers are examples, not decisions.

**Requested by Tushar**
- **More cars to buy.** To settle when planning: which cars, and where. Assumed: the Car showroom
  (Items; data.js → `items.cats` → `car`, 29 cars today). Could also mean taxi or dealership cars.
- **Profile → "Earned by": show only the top 3 earners**, with a button that opens the full list.
  Code note (screens/profile.js, `earned`): Rent and Dividends are added after the sorted
  companies today, so sort them in with the rest before taking the top 3.

**Picked from Claude's suggestions**
- **Phone calls:** once or twice a day someone brings a small choice (a film crew wants to rent
  your factory: $2M now, or +10% income for 24 hours?). Every option is good, never a penalty.
- **Weekly report:** a Sunday newspaper page: best company, biggest deal, rich-list move, and a
  headline about you.
- **Company names and logos:** rename "Shipping Company A", pick an icon and colour.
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
