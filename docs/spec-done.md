# Trillionaire v2: what's already built (reference)

Moved here from SPEC.md and CLAUDE.md on 18 Dec 2026 to keep the files every session
reads short. Open this only when working on one of these features: search for its name.
Nothing here is out of date; it just describes finished work.

- Part A: the original v2 spec (steps 1–10), as Tushar agreed it.
- Part B: details of later batches, as built and agreed with Tushar.
- Part C: technical notes per feature (how each one was coded), from CLAUDE.md.

---

# Part A: original v2 spec
This is the plan for the next version. v1 (in this folder) is a simple linear
ladder: buy → upgrade → merge. v2 replaces that with **businesses that each work
differently**, modelled on the mockups (see `MOCKUPS.md` for which screenshot
shows what) and on `Full_Game_Breakdown.pdf`. All numbers in the PDF are starting
points; tune them with a simulator like `tools/simulate.js`.

(Tushar's decisions table now lives in SPEC.md.)

### Navigation (bottom tab bar, 4 tabs)
1. **Business**: total income/hr card, "Start a business", "Mergers", "My companies x/y" (business slots, buy more slots at rising prices), list of owned companies. Tap a company → its own detail screen.
2. **Investing**: placeholder "Coming soon".
3. **Items**: Garage / Hangar / Harbour (owned), Car Showroom / Aircraft Shop / Yacht Shop, Collections (paintings, coins, unique items, retro cars), **Residences** (Tushar, Dec 2026: homes bought purely for show; they earn nothing, unlike Investing → Real estate which pays rent).
4. **Profile**: fortune with a stacked colour bar by category, statistics, earned-by-source, badges, **Taxes**, Settings (themes, backup/restore, reset, credits for photos).

Screens are a simple stack: header with back arrow + title + balance, like the mockups. Every company can be bought **more than once** (named "Shipping Company A", "B"…), limited by slots.

### Businesses (each has its own mechanic)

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

### Items
- **Car Showroom**: brand cards (real brands/models with a photo and "Price from"), a configurator with engine tier (+15%, +35%) and equipment (Standard / Premium +40%); bought cars go to the Garage (`6B6B0EF5`, `A8086D64`, `59F62E59`).
- Aircraft Shop and Yacht Shop: same pattern (real models where sensible).
- **Collections**: Paintings use real **public-domain** paintings (e.g. Van Gogh, Monet), with a Market and My Collection tab (`DB22FD2A`). Coins, Unique items, Retro cars can follow.
- Items earn nothing but count toward net worth and statistics.

### Real-world media (how to show real photos)
- Don't download and bundle random web photos (copyright). Instead load the **lead image of the item's Wikipedia article** at runtime via the Wikipedia REST API:
  `https://en.wikipedia.org/api/rest_v1/page/summary/<Article_Title>` → `thumbnail.source`. It allows cross-origin requests. Lead images are almost always freely licensed (Wikimedia Commons).
- Store only the article title per item in data (e.g. `wiki: 'Tesla_Model_S'`). Cache the resolved image URLs in localStorage and the images in the service worker, so they show offline after the first view. Show a flat-icon placeholder while loading or offline.
- Add a "Photo credits" screen in Settings linking each image to its Wikipedia/Commons page.
- Public-domain paintings: same method (their Commons images are public domain).
- **Personal use note:** real brand names and photos are fine for Tushar's own phone. If the game is ever published to an app store, real brand names and some photos may need licences. Flag this to Tushar at that point.

### Design system (minimalist dark)
- Backgrounds: near-black `#0a0a0b` (OLED theme `#000`), surfaces `#151518` / `#1c1c21`, hairline borders `rgba(255,255,255,.06)`.
- Accent: blue (~`#3b82f6`), used for primary buttons, active tab, progress bars. Money in white/near-white (or a theme's accent); income in green; warnings (tax due, maintenance) in amber/red.
- Each business type keeps a recognisable accent colour for its header band (mockups: shipping orange, factory blue, oil teal, airline sky, IT purple, holding brown); keep them muted on dark.
- Type: system font (SF Pro on iPhone), tabular numbers for all money. Indian-style digit grouping appears in the mockups (₹-style lakhs/crores, e.g. 41,00,199.85). Ask Tushar whether he wants Indian grouping or short form ($4.1M), or make it a setting.
- Flat icons only; no emoji, no 3D. Cards with 14–18 px radius, generous spacing, very little decoration.
- Must stay fast on iPhone: re-render only what changes; never rebuild buttons under a finger (see v1 ui.js pattern).

### Suggested build order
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

---

# Part B: later batches, as built

### Batch 44 details: Fairer Finish now, IT desks, faster Shipping, v3.11 (agreed and built 25 Dec 2026)

**1. Finish now: three rates** instead of 1 Star per 10 minutes for everything. Nothing gets more expensive.

| Rate | 1 Star buys | Timers |
|---|---|---|
| Small jobs | 30 min | Construction buildings, IT projects, farm fields, car repairs and sales, theme park rides, TV shows, ride-hailing promos, mining surveys and closer looks |
| Adding a part | 20 min | Parking places, desks, dealership bay / showroom / car lot, flight routes, phone towers, warehouses, rail tracks, power plants, oil wells and contracts, mine digs, new cities, regions and branches, robot lines, connecting shops, property improvements |
| Big steps | 10 min (as now) | Levels and stages, national expansion, resorts, research, bigger grid, AI training, data centres, drug trials, new car models, clothing collections, insurance lines, megastore departments, Headquarters floors |

- Examples: house 3h 18 -> 6 Stars, Business district 36h 216 -> 72, Operating system 60h 360 -> 120, +20 places 3h 18 -> 9.
- Same as now: at least 1 Star per timer, the Robot maker's 20% off, Skip time prices, no Stars for test drives and launches.
- The Finish now sheet shows each timer's own rate. A timer that names no rate counts as a big step.
- Properties and Headquarters have their own rush code (`js/realestate.js`, `js/hq.js`): give them their rate too.

**2. IT desks:** +250 desks takes 4 hours (was 6). 15, 70 and 1,000 desks stay at 30 min, 2h and 6h. Prices stay.

**3. Shipping:** two bigger expansions, because the largest today is +20 in 3 hours.

| Expansion | Price | Takes | Opens at |
|---|---|---|---|
| +5 / +10 / +20 | as now | as now | |
| +100 | $2M | 4h | 100 places |
| +250 | $8M | 6h | 250 places |

- Back to back: 350 places (Space agency) 54h -> 27h, 500 places (Delivery giant) 75h -> 29h, both in about 8 expansions instead of 18 and 25.
- The smaller mergers (10, 20 and 70 trucks) and merger requirements don't change. Taxi doesn't change.
- Managers use the bigger ones too (`pickPack` in `js/managers.js` must respect "Opens at"; so must "fully built" in `js/paths.js`).
- Checked 25 Dec 2026 on a copy, even without the "Opens at" rule: all tests pass and the pacing robot doesn't move.

**Existing save:** only prices and times of new timers change. An expansion already running keeps its end time.

### Batch 43 details: New things to show off, v3.10 (agreed and built 25 Dec 2026)
He asked for more cars, yachts, planes and homes, and left the prices to Claude: the top ones should cost billions, and
existing items may change price too. **81 new items, 11 watches, new prices for the old ones.** Bold = new item.

**Prices** (cheap ones stay real, so the early game can still buy them; then they climb steeply)

- **Cars (49 -> 79).** Unchanged, under $200K: Mini, MX-5, Golf, Mustang, Supra, Corvette, Model S, X7, Land Cruiser, Cayenne,
  Lexus LC, Cybertruck, Taycan, 8 Series, Range Rover, GT-R, M5, 911, AMG GT, R8, G-Class.
  - Everyday, new: **Fiat 500** $20K, **Volkswagen Beetle** $30K, **Toyota Hilux** $45K, **Honda Civic Type R** $46K, **DMC DeLorean** $70K, **Audi RS 6** $130K
  - Sports and luxury: E-Type $1M, **Ferrari Testarossa** $1.5M, Continental GT $2M, Urus $2M, MC20 $2.5M, Huracan $3M, DB12 $3M,
    720S $5M, Ferrari 296 $6M, **Lamborghini Temerario** $8M, Cullinan $8M, Purosangue $10M, Spectre $12M, Phantom $15M, SF90 $20M, Revuelto $25M
  - Supercars: **Lancia Stratos** $40M, **Lexus LFA** $50M, **Lamborghini Countach** $60M, **Aston Martin DB5** $80M, **Aston Martin Valhalla** $100M,
    **AC Cobra** $120M, **Porsche Carrera GT** $150M, McLaren P1 $200M, **Porsche 918 Spyder** $200M, 300 SL $250M, **Porsche 959** $250M,
    **Bugatti Veyron** $300M, **McLaren W1** $350M, Nevera $400M, **Lotus Evija** $400M, **Ferrari Daytona SP3** $500M, **Lamborghini Miura** $500M
  - Hypercars: **Pagani Utopia** $1B, AMG One $1.2B, Jesko $1.5B, F40 $1.5B, **Gordon Murray Automotive T.50** $2B, Huayra $2B, Chiron $2.5B,
    Valkyrie $3B, **Ferrari F80** $4B, **LaFerrari** $4B, **Bugatti Tourbillon** $5B, Divo $6B
  - Legends: **Ford GT40** $10B, Centodieci $12B, McLaren F1 $25B, Boat Tail $40B, **Bugatti Royale** $75B, 250 GTO $100B, **Mercedes-Benz 300 SLR** $250B
- **Aircraft (13 -> 28).** **Icon A5** $400K, **Cessna 172** $450K, **Extra EA-300** $500K, **Robinson R44** $600K, Bell 505 $1.3M, SF50 $3.2M,
  **Pilatus PC-12** $6M, HondaJet $7M, **De Havilland Canada DHC-6 Twin Otter** $8M, Phenom $11M, **Pilatus PC-24** $13M, S-76 $13M, AW139 $15M,
  **Airbus Helicopters H160** $20M, **North American P-51 Mustang** $40M, **Supermarine Spitfire** $50M, Challenger 300 $100M, Longitude $150M,
  Falcon 7X $400M, **Embraer Lineage 1000** $500M, G650 $1B, Global 7500 $1.5B, Boeing Business Jet $4B, ACJ320neo $5B,
  **Boeing 787 Dreamliner** $20B, **Boeing 747-8** $50B, **Airbus A380** $100B, **Concorde** $300B
- **Yachts (8 -> 22).** **Hobie Cat** $15K, Bavaria $450K, Racing sailboat $900K, Princess $4.5M, Azimut $50M, **Endeavour (yacht)** $250M, Wally $400M,
  Royal Huisman $1B, **Christina O** $2B, **Sea Cloud** $3B, **Lady Moura** $4B, Sailing superyacht $5B, **Venus (yacht)** $7B, **Maltese Falcon (yacht)** $10B,
  **Black Pearl (yacht)** $15B, Lurssen gigayacht $20B, **Rising Sun (yacht)** $30B, **Octopus (yacht)** $40B, **Koru (yacht)** $70B, **Al Said (yacht)** $120B,
  **Azzam (2013 yacht)** $200B, **Eclipse (yacht)** $500B. Never mention real owners.
- **Homes (14 -> 36).** **Goa** $1M, Cotswolds $1.2M, **Ubud** $1.5M, Mumbai $2M, **Hallstatt** $2M, **Alibag** $3M, **Santorini** (article "Oia, Greece") $5M,
  SoHo $6M, **Udaipur** $7M, Kyoto $8M, Gstaad $50M, Malibu $100M, **Venice** $150M, Jackson Hole $200M, **Aspen, Colorado** $300M, **Portofino** $400M,
  Mayfair $500M, Amalfi $800M, **Saint-Tropez** $1B, **the Hamptons** (article "East Hampton (village), New York") $1.5B, Monte Carlo $2B, **Eilean Donan** $3B,
  Loire $4B, **One Hyde Park** $5B, **Central Park Tower** $7B, **Villa del Balbianello** $10B, Bel Air $15B, Palm Jumeirah $20B, **Highclere Castle** $30B,
  **Biltmore Estate** $40B, Bora Bora $60B, **Château de Chenonceau** $80B, **Umaid Bhawan Palace** $120B, **Lakshmi Vilas Palace, Vadodara** $200B,
  **Neuschwanstein Castle** $500B, **Château de Chambord** $1T
- **Paintings (30, none new).** The ten cheapest stay as they are. Bedroom in Arles $150M, Haystacks $200M, Water Lilies $300M, Irises $400M, The Scream
  $1B, Wheatfield $1.2B, Moulin de la Galette $1.5B, Cafe Terrace $2B, Impression, Sunrise $3B, Gauguin $3.5B, Sunflowers $5B, Card Players $6B,
  Grande Jatte $7B, Milkmaid $10B, The Kiss $20B, Pearl Earring $40B, Starry Night $75B, Birth of Venus $100B, Night Watch $150B, Mona Lisa $1T
- **Watches: new shop (11)**, place "Watch box", no options. **Casio F-91W** $25, **Cartier Tank** $4K, **Omega Speedmaster** $10K, **Breitling Navitimer** $25K,
  **Rolex Submariner** $50K, **TAG Heuer Monaco** $100K, **Rolex GMT-Master II** $500K, **Rolex Day-Date** $2M, **Rolex Cosmograph Daytona** $10M,
  **Audemars Piguet Royal Oak** $100M, **Patek Philippe Nautilus** $1B

**Rules**
- As now: no income, count toward the fortune at the price paid, 70% of the price paid back, the megastore perk takes off 10%.
- New named ships, castles and palaces can be bought only once (a flag on the item; today `unique` is per category).
- Filter buttons in each shop, using the groups above (Classics too for cars).
- New items show their Wikipedia lead photo. Each article had one on 25 Dec 2026: check that each photo fits the item.

**Existing save:** nothing breaks and nothing needs selling. Every owned item keeps the price that was paid for it, so the fortune
and its 70% resale don't change. Checked 25 Dec 2026: the 22 Dec backup run 30 days ahead with old and new prices came out the same.

**For the build:** new items and prices in their own files (`js/data/cars.js` plus one new file, e.g. `js/data/vanity.js`). Never
change or reuse an id. Tests with fixed prices need the new ones: `tools/test.js` (SF90, Starry Night), `tools/tests/cars.js` (250 GTO).

**Decided while building:** Ubud shows the photo of Ubud Palace (the article "Ubud" shows a traffic jam). The car shop has two rows
of buttons: group, then brand (only brands in that group). Yachts also got a "Famous ships" button. The groups of the other
shops are ours: aircraft and yachts by kind, homes by place, paintings by period, watches by price.

### Batch 42 details: Super mergers, v3.9 (agreed 24 Dec 2026, built 25 Dec 2026)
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

**Measured after building** (`tools/balance.js`; no number was changed)
- Megastore, everything open: $20.1B/hr if the front page is never used, $29.3B by hand with a simple rule ($31B to $32B if you also save
  lists for a hot page), 1.19 times that with all 8 suppliers ($35B to $37B), $27.0B with a manager. On its own income only, everything is open on day 8.
- Robotaxi: $86.5B/hr by hand, $97.6B with the best software, $74.7B with a manager. On its own income only: cars in every city
  on day 7, the best software on day 8.
- Testing a city again right away after a grade 1 or 2 (free, it only costs taps) gives ~$104B, ~$112B with the best software. The
  agreed rules allow that, so it stayed.

**Decided while building (not in the agreed details)**
- Departments open one at a time, in any order.
- The front page that is on now can still be planned late, for the hours it has left; it then uses up the whole list.
- A test result worse than the licence that is still running can wait until that one ends (its team stays busy). Taking it asks first.
- The "licence" to-do also covers a city without a licence and one whose licence ended.
- The manager starts the next test 48 hours before a licence ends, and buys all cities before software.
- With two fully built companies of a type, the one that has expanded is used. Steps nobody started are open to whichever company starts first.
- Two new daily goals: plan front pages, and finish test drives.

### Batch 41 details: Faster check-ins (v3.8, agreed 24 Dec 2026, built 25 Dec 2026)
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

**Decided while building (not in the agreed details)**
- "Going back ends the round" = coming back to Today's main page yourself (back arrow, swipe, or tapping Today). Going back from a
  page deeper inside a company, or a trip to another tab, doesn't end it: finishing a to-do often needs that.
- Income: companies that earn by selling (their row shows sales) count with their average per hour. Tax overdue = 0.
- The pills show from 2 companies. Coming back to the game from another app counts as opening the page: a fresh order.
- The board's to-do now opens inside Today, like all the others, so Back leads to Today (it used to lead to Profile).

### Batch 40 details: Real rocket launches (v3.7, agreed 24 Dec 2026, built 25 Dec 2026)
Numbers come from a simulation of 400 days: small changes are fine if `tools/balance.js` shows one is off.

**Where:** a "Launch pads" card on the Space agency's screen, above the next stage. The 12 stages keep their
prices, times and income. The Holding company doesn't change.

**How it plays**
- The stage "First rocket" opens the first launch pad. Later stages open more (table below).
- New customers come every 8 hours and wait 24 hours. Each has one cargo to launch.
- Booking a launch: choose a rocket, the cargo and a launch window. A pad holds one booked launch at a time.
- Launch windows are at 0:00, 6:00, 12:00 and 18:00, and must be at least 2 hours away. The weather for the next
  24 hours is shown and is always right: clear 35%, cloudy 30%, windy 22%, storm 13% of the time.
- The chance of success is shown before booking:

  | Rocket | Carries | Clear | Cloudy | Windy | Storm |
  |---|---|---|---|---|---|
  | Small | 1 cargo | 97% | 93% | 85% | 65% |
  | Medium | up to 2 | 96% | 88% | 70% | 45% |
  | Heavy | up to 3 | 95% | 80% | 55% | 25% |

- Launching is free: the customer pays for the rocket. The pad and the wait are what it costs you.
- Success: every cargo on board pays per hour for 3 days, as part of the company's income (taxed, boosts count).
- Failure: the insurance pays 10% of what the cargo would have earned, at once. Pads and stages are never lost.
- Launches also happen while the game is closed. Stars can't speed them up.

  | Stage done | Opens | New cargo | Pays per hour, for 3 days |
  |---|---|---|---|
  | 4 First rocket | Pad 1, small rocket, 2 customers every 8 hours | Small satellite | $45M |
  | 5 Orbital launch | Medium rocket | Weather satellite | $55M |
  | 6 Satellite network | Pad 2 for sale ($5B) | Internet satellites | $70M |
  | 7 Reusable boosters | Heavy rocket, 3 customers | Space telescope | $85M |
  | 8 Crewed capsule | | Space tourists | $110M |
  | 9 Space station module | Pad 3 for sale ($15B), 4 customers | Station supplies | $135M |
  | 10 Moon lander | | Moon rover | $185M |
  | 11 Moon base | | Moon base parts | $250M |
  | 12 Mars mission | | Mars probe | $350M |

- Customers bring one of the 3 newest cargos. What they pay differs by up to 15%.

**What it adds** (4 check-ins a day): $1.2B/hr becomes ~$1.6B at stage 4, $20B becomes ~$29B with all 12 stages.
Once a day still gives +12% to +42%. Anyone who never launches earns exactly what they earn now.

**Manager:** books launches every 8 hours, when new customers come: the best cargo, on the biggest rocket with at
least an 80% chance. After the fee about 10% less than by hand. Two switches: "Book launches" (on for new managers,
off for managers hired before this batch, so their fee doesn't change by itself) and "Start the next stages" (as
now, also buys pads). 10% with either switch on, 3% with both off.

**Also:** to-do "A launch pad is free" (only with customers waiting); daily goal "Launch 2 rockets"; history lines
for the first launch, first tourists, first Moon and first Mars cargo; statistic "Rockets launched".

**Existing save:** nothing is taken away. An agency past First rocket gets its pad at once.

**For the build:** new files `launches.js` in js/data, js/biz, js/screens and tools/tests. Only for type `space` (it
shares the `programme` mechanic with the Holding). Weather and customers from `E.mix(seed, window or round)`; save the
weather and the chance with the booking, because Skip time moves the clock. Pad prices go through `E.up`.

**As built:** all numbers as agreed. Measured with `tools/balance.js` over 400 days: 4 check-ins a day $1.21B → $1.58B at stage 4
and $20.1B → $28.3B with all 12 stages; once a day +12% to +42%; a manager after the fee 9% to 13% less than by hand.
Filled in while building: "Book launches" only counts for the manager's fee once there is a launch pad (before that there is
nothing to book, so it stays 3%); insurance money is taxed at 16%, like the company's income; the history's "first launch" is
the first one that works; only launches you booked yourself count for the daily goal, when they fly.

### Batch 39 details: Faster IT company (v3.6, built 23 Dec 2026)
**Why:** mergers use up IT companies, and building a new one to $5B took 5 to 7 days (a bank reaches the $20B vault
in about 3). Tushar grows 3 IT companies side by side, so the help must reach all of them at once.

1. **Bigger office upgrade:** a 4th desk pack, +1,000 desks, $60M, 6 hours. The other packs, "one at a time" and
   the 5,000 desk limit stay.
2. **Two executives.** They belong to the player, not to a company: they work for every IT company, now and later,
   and are never lost in a merger. Pay once per rank, ranks in order, no salary, permanent. Not directors (no seat,
   no downside) and not boosts. Shown on the IT company screen.

   | Executive | Speeds up | Rank 1 | Rank 2 | Rank 3 |
   |---|---|---|---|---|
   | Chief Technology Officer | projects | 1.25x, $2B | 1.5x, $10B | 2x, $50B |
   | Chief Operating Officer | office upgrades | 1.25x, $1B | 1.5x, $5B | 2x, $25B |

   "2x" = half the time. Only projects and office upgrades started after hiring are faster.
3. **"Hire the whole team" button** on a project: shows the total cost, then hires every missing role and starts it in one
   tap. Also for several projects at once (+1, +10, Max). "Cheapest" uses normal interviews and middle developers instead.
   Free staff count first. Suggested terms: recruiter (advanced hiring), skill at least 36 for senior developers,
   18 designers, 15 testers, and a team lead who is just good enough. If desks are short, say how many are missing.
4. **Headquarters and board timer effects** (`E.quick`) also apply to IT office upgrades (today they don't).
   Not to projects: those are the CTO's job.
5. **Shorter big projects:** Operating system 90 -> 60 hours, Search engine 48 -> 36. Pay and team needed unchanged.

**Existing save:** companies, staff, desks and running projects stay as they are; running timers keep their end time.
Executives start at rank 0 (new field with a default). Merger requirements and all other IT numbers are unchanged.

**Expected** (simulated: plenty of cash, check-ins every hour 8:00-23:00, HQ and board not counted). Days from scratch:

| | $1B | $2B | $5B | $5B, Operating systems only |
|---|---|---|---|---|
| Before | 2.6 | 3.6 | 5.4 | 7.0 |
| Batch 39, no executives | 1.4 | 1.8 | 3.0 | 3.7 |
| Both at rank 2 | 0.9 | 1.1 | 1.8 | 2.4 |
| Both at rank 3 | 0.7 | 0.9 | 1.5 | 1.8 |

Best project pay of a full 5,000-desk company, before wages: about $136M/hr -> $156M/hr, and about $310M/hr with a
rank 3 CTO. Accepted: small next to the big mergers.

## Batch 38: Expansion by business size (agreed and built 22 Dec 2026, v3.5)
**Why:** every business gets the same three steps (batch 36), and the four biggest even get half of Worldwide. Price and
income should follow the size of the business: starters stay worth expanding, but advanced businesses get a bit more.

**Five groups**, by what a fully built company earns on its own per hour (each about 10x the one before):

| Group | Own income/hr | Businesses |
|---|---|---|
| 1 | under ~$10M | Shop, Farm, Restaurant, Dealership |
| 2 | ~$10M-100M | Taxi, Shipping, Factory, Construction, IT, Theme park, Hospital, Clothing |
| 3 | ~$100M-1B | Mining, Insurance, TV network, Food giant, Ride-hailing |
| 4 | ~$1B-10B | Power, Telecom, Chip maker, Railway, Car maker |
| 5 | over $10B | Oil & Gas, Airline, Bank, Space agency |

**Numbers** (extra income per hour, price, hours to pay back):

| Group | National | Continental | Worldwide | All three |
|---|---|---|---|---|
| 1 | +$100M, $5B, 50h | +$1B, $60B, 60h | +$12B, $840B, 70h | +$13.1B |
| 2 | +$150M, $7B, 47h | +$1.5B, $84B, 56h | +$16B, $1.04T, 65h | +$17.65B |
| 3 | +$200M, $9B, 45h | +$2B, $106B, 53h | +$20B, $1.24T, 62h | +$22.2B |
| 4 (as before) | +$300M, $12B, 40h | +$3B, $150B, 50h | +$25B, $1.5T, 60h | +$28.3B |
| 5 | +$500M, $18B, 36h | +$4.5B, $205B, 46h | +$28B, $1.54T, 55h | +$33B |

- The half-size Worldwide for the big four (`smallLast`) goes away.
- Agreed results: Shop about $14B/hr (this replaces batch 36's "$20B to $50B" goal for starters), Oil & Gas $44B,
  Airline $47B, Space agency $53B, Bank about $58B (up to $75B with the widest gap; above Pharma, below Payments).
- Unchanged: build times (12h, 24h, 48h), what "fully built" means, one expanded company per type, tax, boosts, managers,
  and keeping the steps after a merger.
- **Existing save:** bought steps stay and earn the new income. Once only: for each step bought at the old price (a running
  one too, and steps waiting in `s.expanded`), a lower new price pays the difference back; a higher one costs nothing.
  With a director's discount, only the same share is paid back (never more than was paid). `paid` goes down by the refund,
  so net worth stays the same. Needs a "done" mark in the save, like `slotRefund`.

**Measured when building** (per hour, fully built, after costs): Taxi $22M (500 Phantoms), Construction $9.7M per site with no
limit on sites, Dealership $3M-7M, IT $51M, Clothing $12M. Taxi and Construction were planned in group 1; Tushar moved both
to group 2 before publishing. A Shop ends at $13.1B/hr before boosts.

## Batch 37: More themes (agreed and built 22 Dec 2026, v3.4)
- 8 new themes next to the 6 existing ones, which don't change. All free, no unlocking. No
  "Automatic" (follow the iPhone) option.
- Same place: Profile → Settings → Theme. The list gets two headings: **Dark** (Graphite, OLED Black,
  Midnight Blue, Forest, Plum, Black & Gold, Ember, Rosewood, Ocean, Espresso, Mono) and **Light**
  (Light, Ivory, Blush).
- Save: nothing changes; everyone stays on their current theme (`settings.theme` just gets new ids).
- Income stays green, warnings amber, overdue red in every theme; shades differ where they would look
  like the accent. All text and button colours below reach 4.5:1 contrast on every background.

| Theme | id | bg | surface | surface-2 | line | text | muted | accent | accent-text | green | amber | red |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Black & Gold | `gold` | #0b0a07 | #171510 | #221f17 | rgba(255,225,150,.08) | #f2f2f5 | #989080 | #d9b04c | #1a1405 | #34d399 | #ff8f3d | #f0605a |
| Ember | `ember` | #0f0a08 | #1b1411 | #281d18 | rgba(255,190,150,.08) | #f2f2f5 | #a08d84 | #e8703a | #1c0a03 | #34d399 | #f7c23c | #f2556a |
| Rosewood | `rosewood` | #10070a | #1d1015 | #2b181f | rgba(255,170,195,.08) | #f2f2f5 | #a5878f | #f07fa4 | #26060f | #34d399 | #f5a524 | #f5543f |
| Ocean | `ocean` | #041012 | #0b1c1f | #122a2e | rgba(130,235,245,.08) | #f2f2f5 | #7fa0a4 | #2cc8d6 | #03181b | #4ade80 | #f5a524 | #f0605a |
| Espresso | `espresso` | #0e0b09 | #1c1714 | #29221d | rgba(255,225,200,.08) | #f2f2f5 | #a3958a | #d9b796 | #20150c | #34d399 | #f59a24 | #f0605a |
| Mono | `mono` | #0c0c0c | #171717 | #222222 | rgba(255,255,255,.08) | #f2f2f5 | #929292 | #f0f0f0 | #111111 | #34d399 | #f5a524 | #f0605a |
| Ivory | `ivory` | #f5f0e4 | #fffdf7 | #ece5d5 | rgba(70,50,10,.10) | #1b1812 | #6a6353 | #1f5c42 | #ffffff | #0a7049 | #925806 | #ba2c26 |
| Blush | `blush` | #faf0f2 | #ffffff | #f4e4e8 | rgba(90,10,40,.09) | #1c1216 | #746067 | #a81e5b | #ffffff | #0a7049 | #925806 | #bf2d1a |

- Ivory and Blush also need the light theme's `--shadow`, and every `[data-theme="light"]` rule in
  style.css (badge/pill colours, Power chart colours) must cover them too.
- Look for fixed colours in the CSS and screens (e.g. white text on an accent button) that break with
  pale accents: Mono, Espresso, Black & Gold.
- Test: every theme in `THEMES` has a CSS block. Browser: check a few screens in Mono, Ivory and Blush.

## Batch 36: Expansion levels + smaller Holding (agreed and built 22 Dec 2026)
**Why:** older businesses must stay relevant. Today a fully built Shop stops at $0.9M/hr while late mergers earn
$55B to $530B. Goal: every older business can end at about $20B to $50B/hr; the late mergers stay ahead, so new ones stay exciting.

**Expansion.** A fully built company can expand three times, in order, one at a time. Each step adds a fixed, steady income
on top of what the company already earns (fixed amounts, not multipliers):

| Step | Cost | Extra income | Pays back | Takes |
|---|---|---|---|---|
| National | $12B | +$300M/hr | 40h | 12h |
| Continental | $150B | +$3B/hr | 50h | 24h |
| Worldwide | $1.5T | +$25B/hr | 60h | 48h |

- Who: all 21 core businesses, plus Clothing brand, Food giant, Ride-hailing app, Car maker and Space agency. Not the later mergers.
- Oil & Gas, Airline, Bank and Space agency already earn a lot: their Worldwide costs $750B and adds $12.5B/hr.
- "Fully built" = `Paths.FULL` for core businesses (a path isn't needed). For the five mergers (Claude's proposal, not
  discussed): Clothing 10 collections launched, Food giant 6 regions and 6 brands, Ride-hailing 12 cities, Car maker 6 lines,
  Space agency 12 stages.
- One expanded company per business type (all Shops count as one type, and all Factories).
- No extra chores. Tax, managers' share and boosts work on the extra income as usual.
- An expansion is never lost: if a merger uses the company up, the next one of that type gets its steps back for free
  once it is fully built.
- Existing save: nothing changes by itself and nothing is taken away.

**Holding:** tops out at about $800B/hr (was $2T) and all 12 stages together cost about $35T (was about $93T). It still
starts at $60B/hr. Tushar doesn't own one yet.

**Check when building:** the pacing robot must not move (nothing here starts before $12B); run `tools/balance.js` for the
final incomes: Shop about $28B, Telecom $32B, Railway $35B, Oil & Gas, Airline, Bank and Space agency about $27B to $36B
(a Bank with a wide gap up to $58B).

### Batch 35 details: Testing and polish (built 22 Dec 2026, v3.0, agreed with Tushar)
- No new features, no prices or incomes changed. Tested on copies of Tushar's two real saves.
- Today tab: a card for a company with nothing in it (IT without staff, a fleet without vehicles, no
  building, no cars, no oil contract, no flights).
- Light theme: darker green, amber, red and badge colours. Unavailable buttons are grey with a readable price
  in every theme. Dark text on the Forest theme's green buttons.
- Offline: an error page from the website is never stored over a good file; a new version is downloaded fresh.
- The version on the Profile tab was still 2.16.

### Batch 34 details: Board of directors (built 22 Dec 2026, v2.17, agreed with Tushar)
- Its own page, opened from Headquarters. News about the board goes in the Today tab.
- 3 seats, 8 made-up directors. Each has one strength and one trade-off for the whole empire.
- Hiring costs 12 hours of income. A director can be swapped once every 7 days.
- Doesn't count towards the 3 boosts per company. Numbers are first guesses.

| Director | Strength | Trade-off | |
|---|---|---|---|
| Finance | Tax 15% lower | Upgrades cost 5% more | agreed |
| Growth | Income 6% higher | Tax 10% higher | agreed |
| Builder | Timers 10% shorter | Income 2% lower | agreed |
| People | Managers take 8% instead of 10% | Timers 5% longer | filled in by Claude |
| Investor | Dividends and rent 15% higher | Business income 2% lower | filled in by Claude |
| Deal maker | Merger fees and takeovers 10% cheaper | Tax 5% higher | filled in by Claude |
| Events | World event bonuses 25% stronger | Upgrades cost 5% more | filled in by Claude |
| Thrifty | Upgrades cost 8% less | Income 2% lower | filled in by Claude |

Tushar agreed to 8 directors but saw only the first 3; the other 5 were listed for him afterwards.
Use them unless he changes them.

Filled in while building (Tushar hasn't seen these yet):
- You need a headquarters first. "Once every 7 days" is per seat. A swap costs the 12 hours again. Seats can't be emptied.
- The 12 hours are your steady income without boosts, counted like the weekly race.
- "Income" is companies, rent and dividends; the Investor's "business income" is companies only.
- "Upgrades" is what makes a company bigger for good (levels, places, land, lines, research, branches, regions, merged
  companies' stages). Not vehicles, planes, rides, plants, wells, towers, stock, staff, the headquarters or real estate.
- People: only managers with a real job (10% → 8%); the 3% tax-only share stays.
- Level skips in a merger keep their price; only the fee is cheaper.

### Batch 33 details: Big orders + A rival (built 22 Dec 2026, v2.16, agreed with Tushar)
Both live on the Today tab. Prizes are cash, not Stars. Nothing is taken from an existing save.

**Big orders**
- Every 48 to 54 hours a made-up customer asks for 2 or 3 of your companies. The first comes an hour after you own 3.
  One open at a time. 24 stories need certain businesses, 4 fit any companies (1 in 5 orders, or when nothing else fits).
- 48 hours to send everyone. A company sent earns 25% less for 6 hours. Paid when the last one is sent.
- Pays 4 hours of the whole empire's income when it came in, and always at least twice what the work costs.
- "No thanks" takes the card away (until you send someone). If a company it still needs is closed or merged, the order ends.

**A rival**
- Races run from Monday 0:00 to Sunday midnight against one of the 10 people on the rich list, never the same twice running.
- What counts: growth of income per hour. Boosts, world events, suppliers, robot teams and big orders don't count; paths and perks do.
- Target: your average growth over the last 3 weeks x a level (1.1x harder after a win, 0.85x after a loss, between
  0.6 and 1.6). Always +2% to +300%. First race: the Sunday papers, or +10% without any.
- Prize: 6 hours of income, collected on Today. A prize you forget is added to the next result. Wins on Profile and in
  Company history.

### Batch 32 details: Robot maker + Two paths (built 22 Dec 2026, v2.15, agreed with Tushar)
**Robot maker** (merger, $80B fee): needs a Chip maker with 5nm chips, a Large factory at stage 50 and Mining that
has earned $2B. As built: $10B/hr steady + production lines; $15B/hr at the start, $345B/hr at usual prices with
5 kinds x 5 lines ($8.7T invested; a manager with the switch on gets there in about a week).
- Kinds and $/hr per line: home helpers 5B, warehouse 8B, farm 12B, surgeons 18B, space 24B. A line takes 8 hours,
  3 at once, and costs 18 to 34 hours of its own work.
- Robots wait in a store that holds 24 hours of each kind. Prices change every 8 hours (up to 25% to 50% either way).
- Robot teams: $100B of robots (usual price, any kind) = +2% income in another company, at most 5 there and 20 in all,
  worn out after 14 days. Not in a Robot maker itself. A worn-out team stays visible until replaced or cleared away.
- Manager: replaces worn-out teams, sells what is dearer than usual or would overflow; switch: builds lines.
- Perk: finishing a timer with Stars costs 20% less (companies, headquarters and real estate).

**Two paths** (free and permanent; only fully built companies that aren't mergers)
- Luxury: +20% income, tax due every 48 hours. Easy: +8%, tax due every 7 days, manager takes half the usual share.
- Lost when the company is used up in a merger (the merge sheet warns). A path's tax time counts before a strength's.
- Choosing never makes a running bill overdue: at least 24 hours are left. Not possible while tax is overdue.
- "Fully built" is about size, e.g. top level, all parking places, all flights, all contracts, 90% of people with 6G
  (list: js/paths.js -> FULL). What is still missing shows just above "Close company".

### Batch 31 details: Railway + Delivery giant (built 22 Dec 2026, v2.14, agreed with Tushar)
As built: Railway starts at up to $0.95B/hr (London to Paris) and reaches $6.89B/hr with all 22 tracks ($282B
invested). 10 trains; the best split is 7 passenger trains by day (8:00 to 20:00) and 3 by night, moved by up
to 3 by the news. Day and night have their own split, and the coming one can be set early.
Delivery giant: $8.5B/hr + warehouses; starts ~$15.6B/hr, about $250B/hr with 12 places × 5 warehouses ($6.4T).
Orders change every **12** hours (with 8, a manager earned more than playing by hand 4 times a day).
3-day pays 25%, next-day 55%, same-day 100%, broken 20%. December: 20% more orders, each pays 25% more.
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

### Batch 30 details: Insurance company + Payments company (built 22 Dec 2026, v2.13, agreed with Tushar)
As built: Insurance reaches ~$256M/hr with perfect answers, ~$215M/hr with the manager's ($6.35B
invested). Homes $400M, travel $900M, ships $1.8B, satellites $3B. Customers wait for a day (3 rounds).
Payments **starts at $6B/hr, not ~$4B**: a bank with $50B in the vault can already earn $4B. 12 kinds of
shop ($2.38T) bring it to $82B/hr. A setting 1, 2, 3 or 4 steps off keeps 92, 78, 62 or 50%.
**Insurance company** ($250M, up to ~$250M/hr; merges into the Payments company)
- Every 8 hours 6 customers apply, each with 3 clues about their risk. Accept, charge more or refuse.
- Policies run for 3 days. Claims can shrink the profit, never below zero.
- Starts with cars; homes, travel, ships and satellites are unlocked later.
- Manager: decides for you, but is less sharp on tricky cases.

**Payments company** (merger, ~$12B fee, starts ~$4B/hr, up to ~$80B/hr)
- Needs: Insurance that has earned $10B, Bank with $20B in the vault (was $50B until v3.1), IT that has earned $2B.
- Sign up shops, set how strict fraud checks are: too strict loses customers, too loose lets fraud
  in. The best setting moves every 8 hours, with hints.
- Manager: adjusts the checks. Signing up shops is a switch.
- Perk: buildings, used cars, IT projects and crops sell for 10% more.

### Batch 29 details: Suppliers + Restaurant chain (built 22 Dec 2026, v2.12, agreed with Tushar)
As built: 12 branches with the best menu average about $0.93M/hr ($10.3M invested). Every guest pays
$40; dishes move up to 20 popularity points at midnight. Slots 31 to 36 cost 400Qa to 400Qi (cheaper since v3.2, see SPEC.md). Today
speaks up when the menu earns under 85% of the day's best, and when a supplier link is free.
**Restaurant chain** ($110K, up to ~$1M/hr with 12 branches; merges into the Delivery giant, batch 31)
- Choose 6 of 18 dishes. Each has a cost, a cooking speed and a popularity. Too many slow dishes and
  the kitchen can't keep up.
- Tastes change once a day.
- Manager: updates the menu. Opening branches is a switch, off at first.

**Suppliers** (a button on the supplier's own page)
- The customer earns +5%, or +10% if the supplier earns at least a tenth of what the customer does.
- Free. A supplier has at most 2 customers, a customer 1 supplier. A link can be changed once a day.
- It ends when either company is closed or merged.

| Supplier | Can supply |
|---|---|
| Farm | Restaurant, Food giant, Theme park |
| Oil & Gas | Airline, Taxi, Shipping |
| Mining | Construction, Factory, Car maker |
| Power | Factory, Chip maker, AI lab |
| Chip maker | IT, Telecom, Car maker |
| Telecom | Ride-hailing, TV network, Bank |

**Slots:** the ceiling goes from 30 to 36 (owning one of everything will need 34). Prices keep climbing.

### Batch 28 details: the Today tab (built 22 Dec 2026, v2.11, agreed with Tushar)
Layout only: no prices, income, Stars or save changes.

**Bottom bar:** Investing · Business · **Today** · Items · Profile (check-list icon). The game still
opens on Business.

**Moves from Business to Today, in this order:** phone calls waiting; world event banner; to-do
list; this week's challenge and daily goals; backup reminder; Sunday newspaper (at the top while unread).

**Stays on Business:** income, wages, manager fees, Boost for every business, Start a business,
Mergers, slots, Managers, My companies. Income is the first thing on the page.

**Number on the Today icon:** to-dos + waiting calls + an unread newspaper. Unfinished goals don't
count. Hidden at zero. It must stay right while another tab is open.

**Nothing to do:** Today shows "All caught up", with the goals and newspaper below.

**Going back:** a company opened from a to-do goes back to Today.

**Stars screen:** the Empire boost card moves here from Profile, below Skip time and above "Boosts
running". The full goals list becomes one line ("Daily goals: 2 of 3 done") that opens Today.
Streak and milestones stay. Update the hint text that says where to find the Empire boost.

Later features (big orders, the rival's race, board news) go in Today; hiring the board gets its own page.

### Batch 27 details: Takeovers (built 22 Dec 2026, v2.10, agreed with Tushar)
Numbers marked ~ are first guesses: tune them while building with `tools/balance.js`.

**Where it goes**
- The World rich list card on Profile becomes tappable and opens a list of 10 **made-up** people
  (never real billionaires), with the player placed among them by fortune. The rank number
  itself (`richRank` in js/weekly.js) stays as it is.
- Each person has one company for sale: show its size, income, strength and asking price.
- Opens at $10M net worth, so the early pacing doesn't change.

**What you can buy**
- 10 types: Shop, Taxi, Shipping, Factory, Theme park, Hospital group, Oil & Gas, Power, Telecom,
  Airline. No merged companies.
- Each is ~40 to 70% built. After buying, it is run like any other company of that type.
- Needs a free business slot. Comes without a manager.
- A week after selling, that person offers a different company.

**Making a deal**
- Asking price ~1.5x what building it yourself would cost. Secret lowest price ~1.1 to 1.35x.
- Up to 4 offers; they counter each one. Personality is the clue: in a hurry (drops quickly),
  proud (walks out over low offers), careful (small steps), friendly (one extra offer).
- If talks fail nothing is lost: they return after 24 hours with a new secret price.

**Strengths: one per bought company, never a weakness**

| Strength | Effect |
|---|---|
| Loyal customers | Earns 15% more |
| Clever accountants | 25% less tax |
| Great team | Its manager takes half the usual share |
| Relaxed tax office | 7 days to pay tax, not 3 |
| Big fans | Boosts on it are 50% stronger |
| Careful drivers (Taxi, Shipping only) | New vehicles last 20% longer |

**How it fits with the rest**
- Mergers: a bought company can be used up in one, but its strength is lost; warn first.
  "Has earned $X" starts from zero when you buy it.
- Closing it pays the usual 30% of its value: buying to resell must never make a profit.
- Two badges and a line in Company history. No Stars.
- No new manager job (buying is a one-off choice).
- Existing save: nothing changes until the player buys something.

As built, choices the details didn't cover:
- After the last offer the seller names a final price: pay it or end the talks. Leaving the sheet
  ("Decide later") keeps the talks where they are.
- Offers are whole % of the first asking price, from 50%, each higher than the last. An offer you
  can't pay, or without a free slot, isn't made (and doesn't use one up).
- Proud people walk out below 85% of their secret lowest price.
- Shops for sale are Large chains, factories are Large factories.
- Names: the seller's last name + a word ("Quenby Cabs"). "Invested" shows what you paid.
- "Big fans" makes bought and phone-call boosts stronger, not world events.
- Badges: Dealmaker (1 takeover), Empire builder (5).

### Batch 26 details: Resort group, 250 Stars a day, Oil & Gas in a merger, stronger boosts (built 22 Dec 2026, agreed with Tushar)
Numbers marked ~ are first guesses: tune them with `tools/balance.js`.

**A. Resort group (merger, $30B fee)**
- Uses up: Theme park with all 32 plots; Airline with 50 flights launched; Construction company
  that has earned $5B. Checked only, kept: any one hotel owned in Real estate.
  New requirement kinds in `biz/mergers.js`: plots, flights, hotel (hotel works like `shares`:
  never used up). If several airlines or parks are big enough, use up the smallest.
- 10 real places of four kinds: beach, ski, city, safari. Build a resort in each. Seasons follow
  the real calendar and the hemisphere: ski is full in winter, Australia peaks in December.
- Every 8 hours a new group of travellers wants one kind of holiday. The player chooses which
  resorts the charter planes fly them to. Missing a round means less profit, never a loss.
- Income: $20B/hr from the start, ~$180B/hr fully built (after costs), between Media group and
  AI lab. For comparison: a complete airline makes about $14B/hr.
- Manager: sends the planes every 8 hours (also while the game is closed) for the usual 10%.
  Building new resorts is a switch, off until switched on. By hand 4 times a day still earns
  a little more.
- Perk: rent from Real estate +10%.
- Not discussed, choose sensible values: the places, building prices and times, number of planes.

**B. 250 Stars a day** (`goals` in js/data.js)
- Daily goals: easy 25, medium 50, big 75, all three +50 = 200 (was 15/30/45 + 30 = 120).
- Check-in streak: first 20, +5 a day, 50 from day 7 (was 5 → 35). Missed days: still back 2.
- So 250 every day from day 7. Weekly challenge (150), event goal (40) and phone calls stay
  as extras on top. Star prices and the 24h skip limit stay the same (boost strength: see D) (Tushar knows 250 a day
  nearly pays for the full 24h of skips every day).
- Old saves keep their Stars and streak day. Still nothing in dev mode.
- Update the comments in data.js / goals.js, the tests, and "Stars a day" in CLAUDE.md.

**C. Oil & Gas joins the Space agency** (rocket fuel)
- Extra requirement: `earned`, oil, $500M ("Oil & Gas company that has earned $500M").
- A Space agency already owned stays as it is.
- Check it still clearly out-earns what it uses up; update its texts and tests.

**D. Stronger boosts, and a limit** (`stars` in js/data.js)
- Only the percentages change; Stars and hours stay the same:
  all businesses g1 +10% → **+50%**, g2 +25% → **+100%**;
  whole empire e1 +15% → **+60%**, e2 +30% → **+125%**.
- Boosts for one company stay exactly as they are, prices too (Tushar decided against cheaper).
- New limit: at most 3 boosts running on the same company (a number in data.js, checked in
  `Economy.buyBoost`). All-business and Empire boosts have no limit and don't count toward it.
  With 3 running, the boost sheet says so and when the next one ends, and can't take Stars.
- Boosts already running keep their old strength until they end, even if a company has more
  than 3.
- Tests to update: tools/test.js checks that use g1 and e1; add checks for the limit.

As built, choices the details didn't cover:
- Places, cheapest first: Paris (yours from the start), Gold Coast, Zermatt, Kruger, Santorini,
  Queenstown, Tokyo, Serengeti, Aspen, Maldives ($60B to $240B). Three sizes (×1, ×2, ×3 the
  price; 24h, 36h, 48h), two building teams. A resort takes as many planes as its size.
- 2 planes at first, 12 at most ($40B to $220B each). Wanted holiday ×2, unwanted ×0.5.
- Planes keep flying the same routes until changed, so a missed round only costs profit.
- Travel boom also gives Resorts +30%. Three phone calls can be about a resort.
- When several companies are enough for an `earned` or `flights` need, the smallest is used up.

## Batch 25: Headquarters and Charitable foundation (agreed and built 22 Dec 2026, v2.8)
Both go in a new "Your legacy" section on the Profile tab. No business slot, no tax, no manager.
An existing save doesn't change until the player starts one.

**Headquarters**
- One building, in New York, London, Dubai, Mumbai, Singapore or Tokyo, with a real photo of the
  city. $250M in every city: the choice is only about looks. Moving costs 10% of what was put in.
- Departments, 5 levels each:

  | Department | Each level | At level 5 |
  |---|---|---|
  | Legal | tax bills 2% smaller | 10% smaller |
  | Research | new timers 3% shorter | 15% shorter |
  | Press office | phone call offers 10% bigger | 50% bigger |

- Levels cost $500M, $3B, $18B, $100B, $600B and take 4h, 8h, 12h, 24h, 48h. One job at a time;
  Stars can finish it.
- Legal multiplies with the Holding company perk (0.9 × 0.9 = 19% off in total).
- Research counts for timers started afterwards: upgrades, construction, new products and
  research. Not for drug trials, auctions, mines and contracts.
- Trophy lobby ($1B): show up to 3 items the player owns (cars, paintings, jets…).
- Tower blocks: 10 storeys (40 m) each, no limit, earn nothing. First $1B, each next one twice as
  much. Height = blocks × 40 m, compared with real buildings (9 blocks beat the Eiffel Tower, 330 m;
  21 beat the Burj Khalifa, 828 m).
- Everything spent here counts toward net worth. It can't be sold.

**Charitable foundation**
- Opens at a net worth of $1B. Money given is gone: earns nothing, lowers net worth, no Stars.
  It adds to a "lives changed" score.
- Four causes (clean water, schools, hospitals, vaccines), each with the same 5 projects in order:

  | Project | Cost | Lives changed |
  |---|---|---|
  | 1 | $10M | 20,000 |
  | 2 | $200M | 400,000 |
  | 3 | $4B | 8 million |
  | 4 | $60B | 100 million |
  | 5 | $1T | 400 million |

- Give any amount at a time; a bar fills until the project is done. Then a thank-you letter and an
  entry in Company history.
- All 20 done = about 2 billion lives, "1 in 4 people on Earth". After that, keep giving at $5,000
  per life.
- Three badges: 1 million, 100 million and 1 billion lives.

## Batch 24: Pharma company and Media group (agreed and built 22 Dec 2026, v2.7)
Numbers come from a rough simulation: small changes are fine if tools/balance.js shows one is
off. Both get tax, to-do reminders, daily goals, history, phone calls, names that can be changed
and a manager. Nothing in the existing save changes until the player merges.

**Pharma company** ($8B fee)
- Needs (used up): Hospital group with 100 doctors, Large factory at stage 40, Bank with $5B in
  the vault. "Doctors" is a new requirement kind.
- Drugs go through trials in labs: 3 phases of 8h, 16h and 24h, costing 1, 3 and 6 hours of that
  drug's sales. The player starts each phase. A failed phase ends the drug and frees the lab.
  Passing all three puts it on sale for 10 days, until its patent ends.

  | Drug for | Chance to pass phases 1 / 2 / 3 | Sales |
  |---|---|---|
  | Cold & flu | 90 / 85 / 85% | $2B/hr |
  | Allergies | 85 / 75 / 80% | $2.6B/hr |
  | Diabetes | 80 / 65 / 75% | $3.6B/hr |
  | Heart | 75 / 60 / 70% | $4.8B/hr |
  | Cancer | 70 / 45 / 60% | $8B/hr |
  | Alzheimer's | 60 / 35 / 50% | $16B/hr |

- Each failure adds 5 points to the chances for that illness (up to 15) until one succeeds.
- Everyday medicines always earn $1.5B/hr. Each extra drug on sale for the same illness earns 30%
  less than the one before.
- 2 labs to start, up to 6: $20B, $60B, $150B, $300B.
- Target: slow first week, about $65B/hr after costs from week 3 (8-hour check-ins). One illness
  only: at most about $19B/hr.
- Manager: starts the next phases and fills empty labs with the best expected value. Switch (off
  at first): buys labs.
- Perk: managers take 8% instead of 10%.
- Tried and dropped: a slower, more careful trial with better chances; it was never worth it.

**Media group** ($20B fee)
- Needs (used up): TV network with all 4 channels (new requirement kind), Telecom that has earned
  $100B, IT company that has earned $1B.
- Rights to sports and films bring subscribers. Starts with 100M; each million earns $0.15B/hr
  (so $15B/hr). Don't show the rate per subscriber.

  | Rights | Subscribers | Lasts | Usual price |
  |---|---|---|---|
  | Small | +25M | 3 days | ~$95B |
  | Medium | +80M | 5 days | ~$500B |
  | Big | +200M | 7 days | ~$1.8T |

- Usual price = about 35% of what the rights earn at the normal subscription price.
- Every 8 hours a new round offers one of each size. The player sees the usual price and the
  interest, then makes one secret bid. Rival's bid, as a share of the usual price: quiet 60 to
  100%, normal 80 to 120%, hot 100 to 150%. Highest wins when the round ends. The bid is set aside
  when made and returned in full if it loses.
- Sports fans arrive and leave quickly, film fans do both slowly. (Simulated with one speed for
  both: 6% of the gap an hour arriving, 3% leaving.) A second right of the same kind brings 25% fewer.
- Subscription price: Low brings more people, High earns more from each but some leave. No setting
  may always be best. (How it was built: see below.)
- Room for 4 rights at once, up to 10: $75B, $150B, $300B, $550B, $950B, $1.5T.
- Target: about $125B/hr after paying for rights, reached in about 3 weeks.
- Manager: bids the usual price on rights worth having. Switch (off at first): buys more room.
- Perk: boosts bought with Stars last 25% longer.

**World events:** Medical breakthrough (Pharma company +30%), Awards season (Media group +30%).

Chosen while building (not in the agreed details):
- Subscription price: every day people care a lot, a bit or hardly at all about the price. Low (80%
  pay) earns 112 / 96 / 84% of normal on such days, High (120% pay) 78 / 96 / 112%. So the best price
  changes daily; leaving it on Low or High for good earns less than Normal. The manager doesn't touch it.
- Sports fans arrive and leave in 12 hours, film fans arrive in 36 and leave in 48.
- The usual price varies by 10% either way. Bids go from 50% to 160% of it.
- A waiting drug can be stopped (nothing back). Closing a Media group returns its bids in full.
- A merger uses up the smallest bank or hospital that is big enough (it already did for taxis).
- Daily goals: start a drug trial, bid on rights.
- Balance (balance.js, 12 games, AFTER tax of up to 16%): Pharma by hand about $55B/hr from week 3,
  manager $48B, once a day $39B. Media with good bids and prices about $100B/hr from week 4, always
  the usual price $87B, manager $67B. Before tax that is about $65B and $120B to $140B, as agreed.

## Batch 23: TV network and Telecom (agreed and built 22 Dec 2026, v2.6)
Small number changes are fine if tools/balance.js shows one is off. Both get tax, to-do
reminders, daily goals, history, phone calls and a manager like the other businesses. Each uses
one normal slot; nothing in the existing save changes. Both become ingredients for the Media
group (batch 24); the sizes it needs are decided then.

**TV network** ($400M, starts with the Local channel and 3 shows)

| Channel | Price | Income with ordinary, new shows |
|---|---|---|
| Local | included | $15M/hr |
| National | $1B | $40M/hr |
| Streaming | $3B | $100M/hr |
| World | $6B | $200M/hr |

- Each channel has 3 slots: evening earns 55% of its income, morning 25%, night 20%. A slot
  pays steadily all day (not only during its own hours).
- 6 kinds of show. Best slot: News and Kids = morning, Drama and Quiz = evening, Talk show and
  Horror = night. In a wrong slot a show earns 10% to 70%.
- The same kind in the same slot on two channels earns 20% less on both.
- Making a show takes 6 hours and costs about 8 hours of that slot's income. Luck decides how it
  turns out, and you only see it once it airs: flop 60%, ordinary 100%, hit 150% (chances
  25/50/25).
- A show slides from 100% to 40% of its income over 8 days. A new season costs half the price
  and makes it fresh, with a 1 in 4 chance of dropping one step (hit → ordinary → flop).
- The player renews a show, or cancels it and tries a new one.
- Shows get ready-made names that the player can change.
- Fully built: about $300M/hr for about $11B.
- Manager: renews stale shows and replaces flops. Switch (off at first): buys channels.

**Telecom** ($2.5B, starts with three 4G towers)

| Signal | Licence | Tower | Build time | Reach | Pays |
|---|---|---|---|---|---|
| 4G | included | $1B | 2h | its square + 8 around it | 1× |
| 5G | $10B | $2B | 4h | its square + 4 next to it | 3× |
| 6G | $40B | $2.5B | 8h | its own square | 10× |

- An 8×8 map of cities, towns, countryside and sea, different in every game (from the company's
  seed). Tap a square to build a tower.
- A square pays by how many people live there and the best signal it gets. Overlap earns nothing.
- An upgraded tower keeps its older, wider signals. At most 4 towers being built at a time.
- Every 12 hours 3 squares get busy (concert, match, festival). Sending the 3 mobile masts there
  earns up to about 15% more.
- Fully built: about $3.4B/hr for about $250B (pays back a bit slower than the Power company,
  faster than the Chip maker).
- Manager: sends the masts. Switch (off at first): builds and upgrades towers and buys licences,
  best payback first.

**World events:** Big tournament (TV network +40%), New phone launch (Telecom +30%).

Changed or chosen while building:
- National, Streaming and World earn $40M / $100M / $200M (agreed: 35 / 85 / 165): flops, stale
  shows and shared kinds kept a full network well under the agreed $300M/hr. Now about $280M/hr,
  minus about $23M/hr for shows.
- The old show stays on air while a new one or a new season is made. "Stale" = 70% fresh.
- Telecom: a full map costs about $205B, not $250B, because a new tower can start at any signal you
  have a licence for. Income $3.45B/hr.
- One button sends all three masts; it is free. The first towers always reach about 20%.
- The manager builds nothing that takes more than 200 hours to pay back.
- Daily goals: make a TV show, build a phone tower, send out the masts.

## Batch 22: Theme park and Hospital group (agreed and built 22 Dec 2026, v2.5)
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

Chosen while building (not in the agreed details):
- A ride is closed during its 2-hour refresh, and can be refreshed once it is down to 95%.
- A ride can be taken down: 30% of its price back, and its plots are free again.
- "Share out the doctors" does the best split in one tap; new doctors start where patients wait.
- The manager refreshes at 80% novelty, and builds the plan 1 Ferris wheel, 3 Roller coasters,
  3 Themed lands (exactly 32 plots), cheapest first.
- Daily goals: build a ride, refresh a ride, hire 5 doctors.
- Balance: full park by hand $12.7M/hr on average (manager $11.2M after the 10%); full hospital
  $36.5M/hr by hand (manager $33.5M).

### Batch 21 details: Better managers (agreed and built 22 Dec 2026)
Six companies had a manager that only paid tax (3%). Now:
- **Clothing brand (10%)**: launches a collection every 8 hours, for the trend that takes the
  most money. The 2 analyst answers are right, the other two are right 85% of the time.
- **Ride-hailing app (10%)**: the right promo in every city that slipped 1 point or is at its
  lowest share. Switch: launches new cities, cheapest first.
- **Car maker (10%)**: a fading car gets a refreshed version: same buyers, price and colour,
  updated to the body and engine they want now ("Nova" → "Nova Mk 2"). Never fills a line that
  had no car or whose car was retired. Switch: new lines, each with a first car for the biggest
  group not sold to yet.
- **Power company, Space agency, Holding: 3%, or 10% while the switch is on.** Switch: builds
  plants and grows the grid / starts the next stage. It goes off by itself when all is built.
  (Power was first agreed as "runs the best mix" for 10%, but the game already does that for
  free, so Tushar chose this on 22 Dec 2026.)
- All switches are off at first.
- Existing save: managers of the first three hired before this stay tax only at 3% until
  "Give them this job" is tapped in their sheet.
- Balance, 30 days: by hand 4 times a day earns 12% more (ride-hailing), 19% (car maker), 25%
  (clothing). Power reaches $2.24B/hr with a manager, $2.28B by hand.

## Batch 20: Names, phone calls, weekly report (agreed and built 22 Dec 2026, v2.3)
**Company names and logos**
- Edit button on every company, merged ones included: name (up to 20 characters), 24 icons,
  10 colours. Free, any time. Until changed, a company looks as it does now.
- Old lines in Company history keep the old name.

**Phone calls**
- Up to 2 a day, once you own 3 companies. Each waits 24 hours; missing one costs nothing.
- Each is about one of your companies; about 12 different stories.
- Choose one: cash now (1 hour of that company's income) or +10% income for that company for
  24 hours. Some calls offer 5 Stars in place of the cash (never in dev mode).

**Weekly report**
- Newspaper page every Sunday at 9:00, opened from a card on the Business tab.
- Best company, biggest deal, money earned against last week, rich-list move, a headline.
- The last 8 are kept. No reward. The first may cover only part of a week.

**Small choices made while building**
- Calls come between 8:00 and 13:00 and between 15:00 and 21:00. 1 in 4 offers Stars.
- Call cash is paid exactly as offered: no tax, no manager's share. Businesses that only earn
  when they sell (Farm, IT, Construction, Dealership) offer their average hour since opening.
- A Stars time skip brings no extra calls and no early paper.
- The newspaper is called "The Sunday Tycoon". Its card is at the top until read, then below the companies.
- A part week is never compared with a full one.

### Batch 19 details: Small changes (built 22 Dec 2026)
**1. 20 more cars (29 → 49)** in Items → Car showroom (data.js → `items.cats` → `car`; not taxi or
dealership cars). Prices are rough real-world figures:

| Group | Cars and prices |
|---|---|
| First cars | Mini Cooper $30K, Mazda MX-5 $32K, VW Golf $35K, Ford Mustang $45K |
| Sports cars | Chevrolet Corvette $75K, Lexus LC $100K, Nissan GT-R $120K, Audi R8 $160K, Maserati MC20 $240K |
| Luxury and hypercars | Rolls-Royce Phantom $500K, Rimac Nevera $2.2M, Mercedes-AMG One $2.7M, Aston Martin Valkyrie $3.5M, Bugatti Centodieci $9M, Rolls-Royce Boat Tail $28M |
| Classics | Jaguar E-Type $200K, Mercedes 300 SL $1.8M, Ferrari F40 $3M, McLaren F1 $20M, Ferrari 250 GTO $50M |

- Same rules as today's cars: same engine and equipment choices, 70% back when sold, no income,
  the same car can be bought more than once.
- Swapped while building: Bugatti La Voiture Noire ($19M) has no Wikipedia article of its own (it
  shows the Chiron, already in the game), so the Bugatti Centodieci ($9M) took its place.

**2. Profile → "Earned by" shows only the top 3 earners**, with a "Show all" button below that
opens the full list. No button with 3 or fewer earners.
- Sort Rent and Dividends in with the businesses before taking the top 3 (today they are added
  after the sorted companies: screens/profile.js, `earned`).

**Existing save:** nothing lost or reset; owned cars stay as they are. No migration needed.
Business income and pacing don't change.

### Batch 18 details: Safer backups (built 21 Dec 2026 as v2.1, agreed with Tushar)
No accounts, no server. Code: `js/save.js` and `js/screens/backup.js`.

**1. Automatic daily copies**
- The first save of each day (phone's local date) also stores a copy of the game. Keep the
  newest 7 copies and drop the oldest.
- Each copy has its own localStorage key, separate from the save, with its date, net worth and
  company count. Copies must never end up inside the save or a backup file.
- Real game only: developer mode never makes, lists or restores copies.
- Settings → Backup lists them ("Tue 22 Dec, $4.2M, 9 companies"), each with Restore. Restore asks
  first, and first stores the current game as one extra "Before restore" copy (only the latest
  is kept, not counted in the 7), so a restore can be undone.
- A restored game catches up on the time since the copy, as if the app had been closed
  (income and tax both), the same as backup codes do now.
- "Start over" keeps the copies.
- If the save exists but can't be read when the game opens, offer the newest good copy.
  Don't overwrite the unreadable save until the player has chosen.

**2. "Save backup" button**
- Makes a file `trillionaire-YYYY-MM-DD.json` and opens the iPhone share sheet
  (`navigator.canShare({ files })`, then `navigator.share`), where Tushar picks Save to Files.
  If file sharing isn't supported, fall back to a normal download.
- "Restore from file" uses a file picker, the same checks as `Save.importCode`, and shows
  net worth and date before asking to replace the game.
- Backup codes (copy and paste) stay as they are, and old codes must keep working.

**3. Weekly reminder**
- Settings → Backup shows "Last backup: 8 days ago" (or "never"). It resets when the share
  sheet finishes, not when it is cancelled. Copying a backup code doesn't count.
- Once 7 days have passed since the last backup (or since the game began), show a small
  card with a Save backup button and "Later" (hides it for 24 hours). No pop-up. Never in dev mode.
- The last-backup time is kept outside the save, so restoring doesn't change it.

**4. Warn when saving fails**
- `Save.write` currently ignores errors. If the real save fails, drop the oldest daily copy and
  try again; if it still fails, show one clear warning (not every 5 seconds).
  A copy that doesn't fit is skipped: copies must never stop the real save.

**Existing save:** no change to its format, no migration.
**Tests:** 7-copy limit, one copy a day, dev mode excluded, damaged file refused, failed save handled.
Share sheet and Files can only be checked on the iPhone, so list them in the final report.
**Version:** show "Version 2.1" at the bottom of Settings. After publishing, tag `v2.1` and push the tag
(`v2.0` = batch 17, cache `trillionaire-v2-32`).
**Not in this batch:** Google sign-in, compressed codes, checksums.

### Batch 17 details: Food giant fixes (built 20 Dec 2026, agreed with Tushar)
Why: Baby food at Finest/High beat every other choice (Cereal, Snacks, Frozen meals were
never worth it), and a brand could never be removed.
- **Equal categories:** every category's `power` becomes 1.0 (Snacks, Drinks, Frozen
  meals, Cereal, Baby food). A category now only decides the brand's tag (Treats, Budget,
  Healthy). Launch cost follows: $6M × quality cost for every category. Tags, quality and
  price stay as they are. Brand power range becomes 0.72…1.375.
- **Discontinue a brand:** a button on each brand (with a confirm: "Discontinue X? It comes
  off every shelf. You get $Y back."). The brand comes off every shelf (those spots go
  empty), its slot frees up, and you get 25% of its launch cost back (worked out with
  today's prices, so the new equal categories). The refund is not taxed. History line:
  "Discontinued X". Its name can be used again.
- Existing save: brands keep their category, quality and price; their power is simply
  worked out again under the new numbers (Baby food and Drinks brands earn a little less).
  Nothing else changes.
- Build checks: rerun `tools/balance.js` and note the new "after a week" figure for the
  Food giant (was about $150M/hr); tests for equal power, discontinue (spots empty, slot
  free, 25% back) and an old save loading.
- Result: Food giant after a week (balance.js, sorting shelves) about $136M/hr (was ~$150M);
  never sorting about $121M/hr. Pacing robot unchanged.
- As built: the button on each brand says "Drop" (the confirm sheet says "Discontinue").
  The refund also comes off "Invested" and "Spent on brands", so payback stays honest.


### Batch 16 details: More Stars a day (built 20 Dec 2026, agreed with Tushar)
Today a full day pays at most 75 Stars (daily goals); milestones pay once. Aim: a normal
day pays about 165 to 180. None of it pays Stars in developer mode (like goals and
milestones). Rejected: buying Stars with game cash.

1. **Bigger daily goal pay** (data.js `goals`): easy 15, medium 30, big 45, all-three bonus
   30 (was 10/20/30 + 15). A full day = 120. Update the comment above `goals` (no longer
   "enough for the biggest company boost (70)" wording if it reads wrong).
2. **Daily check-in streak.** The first time the game is opened (or comes back to the
   front) on a new local day, pay the streak: day 1 = 5 Stars, +5 a day, day 7+ = 35 every
   day. Toast "+N Stars · Day N check-in". Each fully missed day drops the streak back 2
   steps (never below day 1), instead of resetting it. Shown on the Stars screen: current
   day, today's pay, tomorrow's pay. Old saves start at day 1 on their next open.
3. **Weekly challenge.** One bigger goal from local Monday 00:00 to Sunday 24:00, paying
   150 Stars. A card above the daily goals card (same look, "This week"). Kinds, one
   picked per week from the save's seed + week: finish 15 daily goals; earn 3 days' worth
   of income (income per hour when the week starts × 72); pay 10 tax bills; spend Stars
   on 3 boosts or skips. A new save or an old save gets its first one at once, running to
   Sunday. Unfinished = gone at week end, no pay.
4. **World event goal.** While a World event runs, an extra goal: "During <event>, earn
   <X> from <boosted businesses>", X = 8 hours of those businesses' income per hour when the
   event starts (with the event bonus). Pays 40 Stars, one per event. Shown as a 4th line
   on the daily goals card (and in the event banner). Ends with the event; no pay if not done.
   Dividend season: counts dividends received.
5. **Endless milestones.** After a ladder's last step:
   - Money ladders (net worth, value of your shares): every further ×10 pays 50 Stars.
   - Open-ended count ladders (vehicles, buildings sold, used cars sold, IT projects, tax
     bills paid): every further ×2 pays 25 Stars.
   - Ladders with a natural end (companies, shop level, factory stage, bank level,
     contracts, flights, mergers, items, properties) stay as they are.
   - Old saves: steps already passed beyond the ladder are marked paid on first load
     without paying (no lump payout); only new steps pay.
   - Shown on the milestones list as "Next: <goal>" after the last fixed step.

As built, choices the details didn't cover:
- Streak drop counts from day 7 at most: day 30, one missed day → day 5 (so a miss always
  costs Stars). The streak day shown keeps counting past 7.
- The streak pays at the first look after midnight, also if the app stays open over it.
- Weekly: one challenge (not a pick of 3), kind from `E.mix(sharesSeed, week)`; if that kind
  can't be done (no income yet, no unmanaged company for tax) the next kind is used. A
  week that starts late (first week, or the app was closed over Monday) shrinks the target
  in step with the time left. Skips count as boosts. "Finish now" doesn't count.
- Event goal: made at the heads-up (or the first look after it) with the income then;
  shown as a line under "Finish all three" and in the event banner. The Business tab card
  stays open while it's unpaid.
- Endless milestones: a "Next: <goal>" label replaces "9/9" once past the fixed ladder.


### Car lot upgrade (dealership)
The used-car market was fixed at 6 offers, which limited bigger bays and showrooms. A third paid
upgrade, **Car lot**, sets how many offers each refresh brings: 6 → 10 ($25K) → 20 ($100K) →
40 ($400K) → 100 ($1.2M). Takes 50 min like the others; when done, the market refreshes at once
with the bigger set. The manager (Expand switch) buys it when the lot is smaller than the bay.
Old saves start at level 0 (6 offers), no migration needed.

## Batch 11: World events (built 19 Dec 2026)
- About every 3 days an event runs for 24 to 48 hours; bonuses only. 12-hour heads-up
  ("Shopping season: Shops +40% · starts tomorrow at 9:00") as a banner at the top of the
  Business tab, then "On now · ends in 30h". A line "Company history → World events" when it begins.
- Only events that help something you own when it's announced (shares count for Dividend season).
  Nothing fits = a quiet slot. The same event never runs twice in a row.
- 11 events (data.js → `worldEvents`): Oil price spike, Travel boom, Housing boom (Construction),
  Car craze, Tech rush, Heatwave, Gold rush, Fashion week, Shopping season, Harvest festival,
  Dividend season. Numbers as agreed in SPEC.md. Counts like a boost in `advance`, `earnLump`,
  `incomePerHr(c,t,s)` and the "+X% boost" pill on a company.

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
- Holding's vault need ($420B, $200B since v3.1) stays a real requirement, even though vault size depends on
  bank levels.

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

### Smaller updates, as agreed (16 Dec 2026)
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

### Batch 10 details: Farm and Food giant (built 18 Dec 2026, agreed with Tushar)
**Farm** ($350K; mechanic `farm`, between Factory and Construction).
- Starts with 4 fields; buy more up to 12 ($100K for field 5, rising to $370K for field 12).
- Crops: Lettuce 2h, Potatoes 4h, Wheat 8h, Strawberries 12h, Grapes 24h. Longer crops pay
  more per field-hour (after seeds about $14K, $16K, $18K, $20K, $22K). Planting costs seeds.
- Ripe crops wait in the field forever (never rot).
- Harvest (10 t a field) goes to a silo: 60 t, then 120 / 240 / 480 t ($150K, $400K, $1M).
  Each crop's price moves ±40% around its usual price, a new price every 4h (`Economy.mix`).
  Sell now or store. Silo full: harvesting waits until you sell.
- Upgrades: Irrigation $400K (crops planted afterwards grow 20% faster), Tractors $600K
  (+25% harvest).
- Manager: harvests, replants the same crop, sells a crop when its price is above usual.
- Daily goal "Harvest N fields" (up to 6). To-do: fields ripe or empty, silo full. History:
  the first harvest of each crop on each farm.

**Food giant** (merger, $60M fee; mechanic `foodgiant`).
- Made from: Farm with 6 fields + Large chain shop at level 10 + Shipping company with
  20 trucks running. Earns $8M/hr from the start (the three earn under $2M/hr).
- Food brands (up to 8): category (snacks, drinks, frozen meals, cereal, baby food), a name
  (text box), quality (basic / good / finest) and price (low / fair / high). Power =
  category × quality × price (0.68…1.65). Tags: the category's own (snacks and drinks treats,
  frozen meals budget, cereal and baby food healthy), + budget for a low price, + premium for
  finest at a high price. Launch $6M × category power × quality cost (0.6 / 1 / 1.8).
- 6 generic regions: Home town (free, you start there), The North $30M/4h, The South
  $90M/6h, The Coast $250M/8h, Capital city $600M/10h, Abroad $1.5B/12h; markets ×1 … ×9.
  Each aisle: eye level ×2, middle ×1, bottom ×0.6. A brand earns $1M/hr × power × market ×
  spot. A brand can be in every region, once per region (placing it again swaps).
- Every 8h each region's shoppers want one tag (repeatable). A brand with it earns ×1.5. No
  penalty for not moving.
- Perk: all shops earn 10% more.
- Manager: puts the best brands at eye level everywhere; "expand" gets listed in the next
  region. Daily goal "Launch a food brand". To-do: empty spots or brands in the wrong spots.
  History: each brand launched.
- Balance (tools/balance.js, reinvesting its own income): about $150M/hr with every region
  after a week; never sorting the shelves gives about 10% less.

As built, choices the details didn't cover:
- Farm upgrades are bought at once (no timer); growing fields are the timers for Stars.
- The farm's money arrives when you sell (like Construction): no income per hour, sales are
  taxed 4% like a sale.
- Field and silo prices were lowered from the first guesses so expanding pays back in about
  half a day: a fully grown farm makes $250K–$370K/hr.
- Brand launches and region listings are instant / timed as above, and both count as Invested.
  Brands can't be deleted.

### Batch 9 details: Stars & polish (built 18 Dec 2026, agreed with Tushar)
1. **Skip time** (a card on the Stars screen). Jumps the whole game ahead with
   `Economy.shiftTime` + `advance` (like dev fast-forward): income, every timer, managers.
   - +1h = 15 Stars, +4h = 50, +12h = 120.
   - Cap: 24 skipped hours per real (local) day; show what's left today.
   - The tax clock moves too: if a skip would pass a 72h deadline with tax unpaid, warn and
     show a "Pay taxes first" button (don't skip into a freeze silently).
   - Skipped income counts towards daily goals; goals still renew at real midnight.
   - Not in dev mode's limits: dev mode keeps its own free fast-forward.
2. **Two boost buttons.**
   - Business tab, beside the "Total income per hour" card (business.js ~line 120): opens the
     existing all-business boost (`View.openBoost(0)`: +10% 1h for 15 Stars, +25% 3h for 45).
     Companies only.
   - Profile: its own card between the Taxes card and the World rich list card: new
     **Empire boost**, which also raises rent and dividends: +15% for 4h = 40 Stars,
     +30% for 8h = 110 Stars. Stacks with other boosts. Applies in `advance` like boosts
     (rent/dividends in realestate.js / shares.js), and in the "Welcome back" numbers.
   - Remove the "Boost every business" button from the Stars screen (the Business tab one
     replaces it); its "Boosts running" list stays and shows Empire boosts too.
3. **Invested / Earned / Paid back** on every company screen, one shared `View` piece, same
   names everywhere (replaces "Money put in", "Earned so far", "Invested in collections").
   - Invested = price + upgrades, vehicles, builds, licences, collections (what grows it).
     Running costs (wages, fuel, repairs) are not counted.
   - Earned = `c.earned` (before tax). Paid back = Earned ÷ Invested as a %.
   - Clothing: add `c.spent` to Invested for display only; `value()` and net worth unchanged.
   - Merged companies: Invested is the fee + value of the companies used up (as today).
4. **Clothing case study.** Rewrite all 12 trend descriptions in data.js so each clearly
   points at all 4 right picks (style, quality, audience, price) using words that match the
   option names. The analyst still states 2 outright. Example, Rock 'n' roll: "Leather
   jackets and band tees are back: loud and bold, decent quality, for teenagers, at
   mid-range prices."
   (There are 14 trends, not 12: all 14 were rewritten. Rock 'n' roll says "decent standard
   quality" so the word matches the option name.)

As built, choices the details didn't cover:
- Skipping uses up running boosts for the skipped hours, like being away would.
- In developer mode the Stars skip card works with no daily limit (dev keeps its free
  fast-forward too).
- The tax warning lists companies with tax owed whose deadline falls inside the skip
  (or has already passed). "Skip anyway" is offered.
- Invested counts: `c.invested` (price, upgrades, expansions, builds, licences, merger fee +
  companies used up) plus vehicles (taxi/shipping) and clothing collections. Per-use costs
  that each screen already lists on their own (training, car development, surveys and mines,
  promos, hiring, maintenance) are not in it, nor are construction materials or dealership
  cars (stock that comes back when sold).

### Batch 8 details (built 17 Dec 2026, agreed with Tushar)

A manager runs one company's routine jobs for a share of its income, also while the game is
closed. No hiring fee; let go any time (their settings are kept).
- **10%** of the income: Shop, Factory, Bank (upgrades) · Taxi, Shipping (replace worn-out
  vehicles, buy the ticked models, buy places) · Construction (sell, build the same again) ·
  Car dealership (a round every 2 hours, no diagnostics) · IT (repeat projects) · Oil & Gas
  (sign contracts) · Mining (survey for the chosen mineral, dig the best-looking site) · Chip
  maker (switch lines when 15% better) · AI lab (training runs) · Airline (48h service).
- **3%**: Power company and every merger except Chip maker and AI lab. They only pay tax.
  (Changed in batch 21.)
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

---

# Part C: technical notes per feature (from CLAUDE.md)

SPEC.md build order, steps 1–10 are done, plus Real estate and Shares:
- [x] 1. Dark design system, 6 themes, flat icons (drawn in js/icons.js), screen
      stack with back arrow per tab. v2 is a fresh save (see "Save format").
- [x] 2. Several companies per type, business slots (3 free, then priced),
      per-company tax with the 72h deadline + Taxes screen, close company (30%).
- [x] 3. Shop, Factory, Taxi, Shipping, with real car/truck names and
      Wikipedia photos (js/media.js) + Photo credits screen.
- [x] 4. Construction (crafting: materials → buildings → sell) and Car
      dealership (buy used → diagnose → repair → list → sold in 30 min).
- [x] 5. IT company (hire staff with random skill/wage, teams on projects,
      hourly wages) and Bank (vault fills, two rate dials, 35 levels).
- [x] 6. Oil & Gas (wells + drilling timer, 62 supply contracts made by a
      formula in biz/oil.js) and Airline (7 regions, 42 real airports,
      112 domestic + 21 long-haul flights worked out from real distances,
      4 real plane models, 48h maintenance).
- [x] 7. Mergers (js/biz/mergers.js + screens/mergers.js): requirements
      picked automatically (one company per requirement), merging uses
      them up, fee + their unpaid tax; new company's value = fee + their
      value. Merged types are in businessTypes with `merger: true` (hidden
      from "Start a business"). Clothing brand = mechanic `clothing`
      (3 trends per 12h from a seed + the clock, configurator, one launch
      per 8h, payback ×0.5…×1.9 over 48h as extra income). Space agency
      and Holding = mechanic `programme` (12 stages, one at a time).
      Holding needs $40B of shares (requirement kind `shares`, checked
      but not used up).
- [x] 8. Items (js/items.js + screens/items.js): Car showroom (29 real
      cars, engine/equipment options), Aircraft, Yachts, Residences,
      Art market (30 public-domain paintings, one of a kind). Saved in
      `s.items`; value = price paid, selling gives back 70%. Net worth
      includes items (`E.itemsValue`). No coins/retro cars yet.
- [x] 9. Profile: fortune bar split by category, world rich-list rank
      (a rough formula, profile.js `richRank`), more statistics, 5 new
      badges, 2 new milestone ladders (mergers, items).
- [x] 10. Balance pass (Dec 2026): bank upgrades now cost 25% → 100% of
      the new vault (was always 25%; a maxed bank paid back in ~12h vs
      Oil/Airline 25–150h). Space agency base $150M → $250M/hr so it beats
      what it replaces. Script: tools/balance.js (payback per business).

- [x] 11. Real estate (Investing tab, Dec 2026): js/realestate.js +
      js/screens/realestate.js. 6 categories (Apartments, Houses, Shops &
      malls, Offices, Hotels, Skyscrapers) × 7 real places = 42, each one
      of a kind (data.js → realEstate). Rent = price ÷ category payback
      (24h flats … 60h skyscrapers). 5 improvements per category (one at a
      time, timed, Finish now with Stars), all done = 2.2× rent. Market
      value = price + improvements; selling keeps 88% (12% sales tax).
      No slot, no tax bill on rent, no boosts. Saved in `s.props`
      `{id, at, spent, ups, work}`, `s.rentEarned`, `s.propsSpent`.
      Plugs into the clock via `Economy.registerPortfolio` (advance,
      net worth, shiftTime); Shares use the same hook.

      optional `skips` list (requirement numbers the player chose to skip);
      `progress` rows have `ok` (really met), `done` (met or skipped), `skipCost`.
      The choice lives in the Mergers screen's `p.skips`, never in the save.
- [x] Ride-hailing app (merger): biz/ridehail.js + screens/ridehail.js, numbers in
      data.js → ridehail. Share is saved as it was last set; `shareOf(x, t)` works out
      the slipping from `holdUntil`, and each point lost is an event, so offline time is
      exact. Clues come from `seed` + 12h blocks since `createdAt` (not saved). New merger
      requirement kind `cars`.
- [x] Car maker (merger): biz/carmaker.js + screens/carmaker.js, numbers in data.js →
      carmaker. Sales fade in a straight line, so `incomeBetween` is exact and `nextEvent`
      stops at each bend. Tastes come from `seed` + 7-day blocks since `createdAt` (not
      saved); a design's `match` is fixed when development starts. Car drawings are SVG paths
      in the screen file (`ART`). New merger requirement kind `sold`. Text boxes in sheets:
      `data-text="name"` stores what's typed in `p.name`; clean typed text before showing it.
- [x] Batch 1, quicker check-ins (17 Dec 2026):
      - `js/todo.js`: `Todo.list(s,t)` works out the to-do entries (nothing saved);
        business.js → `todoText` words them. **A new business that can sit idle should
        add an entry here.**
      - IT: `c.recent` `[{id, proj, staff:[{id,r,s}]}]` is written when a project is
        delivered; `repeatPlan/repeat/repeatable/repeatAll` in biz/it.js. `team()` takes
        `base` (people already chosen) and `avoid` (ids to leave alone).
      - `replacePlan/replaceEverywhere` in biz/fleet.js cover every fleet.
      - Swiping: end of ui.js. Listeners sit on the touched element because a redraw in
        mid-swipe removes it from the page. While a finger drags the page, `render` and
        `refresh` wait (`swipe.late`). Swiping lands on a tab's main page; tapping
        a tab still returns to where you were in it.
- [x] Batch 2, your story (17 Dec 2026): js/story.js (rules) + js/screens/story.js
      (chart, history page). Saved in `s.story` `{past, pts, log, best}`.
      - Points: `advance` reads the net worth at every whole hour inside a stretch with
        `worthDuring`, without stopping there, so income and tax are exactly as before.
      - Log something with `Economy.note(s, at, {k, …})`. **A new kind needs a line in
        `ROWS` and in `FILTERS`** (screens/story.js). New mergers are logged already.
      - Older saves: `Save.migrate` calls `Story.begin` once, when there's no `s.story`.
      - `countSales` (carmaker) adds up `car.sales` for the best-selling car.
      - Anything that uses sideways drags itself must be listed in ui.js `usesSideways`.
      - Also fixed: `checkBadges` crashed if you owned a Bank without the "maxed" badge.
- [x] Batch 3, Shares (17 Dec 2026): js/shares.js + screens/shares.js, numbers in data.js →
      shares. Saved: `s.shares` `{id: {n, paid, gain, at}}`, `s.sharesSeed`, `s.dividends`,
      `s.sharesGain`. Prices are NOT saved: `Shares.price(s,id,t)` works them out from the
      seed + time since `createdAt`. Portfolio hooks now get `value(s,t)`, and can set
      `id` (for `E.portfolioValue`) and `report` (own line in "Welcome back").
      `Chart.block(s,t,true,shareId)` draws a share price with the same chart.
- [x] Batch 4, Daily goals (17 Dec 2026): js/goals.js (rules) + js/screens/goals.js (the card,
      used by the Business tab and the Stars screen), numbers in data.js → goals. Saved in
      `s.goals` `{list: [{id, need, have, paid}], until, swapped, bonus, last}`; size = place in
      the list. 75 Stars a day.
      - Rules call `Economy.did(s, what, n, at)` when the player does something; goals listen.
        One-off sales are counted in `earnLump` as `'sale:' + type`. **A new business should
        call `did` and get an entry in `KINDS` (goals.js) and `WORDS` (screens/goals.js).**
      - `need(s, t, left)` returns 0 when a goal can't be done today.
      - Income counts up to midnight without making midnight an event, so tax stays the same.
      - `Goals.update` (once a second + on return) pays first, then brings new goals.
- [x] Batches 5, 6, 7 (17 Dec 2026): Mining, Power company, merger perks, Chip maker, AI lab.
      - Rules in biz/mining.js, power.js, chips.js, ailab.js, screens of the same names,
        numbers in data.js.
      - `Economy.mix(a, b, …)` = a random-looking number from whole numbers, always the same.
        Use it for anything that can be worked out again (wind, chip prices, ride-hail clues).
      - Power uses the phone's own clock: every full hour is an event. Fast-forward doesn't
        change the clock's hour, so it jumps ahead but the hour on screen stays the same.
      - Perks: `s.perks` `{mergerType: time}`, numbers in data.js → perks, read with
        `Economy.perk(s, 'space').flights || 1`. **A new merger needs an entry in `perks`**
        (its Mergers card shows it). `perkIncome(s,c)` and `taxPerk(s)` are applied in the core.
        Fleet prices and life need the save: `F.priceOf(s, m)`, `F.lifeHours(type, m, s)`.
        `Save.migrate` fills in perks for older saves (`Economy.perksFromHistory`).
      - New requirement kinds: `grid` (MW) and `node` (research step).
      - Company screens now get the screen's `p` as 4th argument of `render` and `live`
        (the AI lab slider lives in `p.split`).
- [x] Batch 8, Managers (17 Dec 2026): js/managers.js (rules) + js/screens/managers.js (button on
      every company, sheet, Managers page, "Welcome back" lines), numbers in data.js → managers.
      Saved in `c.manager` (missing = never hired; `on` = working now) and `s.keepCash`.
      - `Economy.advance` calls `Managers.work` after every event, and `Managers.nextEvent`
        stops the clock for tax, dealership rounds and "there should be enough cash now".
      - The share comes off in `credit` and `netIncomePerHr`; `incomePerHr`, tax and `earned`
        stay on the full income.
      - **A new business needs a job in `JOBS` (managers.js) and words in `WORDS`/`DID`
        (screens/managers.js)**, or its manager only pays tax. Mark messages a manager makes
        pointless with `job: 'routine'` or `'big'` in applyEvents.
      - Manager work is muted in `Economy.did`, so it never counts towards goals.
      - Growing (17 Dec 2026): the manager's `expand` switch now also covers IT desks (when every
        desk is taken), dealership showroom/bay (when full), mining crews (all busy), chip lines and
        AI data centres. Rules in `GROW` (managers.js), run after all routine and big jobs; words in
        `WORDS[mech].grow` and `DID`. The "ready" messages for these are `job: 'big'`.

Dec 2026 change batch (Tushar), done:
- Bottom tabs: Investing, Business, Items, Profile. Crypto removed entirely:
  Investing = shares + real estate. Items gets Residences (vanity, no income).
- Expansions take time: fleet places (`expandUntil/expandAdd`), IT desks
  (`deskUntil/deskAdd`), dealership bays/showroom.
- Construction: pin favourite buildings (`pins`), "Build ×n" for pinned
  ones (`plan`/`buildMany`); auto-buying materials shows its 7% fee.
- IT rework: no job seekers. Hire by interviews (fee per hire) or advanced
  hiring (min skill / max wage; costs interview ×4 ÷ √chance). Bulk fire by
  "skill below" or "wage above". Projects need fixed skill per area; extra
  people don't speed them up, only developer seniority does (junior 0.6×,
  middle 1×, senior 1.6×). Teams are picked automatically with least wasted
  skill (`pickFrom`). Pin projects + "Start ×n".
- Stars (premium currency, `s.stars`): milestone ladders in data.js
  (`stars.milestones`, measured in economy.js `MEASURES`, paid once each,
  kept in `s.milestones`). Spend on "Finish now" (three rates since batch 44; each
  mechanic lists `timers(c,t)` → `{key,label,rate,endsAt,set}`) or boosts
  (`s.boosts` `{uid (0 = all), pct, endsAt}`; company boosts bigger/longer,
  all-business smaller/shorter; they add up). Boosts apply in `advance` and
  `earnLump`; `E.incomePerHr(c,t,s)` includes them when given `s`. Dev game
  gets 100K Stars and no milestones. Screen: js/screens/stars.js.
- Batch 9 (Stars & polish):
  - Empire boost = a boost with `uid: -1` in `s.boosts`. `boostFor` counts `uid <= 0` for every
    company; `empireFor(s,t)` is the Empire part alone, applied to rent and dividends in
    `advance` and in `portfolioIncome`. `portfolioBase` is rent + dividends without it (daily
    goals use it). Tiers: `stars.empireBoosts`; `boostTiers(uid)` picks the list.
    `View.openBoost(-1)` is the Empire sheet.
  - Skip time: `stars.skips` + `skipCapHours` in data.js; `E.skip(s, hours, t)` pays, counts the
    hours in `s.skips = {until: next local midnight, hours}` and calls
    `shiftTime(s, ms, true)`; `keepGoals = true` leaves the goals' clocks alone so they still
    end at real midnight. `Main.skipStars(h)` advances to now, skips, advances again, saves.
    `E.skipLeft` (Infinity in dev), `E.skipFreezes` (companies the skip would freeze).
  - Invested: `E.invested(c)` = `c.invested` + optional mechanic hook `putIn(c)` (fleet:
    `c.vehSpent`, started from the current vehicles' list price for older saves; clothing:
    `c.spent`). `E.paidBack(c)` = earned ÷ invested. Display only: `value()` unchanged.
    `View.money3(c)` draws the three lines; the company screen's `live()` updates `pb:e`/`pb:p`.
- Batch 10 (Farm, Food giant):
  - Farm (`biz/farm.js`): `fields[{crop, at, ripeAt, told, last}]`, `silo {crop: tonnes}`,
    `siloLevel`, `irrigation`, `tractors`. Growing time is fixed at planting (irrigation only
    speeds up later crops). Prices: `priceMult(c, id, t)` from `E.mix(seed, crop, block)`, a
    block = 4h counted from `c.createdAt` (so fast-forward brings new prices). `nextEvent`
    stops at each ripening, and at each price change while the silo holds something (so a
    manager can sell). `applyEvents` says "ripe" once per field (`told`), which also redraws
    the screen. The screen redraws once by itself when prices change or a field ripens.
  - Farm manager (managers.js): harvest, sell above usual, repeat while that makes room,
    then replant `last`. The repeat matters: without it, a long absence and hourly check-ins
    gave different results (test "60 hours away = checking in every hour").
  - Food giant (`biz/foodgiant.js`): `brands[{id,name,cat,quality,price}]`,
    `regions[{id, spots:[brandId×3]}]`, `entering {id, until}`. `want(c, region, t)` from
    `E.mix`, an 8h block from `c.createdAt`; `nextEvent` stops at each block (income
    changes). `bestSpots` = top 3 brands by power × match; `canImprove` = best order earns 5%
    more (or fills an empty spot). The "shoppers want something new" event has a `key` so a
    long absence shows it once.
  - New merger requirement kind `fields` (mergers.js `measure`); the `cars` kind now says
    "trucks" for a shipping company on the Mergers screen. Perk `foodgiant.shops` is applied
    in `perkIncome` for `c.type === 'shop'`.
  - New icons in js/icons.js: sprout, leaf, wheat, circle (potato), heart, grapes, basket.

### Batch 11: World events
  - `js/events.js` plugs in with `Economy.registerEvents` (like story/goals). Hooks in economy.js:
    `boostFor` adds `events.pct`; `portMult` adds Dividend season to the `shares` portfolio only;
    `advance` calls `update` at each step and `nextEvent` (heads-up, start, end are stops).
  - Time is cut into 72h slots on the absolute clock. Slot k: heads-up at `k*72h + 0..12h`,
    start 12h later (12 to 24h into the slot), 24 to 48h long, so events never overlap. All dice
    rolls: `Economy.mix(s.sharesSeed, k, n)`, so a long offline gap gives the same events as
    checking every hour (tested).
  - Saved: `s.events = { slot, list: [{id, from, to, logged}] }` (last 6 kept). `shiftTime`
    moves them and resets `slot`, so skipped hours get their own events; slots that would overlap
    an existing event are ignored. The chosen event depends on what you own at the heads-up.
  - Tests load events.js after the pacing robot, so the robot's numbers don't move.

### Car lot (dealership) — technical notes
- Data: `dealership.lot` in data.js (`start`, `upgrades`). Save fields `lotLevel`, `lotUntil`.
  `marketSize` is now only the starting size; `lotSize(c)` is the real one. `nextUpgrade/upgrade(c, 'lot')`.
- Test flake (not from this change): "crews keep digging gold" fails ~7% of runs because the
  mining seed uses `Math.random`. Re-run if it is the only failure.

### More Stars a day (batch 16) — technical notes
- All in goals.js: `extras(s,t)` pays streak, week and event goals (main.js → `dailyGoals`
  toasts them). Save fields `streak {day,until}`, `week {id,need,have,paid,until}`,
  `eventGoals [{id,from,to,need,have,paid}]` (last 2 kept), `endlessOn`.
- One `targets(s)` list feeds `did()` and `earnWindows(s,t)`. `Economy.advance` asks
  `earnWindows` for every unfinished "earn" goal and adds what was earned inside each one's
  `from…to` (replaces the old `earnUntil`). `did(s, what, n, at, c)` now takes the company,
  so lump sales count for the event goal only from boosted businesses.
- `goals.shift(s, back, keepGoals)` is always called: event goals move with events even on a
  Stars skip; day, week and streak only move on dev fast-forward.
- Event goal ids are event ids (`harvest` clashes with a daily goal id), so
  screens/goals.js picks the kind by the line's key ('w', 'e', or 0-2), never by id.
- Endless steps: `Economy.stepOf(m, i)` (internal), keys continue `networth:9`, `:10`…
  The first `checkMilestones` with `endlessOn` false ticks off passed endless steps unpaid.
- `portfolioBase(s, t, id)` can now give one kind only ('shares').

### Batch 17: Food giant fixes
  - data.js `foodgiant.cats[].power` all 1; new `foodgiant.refund: 0.25`.
  - `biz/foodgiant.js`: `refundOf(b)` = `brandCost(b) × refund` (today's prices);
    `discontinue(s, c, id, now)` empties its spots in every region, removes it, adds cash,
    lowers `invested` and `brandSpent`, notes `{k:'dropbrand', name, got}` (story.js row).
  - Screen action `fgdrop` uses `UI.confirm`. Tests in test.js "Batch 17".

### Batch 18: Safer backups (v2.1)
  - `js/save.js` (moved out of main.js) = all storage rules, no screen, so test.js can run it
    with a pretend localStorage. `js/screens/backup.js` = screen, reminder card, share sheet,
    file picker, "can't be read" and "isn't being saved" sheets.
  - Keys: `trillionaire-copy-YYYY-MM-DD` (7), `-copy-before`, `-last-backup`, `-backup-later`.
    A copy = one line of JSON summary + newline + the save, so lists don't parse whole games.
  - `putMakingRoom`: drops the oldest daily copy, retries, puts it back if that didn't help.
    It first rewrites that copy in place: if even that fails, storage is blocked, not full.
  - main.js `held` = the real save is unreadable: clock and saving stop until the player
    chooses (`rescue`). Also when leaving dev mode. `UI.sheet({ stay: true })` can't be tapped away.
  - Restoring a file also makes the "Before restore" copy; a backup code doesn't.
  - Testing a reload: pagehide/visibilitychange save again, so block `setItem` first.

### Batch 19: Small changes
  - `js/data/cars.js` pushes 20 cars onto the car list in data.js (loaded right after it). Tests in
    `tools/tests/cars.js`. Keep the dearest car last: the Items tab shows the last car's photo.
  - Car ids are saved in the player's garage: never rename or reuse one.
  - Profile "Earned by": one sorted `earners` list; `p.allEarners` (screen state, not saved) opens it.

### Batch 20: Names, phone calls, weekly report (v2.3)
  - Numbers, icons, colours and stories: `js/data/office.js`. Rules: `js/names.js`, `js/calls.js`,
    `js/weekly.js`; screens with the same names. Tests: `tools/tests/office.js`.
  - `Economy.registerExtra({start, stretch, update, note, deal, shift})` = plug-in for things
    beside the businesses. `E.deal(s, text, amount)` reports a purchase, sale or merger (paper's
    "Biggest deal"). `E.gift(s, c, amount, t)` = money without tax or manager's share.
  - `c.logo {icon, color}` and `c.firstName` exist only on edited companies. Text is cleaned in `Names.clean`.
  - `s.calls {next, n, list, last}`: ring times depend only on the date and `sharesSeed`.
  - `s.weekly` is null until `start` sees the save. The paper is worked out with `earnedBetween` at
    Sunday 9:00 without stopping the clock, so it can't change income or tax. Headlines are worded
    on the screen (`WeeklyView.headline`) from saved facts.
  - `Weekly.richRank` moved here from profile.js.
  - `shift(s, back, keep)`: with keep (a Stars skip) calls and Sundays stay on the real clock.
- [x] Batch 21 (22 Dec 2026): Better managers, v2.4.
      - managers.js: `taxOnly(c)` decides 3% or 10%; `SWITCH` = tax only until that switch is on;
        `NEW_JOB` = tax only when hired before the job existed (`manager.job` missing; `hire` sets
        it). `works(c)` / `Economy.working(c)` = the manager does the real job (todo.js, goals.js);
        `finished(c)` = nothing left for a SWITCH to do.
      - Numbers: js/data/managers.js (`GameData.managerJobs`). Tests: tools/tests/managers.js.
      - power.js: `typical(c)` = average income over all winds, `bestPlant(c)` = fastest payback
        (max 130h), counting orders and a growing grid as done.
      - carmaker.js: `refreshed(c, car, t)`; a line keeps `last` (the car that ended) so it can be
        refreshed later when cash was short. Retiring clears it.
      - A GROW job must go on until it can't do more (it calls itself after a purchase), or one
        long absence gives less than many short ones.
- [x] Batch 22 (22 Dec 2026): Theme park and Hospital group, v2.5.
      - Numbers: js/data/themepark.js, js/data/hospital.js. Rules and screens: files with the same
        names in js/biz and js/screens. Tests: tools/tests/themepark.js, hospital.js.
      - themepark.js: `incomeBetween` averages novelty at both ends; `nextEvent` stops at midnight
        (ticket prices), at 80% (manager, message) and at 50% (the line bends). Weekdays use the
        phone's clock, so fast-forward ages rides but doesn't change the weekday.
        `nextStep(c)` = what a manager builds next (`managerPlan`, then land, then what fits).
      - hospital.js: patients come from `E.mix(c.seed, dept, block)` with 8-hour blocks counted from
        `createdAt`; nothing about them is saved. The season uses the block's start, so it is steady
        inside a block. `place` fills waiting patients best pay first; `bestShare` = place from zero.
      - Tests that compare exact income: set `s.events = { list: [], slot: 1e9 }` to keep world
        events out.
- [x] Batch 23 (22 Dec 2026): TV network and Telecom, v2.6.
      - Ids `tvnet` and `telecom`: files with those names in js/data, js/biz, js/screens, tools/tests.
      - managers.js: `w.invest(cost, what, n, act, big)` = `w.pay`, but keeps back the tax the company
        already owes. Use it for expensive jobs: without it a manager with no other income spends the
        tax money, the company freezes and never recovers.
      - tvnet.js: a show's rating is fixed when it is ordered (`luck` = mix of seed, show id), so
        reloading can't change it; the screen must not show `next.rating`. A season keeps the id.
      - telecom.js: the map is drawn from `c.seed` (`mapOf`, remembered per seed), never saved: changing
        `mapOf` would move land under existing towers. `coverage(c, true)` counts towers being built.
        `sentAt` = the 12-hour block (from `createdAt`) the masts were last sent in.
- [x] Batch 24 (22 Dec 2026): Pharma company and Media group, v2.7.
      - Ids `pharma` and `mediagroup` (js/media.js is the photo loader, not this): files with those
        names in js/data, js/biz, js/screens, tools/tests.
      - pharma.js: a phase's chance is fixed when it starts (`drug.chance`); the luck is
        `E.mix(seed, drug id, phase + 1)`. `until: 0` = waiting for you to start the phase.
      - mediagroup.js: rounds count from `c.createdAt` (8h; three = one day's mood). Offers and the
        rival's bid come from the seed and round number, never saved. Fans are straight lines, so
        `incomeBetween` is exact. A right stays in `c.rights` until its last fans have left; `held` =
        still running. Bid cash leaves `s.cash` at once and counts in `value`.
      - `applyEvents` now gets the save as 5th argument. New optional hook `closing(s, c)`: runs just
        before a company is closed.
      - Perks: `Managers.cut(c, s)` and `share(c, s)` need the save (8% with the Pharma perk; tax only
        stays 3%). `E.boostHours(s, tier)` = how long a Stars boost lasts.
- [x] Batch 25 (22 Dec 2026): Headquarters and Charitable foundation, v2.8.
      - Numbers and letters for both: js/data/legacy.js. Rules: js/hq.js (`HQ`, saved in `s.hq`, null =
        not built) and js/giving.js (`Giving`, `s.giving`). Tests: tools/tests/legacy.js.
      - HQ is a "portfolio" that pays nothing: that gives it net worth, exact finish times while away
        and fast-forward for free. Departments reach the other rules through `Economy.registerOffice`:
        `E.taxPerk(s)`, `E.quick(s, time)` and `E.callBonus(s)`.
      - `E.quick` covers: shop/factory/bank levels, merger stages, parking expansions, buildings, chip
        research, data centres, power plants and grid, telecom masts, rides, TV shows, car
        development, property improvements. Not: opening Food giant regions and Ride-hailing cities,
        the Dealership's switch, ride refreshes, AI training, and what the details exclude.
      - A progress bar works out its total time with today's Research level, so it jumps a little if a
        level finishes while something is being built. The end time never changes.
      - Phone calls now keep their own `pct`; calls saved before this version use the normal 10%.
        Stars offers don't grow with the Press office.
      - Giving is in whole millions (`unit`). The lobby stores item numbers; sold items drop out
        (`HQ.onShow`).
      - Never name a screen action `open`, `back`, `tab` or `setnum`: ui.js handles those itself.

### Resort group and boost limit (batch 26): technical notes
- Files: js/data/resort.js, js/biz/resort.js, js/screens/resort.js, tools/tests/resort.js.
- Travellers and seasons are read once per 8-hour block counted from `createdAt` (like the
  Hospital group), so income is steady inside a block and nothing about them is saved.
- `c.sent` = the last block planes were sent in, so the `charter` goal counts once per group.
- Rent perk: `RealEstate.baseRent/upRent/rent` take the save as an extra argument; leave it out
  for the rent without the perk.
- Merger need `hotel` works like `shares` (uid 0, never used up); `plots` and `flights` are counts.
- Boost limit: `stars.companyBoostMax`, `Economy.boostsFull(s, uid, t)`, checked in `buyBoost`.
- Balance, 45 days with only its own income: starts at ~$26B/hr, all built around day 24 ($9.3T
  invested). Then by hand ~$180B/hr, once a day ~$164B, routes never changed ~$138B, manager
  ~$182B before its 10%. About the same starting in May.
- A complete Oil & Gas company makes ~$11B/hr, a new Space agency $0.25B rising to ~$20B.

### Takeovers (batch 27): technical notes
- `js/data/takeovers.js` (people, moods, strengths), `js/takeovers.js` (rules, plugs in with
  `registerExtra`), `js/screens/takeovers.js` (`richlist` screen, `TakeoverView.card/line/talk`).
- A deal in `s.takeovers.people[id].deal` is only numbers. `Takeovers.build(deal, now)` makes the
  company on a scratch save with 1e18 cash, using the normal rules with every timer finished, and
  `Math.random` swapped for `E.mix` so the same seed gives the same company. If a mechanic's
  rules change, open deals can come out slightly different from the price shown; harmless.
- `Economy.adopt` takes the finished company into the real save. `c.strength` = strength id,
  `c.premium` = price paid minus what is in it (display only, not in net worth).
- Strengths are read with `E.strength(c)` in: perkIncome, taxPerk(s, c), taxHours(c), boostFor,
  Managers.share, fleet lifeHours(type, m, s, c).

### Today tab (batch 28): technical notes
- `js/screens/today.js`: to-do rows (`todoText`), event banner, replace-all sheet and the page. Moved
  out of business.js. Test: tools/tests/today.js.
- `Todo.count(s, t)` = to-dos + waiting calls + unread newspaper. ui.js shows it on the tab from any
  tab: counted once a second and again after every redraw (`countedAt = 0`).
- The page redraws once when `pageKey` changes (a call, a bill, an event, a new to-do), checked once a
  second. A new kind of card on Today needs a line in `pageKey`, and in `Todo.count` if it counts.
- "All caught up" shows when the count is 0; the backup reminder doesn't count.
- `GoalsView.card(s, t)` lost its `small` argument (only Today draws it); a paid weekly challenge is
  hidden. `GoalsView.summary` is the one line on the Stars screen.
- The Stars screen redraws once when any boost runs out.

### Restaurant chain and Suppliers (batch 29): technical notes
- `js/biz/restaurant.js`: tastes come from `E.mix(seed, day, dish)`, so nothing about them is saved.
  `best(c, t)` tries all 18,564 menus and remembers the answer per company seed and day.
  `quality(c, t)` = this menu ÷ the best one. Branches only differ in `guests`.
- `js/suppliers.js`: the link is saved on the customer, `c.supply = { from: uid, at }`. It plugs in with
  `E.registerSuppliers({ pct })` and counts in `boostFor`, so it shows in the "+X% boost" pill. Links to
  companies that are gone count as nothing and are deleted at the next `advance`.
- "Earns a tenth": income per hour right now, or for sellers (Farm, Oil & Gas…) the average since opening.
- Screens: `SupplierView.line` and `.button` sit in `View.hero`. Tests: tools/tests/restaurant.js, suppliers.js.

### Insurance and Payments (batch 30): technical notes
- `js/biz/insurance.js`: customer number n belongs to round floor(n / 6); everything about them comes from
  `E.mix(seed, n, …)`, only decisions (`done`) and `policies` are saved. `c.lines[id]` = the first round
  with that kind, so people already waiting never change. Rounds count from `createdAt`.
- A clue has points (-2 … +2). Sum -2 or less = low risk, 2 or more = high. The manager's `guess()` counts every
  clue as 1, which makes it right about 84% of the time.
- Claims are worked out per policy per round (`claims`), so income is steady inside a round; `books()` stops at 0.
- `js/biz/payments.js`: best setting = 5 + fraud level - hurry level, both from `E.mix(seed, round, …)`.
- Perk `payments`: in `perkIncome`, for the types in `D.perks.payments.types` (they only earn by selling).
- `js/biz/railway.js`: `period(t)` = a half day by the phone's clock (night after midnight belongs to the evening
  before); the news comes from `E.mix(seed, period id, …)`. `c.tracks` / `work` hold places in `D.railway.tracks`, so
  only add new tracks at the end of that list. Income only changes at a period or a finished track.
- `js/biz/delivery.js`: rounds count from `createdAt`; December is looked at when a round starts. Same-day needs 5
  warehouses on a usual day and 5 is the most, so on busy days a slower promise is right even when all is built:
  with a lower need nothing was left to decide. `average(n)` is what the manager uses to choose where to build.
- `js/screens/dotmap.js`: `View.dotMap(map, lines, spots)`; the maps are rows of `#` in the data files.
- Perk `delivery`: `Suppliers.most(s)` (2, or 3 with the perk). Use it instead of `D.suppliers.customers`.

### Robot maker and Two paths (batch 32): technical notes
- `js/biz/robots.js`: robots are counted in dollars at the usual price. `c.stock[kind] = { n, at }`; what was built since
  is worked out by `stockOf`. Call `setStock` before anything that changes the speed (a new line does). `TINY` ($1,000)
  absorbs rounding: a store counts as full within that. `incomePerHr` is only the steady $10B; the rest is `earnLump`.
- `js/teams.js`: plugs in with `E.registerTeams({ pct, nextEvent })`; advance stops when a team wears out. The first Robot
  maker's `applyEvents` tells it. Teams keep working if the Robot maker is closed.
- `js/paths.js`: `Paths.steps(c)` = [{ label, have, need, ok }]. `Todo` asks `Paths.waiting` (first company that can choose).
- `E.rushCost(ms, s)` and `E.rushAllCost(c, t, s)`: pass the save, or the Robot maker's perk is left out.

### Big orders and A rival (batch 33): technical notes
- `js/orders.js`: `c.orderEnds` = when the work is done. `E.boostFor` = (1 + `E.bonusFor`) x 0.75 - 1 while working, so every
  `amount * (1 + boostFor)` is right. Show `E.bonusFor` on screens ("+40% boost"), use `boostFor` for money.
- Prizes go to `s.cash` and `s.prizes`, not to `totalEarned` or a company: a big prize for a Farm would raise its average,
  which Suppliers and phone calls look at.
- `js/rival.js`: a race ends inside `stretch`, without stopping the clock (like the weekly paper). `Rival.pace` = steady income; a
  company that earns nothing per hour counts with its average since opening; unpaid tax is ignored.
- Both follow the real week: a Stars skip doesn't move them (the work on an order does get done sooner), developer fast-forward does.

### Board of directors (batch 34): technical notes
- `E.board(s, key)` = one multiplier for everyone on the board (keys at the top of `js/data/board.js`; 1 = no change). Read in
  `perkIncome` (income, business), `portfolioBase`/`portMult` (income, invest), `taxPerk`, `quick`, `Managers.fullShare`,
  `Events.pct`/`dividends`, `Mergers.fee(s, m)` and `Takeovers.pay(s, price)`.
- Upgrade prices: `E.up(c, price)`, or `E.upOf(c, step, key)` for a copy of a data entry. The company remembers the multiplier in
  `c.upCost` (missing = 1), set by `E.setUp` when a company opens and when the board changes, so price functions only need `c`.
  Because `upOf` gives a copy, compare steps by id, not with `===`.
- Takeover talks (secret price, insults) use the price without the discount; it only comes off when you pay.
- Tax bills from before a director came keep their size: `taxPerk` counts when money is earned.
- [x] Batch 35 (22 Dec 2026): Testing and polish, v3.0.
      - Empty companies: `EMPTY` in js/todo.js (kind `idle`), words in `IDLE` (js/screens/today.js).
      - Tests in tools/tests/polish.js; one checks that index.html and sw.js list the same files.
      - One long absence and many short ones can differ by about 0.04% when a manager is waiting for cash
        (it re-checks at estimated moments). Harmless, left alone.

### Expansion levels + smaller Holding (batch 36)
- `js/expansion.js`, numbers in `js/data/expansion.js`, screen `js/screens/expansion.js`. `c.expand = {n, until, paid, earned}`.
- Plugs in with `E.registerExpansion`. `E.ownPerHr(c,t)` = the mechanic's income + the fixed extra, before boosts;
  the tax rate comes from that total. One-off sales keep their own rate.
- `paid` counts in the company's value, Invested and net worth (closing gives 30% back, as for everything else).
- Merger: `Expansion.keep` moves the steps to `s.expanded[type]` before the merger's worth is added up (so the money isn't
  in the new company too). They still count in net worth. A running step counts as finished. `giveBack` runs in `advance`.
- Closing the company yourself loses the expansion; the sheet and the confirm say so.
- `E.usualPerHr` / `E.soldPerHr`: the average of businesses that only sell, without the expansion's income (calls,
  orders, suppliers, rival). The hospital's to-do compares with the hospital's own income for the same reason.
- Prices go through `E.upOf`, times through `E.quick`, Finish now works. Managers don't expand companies.
- Holding: only `cost1` changed (200e9 → 75e9): $803B/hr at the end, $35.06T for all stages.

### Themes (batch 37)
- A theme = a `[data-theme="<id>"]` block in style.css + a line in `THEMES` (`js/screens/profile.js`; `light: true` puts it
  under the Light heading). `bg`/`dot` there are the preview: the block's `--surface` and `--accent`.
- Rules for light themes list all of them in `:is(…)` (badge/pill colours, Power chart). `tools/tests/themes.js` checks this,
  that every theme has a block, and 4.5:1 contrast for the 8 new themes.
- On an accent background always use `--accent-text`, never `#fff` (the quantity chips did; Forest's chips now have dark text).
- `.btn.warn` has white text in Ivory and Blush (their amber is dark). Light still has dark text there, as before.

### Expansion by business size (batch 38)
- `GameData.expansion.groups`: `types`, and `price` / `income` with one number per step. `Expansion.stepOf(type, i)` looks up
  the group; null for a type in no group. A test checks that all 26 businesses are in exactly one.
- One-time refund: `Expansion.payBackOld(s)`, called by `Save.migrate` when the save has no `expandRefund`. The prices from
  before are in `oldPrice` / `oldSmallLast`; only the refund uses them. Share paid back = `paid` / old list prices, at most 1.
- To change these prices again: this mark is used up, so it needs a new mark and new "old" prices.

### Batch 39 (v3.6): Faster IT company
- `s.execs` = `{ cto: rank, coo: rank }` (empty = none). Numbers in `js/data/execs.js`, rules in `js/biz/it.js`.
- Project times inside the rules (`team().hours`, `hoursFor`) are WITHOUT the CTO; `realHours(s, h)` adds it. `startTeam`,
  `repeat` and `repeatAll` take the save as their last argument for this: leave it out and the CTO is ignored.
- Desk times: `deskMinutes(s, pack)` = COO, headquarters and board.
- `planTeams` runs the hiring on a copy; hires come from `c.seed`, so `hireTeams` gets the same people at the same price.

### v3.6.1 (23 Dec 2026): two small fixes
- Prices inside a button take the button's text colour (`.item .btn .sub` in the CSS); they were grey on blue in list rows.
- `View.moneyPicker` (common.js) for big amounts: type "20B" (`Fmt.parse`), slider and chips scale with `rich`. Used for
  "Always keep at least". Use it instead of `numPicker` whenever the amount can run into billions.

### Batch 40 (v3.7): Rocket launches
- `E.mechanics.programme.plug(type, rules)` lets one company type add something to the shared stages; `P.extra(c)` = those rules, or
  undefined (the Holding). Only `'space'` is plugged in (`js/biz/launches.js`; numbers in `js/data/launches.js`; `LaunchView` in
  `js/screens/launches.js`, called from the programme screen in `screens/mergers.js`, so it must load before that file).
- Everything is in `c.launch` (field list at the top of biz/launches.js). `applyEvents` creates it when stage 4 is done, so old
  saves need no migration. Its seed is worked out from `uid` and `createdAt`, not random: opening a save twice gives the same customers.
- Two clocks: customers count from `c.launch.from` (moves with Skip time); launch windows follow the phone's clock (don't move). So
  a booking saves its own weather and chance, and a skipped launch may fly at an odd hour. Screens show "in 3h", not a clock time.
- Success is `E.mix(seed, launch number)`, so reloading can't change it.
- `flight.auto` = booked by the manager: its message is hidden (`job: 'routine'`) and it doesn't count for the daily goal.
- `Managers.books(c)` = the "Book launches" switch. Missing in the save means: off if already hired, on if not hired yet.
- `Managers.finished` for the Space agency also needs the pads that are for sale.
- `s.rockets` = `{ n, ok, first }`: the statistic, and which "firsts" are in the history.

### Batch 41 (v3.8): Faster check-ins
- `js/round.js` (rules) keeps only the to-do you're at and the skipped ones, in memory. Every step asks `Todo.list` again. A to-do's
  name is `kind:uid:to`. Only one still open when you tap Next is skipped, so one you finished can come back if it's needed again.
- `js/screens/round.js` (the bar) opens a to-do with `UI.home('today')` + `UI.press(attributes)`: exactly what tapping its row does.
  So a new kind of to-do works in the round without extra code. The words come from `TodoView.text` (today.js).
- `UI.strip(def)` = the slim bar between `#screen` and `#tabs`. It's part of the column, not floating: the page gets shorter.
- `enter(p, s, t)` on a screen runs once each time it opens (not on redraws). The Business tab clears `p.order` there.
- `js/sorting.js`: gives a list of uids, never touches `s.companies`. Choice in `s.settings.companySort` (`mine`, `income`, `todo`);
  old saves get `mine` from `newGame`.
- `Todo.uids(s, t)` = companies with a to-do (the dots). A to-do about several companies needs `uids: […]` (taxlate, taxdue, worn).

### Batch 42 (v3.9): Super mergers
- `super: true` on the merger in data.js. Requirement kind `built` (biz/mergers.js) asks `Expansion.needs`/`isFull`. `Mergers.merge` calls
  `Expansion.take` before the old companies go and `Expansion.move` after the new one exists; other mergers still use `keep`.
- Moved steps live in `c.moved = { clothing: { n, until, paid, earned }, … }`; a normal company keeps `c.expand`. Read both with
  `Expansion.rec(c, type)`. Nearly every Expansion function takes a `type` as last argument (default: the company's own). Timer keys: `expand:<type>`.
- Megastore (`js/biz/megastore.js`): pages count from `createdAt` (so `shiftTime` moves them by itself). `turn()` works out what a page looks
  like and changes nothing; both the real page change and looking ahead (`pages(c)`) use it, so what you see is what happens.
  Hot and quiet are picked from all 10 departments, so opening one never changes them. `c.own` is refreshed by `registerExtra`.
- Robotaxi (`js/biz/robotaxi.js`): the dice are `E.mix(seed, city, number of the test, step)`: reloading never changes a result.
  A finished test has `until: 0`. `timers` is empty on purpose: "Finish now" can't touch a test.
- To-do kinds: `frontpage`, `testdone`, `licence`. `expand` has a `type`. History kinds: `aisle`, `driverless`.
- Perks are read in `Items.basePrice` (10% off; you sell back at 70% of what you paid, so no profit) and `Orders.workHours`.
- Tests: `tools/tests/megastore.js` also holds the shared super merger rules. Two traps there: a company stops earning after 72h of unpaid
  tax, and skipping time turns world events back on (`s.events`).

### Batch 43 (v3.10): New things to show off
- New prices of older items are changed where they stand (`js/data.js`, `js/data/cars.js`), so each price is written once. New cars are in
  `cars.js`; new aircraft, yachts, homes, the watches and all filter groups in `js/data/vanity.js`, which also sorts every shop by price.
  The Items tab shows the photo of the last (dearest) item, for paintings the first.
- Flags. On an item: `once` (one in the world), `whole` (show the whole photo: tall ones). On a category: `unique` (all are one of a
  kind, with Market / My collection), `quiet` (not in Company history), `whole`, `word` ("watches"), `groups`.
- `Items.taken(s, cat, id)` = one of a kind and you own it: use it, not `unique`, to know if something can be bought.
- A new item needs an id in exactly one group without `extra`; a test fails if you forget.
- `Items.sellPrice` rounds to whole dollars now ($775B x 0.7 showed as $542,499,999,999).
- Photos: check many article titles in one request with `action=query&prop=pageimages&redirects=1` (50 titles at a time).
- Tests: `tools/tests/vanity.js`.

### Batch 44 (v3.11): Fairer Finish now, IT desks, faster Shipping
- `GameData.stars.starMinutes = { small: 30, part: 20, big: 10 }` replaced `minutesPerStar`. Each timer in a mechanic's `timers(c, t)` names
  its `rate`; without one it is a big step (levels, research, insurance and so on name none).
- `E.timerCost(x, t, s)` = the price of one timer from the list. `rush`, `rushAll` and the Finish now sheet all use it, so shown = paid.
  `E.rushCost(ms, s, rate)` is the plain formula; properties pass 'part', headquarters 'big'.
- `E.packFits(p, now, max)` = the pack is open (`opensAt`) and fits under the maximum. Used by `canExpand` (fleet, IT), the managers'
  `pickPack` and `noPack` in paths.js. A pack without `opensAt` is always open.
- `js/screens/fleet.js`: the first three packs in a row of three, any others in a row of two below.
- Tests: `tools/tests/fairer.js`.
