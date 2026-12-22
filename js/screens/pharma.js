/* =====================================================================
   screens/pharma.js — THE PHARMA COMPANY'S SCREEN
   A row per lab (tap a free one to pick an illness), the drugs on sale
   and what each illness offers. The rules are in js/biz/pharma.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.pharma, P = () => E.mechanics.pharma;
  const pct = x => Math.round(x * 100) + '%';
  const left = (until, t) => Fmt.time((until - t) / 1000);
  const plural = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;

  function labRow(c, lab, i, t) {
    const d = lab.drug;
    if (!d) return `<div class="item"><div class="badge-ic">${Icon('search', 20)}</div>
      <div class="grow"><div class="name">Lab ${i + 1} is free</div><div class="sub"><span>${lab.failed ? `${lab.failed.name} failed phase ${lab.failed.phase + 1}` : 'Pick an illness to work on'}</span></div></div>
      <button class="btn small primary" data-act="phnew" data-arg="${i}">New drug</button></div>`;
    const a = P().area(d.area), cost = P().phaseCost(d.area, d.phase);
    return `<div class="item"><div class="badge-ic">${Icon(a.icon, 20)}</div>
      <div class="grow"><div class="name">${d.name}</div>
        <div class="sub"><span>${a.name}, phase ${d.phase + 1} of ${K.phases.length}</span><span>${pct(d.until ? d.chance : P().chance(c, d.area, d.phase))} chance</span></div>
        ${d.until ? `<div class="bar" style="margin-top:6px"><i data-w="ph:w:${i}" style="width:0%"></i></div>` : ''}</div>
      ${d.until ? `<div class="right"><span data-live="ph:u:${i}">${left(d.until, t)}</span></div>`
        : `<button class="btn small" data-act="phdrop" data-arg="${i}" aria-label="Stop this drug">${Icon('trash', 16)}</button>
          <button class="btn small primary" data-act="phrun" data-arg="${i}" data-dis="ph:n:${i}">Phase ${d.phase + 1}<div class="sub">${Fmt.money(cost, true)}</div></button>`}</div>`;
  }

  CompanyScreens.pharma = {
    status(c) {
      const a = P().advice(c), n = a.free.length + a.ready.length;
      return `<span>${Icon('pill', 13)} ${n ? `${plural(n, 'lab')} waiting` : `${plural(c.sale.length, 'drug')} on sale`}</span>`;
    },
    render(c, s, t) {
      const price = P().labPrice(c);
      return `${View.hero(c, `Pharma company · ${plural(c.sale.length, 'drug')} on sale`, t)}
        ${View.section('Labs', `${c.labs.length} of ${K.labs + K.labPrices.length}`)}
        <div class="list">${c.labs.map((l, i) => labRow(c, l, i, t)).join('')}</div>
        <p class="hint">A drug has to pass three phases (${K.phases.map(p => p.hours + 'h').join(', ')}). If one fails the lab is free again, and the next drug for that illness has a better chance.</p>
        ${price === null ? '' : `<div class="card"><button class="btn primary" data-act="phlab" data-dis="ph:lab">Build another lab <span class="sub">${Fmt.money(price, true)}</span></button></div>`}
        ${View.section('On sale', Fmt.perHr(E.incomePerHr(c, t), true))}
        <div class="list">${c.sale.map(d => `<div class="item"><div class="badge-ic">${Icon(P().area(d.area).icon, 20)}</div>
            <div class="grow"><div class="name">${d.name}</div><div class="sub"><span>${P().area(d.area).name}. Patent: <span data-live="ph:s:${d.id}">${left(d.until, t)}</span></span></div></div>
            <div class="right">${Fmt.perHr(P().drugIncome(c, d), true)}</div></div>`).join('')}
          <div class="item"><div class="badge-ic">${Icon('box', 20)}</div><div class="grow"><div class="name">Everyday medicines</div><div class="sub"><span>Always on sale</span></div></div>
            <div class="right">${Fmt.perHr(K.everyday, true)}</div></div></div>
        <p class="hint">A patent lasts ${K.patentDays} days. Each extra drug for the same illness earns ${pct(1 - K.same)} less than the one before, so mix them.</p>
        ${View.section('Numbers')}
        <div class="card tight">${View.kv('Drugs approved', Fmt.count(Object.values(c.approved).reduce((a, n) => a + n, 0)))}${View.kv('Spent on trials', Fmt.money(c.spent))}${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'ph:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      const out = { 'ph:tax': Fmt.money(c.taxDebt), 'ph:lab': s.cash < (P().labPrice(c) ?? Infinity) };
      c.labs.forEach(({ drug: d }, i) => {
        if (!d) return;
        if (d.until) { out['ph:u:' + i] = left(d.until, t); out['ph:w:' + i] = Math.min(1, Math.max(0, 1 - (d.until - t) / (K.phases[d.phase].hours * E.HOUR))); }
        else out['ph:n:' + i] = s.cash < P().phaseCost(d.area, d.phase);
      });
      for (const d of c.sale) out['ph:s:' + d.id] = left(d.until, t);
      return out;
    },
    actions: {
      phnew(c, i) { openNew(c, Number(i)); },
      phrun(c, i) {
        const d = c.labs[i].drug;
        if (P().run(UI.state(), c, Number(i), UI.now())) UI.toast('pill', `${d.name}, phase ${d.phase + 1}`, `Results in ${K.phases[d.phase].hours} hours`);
      },
      phdrop(c, i) {
        const d = c.labs[i].drug;
        UI.confirm({ icon: 'trash', title: `Stop ${d.name}?`, body: 'What you paid for its trials is gone, and the lab is free again.', ok: 'Stop', onOk: () => { P().drop(c, Number(i)); } });
      },
      phlab(c) { if (P().buyLab(UI.state(), c)) UI.toast('search', 'A new lab is open', 'Give it a drug to work on'); },
    },
  };

  // Pick an illness and a name for a new drug.
  function openNew(c, i) {
    const s = UI.state();
    UI.sheet({
      render(p) {
        const a = P().area(p.area), on = P().sold(c, a.id);
        return `<div class="center"><div class="badge-ic lg">${Icon(a.icon, 28)}</div><h2>A new drug</h2><p>Lab ${i + 1}. The harder the illness, the more a success earns.</p></div>
          <div class="seg">${K.areas.map(x => `<button data-act="area" data-arg="${x.id}" class="${x.id === p.area ? 'on' : ''}">${x.name}</button>`).join('')}</div>
          <label class="text-box"><span class="k">Name</span>
            <input type="text" data-text="name" maxlength="${K.nameMax}" value="${P().cleanName(p.name)}" placeholder="${P().suggestName(c, a.id)}" autocomplete="off" enterkeyhint="done"></label>
          <div class="card tight">
            ${K.phases.map((x, n) => View.kv(`Phase ${n + 1}: ${x.hours}h, ${Fmt.money(P().phaseCost(a.id, n), true)}`, `${pct(P().chance(c, a.id, n))} pass`)).join('')}
            ${View.kv('Chance of passing all three', pct(P().overall(c, a.id)))}
            ${View.kv(`Sales for ${K.patentDays} days`, Fmt.perHr(a.sales * Math.pow(K.same, on), true))}
          </div>
          ${on ? `<p>You sell ${plural(on, 'drug')} for this already, so this one earns less.</p>` : ''}
          ${c.fails[a.id] ? `<p>Learned from ${plural(c.fails[a.id], 'failure')}: +${pct(K.learn.step * c.fails[a.id])} chance in every phase.</p>` : ''}
          <button class="btn primary" data-act="go" data-dis="phs:no">Start phase 1 <span class="sub">${Fmt.money(P().phaseCost(a.id, 0), true)}</span></button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live: p => ({ 'phs:no': s.cash < P().phaseCost(p.area, 0) }),
      actions: {
        area(id, el, p) { p.area = id; return 'keep'; },
        go(a, el, p) { if (P().begin(s, c, i, p.area, p.name, UI.now())) UI.toast('pill', `Testing ${c.labs[i].drug.name}`, `Results in ${K.phases[0].hours} hours`); },
      },
    }, { area: P().best(c, s.cash) || K.areas[0].id, name: '' });
  }
})();
