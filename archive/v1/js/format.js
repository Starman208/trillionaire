/* =====================================================================
   format.js — TURNING NUMBERS INTO TEXT
   1234567 → "$1.23M", 200 seconds → "3m 20s"
   ===================================================================== */

const Fmt = (() => {
  // Short names for each power of 1,000.
  const SUFFIX = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

  // 3 significant digits: 1.23M, 12.3M, 123M
  function num(x) {
    if (!isFinite(x)) return '∞';
    if (Math.abs(x) < 1000) return Math.floor(x).toString();
    let i = 0;
    while (Math.abs(x) >= 1000 && i < SUFFIX.length - 1) { x /= 1000; i++; }
    const digits = Math.abs(x) >= 100 ? 0 : Math.abs(x) >= 10 ? 1 : 2;
    // parseFloat drops trailing zeros: 20.0 → 20, 1.50 → 1.5
    return parseFloat(x.toFixed(digits)) + SUFFIX[i];
  }

  const money = x => (x < 0 ? '-$' : '$') + num(Math.abs(x));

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

  return { num, money, time };
})();
