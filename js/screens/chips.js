/* =====================================================================
   screens/chips.js — THE CHIP MAKER'S SCREEN
   ---------------------------------------------------------------------
   Top: income, then one card per production line (its chip and how many
   chips work). Below: today's chip prices and the research step.
   The rules are in js/biz/chips.js.
   ===================================================================== */

(() => {
  const E = Economy, K = E.D.chips;
  const C = () => E.mechanics.chips;
  const left = ms => Fmt.time(ms / 1000);
  let shownPrices = 0;      // when the prices on screen run out

  // "+23%" in green, "−15%" in amber
  function priceTag(c, id, t) {
    const d = Math.round((C().priceOf(c, id, t) - 1) * 100);
    return `<span class="${d >= 0 ? 'green' : 'amber'}">${d >= 0 ? '+' : '−'}${Math.abs(d)}%</span>`;
  }
  const yieldText = (l, t) => {
    const y = C().yieldOf(l, t);
    return `${Math.floor(y * 100 + 1e-6)}% of chips work${y < K.yield.max ? `, ${Math.round(K.yield.max * 100)}% in ${left(C().fullAt(l) - t)}` : ''}`;
  };

  function lineCard(c, l, i, t) {
    if (!l.chip) return `<div class="card">
      <div class="muted" style="font-size:13px;margin-bottom:10px">Line ${i + 1} is standing still</div>
      <button class="btn primary" data-act="chpick" data-arg="${i}">${Icon('plus', 18)} Choose a chip</button></div>`;
    const k = C().kind(l.chip), crowd = C().crowd(c, l.chip);
    return `<div class="card">
      <div class="item" style="padding:0 0 10px"><div class="badge-ic">${Icon(k.icon, 20)}</div>
        <div class="grow"><div class="name">${k.name} chips</div><div class="sub"><span>Line ${i + 1}</span><span>Price ${priceTag(c, l.chip, t)}</span>${crowd < 1 ? `<span>Shared −${Math.round((1 - crowd) * 100)}%</span>` : ''}</div></div>
        <div class="right"><span class="green" data-live="ch:in:${i}">${Fmt.money(C().lineIncome(c, l, t), true)}</span><div class="sub">per hour</div></div></div>
      <div class="bar"><i data-w="ch:w:${i}" style="width:${C().yieldOf(l, t) * 100}%"></i></div>
      <div class="sub muted" style="font-size:13px;margin:8px 0 10px" data-live="ch:y:${i}">${yieldText(l, t)}</div>
      <button class="btn" data-act="chpick" data-arg="${i}">${Icon('refresh', 18)} Switch chip</button></div>`;
  }

  CompanyScreens.chips = {
    status(c, t) {
      return `<span>${Icon('chip', 13)} ${K.steps[c.node].name}</span><span>${c.lines.filter(l => l.chip).length}/${c.lines.length} lines</span>` +
        (c.research ? View.timerPill('chr:' + c.uid, (c.research - t) / 1000) : '');
    },
    rowLive(c, t, out) { if (c.research) out['chr:' + c.uid] = left(c.research - t); },

    render(c, s, t) {
      shownPrices = C().nextPricesAt(c, t);
      const price = C().nextLinePrice(c), x = C().nextStep(c);
      return `${View.hero(c, `Chip maker · ${K.steps[c.node].name}`, t)}
        ${View.section('Production lines')}
        ${c.lines.map((l, i) => lineCard(c, l, i, t)).join('')}
        ${price === null ? '' : `<button class="btn" data-act="chline" data-dis="ch:nl">${Icon('plus', 18)} Add line ${c.lines.length + 1} <span class="sub">${Fmt.money(price, true)}</span></button>`}
        ${View.section('Chip prices', `Change in <span data-live="ch:next">${left(shownPrices - t)}</span>`)}
        <div class="list">${K.kinds.map(k => {
          const n = c.lines.filter(l => l.chip === k.id).length;
          return `<div class="item"><div class="badge-ic">${Icon(k.icon, 20)}</div>
            <div class="grow"><div class="name">${k.name}</div><div class="sub">Moves up to ${k.swing * 100}% either way</div></div>
            <div class="right">${priceTag(c, k.id, t)}${n ? `<div class="sub">${n} line${n > 1 ? 's' : ''}</div>` : ''}</div></div>`;
        }).join('')}</div>
        <p class="hint">Prices are compared with normal and change every ${K.priceDays} days. Switching a line is free, but its new chips start at ${K.yield.start * 100}% working and climb ${K.yield.perHour * 100} points an hour. Each extra line on the same chip lowers its price by ${K.crowd * 100}%.</p>
        ${View.section('Research', `${K.steps[c.node].name}`)}
        <div class="card">
          ${!x ? `<p class="hint" style="margin:0">You make the smallest chips there are.</p>`
            : `${View.kv('Next step', x.name)}
              ${View.kv('Every line earns', `<span class="green">+${Math.round((K.growth - 1) * 100)}%</span>`)}
              ${c.research ? View.kv('Ready in', View.timerPill('ch:res', (c.research - t) / 1000))
                : `${View.kv('Takes', `${x.hours}h`)}<button class="btn primary" style="margin-top:8px" data-act="chres" data-dis="ch:nr">Research ${x.name} <span class="sub">${Fmt.money(x.cost, true)}</span></button>`}`}
        </div>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Times you switched chips', Fmt.count(c.switches))}
          ${View.kv('Invested', Fmt.money(c.invested))}
          ${View.kv('Earned so far', Fmt.money(c.earned), 'ch:earned')}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'ch:tax')}
        </div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      // Prices changed while you were looking: redraw once.
      if (shownPrices && t >= shownPrices) { shownPrices = 0; setTimeout(() => UI.render()); }
      const out = {
        'ch:earned': Fmt.money(c.earned), 'ch:tax': Fmt.money(c.taxDebt), 'ch:next': left(C().nextPricesAt(c, t) - t),
        'ch:nl': s.cash < (C().nextLinePrice(c) ?? Infinity), 'ch:nr': !C().canResearch(s, c), 'ch:res': left(c.research - t),
      };
      c.lines.forEach((l, i) => {
        if (!l.chip) return;
        out['ch:in:' + i] = Fmt.money(C().lineIncome(c, l, t), true);
        out['ch:w:' + i] = C().yieldOf(l, t);
        out['ch:y:' + i] = yieldText(l, t);
      });
      return out;
    },

    actions: {
      chpick(c, i) { openPick(c, Number(i)); },
      chline(c) { if (C().buyLine(UI.state(), c)) UI.toast('chip', `Line ${c.lines.length} is ready`, 'Choose a chip for it'); },
      chres(c) { if (C().startResearch(UI.state(), c, UI.now())) UI.toast('chip', `Researching ${C().nextStep(c).name}`, `Ready in ${C().nextStep(c).hours}h`); },
    },
  };

  // Choose a line's chip: what each would earn once it works well.
  function openPick(c, i) {
    UI.sheet({
      render(p, s, t) {
        const l = c.lines[i];
        const later = id => {                       // income at 90%, with this line on chip `id`
          const x = { ...c, lines: c.lines.map((y, j) => (j === i ? { chip: id, y: K.yield.max, at: t } : y)) };
          return C().lineIncome(x, x.lines[i], t);
        };
        return `<div class="center"><div class="badge-ic lg" style="--c:${E.type('chips').accent}">${Icon('chip', 28)}</div>
            <h2>Line ${i + 1}</h2><p>${l.chip ? `Now making ${C().kind(l.chip).name.toLowerCase() === 'ai' ? 'AI' : C().kind(l.chip).name.toLowerCase()} chips. Switching starts its working chips again at ${K.yield.start * 100}%.` : 'What should it make?'}</p></div>
          <div class="list" style="background:var(--surface-2)">${K.kinds.map(k => `<button class="item" data-act="pick" data-arg="${k.id}" ${k.id === l.chip ? 'disabled style="opacity:.5"' : ''}>
            <div class="badge-ic" style="margin:0">${Icon(k.icon, 20)}</div>
            <div class="grow"><div class="name">${k.name}</div><div class="sub"><span>Price ${priceTag(c, k.id, t)}</span>${k.id === l.chip ? '<span>Making this now</span>' : ''}</div></div>
            <div class="right">${Fmt.money(later(k.id), true)}<div class="sub">per hour at ${K.yield.max * 100}%</div></div></button>`).join('')}</div>
          <p>Prices change again in ${left(C().nextPricesAt(c, t) - t)}. A new chip takes ${Math.round((K.yield.max - K.yield.start) / K.yield.perHour)} hours to reach ${K.yield.max * 100}%.</p>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        pick(id) { if (C().switchTo(c, i, id, UI.now())) UI.toast(C().kind(id).icon, `Line ${i + 1} makes ${id === 'ai' ? 'AI' : C().kind(id).name.toLowerCase()} chips`); },
      },
    });
  }
})();
