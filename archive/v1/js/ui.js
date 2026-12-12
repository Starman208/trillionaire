/* =====================================================================
   ui.js — EVERYTHING YOU SEE AND TAP
   ---------------------------------------------------------------------
   Two kinds of drawing happen here:

   1. render()  — rebuilds the whole current tab from scratch. Called
                  when something STRUCTURAL changes: you switch tabs,
                  buy a business, merge, etc.
   2. refresh() — runs ~5 times a second and only updates the text and
                  colours that change as cash grows (prices turning
                  gold when affordable, countdown timers, bars).
                  It never rebuilds buttons, so taps are never lost.

   render() stores little "updater" functions in `updaters`; refresh()
   simply runs them all.
   ===================================================================== */

const UI = (() => {
  const E = Economy, D = GameData;
  const $ = sel => document.querySelector(sel);
  let state = null;          // set by UI.init(state) from main.js
  let tab = 'empire';
  let luxCat = D.luxuryCategories[0].id;
  let updaters = [];
  let onChange = () => {};   // main.js passes a "save now" function

  const accent = ind => `var(--${ind})`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Seconds until we can afford `cost` at current income.
  function etaText(cost) {
    const rate = E.netPerSec(state);
    if (cost <= state.cash) return '';
    if (rate <= 0) return '';
    return 'in ' + Fmt.time((cost - state.cash) / rate);
  }

  /* ================================================================
     EMPIRE TAB — your businesses
     ================================================================ */
  function renderEmpire(root) {
    const q = state.settings.buyQty;
    let html = `
      <div class="qty">
        ${[1, 10, 25, 'max'].map(v => `<button data-action="qty" data-v="${v}" class="${q === v ? 'on' : ''}">${v === 'max' ? 'MAX' : '×' + v}</button>`).join('')}
      </div>`;

    // Owned businesses: exclusive (merged) ones first, then by ladder order.
    const owned = Object.keys(state.owned)
      .map(id => E.def(id))
      .sort((a, b) => (b.kind === 'merged') - (a.kind === 'merged') || a.tier - b.tier);

    if (owned.length) html += owned.map(ownedCard).join('');

    // Businesses you can open now (including fresh copies after a merger).
    const buyable = D.businesses.filter(b => !state.owned[b.id] && E.isUnlocked(state, b.id));
    if (buyable.length) {
      html += `<div class="section-title">${owned.length ? 'Open a new business' : 'Your first business'}</div>`;
      html += buyable.map(buyCard).join('');
    }

    // One locked teaser: the rung right after the highest unlocked one.
    const nextLocked = D.businesses.find(b => !E.isUnlocked(state, b.id));
    if (nextLocked) {
      const prev = D.businesses[D.businesses.indexOf(nextLocked) - 1];
      html += `
        <div class="card locked" style="--accent:${accent(nextLocked.industry)}">
          <div class="card-head">
            <div class="tile">${nextLocked.emoji}</div>
            <div class="card-title"><h3>🔒 ${esc(nextLocked.name)}</h3>
              <div class="sub">Open a ${esc(prev.name)} to unlock · ${Fmt.money(nextLocked.cost)}</div></div>
          </div>
        </div>`;
    } else if (!buyable.length) {
      html += `<p class="hint" style="text-align:center;margin-top:16px">You've climbed the whole ladder. 🪜<br>Merge, upgrade, and spend it on Luxury.</p>`;
    }
    root.innerHTML = html;

    // Register live updaters for each card.
    owned.forEach(d => updaters.push(ownedUpdater(d.id)));
    buyable.forEach(b => updaters.push(buyUpdater(b.id)));
  }

  function ownedCard(d) {
    const ex = d.kind === 'merged';
    return `
      <div class="card ${ex ? 'exclusive' : ''}" id="c-${d.id}" style="--accent:${accent(d.industry)}">
        <div class="card-head">
          <div class="tile">${d.emoji}</div>
          <div class="card-title">
            ${ex ? '<div class="tag">★ Exclusive</div>' : ''}
            <h3>${esc(d.name)}</h3>
            <div class="sub"><b class="inc num"></b> per sec</div>
          </div>
          <div class="lvl">Lv <span class="lv"></span></div>
        </div>
        <div class="ms">
          <div class="ms-text"><span class="ms-l"></span><b class="ms-r num"></b></div>
          <div class="bar"><i></i></div>
        </div>
        <button class="btn" data-action="upgrade" data-id="${d.id}"><span class="bl"></span><span class="price num"></span></button>
      </div>`;
  }

  function ownedUpdater(id) {
    const card = document.getElementById('c-' + id);
    const d = E.def(id);
    const el = {
      inc: card.querySelector('.inc'), lv: card.querySelector('.lv'),
      msL: card.querySelector('.ms-l'), msR: card.querySelector('.ms-r'),
      bar: card.querySelector('.bar'), fill: card.querySelector('.bar i'),
      btn: card.querySelector('.btn'), bl: card.querySelector('.bl'), price: card.querySelector('.price'),
    };
    return () => {
      const o = state.owned[id];
      if (!o) return;
      el.inc.textContent = Fmt.money(E.incomeAt(d, o.level));
      el.lv.textContent = o.level;
      const now = Date.now();

      // Expansion timer running?
      if (o.busyUntil) {
        const ms = D.milestones.find(m => m.level === o.busyLevel);
        const left = (o.busyUntil - now) / 1000;
        el.msL.innerHTML = `Expanding to <b>${ms.name}</b> · income ×${ms.mult}`;
        el.msR.textContent = Fmt.time(left);
        el.bar.classList.add('timer');
        el.fill.style.width = (100 * (1 - left / ms.seconds)).toFixed(1) + '%';
        el.btn.className = 'btn busy';
        el.bl.textContent = '⏳ Expanding…';
        el.price.textContent = Fmt.time(left);
        return;
      }
      el.bar.classList.remove('timer');

      const next = E.nextMilestone(o.level);
      if (next) {
        const prevLevel = (D.milestones.filter(m => m.level <= o.level).pop() || { level: 1 }).level;
        el.msL.innerHTML = `Next: <b>${next.name}</b> at Lv ${next.level} · ×${next.mult}`;
        el.msR.textContent = `${o.level}/${next.level}`;
        el.fill.style.width = (100 * (o.level - prevLevel) / (next.level - prevLevel)).toFixed(1) + '%';
      } else {
        el.msL.innerHTML = `<b>💎 Fully upgraded</b>`;
        el.msR.textContent = '';
        el.fill.style.width = '100%';
      }

      const p = E.upgradePlan(state, id, state.settings.buyQty);
      if (p.maxed) {
        el.btn.className = 'btn done'; el.bl.textContent = 'Max level'; el.price.textContent = '';
        return;
      }
      el.btn.className = 'btn' + (p.affordable ? '' : ' off');
      const lv = p.levels > 1 ? `+${p.levels} Lv` : 'Upgrade';
      el.bl.textContent = p.milestone ? `⭐ ${p.milestone.name} (${lv})` : lv;
      el.price.textContent = p.affordable ? Fmt.money(p.cost) : `${Fmt.money(p.cost)} · ${etaText(p.cost)}`;
    };
  }

  function buyCard(b) {
    return `
      <div class="card" id="c-${b.id}" style="--accent:${accent(b.industry)}">
        <div class="card-head">
          <div class="tile">${b.emoji}</div>
          <div class="card-title">
            <h3>${esc(b.name)}</h3>
            <div class="sub">${esc(b.blurb)}</div>
            <div class="sub"><b>${Fmt.money(b.incomePerSec)}</b> per sec to start</div>
          </div>
        </div>
        <div style="height:12px"></div>
        <button class="btn" data-action="buy" data-id="${b.id}"><span>Open for</span><span class="price num">${Fmt.money(b.cost)}</span></button>
      </div>`;
  }

  function buyUpdater(id) {
    const b = E.def(id);
    const btn = document.querySelector(`#c-${id} .btn`);
    const price = btn.querySelector('.price');
    return () => {
      const ok = state.cash >= b.cost;
      btn.className = 'btn' + (ok ? '' : ' off');
      price.textContent = ok ? Fmt.money(b.cost) : `${Fmt.money(b.cost)} · ${etaText(b.cost)}`;
    };
  }

  /* ================================================================
     MERGERS TAB
     ================================================================ */
  function renderMergers(root) {
    let html = `<p class="hint">Combine businesses into an <b>exclusive</b> company that earns far more. The ingredients are used up, but you can open fresh copies again afterwards.</p>`;
    for (const m of D.mergers) {
      const done = !!state.mergesDone[m.id];
      html += `
        <div class="card ${done ? 'exclusive' : ''}" id="m-${m.id}" style="--accent:${accent(m.industry)}">
          <div class="card-head">
            <div class="tile">${m.emoji}</div>
            <div class="card-title"><h3>${esc(m.name)}</h3><div class="sub">${esc(m.blurb)}</div></div>
          </div>
          ${done ? `<div style="height:12px"></div><div class="btn done">✓ Merged — find it on the Empire tab</div>` : `
          <div class="ings">
            ${m.needs.map(([id, lvl]) => { const b = E.def(id); return `
              <div class="ing" data-ing="${id}"><span class="e">${b.emoji}</span><span class="n">${esc(b.name)}</span><span class="v num"></span></div>`; }).join('')}
          </div>
          <div class="merge-math"><span>Earns <b>${Fmt.money(m.incomePerSec)}/s</b> at Lv 1</span><span>gives up <s class="lose num"></s></span></div>
          <button class="btn" data-action="merge" data-id="${m.id}"><span class="bl">Merge</span><span class="price num"></span></button>`}
        </div>`;
    }
    root.innerHTML = html;
    D.mergers.filter(m => !state.mergesDone[m.id]).forEach(m => updaters.push(mergeUpdater(m.id)));
  }

  function mergeUpdater(mid) {
    const card = document.getElementById('m-' + mid);
    const m = E.def(mid);
    const btn = card.querySelector('.btn'), bl = btn.querySelector('.bl'), price = btn.querySelector('.price');
    const lose = card.querySelector('.lose');
    return () => {
      const st = E.mergeStatus(state, mid);
      st.parts.forEach(p => {
        const row = card.querySelector(`[data-ing="${p.id}"]`);
        row.classList.toggle('ok', p.ok);
        row.querySelector('.v').textContent =
          !state.owned[p.id] ? `need Lv ${p.need}` : p.busy ? 'expanding…' : (p.ok ? '✓ ' : '') + `Lv ${p.have}/${p.need}`;
      });
      lose.textContent = Fmt.money(st.lose) + '/s';
      btn.className = 'btn' + (st.ready ? '' : ' off');
      bl.textContent = st.allParts ? 'Merge' : 'Ingredients not ready';
      price.textContent = (st.allParts && !st.affordable) ? `${Fmt.money(m.fee)} · ${etaText(m.fee)}` : Fmt.money(m.fee);
    };
  }

  /* ================================================================
     LUXURY TAB
     ================================================================ */
  function renderLuxury(root) {
    const items = D.luxury.filter(x => x.cat === luxCat);
    const count = Object.keys(state.luxury).length;
    root.innerHTML = `
      <div class="summary">
        <div><div class="label">Collection value</div><div class="big">${Fmt.money(E.luxuryValue(state))}</div></div>
        <div style="text-align:right"><div class="label">Owned</div><div style="font-weight:800;font-size:18px">${count} / ${D.luxury.length}</div></div>
      </div>
      <div class="chips">
        ${D.luxuryCategories.map(c => `<button class="chip ${c.id === luxCat ? 'on' : ''}" data-action="luxcat" data-v="${c.id}">${c.emoji} ${c.name}</button>`).join('')}
      </div>
      <div class="grid">
        ${items.map(it => {
          const own = !!state.luxury[it.id];
          return `
          <div class="lux ${own ? 'owned' : ''}">
            <div class="big">${it.emoji}</div>
            <h4>${esc(it.name)}</h4>
            <div class="p">${Fmt.money(it.price)}</div>
            ${own ? `<div class="btn done">Owned</div>` : `<button class="btn" data-action="lux" data-id="${it.id}" id="l-${it.id}">Buy</button>`}
          </div>`; }).join('')}
      </div>
      <p class="hint" style="margin-top:14px">Luxury doesn't earn money, but it all counts toward your net worth.</p>`;
    items.filter(it => !state.luxury[it.id]).forEach(it => {
      const btn = document.getElementById('l-' + it.id);
      updaters.push(() => {
        const ok = state.cash >= it.price;
        btn.className = 'btn' + (ok ? '' : ' off');
        btn.textContent = ok ? 'Buy' : etaText(it.price) || 'Buy';
      });
    });
  }

  /* ================================================================
     PROFILE TAB
     ================================================================ */
  function renderProfile(root) {
    const earned = D.badges.filter(b => state.badges[b.id]).length;
    root.innerHTML = `
      <div class="stats">
        <div class="stat"><span>Net worth</span><span id="p-nw"></span></div>
        <div class="stat"><span>Income (after tax)</span><span id="p-inc"></span></div>
        <div class="stat"><span>Tax rate right now</span><span id="p-tax"></span></div>
        <div class="stat"><span>Total earned</span><span id="p-earned"></span></div>
        <div class="stat"><span>Total tax paid</span><span id="p-taxpaid"></span></div>
        <div class="stat"><span>Empire age</span><span id="p-age"></span></div>
      </div>

      <div class="section-title">Badges · ${earned}/${D.badges.length}</div>
      <div class="badges">
        ${D.badges.map(b => `
          <div class="badge ${state.badges[b.id] ? '' : 'no'}">
            <div class="e">${b.emoji}</div><div class="n">${esc(b.name)}</div><div class="d">${esc(b.desc)}</div>
          </div>`).join('')}
      </div>

      <div class="section-title">Put it on your Home Screen</div>
      <div class="panel">
        <ol>
          <li>Open this page in <b>Safari</b> on your iPhone.</li>
          <li>Tap the <b>Share</b> button (square with an arrow).</li>
          <li>Choose <b>Add to Home Screen</b>, then <b>Add</b>.</li>
        </ol>
        It opens full-screen like any app, works offline, and keeps earning while closed.
      </div>

      <div class="section-title">Save</div>
      <div class="panel">
        Your progress saves automatically on this device. Use a backup code to move it to another device or browser.
        <div class="row-btns">
          <button class="btn ghost" data-action="export">Copy backup</button>
          <button class="btn ghost" data-action="import">Restore</button>
        </div>
        <div class="row-btns"><button class="btn danger" data-action="reset">Start over</button></div>
      </div>`;

    const set = (id, v) => { document.getElementById(id).textContent = v; };
    updaters.push(() => {
      const g = E.grossPerSec(state), tax = E.taxPerSec(g);
      set('p-nw', Fmt.money(E.netWorth(state)));
      set('p-inc', Fmt.money((g - tax) * 3600) + '/hr');
      set('p-tax', g > 0 ? (100 * tax / g).toFixed(1) + '%' : '0%');
      set('p-earned', Fmt.money(state.totalEarned));
      set('p-taxpaid', Fmt.money(state.totalTax));
      set('p-age', Fmt.time((Date.now() - state.createdAt) / 1000));
    });
    state.badgeDot = false;
  }

  /* ================================================================
     DRAWING + REFRESHING
     ================================================================ */
  function render() {
    updaters = [];
    const root = $('#screen');
    ({ empire: renderEmpire, mergers: renderMergers, luxury: renderLuxury, profile: renderProfile })[tab](root);
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    refresh();
  }

  function refresh() {
    $('#cash').textContent = Fmt.money(state.cash);
    $('#networth').textContent = Fmt.money(E.netWorth(state));
    const rate = E.netPerSec(state);
    $('#rate').textContent = '+' + Fmt.money(rate) + '/sec';
    $('#rate-hr').textContent = Fmt.money(rate * 3600) + '/hr';
    $('#merge-dot').hidden = !D.mergers.some(m => E.mergeStatus(state, m.id).ready);
    $('#badge-dot').hidden = !state.badgeDot;
    updaters.forEach(fn => fn());
  }

  /* ================================================================
     POP-UPS, TOASTS, CONFETTI
     ================================================================ */
  function modal(html, buttons) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="overlay"><div class="sheet">${html}
      <div class="row-btns">${buttons.map((b, i) => `<button class="btn ${b.style || ''}" data-i="${i}">${b.label}</button>`).join('')}</div></div></div>`;
    const close = () => { root.innerHTML = ''; };
    root.querySelector('.overlay').addEventListener('click', e => {
      if (e.target.classList.contains('overlay')) return close();
      const i = e.target.closest('[data-i]')?.dataset.i;
      if (i === undefined) return;
      const keepOpen = buttons[i].onClick && buttons[i].onClick(root) === false;
      if (!keepOpen) close();
    });
  }

  function toast(emoji, title, sub) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<div class="e">${emoji}</div><div><b>${esc(title)}</b><small>${esc(sub || '')}</small></div>`;
    const box = $('#toasts');
    box.appendChild(el);
    while (box.children.length > 2) box.firstChild.remove(); // never stack more than 2
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 350); }, 2800);
  }

  // Tiny confetti burst drawn on a full-screen canvas.
  function confetti(amount = 90) {
    const cv = $('#confetti'), ctx = cv.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const colors = ['#f6c453', '#45d98e', '#4dabff', '#ff6b9a', '#b48cff', '#ffffff'];
    const parts = Array.from({ length: amount }, () => ({
      x: innerWidth / 2, y: innerHeight * 0.35,
      vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 3,
      r: Math.random() * Math.PI, vr: (Math.random() - .5) * .4,
      w: 6 + Math.random() * 6, h: 3 + Math.random() * 4,
      c: colors[(Math.random() * colors.length) | 0],
    }));
    const start = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach(p => {
        p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      });
      if (t - start < 2200) requestAnimationFrame(frame); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(start);
  }

  /* ================================================================
     TAPS — one listener for the whole page ("event delegation")
     ================================================================ */
  function onTap(e) {
    const t = e.target.closest('[data-action],[data-tab]');
    if (!t) return;
    if (t.dataset.tab) { tab = t.dataset.tab; $('#screen').scrollTop = 0; render(); return; }

    const id = t.dataset.id, now = Date.now();
    switch (t.dataset.action) {
      case 'qty': {
        const v = t.dataset.v;
        state.settings.buyQty = v === 'max' ? 'max' : +v;
        render(); break;
      }
      case 'buy': {
        if (E.buy(state, id, now)) {
          const d = E.def(id);
          toast(d.emoji, `${d.name} is open!`, `Earning ${Fmt.money(d.incomePerSec)}/sec`);
          confetti(60); afterChange();
        }
        break;
      }
      case 'upgrade': {
        const p = E.upgrade(state, id, state.settings.buyQty, now);
        if (p) {
          if (p.milestone) toast('⏳', `Expanding to ${p.milestone.name}`, `Ready in ${Fmt.time(p.seconds)} · income ×${p.milestone.mult}`);
          afterChange(false);
        }
        break;
      }
      case 'merge': {
        const m = E.def(id), st = E.mergeStatus(state, id);
        if (!st.ready) break;
        const names = m.needs.map(([n]) => E.def(n).name).join(', ');
        modal(`<div class="big-emoji">${m.emoji}</div><h2>Create ${esc(m.name)}?</h2>
          <p>${esc(names)} will be merged and used up.<br>You'll earn <b>${Fmt.money(st.gain)}/sec</b> instead of ${Fmt.money(st.lose)}/sec.</p>
          <div class="money-big">${Fmt.money(m.fee)}</div>`,
          [{ label: 'Not yet', style: 'ghost' },
           { label: 'Merge', onClick: () => {
              if (E.merge(state, id, Date.now())) {
                toast(m.emoji, `${m.name} founded!`, 'An exclusive business is now on your Empire tab');
                confetti(160); tab = 'empire'; afterChange();
              }
           } }]);
        break;
      }
      case 'luxcat': luxCat = t.dataset.v; render(); break;
      case 'lux': {
        const it = D.luxury.find(x => x.id === id);
        if (state.cash < it.price) break;
        modal(`<div class="big-emoji">${it.emoji}</div><h2>${esc(it.name)}</h2><div class="money-big">${Fmt.money(it.price)}</div>`,
          [{ label: 'Cancel', style: 'ghost' },
           { label: 'Buy it', onClick: () => {
              if (E.buyLuxury(state, id, Date.now())) { toast(it.emoji, `You bought a ${it.name}`, 'Added to your collection'); confetti(80); afterChange(); }
           } }]);
        break;
      }
      case 'export': {
        const code = Save.exportCode(state);
        modal(`<h2>Backup code</h2><p>Copy this and keep it somewhere safe (Notes works). Paste it into "Restore" on any device.</p>
          <textarea readonly>${code}</textarea>`,
          [{ label: 'Copy', onClick: () => { navigator.clipboard?.writeText(code).then(() => toast('📋', 'Copied', 'Backup code is on your clipboard')); } },
           { label: 'Done', style: 'ghost' }]);
        break;
      }
      case 'import': {
        modal(`<h2>Restore a backup</h2><p>Paste a backup code. This replaces your current progress.</p><textarea id="imp"></textarea>`,
          [{ label: 'Cancel', style: 'ghost' },
           { label: 'Restore', onClick: root => {
              const s = Save.importCode(root.querySelector('#imp').value);
              if (!s) { toast('⚠️', 'That code didn\'t work', 'Check you copied all of it'); return false; }
              Main.replaceState(s); toast('✅', 'Progress restored', '');
           } }]);
        break;
      }
      case 'reset': {
        modal(`<div class="big-emoji">⚠️</div><h2>Start over?</h2><p>This deletes your whole empire on this device. It can't be undone unless you copied a backup code.</p>`,
          [{ label: 'Keep playing', style: 'ghost' },
           { label: 'Delete everything', style: 'danger', onClick: () => Main.replaceState(Economy.newGame(Date.now())) }]);
        break;
      }
    }
  }

  // After any purchase: check badges, save, redraw.
  function afterChange(full = true) {
    celebrateBadges(E.checkBadges(state, Date.now()));
    onChange();
    if (full) render(); else refresh();
  }

  function celebrateBadges(list) {
    list.forEach((b, i) => setTimeout(() => { toast(b.emoji, `Badge: ${b.name}`, b.desc); confetti(120); }, 400 + i * 700));
    if (list.length) state.badgeDot = tab !== 'profile';
  }

  function init(s, saveFn) {
    state = s; onChange = saveFn;
    document.body.addEventListener('click', onTap);
    render();
  }

  return {
    init, render, refresh, toast, confetti, modal, celebrateBadges,
    setState: s => { state = s; },
  };
})();
