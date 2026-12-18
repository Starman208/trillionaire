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
The ideas, recipes and build order are agreed. Already built: Mining, Power company, Chip
maker, Ride-hailing app, Car maker, AI lab (details in spec-done.md). Prices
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
Chip maker + AI lab, Managers; batch 9 (18 Dec 2026): Stars & polish.

- [x] 9. Stars & polish (built 18 Dec 2026; details in spec-done.md)
- [ ] 10. Farm, Food giant (details agreed 18 Dec 2026, below)
- [ ] 11. World events (details agreed 18 Dec 2026, below)

**On hold from here:** Tushar hasn't reviewed batches 12 to 15 yet. Don't start or plan them until he has.

- [ ] 12. Football club, Telecom
- [ ] 13. Film studio, Media group
- [ ] 14. Pharma company, Resort group
- [ ] 15. Mars colony

Dropped by Tushar (18 Dec 2026): more free business slots. Keep `freeSlots: 3` and the
current slot prices.

To explore later, not agreed: start again with a permanent income boost once everything is
built (after Mars colony).

Numbers marked ~ are first guesses: tune them with `tools/balance.js` so payback sits
next to the neighbouring businesses. Ask Tushar only if one can't balance.

### Batch 10 details: Farm and Food giant (agreed 18 Dec 2026)
**Farm** (~$350K; new mechanic `farm`, between Factory and Construction).
- Starts with 4 fields; buy more up to 12 (~price rising per field).
- Crops: Lettuce 2h, Potatoes 4h, Wheat 8h, Strawberries 12h, Grapes 24h. Longer crops pay
  more per field-hour, so you plant to match your next check-in. Planting costs seed money.
- Ripe crops wait in the field forever (never rot).
- Harvest goes to a silo (limited space, upgradeable). Each crop's market price moves ±40%
  around its base, a new price every 4h (repeatable: `Economy.mix`). Sell now or store.
  Silo full: harvesting waits until you sell.
- Upgrades: Irrigation (crops grow 20% faster), Tractors (+25% harvest), Bigger silo.
- Manager: harvests, replants the same crop, sells a crop when its price is above its base.
- Daily goals, todo (fields empty / ripe / silo full), history entries, timers for Stars:
  follow the checklist in CLAUDE.md.

**Food giant** (merger, ~$60M fee; mechanic `foodgiant`).
- Made from: Farm with 6 fields + Large chain shop at level 10 + Shipping company with
  20 trucks.
- Create food brands: category (snacks, drinks, frozen meals, cereal, baby food), a name
  (text box), quality and price. Each brand carries tags (healthy / budget / treats / premium)
  from those choices.
- Win shelf space: pay a listing fee to enter more supermarket regions (generic regions, no
  real supermarket names). Each region has an aisle with shelf spots: eye level ×2,
  middle ×1, bottom ×0.6.
- Every 8h what shoppers want changes (healthy, budget, treats, premium). Brands whose tag
  matches earn more; moving them to eye level is the main check-in. No penalty for not
  moving them: just less bonus.
- Perk: all shops earn 10% more.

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
