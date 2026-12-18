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
Chip maker + AI lab, Managers.

- [ ] 9. Stars & polish (asked for by Tushar, 18 Dec 2026; see "Batch 9 details" below)
  - [ ] Stars store: spend Stars to skip time
  - [ ] All-business boost button on the Business tab, next to the income card; on Profile,
        the boost button sits between Taxes and World rich list
  - [ ] Every company shows "Invested" and "Earned" (revenue)
  - [ ] Clothing brand: the case study states the 2 picks the analyst doesn't give
  - [ ] 4 more free business slots (3 → 7)

**On hold from here:** Tushar hasn't reviewed batches 10 to 15 yet. Don't start or plan them until he has.

- [ ] 10. Farm, Food giant
- [ ] 11. World events
- [ ] 12. Football club, Telecom
- [ ] 13. Film studio, Media group
- [ ] 14. Pharma company, Resort group
- [ ] 15. Mars colony

Not built yet from the smaller updates:
- World events (batch 11): for a day or two something changes (high oil prices, a travel
  boom). Only ever bonuses.
- To explore later, not agreed: start again with a permanent income boost once everything is
  built (after Mars colony).

### Batch 9 details (asked for by Tushar, 18 Dec 2026; details still to agree)
What Tushar asked for, and what the code does today. Suggest the numbers and wait for an OK.
1. **Stars store: skip time.** Pay Stars to jump the whole game ahead (like developer mode's
   fast-forward, which uses `Economy.shiftTime`), e.g. +1h / +4h / +24h. Today Stars only
   "Finish now" one timer (1 Star / 10 min) or buy boosts. To agree: the price per hour (cheaper
   per hour than Finish now? it moves every timer and all income at once), any daily cap, and
   where it lives (Stars screen).
2. **Boost buttons.** Business tab: a Boost button beside the "Total income per hour" card
   (business.js ~line 120) for boosting businesses. Tushar wants this *separate* from the
   game-wide boost on Profile. Today the only all-business boost is on Profile → Stars & milestones
   ("Boost every business", `View.openBoost(0)`). To agree: what the Profile one boosts that the
   Business one doesn't (e.g. rent and dividends too?). On Profile, put that boost button as its
   own card between the Taxes card and the World rich list card.
3. **Invested and earned, everywhere.** Every company already keeps `c.invested` and `c.earned`
   (economy.js), but screens show them unevenly: Bank shows "Earned so far" but not what upgrades
   cost; Oil, Power, Chips show "Invested"; leveled shows "Money put in"; Clothing shows its own
   "Invested in collections" (`c.spent`, not added to `c.invested`). Give every company screen the
   same two rows (one shared `View` piece), named the same way. Check what each mechanic adds to
   `c.invested` (merged companies start with the fee + their value; repairs, wages, materials?).
4. **Clothing case study.** The analyst names 2 of the 4 right picks (`hints` in
   biz/clothing.js `trends`); the other 2 are only implied by the trend's description and are too
   hard to guess. Make the description point clearly at the other 2 (e.g. one sentence per
   remaining pick), for all trends in data.js.
5. **4 more free slots.** data.js `freeSlots: 3` → 7, and the slot price list starts later
   (decide: drop the 4 cheapest prices, or shift them). Existing saves just get the extra slots.
   Check the "Conglomerate" badge (own 10 companies) and the pacing robot in tools/test.js.
