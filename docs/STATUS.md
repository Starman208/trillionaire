# Status: not yet confirmed, and open questions (read only when asked about status)

Not yet confirmed or tested:
- Batch 44 (v3.11): the Shipping, Taxi, IT and property screens, the Finish now sheet and the Stars screen were checked in the browser at
  iPhone size with an invented save, dark and light. Not tried: the iPhone. The Headquarters button only by the tests.
- Batch 43 (v3.10): the Items tab, all six shops, every filter, buying, selling and the lobby were tried in the browser at iPhone size with
  an invented save, dark and light; all 206 photos loaded. Both real backups run 30 days ahead with the same fortune as in v3.9. Not tried:
  the iPhone. Open question: a $25 watch counts for "Items owned" (75 Stars in all for 50 items) and a Hobie Cat for the "Jet set" badge.
- Batch 42 (v3.9): both mergers, both company screens, planning, test drives, managers, to-dos and the round were tapped through in the browser
  at iPhone size with an invented save, dark and light. Both real backups run 30 days ahead with exactly the same cash as in v3.8. Not tried:
  the iPhone, and a super merger on Tushar's real save.
- Batch 41 (v3.8): the round, the bar and the three orders were tapped through in the browser at iPhone size with an invented save,
  dark and light; the rules also ran on both real backups. Not tried on the iPhone (the bar above the home line, real swipes).
- Batch 39 (v3.6): faster IT company checked in the browser with a new test save only; not tried on the iPhone or by
  tapping in the light theme.
- Batch 38 (v3.5): the one-time expansion refund on the real save (only tested with made-up saves).
- Batch 37 (v3.4): colours measured in the browser on the 5 tabs and 8 company screens (Mono, Espresso, Black & Gold, Ivory,
  Blush); Ember, Rosewood and Ocean only by the contrast test. Not seen on the iPhone, nor most pop-up sheets.
- Batch 36 (v3.3): not tried on the iPhone yet: the Expansion row and sheet with the real save, and a real merger that uses up
  an expanded company (only tested with the rules, not by tapping).
- Batch 35 (v3.0): both real saves (21 and 22 Dec) ran 60 days ahead and every screen and button was tried on them in
  the browser, dark and light. So "Tushar's real save not tried" and "light theme not tried" below are now covered.
  Offline was only tested with a pretend browser: try airplane mode on the iPhone. Real touch, too.
- Swiping: the fix for the wiggle when a finger pauses (17 Dec) still has to be tried on the
  iPhone by Tushar. Numbers to tweak are in `js/ui.js`: `EDGE` (28px, left edge for going
  back), `SLACK` (1.5px), and in `swipeEnd` the distance (28% of the width) and flick speed
  (0.4 px/ms).
- Sliding along the net worth chart and the AI lab slider were only tested with a mouse and
  simulated touches. Filling in an older save (story, merger perks) only with invented saves.
- Offline mode has not been tested in the built-in browser.
- Batch 9's skip time, Empire boost and "Paid back" were tested with invented saves only, not
  on Tushar's real save.
- Batch 10 (Farm, Food giant): tapped through in the browser at iPhone size with an invented
  save; typing a brand name not tried with the iPhone keyboard.

- Batch 11 (World events): banner and history line checked in the browser at iPhone size with
  an invented save; the heads-up wording and timing not seen over real days.
- Batch 18 (Safer backups): the share sheet, Save to Files and picking a file from Files can
  only be tried on the iPhone (tested here with stand-ins).
- Batch 20 (names, phone calls, weekly report): checked in the browser at iPhone size with an
  invented save; a real Sunday, and typing a name with the iPhone keyboard, not tried.
- Batch 21 (better managers): sheets checked in the browser at iPhone size with an invented
  save; managers already hired on Tushar's real save not tried.
- Batch 22 (Theme park, Hospital group): tapped through in the browser at iPhone size with an
  invented save; the light theme and Tushar's real save not tried.
- Batch 23 (TV network, Telecom): tapped through in the browser at iPhone size with an invented
  save; the map's colours in every theme and Tushar's real save not looked at.
- Batch 24 (Pharma company, Media group): tapped through in the browser at iPhone size with an
  invented save (the Pharma merger too; the Media merger only in the tests); typing a drug name with
  the iPhone keyboard and Tushar's real save not tried.
- Batch 25 (Headquarters, Charitable foundation): tapped through in the browser at iPhone size with
  an invented save; Tushar's real save not tried.
- Batch 26 (Resort group, boosts): tapped through in the browser at iPhone size with an invented
  save (the merger itself only in the tests); the light theme and Tushar's real save not tried.
- Batch 27 (Takeovers): tapped through in the browser at iPhone size with an invented save (rich list,
  an offer, a purchase, ending talks, the merger warning); Tushar's real save not tried.
- Batch 28 (Today tab): tapped through in the browser at iPhone size with an invented save; swiping
  across five tabs with a finger and Tushar's real save not tried.
- Batch 29 (Restaurant chain, Suppliers): tapped through in the browser at iPhone size with an invented
  save; Tushar's real save not tried.
- Batch 34 (Board of directors): tapped through in the browser at iPhone size with an invented save; every company screen
  opened with three directors. Not tried on the iPhone, in the light theme or on Tushar's save.
- Batch 33 (Big orders, A rival): tapped through in the browser at iPhone size with an invented save, also in the
  light theme; a real Monday, and Tushar's real save, not tried.
- Batch 30 (Insurance, Payments): tapped through in the browser at iPhone size with an invented save (the
  merger itself only in the tests); Tushar's real save not tried.
- Batch 31 (Railway, Delivery giant): tapped through in the browser at iPhone size with an invented save; how the
  dot maps look was measured, not looked at; Tushar's real save not tried.
- Batch 32 (Robot maker, Two paths): tapped through in the browser at iPhone size with an invented save (the merger,
  a robot team, choosing a path, light theme measured but not looked at); Tushar's real save not tried.
- Batch 40 (Rocket launches): tapped through in the browser at iPhone size with an invented save (booking, a pad, Skip time,
  the manager's switches; contrast measured in 8 themes, not looked at); Tushar's real save not tried.

Open questions for Tushar (defaults chosen, easy to change): v2 started fresh (the v1 save is
left untouched in localStorage); number format is a setting (Short $4.1M default / Full /
Full Indian); the ads replacement (free cooldown boost) isn't built.
