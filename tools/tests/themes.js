/* ---- Batch 37: more themes ---- */
(() => {
  // The colours live in two places (style.css and the THEMES list), so read both as text.
  const read = f => (typeof readFile !== 'undefined' ? readFile(f) : require('fs').readFileSync(f, 'utf8'));
  const css = read('css/style.css'), list = read('js/screens/profile.js').split('const THEMES = [')[1].split('];')[0];
  const themes = [...list.matchAll(/\{ id: '(\w+)',.*?bg: '(#\w+)', dot: '(#\w+)'(, light: true)?/g)].map(m => ({ id: m[1], bg: m[2], dot: m[3], light: !!m[4] }));
  check('themes: 14, of which 3 light', themes.length === 14 && themes.filter(x => x.light).length === 3);

  const block = id => {
    const m = css.match(new RegExp(`\\[data-theme="${id}"\\] \\{([^}]*--bg[^}]*)\\}`));
    return m && Object.fromEntries([...m[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(x => [x[1], x[2]]));
  };
  for (const th of themes) check(`themes: ${th.id} has its colours in style.css`, !!block(th.id));

  // Contrast: how far apart two colours are in brightness (1 = same, 21 = black on white).
  const light = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const id of ['gold', 'ember', 'rosewood', 'ocean', 'espresso', 'mono', 'ivory', 'blush']) {
    const c = block(id), th = themes.find(x => x.id === id), low = [];
    for (const ink of ['text', 'muted', 'accent', 'green', 'amber', 'red']) {
      for (const paper of ['bg', 'surface', 'surface-2']) if (contrast(c[ink], c[paper]) < 4.5) low.push(`${ink} on ${paper} ${contrast(c[ink], c[paper]).toFixed(2)}`);
    }
    if (contrast(c['accent-text'], c.accent) < 4.5) low.push('button text');
    check(`themes: ${id} is readable everywhere ${low}`, !low.length);
    check(`themes: ${id} preview matches`, th.bg === c.surface && th.dot === c.accent);
  }
  // Every rule for the light theme must cover all light themes.
  const rules = css.split('\n').filter(l => l.includes('[data-theme="light"]') && !/^\[data-theme="light"\] \{$/.test(l));
  check('themes: light rules cover every light theme', rules.length >= 2 && rules.every(l => themes.filter(x => x.light).every(x => l.includes(`"${x.id}"`))));
})();
