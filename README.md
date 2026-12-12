# Trillionaire

Start with $10K and build a business empire worth trillions.

## Put it on your iPhone (free, about 2 minutes)

1. Unzip this folder on your computer.
2. Go to **app.netlify.com/drop** and drag the whole `trillionaire` folder onto
   the page. (Making a free account keeps the link permanent; otherwise it
   expires after an hour.)
3. Netlify gives you a link like `something.netlify.app`. Open it in
   **Safari** on your iPhone.
4. Tap **Share → Add to Home Screen → Add**.

The game now has its own icon, opens full-screen, works offline and keeps
earning while it's closed.

**Updating the game later:** change the files, open `sw.js` and bump
`trillionaire-v2-1` to `trillionaire-v2-2` (and so on), then drag the folder
onto your Netlify site's **Deploys** page again. Your progress is kept. It
lives on the phone, not on the website.

## Try it on your computer first

Double-clicking `index.html` works for a quick look. (Offline mode only
switches on once it's on a real website.)

## How the code is organised (read in this order)

| File | What it does |
|---|---|
| `js/data.js` | Every number and name: businesses, real cars and trucks, slots, tax rates. **Start here.** |
| `js/economy.js` | The shared rules: companies, slots, time passing, taxes, net worth. No screen code. |
| `js/biz/leveled.js` | Rules for Shops and Factories (levels with timers). |
| `js/biz/fleet.js` | Rules for Taxi and Shipping companies (vehicles that wear out). |
| `js/biz/construction.js` | Rules for Construction (materials → buildings → sell). |
| `js/biz/dealership.js` | Rules for the Car dealership (buy used, diagnose, repair, sell). |
| `js/biz/it.js` | Rules for the IT company (interviews, projects, wages). |
| `js/biz/oil.js`, `js/biz/airline.js` | Rules for Oil & Gas and the Airline. |
| `js/screens/stars.js` | The Stars screen: balance, boosts, milestones. |
| `js/biz/mergers.js`, `js/biz/clothing.js`, `js/biz/programme.js` | Rules for mergers, the Clothing brand and the staged programmes (Space agency, Holding). |
| `js/screens/mergers.js` | Mergers screen and the merged companies' screens. |
| `js/items.js`, `js/screens/items.js` | Items tab: showroom, jets, yachts, homes, paintings. |
| `js/biz/bank.js` | Rules for the Bank (vault, interest-rate dials, levels). |
| `js/ui.js` | The screen machinery: tabs, back arrow, pop-up sheets, live numbers. |
| `js/screens/*.js` | One file per group of screens (Business tab, shop/factory, fleets, construction, dealership, IT, bank, profile). |
| `js/icons.js` | The flat line icons, drawn as tiny SVG pictures. |
| `js/media.js` | Loads real car/truck photos from Wikipedia. |
| `js/format.js` | Turns 1234567 into "$1.23M" (or 12,34,567). |
| `js/main.js` | Saving, "welcome back", and the clock that ticks 5 times a second. |
| `css/style.css` | Colours and themes (at the top), fonts, spacing. |
| `sw.js` | Offline support. |
| `tools/test.js` | Checks the rules and runs a robot player (see CLAUDE.md → Testing). |
| `archive/v1/` | The old v1 game, kept for reference. |

Good first experiments:
- In `js/data.js`, change `startingCash` to `1e6` and reload to skip ahead.
  (Use Profile → Start over first, since your old save is kept.)
- In `css/style.css`, change `--accent` in the Graphite theme to another colour.
- Add a car to `fleet.taxi.models` in `data.js`: copy a line, change the name
  and `wiki` (the exact Wikipedia article title) and its photo appears by itself.
