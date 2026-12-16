/* =====================================================================
   screens/carmaker.js — THE CAR MAKER'S SCREEN
   ---------------------------------------------------------------------
   Top: income, then one card per production line (the car on sale and
   the one being developed). Below: what each buyer group wants now.
   "Design a car" opens the designer sheet, which draws your car.
   The rules are in js/biz/carmaker.js.
   ===================================================================== */

(() => {
  const E = Economy, K = E.D.carmaker, HOUR = E.HOUR;
  const CM = () => E.mechanics.carmaker;

  /* ---------- Flat car drawings ----------
     Side views on a 200×90 grid, front to the left. Each body is one
     outline (shape) and its windows (glass); wheels are shared. */
  const ART = {
    hatch:  { shape: 'M16 68V52Q18 45 36 43L60 25Q65 21 73 21H130Q139 21 147 30L162 45Q180 47 182 55V68Z', glass: 'M50 43L66 29H96V43ZM102 29H129Q136 29 144 43H102Z' },
    saloon: { shape: 'M10 68V53Q12 46 34 44L63 25Q68 21 76 21H118Q126 21 132 25L156 43L184 46Q190 48 190 55V68Z', glass: 'M54 43L73 29H96V43ZM102 29H117L138 43H102Z' },
    suv:    { shape: 'M12 68V45Q13 38 36 36L55 16Q59 12 66 12H160Q168 12 172 20L180 39Q186 43 186 51V68Z', glass: 'M49 36L64 20H96V36ZM102 20H134V36H102ZM140 20H160L168 36H140Z' },
    pickup: { shape: 'M8 68V47Q9 41 34 39L55 17Q59 13 66 13H102Q108 13 109 19L112 40H192V68Z', glass: 'M48 38L64 21H99L103 38Z' },
    van:    { shape: 'M12 68V48Q14 41 27 37L48 12Q52 8 59 8H178Q186 8 186 16V68Z', glass: 'M40 37L56 16H86V37Z' },
    sports: { shape: 'M8 68V57Q12 49 46 47L80 31Q87 27 98 27Q126 27 150 43L182 45Q192 47 192 55V68Z', glass: 'M66 46L89 34H106V46ZM112 34Q128 35 141 46H112Z' },
  };
  function carArt(bodyId, color, cls = '') {
    const a = ART[bodyId] || ART.hatch;
    const wheel = x => `<circle cx="${x}" cy="68" r="14" fill="#16171a"/><circle cx="${x}" cy="68" r="7" fill="#a9adb6"/>`;
    return `<div class="car-art ${cls}"><svg viewBox="0 0 200 90" aria-hidden="true">
      <path d="${a.shape}" fill="${color}"/><path d="${a.glass}" fill="#1d2733" opacity=".85"/>
      <rect x="15" y="54" width="10" height="5" rx="2" fill="#fff3c4"/><rect x="175" y="54" width="8" height="5" rx="2" fill="#c0392b"/>
      ${wheel(50)}${wheel(150)}</svg></div>`;
  }

  const left = ms => Fmt.time(ms / 1000);
  const specs = d => `${CM().body(d.body).name} · ${CM().engine(d.engine).name} · ${CM().price(d.price).name} price`;

  // One line about how a car is selling (plain text: it updates live).
  function selling(car, t) {
    const f = CM().fadesAt(car) - t;
    return f > 0 ? `Full sales for ${left(f)}` : `Fading: ${Math.round(CM().level(car, t) * 100)}%, ends in ${left(CM().endsAt(car) - t)}`;
  }

  function lineCard(c, l, i, t) {
    const car = l.car, dev = l.dev;
    const shared = car && CM().onSale(c, t).includes(car) && CM().sharing(c, car, t) > 1;
    return `<div class="card">
      <div class="re-row" style="margin-bottom:8px"><span class="muted" style="font-size:13px">Line ${i + 1}</span>
        ${car ? `<span class="pill">${CM().group(car.group).name}</span>` : ''}</div>
      ${car ? `<div class="item" style="padding:12px 0">${carArt(car.body, car.color, 'small')}
          <div class="grow"><div class="name">${car.name}</div><div class="sub">${specs(car)}</div></div>
          <div class="right"><span class="green" data-live="cm:in:${i}">${Fmt.money(CM().carIncome(c, car, t), true)}</span><div class="sub">per hour</div></div></div>
        <div class="bar"><i data-w="cm:w:${i}" style="width:${CM().level(car, t) * 100}%"></i></div>
        <div class="sub muted" style="font-size:13px;margin:8px 0 10px" data-live="cm:s:${i}">${selling(car, t)}</div>
        ${shared ? `<div class="amber" style="font-size:13px;margin-bottom:10px">Splits its buyers with another of your cars.</div>` : ''}` : ''}
      ${dev ? `<div class="item" style="padding:12px 0">${carArt(dev.body, dev.color, 'small')}
          <div class="grow"><div class="name">${dev.name}</div><div class="sub">In development for ${CM().group(dev.group).name.toLowerCase()}</div></div>
          <span class="right" data-live="cm:d:${i}">${left(dev.until - t)}</span></div>
        <div class="bar amber"><i data-w="cm:dw:${i}" style="width:${(1 - (dev.until - t) / CM().devTime(dev.group)) * 100}%"></i></div>
        ${car ? `<div class="sub muted" style="font-size:13px;margin-top:8px">Replaces ${car.name} when it's ready.</div>` : ''}`
        : `<button class="btn ${car ? '' : 'primary'}" data-act="cmdesign" data-arg="${i}">${Icon(car ? 'refresh' : 'plus', 18)} ${car ? 'Design its replacement' : 'Design a car'}</button>`}
      ${shared ? `<button class="btn danger" data-act="cmretire" data-arg="${i}">Take ${car.name} off sale</button>` : ''}
    </div>`;
  }

  let shownTastes = 0;      // when the tastes on screen run out

  CompanyScreens.carmaker = {
    status(c, t) {
      const n = CM().onSale(c, t).length, dev = c.lines.filter(l => l.dev).length;
      return `<span>${Icon('car', 13)} ${n} car${n === 1 ? '' : 's'} on sale</span>` + (dev ? `<span>${dev} in development</span>` : '');
    },

    render(c, s, t) {
      shownTastes = CM().nextTastesAt(c, t);
      const price = CM().nextLinePrice(c), selling = CM().onSale(c, t);
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : 'Car maker', t)}
        <div class="card tight">
          ${View.kv('Base income', Fmt.perHr(K.base))}
          ${View.kv('Cars on sale', `${selling.length} of ${c.lines.length} lines`)}
        </div>
        ${View.section('Production lines')}
        ${c.lines.map((l, i) => lineCard(c, l, i, t)).join('')}
        ${price === null ? '' : `<button class="btn" data-act="cmline" data-dis="cm:nl">${Icon('plus', 18)} Add line ${c.lines.length + 1} <span class="sub">${Fmt.money(price, true)}</span></button>`}
        ${View.section('What buyers want', `Changes in <span data-live="cm:taste">${left(shownTastes - t)}</span>`)}
        <div class="list">${K.groups.map(g => {
          const w = CM().wants(c, g.id, t), n = selling.filter(x => x.group === g.id).length;
          return `<div class="item"><div class="badge-ic">${Icon(g.icon, 20)}</div>
            <div class="grow"><div class="name">${g.name}</div><div class="sub">${CM().body(w.body).name} · ${CM().engine(w.engine).name}</div></div>
            <div class="right">${Fmt.perHr(g.market, true)}${n ? `<div class="sub green">You sell here</div>` : ''}</div></div>`;
        }).join('')}</div>
        <p class="hint">Match a group's body and engine to earn all of its income: one right earns ${K.match[1] * 100}%, neither ${K.match[0] * 100}%. Tastes change every ${K.tasteDays} days, but only for new designs.</p>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Cars designed', Fmt.count(c.made))}
          ${View.kv('Spent on development', Fmt.money(c.devSpent))}
          ${View.kv('Earned so far', Fmt.money(c.earned), 'cm:earned')}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'cm:tax')}
        </div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      // Tastes changed while you were looking: redraw the screen once.
      if (shownTastes && t >= shownTastes) { shownTastes = 0; setTimeout(() => UI.render()); }
      const out = {
        'cm:earned': Fmt.money(c.earned), 'cm:tax': Fmt.money(c.taxDebt),
        'cm:taste': left(CM().nextTastesAt(c, t) - t), 'cm:nl': s.cash < (CM().nextLinePrice(c) ?? Infinity),
      };
      c.lines.forEach((l, i) => {
        if (l.car) {
          out['cm:in:' + i] = Fmt.money(CM().carIncome(c, l.car, t), true);
          out['cm:w:' + i] = CM().level(l.car, t);
          out['cm:s:' + i] = selling(l.car, t);
        }
        if (l.dev) {
          out['cm:d:' + i] = left(l.dev.until - t);
          out['cm:dw:' + i] = 1 - (l.dev.until - t) / CM().devTime(l.dev.group);
        }
      });
      return out;
    },

    actions: {
      cmdesign(c, i) { openDesigner(c, Number(i)); },
      cmline(c) {
        if (CM().buyLine(UI.state(), c)) UI.toast('factory', `Line ${c.lines.length} is ready`, 'Design a car for it');
        else UI.toast('alert', 'Not enough cash', '', true);
      },
      cmretire(c, i) {
        const car = c.lines[i].car;
        if (!car) return;
        UI.confirm({
          icon: 'car', title: `Take ${car.name} off sale?`,
          body: `Your other car for ${CM().group(car.group).name.toLowerCase()} gets all of its buyers. This can't be undone.`,
          ok: 'Take it off sale', danger: true,
          onOk: () => { CM().retire(c, Number(i)); UI.toast('car', `${car.name} is off sale`); },
        });
      },
    },
  };

  /* ---------- The designer ---------- */
  function openDesigner(c, lineNo) {
    const s0 = UI.state(), t0 = UI.now();
    // Groups one of your OTHER lines already sells to, or is about to.
    const taken = id => c.lines.some((l, i) => i !== lineNo && ((l.dev || l.car || {}).group === id));
    // Start on the best-paying group you can afford and don't sell to yet.
    const best = K.groups.filter(g => !taken(g.id) && s0.cash >= CM().devCost(g.id)).pop() || K.groups.find(g => !taken(g.id)) || K.groups[0];
    const old = c.lines[lineNo].car;

    const chips = (key, list, p, text = x => x.name) =>
      `<div class="seg">${list.map(x => `<button class="${p[key] === x.id ? 'on' : ''}" data-act="pick" data-arg="${key}:${x.id}">${text(x)}</button>`).join('')}</div>`;
    const label = text => `<div class="muted" style="font-size:13px;margin:8px 2px 0">${text}</div>`;

    UI.sheet({
      render(p, s) {
        const t = UI.now(), w = CM().wants(c, p.group, t), g = CM().group(p.group);
        const ready = p.body && p.engine && p.price;
        const d = ready ? { ...p, match: CM().matchOf(c, p, t) } : null;
        const pr = p.price && CM().price(p.price);
        const days = h => `${h / 24} days`;
        return `${carArt(p.body, p.color)}
          <label class="text-box"><span class="k">Name</span>
            <input type="text" data-text="name" maxlength="${K.nameMax}" value="${CM().cleanName(p.name)}" autocomplete="off" enterkeyhint="done"></label>
          ${label('Who is it for?')}
          ${chips('group', K.groups, p, x => `${x.name} ${Fmt.money(x.market, true)}`)}
          <div class="card tight"><div class="req" style="border:0;padding:2px 0">${Icon(g.icon, 16)}<span>${g.name} want: <b>${CM().body(w.body).name}</b>, <b>${CM().engine(w.engine).name}</b></span></div></div>
          ${taken(p.group) ? `<p class="amber" style="color:var(--amber)">You already have another car for ${g.name.toLowerCase()}. They would split the buyers.</p>` : ''}
          ${label('Body')}${chips('body', K.bodies, p)}
          ${label('Engine')}${chips('engine', K.engines, p)}
          ${label('Price')}${chips('price', K.prices, p, x => `${x.name} (${Math.round(x.income * 100)}%)`)}
          ${pr ? `<div class="muted" style="font-size:13px;margin:-4px 2px 10px">Full sales for ${days(pr.full)}, then fades until day ${pr.end / 24}.</div>` : ''}
          ${label('Colour')}<div class="seg">${K.colors.map(x => `<button class="paint ${p.color === x ? 'on' : ''}" style="--paint:${x}" data-act="pick" data-arg="color:${x}" aria-label="Colour"></button>`).join('')}</div>
          <div class="card tight">
            ${View.kv('Match', d ? `<span class="${d.match === 1 ? 'green' : 'amber'}">${d.match * 100}%</span>` : 'Pick body, engine and price')}
            ${d ? View.kv('Income at full sales', `<span class="green">${Fmt.perHr(CM().peak(d), true)}</span>`) : ''}
            ${d ? View.kv('Earns over its life', Fmt.money(CM().lifetime(d), true)) : ''}
            ${View.kv('Development takes', `${g.hours}h`)}
          </div>
          ${old ? `<p>${old.name} keeps selling until this one is ready.</p>` : ''}
          <button class="btn primary" data-act="go" data-dis="cd:no" ${ready ? '' : 'disabled'}>Develop for ${Fmt.money(CM().devCost(p.group), true)}</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live: (p, s) => ({ 'cd:no': !!CM().blocker(s, c, lineNo, p) }),
      actions: {
        pick(arg, el, p) { const i = arg.indexOf(':'); p[arg.slice(0, i)] = arg.slice(i + 1); return 'keep'; },
        go(a, el, p) {
          const dev = CM().develop(UI.state(), c, lineNo, p, UI.now());
          if (!dev) { UI.toast('alert', 'Not enough cash', '', true); return 'keep'; }
          UI.toast('car', `Developing ${dev.name}`, `On sale in ${CM().group(dev.group).hours}h`);
        },
      },
    }, { group: best.id, name: CM().suggestName(c), color: K.colors[c.made % K.colors.length] });
  }
})();
