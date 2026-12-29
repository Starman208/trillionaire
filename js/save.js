/* =====================================================================
   save.js — SAVING, DAILY COPIES AND BACKUPS (rules only, no screen)
   ---------------------------------------------------------------------
   Everything the game keeps on this phone lives in localStorage, a
   small store of named texts:
     trillionaire-beta-save-v2              your real game
     trillionaire-beta-save-dev             developer mode's own game
     trillionaire-beta-copy-2026-12-21      one copy per day, newest 7 kept
     trillionaire-beta-copy-before          your game just before a restore
     trillionaire-beta-last-backup          when you last saved a backup file
   The copies and the backup time are separate from the save itself, so
   they never end up inside a backup, and restoring never changes them.
   The screen for all this is js/screens/backup.js.
   ===================================================================== */

const Save = (() => {
  const KEY = 'trillionaire-beta-save-v2';
  const DEV_KEY = 'trillionaire-beta-save-dev';  // developer mode's own game
  const MODE_KEY = 'trillionaire-beta-dev-on';   // '1' while developer mode is on
  const V1_KEY = 'trillionaire-beta-save-v1';    // old v1 save: left untouched
  const COPY = 'trillionaire-beta-copy-';        // + the date, or 'before'
  const LAST_KEY = 'trillionaire-beta-last-backup';
  const LATER_KEY = 'trillionaire-beta-backup-later';
  const KEEP = 7;                           // how many daily copies
  const DAY = 24 * 3.6e6;
  const REMIND = 7 * DAY;                   // remind this long after a backup

  // localStorage can be full or blocked, and then it throws an error.
  // These helpers turn that into a plain answer.
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const drop = k => { try { localStorage.removeItem(k); } catch (e) { /* blocked */ } };

  // Fill in anything an older v2 save might be missing.
  function migrate(s) {
    const fresh = Economy.newGame(Date.now()), old = !s.story, noPerks = !s.perks, oldSlots = !s.slotRefund, oldSteps = !s.expandRefund;
    for (const k in fresh) if (s[k] === undefined) s[k] = fresh[k];
    s.settings = { ...fresh.settings, ...s.settings };
    // A save from before the net worth chart: fill in what it remembers.
    // Happens once, because from then on the save has a story.
    if (old) s.story = Story.begin(s);
    // A save from before merger perks: you get the ones you've earned.
    if (noPerks) s.perks = Economy.perksFromHistory(s);
    // Slots became cheaper in v3.2: pay back the difference for the ones you
    // bought. Once only: slotRefund (filled in above) marks the save as done.
    // The developer game got its slots for free, so it gets nothing back.
    if (oldSlots && !s.dev) {
      const D = Economy.D;
      for (let i = 0; i < s.slotsBought; i++) s.cash += (D.slotPricesOld[i] - D.slotPrices[i]) || 0;
    }
    // Expansion prices changed in v3.5: the same idea, also once only.
    if (oldSteps) Expansion.payBackOld(s);
    // A daily goal this version doesn't know (from another version)? Pick new ones.
    if (s.goals.list.some(g => !Goals.KINDS[g.id])) s.goals = fresh.goals;
    return s;
  }
  const valid = s => !!s && s.version === 2 && typeof s.cash === 'number' && isFinite(s.cash) && Array.isArray(s.companies);

  // Text → a game that's ready to play, or null if the text is damaged.
  // Saves, copies, backup files and backup codes all go through here.
  function parse(text) {
    try {
      const s = JSON.parse(text);
      return valid(s) ? migrate(s) : null;
    } catch (e) { return null; }
  }

  // Developer mode on/off is remembered separately from either game.
  const devOn = () => get(MODE_KEY) === '1';
  const setDevOn = on => { on ? put(MODE_KEY, '1') : drop(MODE_KEY); };

  // load(true) = the developer game, load(false) = your real game.
  const load = dev => parse(get(dev ? DEV_KEY : KEY));
  // Your real save is there, but it can't be read.
  const broken = () => get(KEY) !== null && !load(false);
  const hasV1 = () => !!get(V1_KEY);

  /* ---------- Saving ---------- */
  // Like put(), but if there's no room it drops the oldest daily copy and
  // tries once more. Still no luck? Then that copy goes back: losing it
  // didn't help.
  function putMakingRoom(key, text) {
    if (put(key, text)) return true;
    const oldest = dayKeys().pop();
    if (!oldest) return false;
    const was = get(oldest);
    // Writing the same text again needs no extra room. If even that fails,
    // storage is blocked, not full: dropping copies would only lose them.
    if (was === null || !put(oldest, was)) return false;
    drop(oldest);
    if (put(key, text)) return true;
    put(oldest, was);
    return false;
  }

  // A developer game (state.dev = true) can only ever be written to the
  // developer slot, so it can never overwrite your real game.
  // Returns false if the phone refused to store it.
  function write(state, now = Date.now()) {
    const text = JSON.stringify(state);
    if (state.dev) return put(DEV_KEY, text);
    const ok = putMakingRoom(KEY, text);
    if (ok) dailyCopy(state, text, now);
    return ok;
  }

  /* ---------- Copies ----------
     A copy is two lines of text: a short summary (date, net worth, how
     many companies), then the whole game. The list on screen only has to
     read the short first line. */
  const two = n => String(n).padStart(2, '0');
  // The phone's own date, e.g. "2026-12-21". Sorting these as text = by date.
  function dayOf(now) {
    const d = new Date(now);
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  }
  const summary = (s, at) => ({ at, worth: Economy.netWorth(s, at), companies: s.companies.length });
  const copyText = (s, text, now) => JSON.stringify(summary(s, now)) + '\n' + text;

  // Names of the daily copies, newest first.
  function dayKeys() {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith(COPY) && /^\d{4}-\d\d-\d\d$/.test(k.slice(COPY.length))) out.push(k);
      }
    } catch (e) { /* blocked */ }
    return out.sort().reverse();
  }

  let tried = '';   // the day we last made (or tried to make) a copy
  function dailyCopy(state, text, now) {
    const day = dayOf(now), key = COPY + day;
    if (day === tried) return;
    tried = day;
    if (get(key) !== null || !valid(state)) return;
    const full = dayKeys().length >= KEEP;
    // A copy that doesn't fit is skipped, unless an 8th-oldest is leaving anyway.
    const fits = full ? putMakingRoom(key, copyText(state, text, now)) : put(key, copyText(state, text, now));
    if (fits) dayKeys().slice(KEEP).forEach(drop);
  }

  // Your game right now, kept as the one "Before restore" copy.
  const keepBefore = (state, now = Date.now()) =>
    !state.dev && putMakingRoom(COPY + 'before', copyText(state, JSON.stringify(state), now));

  // For the list on screen: [{ id, at, worth, companies }], newest first.
  function info(key) {
    try {
      const text = get(key), x = JSON.parse(text.slice(0, text.indexOf('\n')));
      return { id: key.slice(COPY.length), at: x.at, worth: x.worth, companies: x.companies };
    } catch (e) { return null; }
  }
  const copies = () => dayKeys().map(info).filter(Boolean);
  const before = () => info(COPY + 'before');
  // The game inside a copy (null if it's damaged).
  function openCopy(id) {
    const text = get(COPY + id);
    return text && parse(text.slice(text.indexOf('\n') + 1));
  }
  // The newest copy that can still be read: { copy, game }.
  function newestGood() {
    for (const copy of copies()) {
      const game = openCopy(copy.id);
      if (game) return { copy, game };
    }
    return null;
  }

  /* ---------- Backup files and codes ---------- */
  const fileName = now => `trillionaire-beta-${dayOf(now)}.json`;
  // A backup file's text → { game, at, worth, companies }, or null if damaged.
  function readFile(text) {
    const game = parse(text);
    if (!game) return null;
    try {
      const x = summary(game, game.lastTick);
      return isFinite(x.worth) && isFinite(x.at) ? { game, ...x } : null;
    } catch (e) { return null; }
  }

  // Backup codes are just the save turned into text (base64).
  function exportCode(state) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
  }
  function importCode(code) {
    try { return parse(decodeURIComponent(escape(atob(code.trim())))); } catch (e) { return null; }
  }

  /* ---------- The weekly reminder ---------- */
  const lastBackup = () => Number(get(LAST_KEY)) || 0;      // 0 = never
  const backedUp = (now = Date.now()) => put(LAST_KEY, String(now));
  const later = (now = Date.now()) => put(LATER_KEY, String(now + DAY));
  const remind = (state, now) => !state.dev
    && now - (lastBackup() || state.createdAt) >= REMIND && now >= Number(get(LATER_KEY));

  return { load, write, broken, devOn, setDevOn, hasV1, copies, before, openCopy, newestGood, keepBefore,
           fileName, readFile, exportCode, importCode, lastBackup, backedUp, later, remind, dayOf };
})();
if (typeof module !== 'undefined') module.exports = Save;
