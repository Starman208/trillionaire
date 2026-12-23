/* =====================================================================
   format.js — TURNING NUMBERS INTO TEXT
   ---------------------------------------------------------------------
   Money can be shown three ways (Profile → Settings → Number format):
     'short'   $4.1M            (default)
     'intl'    $4,100,199       (groups of three)
     'indian'  $41,00,199       (lakh / crore grouping, like the mockups)
   Above a quadrillion, full numbers get too long, so all styles switch
   to short form there.
   ===================================================================== */

const Fmt = (() => {
  let style = 'short';
  const setStyle = s => { style = s; };

  // Short names for each power of 1,000.
  const SUFFIX = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

  // 3 significant digits: 1.23M, 12.3M, 123M
  function short(x) {
    if (!isFinite(x)) return '∞';
    if (Math.abs(x) < 1000) return String(Math.floor(x));
    let i = 0;
    while (Math.abs(x) >= 1000 && i < SUFFIX.length - 1) { x /= 1000; i++; }
    const digits = Math.abs(x) >= 100 ? 0 : Math.abs(x) >= 10 ? 1 : 2;
    // parseFloat drops trailing zeros: 20.0 → 20, 1.50 → 1.5
    return parseFloat(x.toFixed(digits)) + SUFFIX[i];
  }

  // 1234567 → "1,234,567" (intl) or "12,34,567" (indian)
  function grouped(x, indian) {
    const s = String(Math.floor(Math.abs(x)));
    if (!indian || s.length <= 3) return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const last3 = s.slice(-3), rest = s.slice(0, -3);
    return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
  }

  // A plain number in the chosen style (no $ sign).
  function num(x, forceShort) {
    if (forceShort || style === 'short' || Math.abs(x) >= 1e15) return short(x);
    return grouped(x, style === 'indian');
  }

  // $ amounts. forceShort = always short (for small buttons).
  const money = (x, forceShort) => (x < 0 ? '-$' : '$') + num(Math.abs(x), forceShort);
  const perHr = (x, forceShort) => money(x, forceShort) + '/hr';

  // Whole counts (cars, places): always full with commas.
  const count = x => grouped(x, false);

  // Seconds → "45s", "3m 20s", "2h 05m", "3d 4h"
  function time(sec) {
    sec = Math.max(0, Math.ceil(sec));
    if (sec < 60) return sec + 's';
    const m = Math.floor(sec / 60), s = sec % 60;
    if (m < 60) return m + 'm ' + String(s).padStart(2, '0') + 's';
    const h = Math.floor(m / 60), mm = m % 60;
    if (h < 48) return h + 'h ' + String(mm).padStart(2, '0') + 'm';
    const d = Math.floor(h / 24);
    return d + 'd ' + (h % 24) + 'h';
  }

  // The other way round: "20B", "$1.5t", "500 million", "2,000,000" → a
  // number. null if it isn't one.
  const WORDS = { thousand: 1, million: 2, billion: 3, trillion: 4, mn: 2, bn: 3, tn: 4 };
  function parse(text) {
    const m = /^\$?(\d+\.?\d*|\.\d+)([a-z]*)$/.exec(String(text).toLowerCase().replace(/[\s,]/g, ''));
    if (!m) return null;
    const i = WORDS[m[2]] || SUFFIX.findIndex(x => x.toLowerCase() === m[2]);
    return i < 0 ? null : Number(m[1]) * Math.pow(1000, i);
  }

  const pct = (x, digits = 0) => (x * 100).toFixed(digits) + '%';

  return { setStyle, short, num, money, perHr, count, time, pct, parse };
})();
