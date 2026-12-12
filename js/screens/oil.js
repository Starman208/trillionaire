/* =====================================================================
   screens/oil.js — OIL & GAS SCREENS
   ---------------------------------------------------------------------
   CompanyScreens.oil   daily production, drilling, the next supply
                        contract, and the contracts already concluded
   drill sheet          how many oil / gas wells to drill
   ===================================================================== */

(() => {
  const E = Economy, OD = E.D.oil;
  const O = () => E.mechanics.oil;

  // "353,402 bbl"
  const amount = (x, kind) => `${Fmt.count(Math.round(x))} ${OD.wells[kind].unit}`;

  // One production line (icon, name, amount).
  const prodRow = (c, kind, need) => {
    const w = OD.wells[kind], have = O().output(c, kind);
    return `<div class="item">
      <div class="badge-ic" style="--c:${kind === 'oil' ? '#8a8f98' : '#e0664a'}">${Icon(w.icon, 20)}</div>
      <div class="grow"><div class="name">${kind === 'oil' ? 'Oil' : 'Gas'}, per day</div>
        <div class="sub"><span>${Fmt.count(c.wells[kind])} ${w.name.toLowerCase()}${c.wells[kind] === 1 ? '' : 's'}</span></div></div>
      <div class="right ${need !== undefined && have < need ? 'red' : ''}">${amount(have, kind)}${need !== undefined ? `<div class="sub">needs ${amount(need, kind)}</div>` : ''}</div>
    </div>`;
  };

  CompanyScreens.oil = {
    status(c, t) {
      return `<span>${Icon('droplet', 13)} ${c.done}/${OD.contracts.count} contracts</span>` +
        (c.signing ? View.timerPill('os:' + c.uid, (c.signing - t) / 1000) : '');
    },
    rowLive(c, t, out) { if (c.signing) out['os:' + c.uid] = Fmt.time((c.signing - t) / 1000); },

    render(c, s, t) {
      const x = O().next(c), miss = O().shortfall(c);
      const contract = !x ? `<div class="card"><p class="hint" style="margin:0">All ${OD.contracts.count} contracts are concluded. This company is complete.</p></div>`
        : `<div class="card">
            <div class="item" style="padding-top:0">
              <div class="badge-ic">${Icon('receipt', 20)}</div>
              <div class="grow"><div class="sub">Customer</div><div class="name">${x.customer}</div></div>
              <span class="muted" style="font-size:13px">${x.n} of ${OD.contracts.count}</span>
            </div>
            <div class="kv"><span class="k">Minimum daily production</span></div>
            ${prodRow(c, 'oil', x.needOil)}
            ${prodRow(c, 'gas', x.needGas)}
            ${View.kv('Payout per hour', `<span class="green">+${Fmt.perHr(x.pay)}</span>`)}
            ${View.kv('Takes', Fmt.time(x.minutes * 60))}
            ${c.signing ? View.kv('Concluding', View.timerPill('oil:sign', (c.signing - t) / 1000))
              : O().meets(c) ? `<button class="btn primary" style="margin-top:8px" data-act="oilsign">Conclude the contract</button>`
              : `<p class="hint" style="margin:8px 0">${miss.oil || miss.gas
                  ? `Not enough production yet. You need ${[miss.oil && `${Fmt.count(miss.oil)} more oil well${miss.oil > 1 ? 's' : ''}`, miss.gas && `${Fmt.count(miss.gas)} more gas well${miss.gas > 1 ? 's' : ''}`].filter(Boolean).join(' and ')}.`
                  : 'The wells being drilled will be enough.'}</p>
                 ${miss.oil || miss.gas ? `<button class="btn primary" data-act="oildrill" data-arg="need">Drill what's missing <span class="sub">${Fmt.money(O().drillCost(miss.oil, miss.gas), true)}</span></button>` : ''}`}
          </div>`;
      return `${View.hero(c, 'Oil & Gas', t)}
        ${View.section('Daily production')}
        <div class="list">${prodRow(c, 'oil')}${prodRow(c, 'gas')}</div>
        ${c.drill ? `<div class="card tight">${View.kv(`Drilling ${Fmt.count(c.drill.oil)} oil + ${Fmt.count(c.drill.gas)} gas wells`, View.timerPill('oil:drill', (c.drill.until - t) / 1000))}</div>`
          : `<button class="btn" data-act="oildrill">${Icon('plus', 18)} Build new wells</button>`}
        ${View.section('Supply contracts', `${c.done} concluded`)}
        ${contract}
        <p class="hint">Each concluded contract keeps paying every hour. Wells are never used up, so production only needs to reach each new minimum.</p>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Invested', Fmt.money(c.invested))}
          ${View.kv('Earned so far', Fmt.money(c.earned))}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'oil:tax')}
        </div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      return {
        'oil:sign': Fmt.time((c.signing - t) / 1000),
        'oil:drill': c.drill ? Fmt.time((c.drill.until - t) / 1000) : '',
        'oil:tax': Fmt.money(c.taxDebt),
      };
    },
    actions: {
      oilsign(c) {
        if (O().sign(c, UI.now())) UI.toast('receipt', 'Contract under way', `Concluded in ${Fmt.time(O().next(c).minutes * 60)}`);
      },
      oildrill(c, arg) { openDrill(c, arg === 'need' ? O().shortfall(c) : null); },
    },
  };

  /* ---------- Drill sheet: how many wells of each kind ---------- */
  const QUICK = [1, 10, 100, 1000];
  function openDrill(c, start) {
    const s = UI.state();
    // Most you could pay for of one kind (with the other kind as picked).
    const most = (kind, other) => Math.max(0, Math.min(1e6, Math.floor((s.cash - other) / OD.wells[kind].price)));
    UI.sheet({
      render(p) {
        const maxOil = Math.max(1, most('oil', p.gas * OD.wells.gas.price));
        const maxGas = Math.max(1, most('gas', p.oil * OD.wells.oil.price));
        p.oil = Math.min(p.oil, maxOil); p.gas = Math.min(p.gas, maxGas);
        const miss = O().shortfall(c);
        return `<div class="center"><div class="badge-ic lg">${Icon('droplet', 28)}</div><h2>Build new wells</h2>
            <p>${OD.wells.oil.name}: ${Fmt.money(OD.wells.oil.price, true)}, ${amount(OD.wells.oil.perDay, 'oil')}/day.<br>
               ${OD.wells.gas.name}: ${Fmt.money(OD.wells.gas.price, true)}, ${amount(OD.wells.gas.perDay, 'gas')}/day.</p></div>
          ${View.numPicker('oil', { label: 'Oil wells', value: p.oil, min: 0, max: maxOil, chips: QUICK, maxChip: true })}
          ${View.numPicker('gas', { label: 'Gas wells', value: p.gas, min: 0, max: maxGas, chips: QUICK, maxChip: true })}
          ${miss.oil || miss.gas ? `<button class="btn small" data-act="need" style="width:100%;margin-bottom:10px">Pick what the next contract needs (${Fmt.count(miss.oil)} oil, ${Fmt.count(miss.gas)} gas)</button>` : ''}
          <div class="card tight">
            ${View.kv('Total price', '', 'dr:cost')}
            ${View.kv('Drilling takes', '', 'dr:time')}
          </div>
          <button class="btn primary" data-act="go" data-dis="dr:no">Drill</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live(p) {
        const n = p.oil + p.gas, cost = O().drillCost(p.oil, p.gas);
        return {
          'dr:cost': Fmt.money(cost), 'dr:time': n ? Fmt.time(O().drillMinutes(n) * 60) : '—',
          'dr:no': !O().canDrill(s, c, p.oil, p.gas),
        };
      },
      actions: {
        need(a, el, p) { const m = O().shortfall(c); p.oil = m.oil; p.gas = m.gas; return 'keep'; },
        go(a, el, p) {
          if (O().drillOrder(s, c, p.oil, p.gas, UI.now())) UI.toast('droplet', `Drilling ${Fmt.count(p.oil + p.gas)} wells`, `Ready in ${Fmt.time(O().drillMinutes(p.oil + p.gas) * 60)}`);
        },
      },
    }, start ? { oil: start.oil, gas: start.gas } : { oil: 0, gas: 1 });
  }
})();
