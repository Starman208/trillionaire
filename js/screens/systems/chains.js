/* =====================================================================
   screens/systems/chains.js — SUPPLY CHAINS
   Every chain as a row of icons; coloured = you own that step.
   ChainView.line(c) = one line on a company's own page.
   The rules are in js/systems/chains.js.
   ===================================================================== */
const ChainView = (() => {
  const E = Economy, K = E.D.chains, C = Chains, G = GroupView;
  const pct = x => Fmt.pct(x, x * 100 % 1 ? 1 : 0);
  const owned = (s, list) => list.find(x => Sectors.owned(s).has(x));

  G.tile({ to: 'chains', icon: 'link', color: '#c9a24a', name: 'Supply chains', sub: s => { const n = K.list.filter(x => C.full(s, x)).length; return `${n} of ${K.list.length} complete`; } });

  function chainCard(s, ch) {
    const full = C.full(s, ch), n = ch.steps.filter(x => owned(s, x)).length;
    const steps = ch.steps.map((list, i) => {
      const id = owned(s, list), ty = E.type(id || list[0]), on = !!id, linked = i && on && owned(s, ch.steps[i - 1]);
      return `${i ? `<i class="link ${linked ? 'on' : ''}"></i>` : ''}<div class="step ${on ? 'on' : ''}"><div class="badge-ic" style="--c:${on ? ty.accent : 'var(--muted)'}">${Icon(ty.icon, 20)}</div></div>`;
    }).join('');
    const missing = ch.steps.filter(x => !owned(s, x)).map(x => x.map(id => E.type(id).name).join(' or '));
    return `<div class="card tight"><div style="display:flex;align-items:center;gap:8px"><b class="grow">${ch.name}</b><span class="pill ${full ? 'green' : ''}">${full ? 'Complete' : `${n} of ${ch.steps.length}`}</span></div>
      <div class="chain">${steps}</div>${missing.length ? `<p class="hint" style="margin:0">Still to get: ${missing.join(', ')}.</p>` : `<p class="hint" style="margin:0">Everyone in it saves an extra ${pct(K.full)} of their costs.</p>`}</div>`;
  }

  UI.screen('chains', {
    title: 'Supply chains',
    render(p, s, t) {
      const best = C.best(s, t), rows = [...new Set(s.companies.map(c => c.type))].filter(ty => C.cut(s, ty)).sort((a, b) => C.cut(s, b) - C.cut(s, a));
      const list = K.list.slice().sort((a, b) => b.steps.filter(x => owned(s, x)).length / b.steps.length - a.steps.filter(x => owned(s, x)).length / a.steps.length);
      return `<div class="card"><div class="big-money green">${Fmt.money(C.gain(s, t))}</div><div class="big-label">Saved per hour by buying from yourself</div></div>
        <p class="hint">Own two neighbours in a chain and both get cheaper to run. The buyer saves ${pct(K.buyer)} of its costs, the seller ${pct(K.seller)}. It works by itself.</p>
        ${best ? `<button class="card item" style="margin-bottom:10px" data-act="open" data-to="${E.type(best.type).merger ? 'mergers' : 'start'}">${View.typeIcon(best.type)}
          <div class="grow"><div class="name">Best next: ${E.type(best.type).name}</div><div class="sub">Your other companies would earn ${Fmt.money(best.more, true)} more per hour</div></div>${Icon('chevron-right', 18)}</button>` : ''}
        ${list.map(x => chainCard(s, x)).join('')}
        ${rows.length ? `${View.section('Costs saved')}<div class="card tight">${rows.map(ty => View.kv(E.type(ty).name, `${pct(C.cut(s, ty))} of costs, ${G.change(C.mult(C.cut(s, ty), ty))} income`)).join('')}</div>
          <p class="hint">A company can save at most ${pct(K.max)} of its costs this way. Direct supply deals between two companies come on top.</p>` : ''}`;
    },
  });

  function line(c) {
    const s = UI.state(), x = C.cut(s, c.type);
    return x ? `<button class="perk on" style="text-align:left;width:100%" ${G.go('chains')}>${Icon('link', 16)}<span>Supply chains save ${pct(x)} of its costs: <b>+${Fmt.pct(C.mult(x, c.type) - 1, 1)} income</b></span></button>` : '';
  }
  return { line };
})();
