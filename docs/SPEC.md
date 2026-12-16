# Trillionaire v2: build spec

This is the plan for the next version. v1 (in this folder) is a simple linear
ladder: buy → upgrade → merge. v2 replaces that with **businesses that each work
differently**, modelled on the mockups (see `MOCKUPS.md` for which screenshot
shows what) and on `Full_Game_Breakdown.pdf`. All numbers in the PDF are starting
points; tune them with a simulator like `tools/simulate.js`.

## Decisions from Tushar (do not change without asking)

| Topic | Decision |
|---|---|
| Platform | iPhone Home Screen web app (PWA), static files, no server, no accounts |
| Look | **Dark mode first**: black / dark-grey backgrounds; blue accent (like the mockups' blue) |
| Themes | Theme picker in Settings with several dark themes (e.g. OLED Black, Graphite, Midnight Blue, Forest, Plum) and optionally one light theme. Implement with CSS variables on `<html data-theme="…">`, saved in the save file |
| Icons | Minimalist **flat 2D line/solid icons**, no 3D renders. Bundle an open-source SVG set locally (e.g. Tabler Icons or Lucide, MIT) so it works offline. Replace v1's emoji |
| Real media | **Real names and real photos** for cars (and trucks, planes, airports, paintings where it fits). See "Real-world media" |
| Taxes | **Tax deadline is ON**: tax accrues per business; must be paid by hand at least every 72 h, or that income stops until paid. Show a Taxes screen like `8D0034C8`. Rates by hourly income like the PDF (4% … 16%). Add a clear warning/notification well before the deadline. Optional "auto-pay" upgrade can be considered later, ask first |
| Tapping | **No** tap-to-earn screen |
| Ads | **None.** Where the mockups use "watch ad" (income ×2, speed-ups), either drop the button or replace with a free cooldown-based boost |
| Offline | Money keeps accruing while the app is closed (subject to the tax rule) |
| Ending | None. Endless; luxury items / collections are the long tail |
| Scope this round | New look + **all** detailed businesses (early and late). **Investing tab (shares and real estate; crypto removed by Tushar, Dec 2026) is a later round**: show it as "Coming soon" |

## Navigation (bottom tab bar, 4 tabs)
1. **Business**: total income/hr card, "Start a business", "Mergers", "My companies x/y" (business slots, buy more slots at rising prices), list of owned companies. Tap a company → its own detail screen.
2. **Investing**: placeholder "Coming soon".
3. **Items**: Garage / Hangar / Harbour (owned), Car Showroom / Aircraft Shop / Yacht Shop, Collections (paintings, coins, unique items, retro cars), **Residences** (Tushar, Dec 2026: homes bought purely for show; they earn nothing, unlike Investing → Real estate which pays rent).
4. **Profile**: fortune with a stacked colour bar by category, statistics, earned-by-source, badges, **Taxes**, Settings (themes, backup/restore, reset, credits for photos).

Screens are a simple stack: header with back arrow + title + balance, like the mockups. Every company can be bought **more than once** (named "Shipping Company A", "B"…), limited by slots.

## Businesses (each has its own mechanic)

Prices below are from the PDF; scale and tune.

1. **Shop** (from $4,899): types Local / Small chain / Large chain; levels with upgrade timers growing from 2 min to ~4 h. Simple income. Merger ingredient.
2. **Taxi company** ($9,999): car slots (start 5; +5 $17.5K, +10 $50K, +20 $140K). Buy cars in 6 classes using **real car models** (Economy → Elite); each class has fixed income/hr and a lifespan in hours, after which the car must be replaced. Fleet health bar. Show the effective return of each car.
3. **Shipping company** ($19,899): truck slots (+5 $30K, +10 $80K, +20 $200K); City vs Long-distance **real truck models** (e.g. Ford Transit, VW Crafter, DAF, Scania) with income/h and km lifespan (`05ECD590`, `1D974664`).
4. **Factory** ($24,999 small / $184,990 large): stages ("Opening of new workshops"): each stage shows required investment and expected profit growth, with a timer (`183A7205`).
5. **Construction company** ($35,400): crafting. Buy resources (builders, metal t, wood, concrete m³); start buildings that need set resources + time; sell when done. Building ladder from Private House (3 h) to Business District; higher ones unlock after N of the previous (`21F5415C`). Track all-time construction earnings (merger needs it). Unlimited parallel builds.
6. **Car dealership** ($40,000): buy used cars (real models), each with 6 parts (engine, transmission, chassis, body, electrics, interior) shown as condition ranges; paid diagnostics narrow the range; repair, then list for sale (sells within 30 min). Repair skills level up per part. 3 specialisations by price band. Service bay / showroom slot upgrades.
7. **IT company**: hire staff in roles (junior/middle/senior dev, designer, team lead, tester) with random skill + salary; sort by salary/skill; fire. Office upgrades add seats. Projects need minimum total skill per role (+1 team lead) and pay on completion after a lead time; wages are paid hourly even when idle (`7EF8BB51`, `A21BAD0D`, `E193893D`, `85249B38`, `55F16833`).
8. **Bank** ($10M): 35 levels with upgrade timers; vault capacity grows; two sliders (deposit rate, loan rate) whose gap sets profit and how fast the vault fills. Vault size is a merger requirement.
9. **Football club**: optional; build last if time allows (team rating, leagues, sponsorships).
10. **Oil & Gas**: buy oil wells ($180M, ~1,184 bbl/day) and gas wells ($64M, ~215,000 m³/day) in quantity; daily production; a chain of **supply contracts** each needing minimum daily production, paying per hour (`2A9D58D1`, `952A291C`, `DD72D84A`).
11. **Airline** ($13B): 7 regions, each with a domestic licence; hubs are **real airports** (IATA code, city, photo); domestic flights between real airports with duration, cost and required plane size; launching all flights in a region raises coverage %; all 112 domestic flights unlock the International licence ($82.8B). Buy **real aircraft models** in 4 sizes (e.g. Embraer ERJ-145, Boeing 737-700, Airbus A330-900, Boeing 747-8). **Fleet maintenance** at least every 48 h, otherwise flight revenue is suspended (`78130125`, `99B56283`, `16361A58`, `F2F02246`, `78A603DA`, `E2E0D29E`, `248A7163`).

### Mergers (consume the inputs; one detail screen each)
- **Clothing brand** = Large chain shop (stage 10) + Small factory (stage 20) + Shipping with 2 long-distance + 8 city trucks + opening fee. Mechanic: rotating **trends** (card with description, min/max investment, countdown to next trend); **collection configurator** choosing Style, Quality, Audience, Price; an analyst gives a hint; payout scales with correct choices and amount invested; a collection boosts income for 48 h, one launch per 8 h (`0FE99E8D`, `9063E3CA`, `277D2176`).
- **Space agency** = Large factory (stage 50) + Construction with $60M all-time earnings + Shipping with 250 long-distance + 100 city trucks. Staged programme (research → licensing → build rocket → launch …), each stage a timer that raises income.
- **Holding company** = Bank with $420B in the vault + share portfolio worth $40B. Since Investing comes later, temporarily replace the share requirement (e.g. total net worth or another business) and note it in CLAUDE.md. Staged like Space agency (`FDCEDAE3`).
- Mergers list shows each requirement with a progress bar and checkmark, the opening fee, and an expandable "Potential effect" (`66B84CD7`, `87F2A3B4`).

## Items
- **Car Showroom**: brand cards (real brands/models with a photo and "Price from"), a configurator with engine tier (+15%, +35%) and equipment (Standard / Premium +40%); bought cars go to the Garage (`6B6B0EF5`, `A8086D64`, `59F62E59`).
- Aircraft Shop and Yacht Shop: same pattern (real models where sensible).
- **Collections**: Paintings use real **public-domain** paintings (e.g. Van Gogh, Monet), with a Market and My Collection tab (`DB22FD2A`). Coins, Unique items, Retro cars can follow.
- Items earn nothing but count toward net worth and statistics.

## Real-world media (how to show real photos)
- Don't download and bundle random web photos (copyright). Instead load the **lead image of the item's Wikipedia article** at runtime via the Wikipedia REST API:
  `https://en.wikipedia.org/api/rest_v1/page/summary/<Article_Title>` → `thumbnail.source`. It allows cross-origin requests. Lead images are almost always freely licensed (Wikimedia Commons).
- Store only the article title per item in data (e.g. `wiki: 'Tesla_Model_S'`). Cache the resolved image URLs in localStorage and the images in the service worker, so they show offline after the first view. Show a flat-icon placeholder while loading or offline.
- Add a "Photo credits" screen in Settings linking each image to its Wikipedia/Commons page.
- Public-domain paintings: same method (their Commons images are public domain).
- **Personal use note:** real brand names and photos are fine for Tushar's own phone. If the game is ever published to an app store, real brand names and some photos may need licences. Flag this to Tushar at that point.

## Design system (minimalist dark)
- Backgrounds: near-black `#0a0a0b` (OLED theme `#000`), surfaces `#151518` / `#1c1c21`, hairline borders `rgba(255,255,255,.06)`.
- Accent: blue (~`#3b82f6`), used for primary buttons, active tab, progress bars. Money in white/near-white (or a theme's accent); income in green; warnings (tax due, maintenance) in amber/red.
- Each business type keeps a recognisable accent colour for its header band (mockups: shipping orange, factory blue, oil teal, airline sky, IT purple, holding brown); keep them muted on dark.
- Type: system font (SF Pro on iPhone), tabular numbers for all money. Indian-style digit grouping appears in the mockups (₹-style lakhs/crores, e.g. 41,00,199.85). Ask Tushar whether he wants Indian grouping or short form ($4.1M), or make it a setting.
- Flat icons only; no emoji, no 3D. Cards with 14–18 px radius, generous spacing, very little decoration.
- Must stay fast on iPhone: re-render only what changes; never rebuild buttons under a finger (see v1 ui.js pattern).

## Suggested build order
1. Design system + themes + icon set + new navigation/screen stack; port v1 save → v2 save (or reset with a notice, ask Tushar).
2. Data model for multiple instances per business type, business slots, per-business tax accrual + Taxes screen.
3. Shop, Factory, Taxi, Shipping (fleet + real vehicles + media loader).
4. Construction, Car dealership.
5. IT company, Bank.
6. Oil & Gas, Airline.
7. Mergers: Clothing brand, Space agency, Holding company.
8. Items: Car Showroom + Garage, Aircraft/Yacht shops, Paintings collection.
9. Profile: fortune bar, statistics, earned-by-source, badges, settings.
10. Balance pass with a simulator; then Investing in a later round.

Build and show Tushar something playable after each step or two. He tests on his iPhone via Netlify.

## Expansion plan: more mergers and core businesses (Tushar, 16 Dec 2026)
**Built so far: Level skip and the Ride-hailing app; see the build order below.** The ideas, recipes and build order are agreed. Prices
and fees marked ~ are first guesses: tune them with `tools/balance.js`. Tushar likes
the current pacing, so don't rebalance existing businesses to make room.

### Level skip (mergers)
Waiting for building levels is the main friction in mergers, so players can pay instead.
- Applies only to `level` requirements (shops and factories). Vehicles, construction
  earnings, bank vault, fortune and portfolio requirements stay as they are.
- Price = **5× the cost of the upgrades still missing**, from the building's current level
  to the required one. Each normal upgrade therefore makes the skip cheaper.
- The building must still be owned (level 1 is enough) and is used up by the merger.
- Shown as "Skip for $X" beside the requirement, and paid together with the merger fee.
- The skip money is spent for good: it does **not** go into the new company's value.
- Examples at 5×: large shop 5→10 $13M; small factory 10→20 $38M; large factory
  25→50 $3.6B, 40→50 $2.7B.
- Holding's $420B vault stays a real requirement, even though vault size depends on
  bank levels.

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

### Ride-hailing app, as built (details agreed with Tushar, 16 Dec 2026)
- Needs a taxi company with 100 cars running (the smallest fleet that qualifies is used)
  and an IT company that has earned $50M. Fee $150M.
- Earns $20M/hr plus your share of 12 real cities ($10M to $240M/hr markets): about
  $510M/hr at 50% everywhere, $804M/hr at the 80% maximum.
- Launching costs 10 hours of the city's market and takes 1 to 12 hours, one at a time.
  You start with 20%.
- The rival is the made-up "Zoomi". Every 12 hours each city shows a news clue; answer with
  discounts, driver bonuses or ads. A promo costs 1 hour of the market, runs 8 hours and wins
  20 points if right, 8 if wrong.
- The share then holds 8 hours and slips 1 point an hour, never below 20% (50% in a city
  where you once reached 80%).

### Car maker, as built (details agreed with Tushar, 16 Dec 2026)
- Needs a Large factory at stage 40, a dealership that has sold 50 cars, and a shipping
  company with 50 long-distance + 20 city trucks. Fee $600M. Mining joins as a fourth
  ingredient once it exists; anyone who has already merged keeps their Car maker.
- Earns $100M/hr plus the cars on sale: about $1.6B/hr with 6 fresh models.
- A design = name, buyer group (6, $60M to $500M/hr), body, engine, price, colour. What each
  group wants is shown openly: both right earns 100%, one 75%, neither 50%. Tastes change
  every 7 days, for new designs only. Development costs 20 hours of the group's income and
  takes 8 to 24 hours.
- Price: Low 80% (full sales 5 days, ends day 9), Fair 100% (3, 7), High 125% (2, 5).
- 2 production lines, 4 more for $2B, $4B, $8B, $15B. The old car sells until its
  replacement is ready. Two cars for the same group split its buyers.

### Shares, as built (details agreed with Tushar, 17 Dec 2026)
- 20 made-up companies, worth $50M to $4T. You can own up to 10% of each: about $814B for
  everything, paying about $6.1B/hr.
- Calm (dividends pay back in 100h, price ±15%), Steady (130h, ±30%), Wild (200h, ±50%).
  Over 30 days, holding is best for Calm shares and trading is best for Wild ones.
- Prices swing around a normal price with highs and lows 1 to 3 days apart, so a low price
  always comes back. Labels: Cheap, Fair, Expensive.
- 1% fee to buy and to sell. No tax bill, no slot, no boosts (like rent). The dividend per
  share never changes, so buying cheap pays back sooner.
- Holding needs shares worth $40B when you merge; you keep them. Anyone who already has a
  Holding company keeps it.

### Rules for every merger
- It must earn clearly more than the companies it uses up.
- Bad luck can mean a smaller profit or a delay, never a wiped-out company.
- Check-ins about every 8 hours; nobody is punished for sleeping.
- Each should play differently: no more "start a stage, wait, repeat" programmes like
  Space agency and Holding.
- Each merger gets a small permanent perk (e.g. Car maker makes vehicles 10% cheaper): see
  "Batches 5, 6 and 7 details".

### Build order (agreed with Tushar, 16 Dec 2026)
One batch at a time: agree the details, build, check the balance, then Tushar decides when
to publish. "Smaller updates" below describes the items that aren't businesses or mergers.

Done: Level skip, Ride-hailing app, Car maker (all 16 Dec 2026).

- [x] 1. Quicker check-ins (17 Dec 2026)
  - [x] Swipeable menus
  - [x] Repeat IT projects with the same employees
  - [x] To-do list on the Business tab
  - [x] Replace all worn-out vehicles across every fleet
- [x] 2. Your story (17 Dec 2026)
  - [x] Net worth chart (it can only show data from the day it's added)
  - [x] Company history
- [x] 3. Shares (Investing tab); Holding now needs a $40B portfolio instead of a $2T fortune (17 Dec 2026)
- [x] 4. Daily goals (17 Dec 2026)
- [x] 5. Mining (also added to Car maker), Power company (17 Dec 2026)
- [x] 6. Merger perks for every merger so far (17 Dec 2026); later mergers get theirs as they're built
- [x] 7. Chip maker, AI lab (17 Dec 2026)
- [x] 8. Managers (17 Dec 2026)

**On hold from here:** Tushar hasn't reviewed batches 9 to 14 yet. Don't start or plan them until he has.

- [ ] 9. Farm, Food giant
- [ ] 10. World events
- [ ] 11. Football club, Telecom
- [ ] 12. Film studio, Media group
- [ ] 13. Pharma company, Resort group
- [ ] 14. Mars colony

### Smaller updates (asked for by Tushar, 16 Dec 2026)
What each one is. Tick them off in the build order above, not here.
- Swipe left and right to move between the 4 bottom tabs, on each tab's main page. Deeper
  in, swipe right from the left edge to go back. Sliders and rows that scroll sideways
  keep their own drags.
- IT company: repeat an old project with the same employees. "Recent projects" lists
  finished ones with a Repeat button, and "Repeat all" restarts every one whose whole team
  is free. If someone left or is busy, the game says who and offers stand-ins.

Less tapping:
- To-do list on the Business tab, shown only when something needs you. Order: overdue tax,
  IT staff stopped, tax due within 12 hours, worn-out vehicles, cars fading or empty
  production lines, idle IT staff who could start a project. Five rows, then "Show all".
- Replace all worn-out vehicles across every fleet, from the to-do list, showing the cost
  per company and the total first. Short of cash: fastest payback first.

More reasons to come back:
- Daily goals: three small ones a day that pay Stars. Missing a day costs nothing.
- World events: for a day or two something changes (high oil prices, a travel boom).
  Only ever bonuses.
- Managers: hire someone to run one company's routine jobs for a share of its income.

Long-term:
- Merger perks: each merger gives a permanent bonus.
- Company history: a timeline of the empire (first shop, each merger, first billion).
- Net worth chart over days and weeks.

To explore later, not agreed: start again with a permanent income boost once everything is
built (after Mars colony).

### Batch 8 details (built 17 Dec 2026, agreed with Tushar)

A manager runs one company's routine jobs for a share of its income, also while the game is
closed. No hiring fee; let go any time (their settings are kept).
- **10%** of the income: Shop, Factory, Bank (upgrades) · Taxi, Shipping (replace worn-out
  vehicles, buy the ticked models, buy places) · Construction (sell, build the same again) ·
  Car dealership (a round every 2 hours, no diagnostics) · IT (repeat projects) · Oil & Gas
  (sign contracts) · Mining (survey for the chosen mineral, dig the best-looking site) · Chip
  maker (switch lines when 15% better) · AI lab (training runs) · Airline (48h service).
- **3%**: Power company and every merger except Chip maker and AI lab. They only pay tax.
- Every manager pays the company's tax 24 hours before the deadline.
- Taxi and Shipping (Tushar's addition): tick one or more models once. The manager fills free
  places with them in equal numbers, and replaces other models with them as they wear out.
  "Buy more places" expands whenever the fleet is full. Nothing ticked: same model again.
- Off until switched on: upgrades, training runs, buying places.
- One setting for all: "Always keep at least $X". Only tax may go below it.
- Their work doesn't count towards daily goals (the money does), and you get no goals for
  jobs a manager does.
- Balance (tools/balance.js, 30 days): doing it yourself 4 times a day earns about 10-15% more
  (dealership 25%), the manager wins if you check in every 3 days for anything that stops by
  itself. IT is the exception: the manager earns far more than 4 check-ins a day, because
  projects are short and wages keep running.

### Batches 5, 6 and 7 details (built 17 Dec 2026, agreed with Tushar)
**Mining ($160M)**
- Survey for a mineral (1h, costs 1h of its income) → 3 sites with a rough range for income
  and days. A closer look (1h) gives exact numbers. At most 6 sites in the list.
- Iron $4M/hr, copper $8M, nickel $14M, lithium $24M, gold $40M, diamonds $60M; a site gives
  80% to 120% of that for 3 to 8 days. Opening costs 20 hours of its income and takes 4 to 12h.
- 2 crews and one open iron mine to start; crews 3 to 6 cost $250M, $600M, $1.5B, $3B.
  A digging crew can be moved, but what's left in its mine is lost.
- Car maker now also needs a Mining company that has earned $500M. Existing ones are kept.

**Power company ($1B)**
- Demand follows the phone's clock, highest 18:00 to 20:00. $60K an hour per MW delivered.
- Used in this order: nuclear, solar (6:00 to 18:00), wind (changes every 6h), gas (keeps 40%
  after fuel). Unmet demand just earns nothing.
- Grid grows in 10 steps, 1,000 → 58,000 MW. About $2.3B/hr fully built.

**Merger perks** (permanent; each kind counts once; older saves get the ones already earned)
- Clothing brand: shop and factory upgrades 25% faster. Ride-hailing app: new taxis and
  trucks last 25% longer. Car maker: taxis and trucks cost 10% less. Space agency: flights
  earn 10% more. Holding: tax bills 10% smaller. AI lab: every company earns 3% more.

**Chip maker ($6B)**
- 2 lines to start, up to 6 ($10B, $20B, $40B, $80B). Prices change every 3 days: memory
  ±50%, graphics and AI ±40%, phone ±30%, car ±15%.
- Working chips climb 40% → 90% in 12.5 hours; switching chips starts again.
- Each extra line on the same chip lowers its price 10% (added while building, so that all
  lines on the one best chip isn't always the answer).
- Research 28 → 14 → 7 → 5 → 3 → 2nm, each +60%, $5B to $150B. About $5.7B/hr fully built.

**AI lab ($50B merger)**
- Needs: IT company that earned $5B, Power company with a 20,000 MW grid, Chip maker at 5nm.
- $12B/hr if everything serves customers; 12 better models (+25% each) and 8 data centres
  (+15% each) → about $530B/hr.
- Training speed = square root of the share used. In simulations 10% is best for the first
  days, 20% after two weeks, about 35% after three weeks or more; over 70% is never best.

### Batch 4 details (built 17 Dec 2026, agreed with Tushar)
- Three goals a day, one of each size, new at midnight on the phone's clock. No streaks.
- Stars: easy 10, medium 20, big 30, +15 for all three = **75 a day** (Tushar asked for a
  substantial amount; the biggest company boost costs 70). Paid automatically.
- Easy: earn 4 hours' worth of income, pay tax bills, buy shares.
- Medium: start upgrades (shop, factory, bank), buy or replace vehicles, sell buildings, sell
  used cars, deliver IT projects.
- Big: earn 12 hours' worth of income, improve a property, open a company, design a car.
- Only goals you can do that day: you own the business, and your cash + 6 hours of income
  covers it. Never two about the same thing; no repeats from the day before if avoidable.
- Earning goals ignore boosts and shrink when fewer than 15 hours are left in the day.
- One free swap a day, for another goal of the same size (not for a finished one).
- Progress while away counts, up to midnight. Turning the clock back gives nothing.
- A card on the Business tab under the to-do list (one line once all are done), and the same
  goals on the Stars screen. Developer mode shows them but pays no Stars.

### Batch 2 details (built 17 Dec 2026, agreed with Tushar)
**Net worth chart**
- At the top of Profile, under the net worth. Tap it for a full-size version.
- Ranges: 24 hours, 7 days, 30 days, All. Each shows the gain in dollars and percent.
- Slide a finger along the line to read the net worth at any moment; that drag never
  changes tabs.
- The All view uses a scale where each gridline is 10 times the one below.
- Time away is worked out hour by hour, so there are no gaps.
- Before the update: start of the game + the net worth milestones, drawn as a dotted line
  because the path between them is a guess.
- Points kept: hourly for 7 days, every 6 hours for 90 days, then one a day.

**Company history**
- A "Company history" page in Profile, newest first, grouped by day.
- In it: companies opened and closed; mergers, with the companies used; net worth milestones
  and badges; property bought or sold; big items (jets, yachts, homes, paintings); the first
  car designed and the best-selling one.
- Left out: everyday things (taxes, upgrades, projects, replaced vehicles).
- Filters: All, Companies, Milestones, Property & items.
- Before the update: badges, milestones, and the companies, mergers, property and items
  still owned. Anything closed, sold or used up has no saved date, so it can't be shown.
- Keeps the latest 500 entries, and never drops mergers or milestones.

Neither changes income or balance. Developer mode has its own separate chart and history.

As built: the "Rich", "Billionaire" and "Trillionaire" badges share one line with the
matching net worth milestone. The best-selling car is the one that has really sold the most
(boosts and shared buyers included); cars already on sale at the update count from then on.
