/* =====================================================================
   screens/hospital.js — THE HOSPITAL GROUP'S SCREEN
   Top: doctors and when the patients change. Then the departments: tap
   one to give it more or fewer doctors. The rules are in
   js/biz/hospital.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.hospital, H = () => E.mechanics.hospital;
  let shownUntil = 0;      // when the patients on screen change

  function season(t) {
    const w = H().winter(t);
    return w > 0.35 ? 'Flu season: Emergency and Children\'s are busier, Surgery is quieter.'
      : w < -0.35 ? 'Summer: more injuries for Surgery, fewer patients in Emergency and Children\'s.'
      : 'Between seasons: no department gets extra patients now.';
  }

  CompanyScreens.hospital = {
    status: c => `<span>${Icon('stethoscope', 13)} ${Fmt.count(c.doctors)} doctors</span>`,
    render(c, s, t) {
      shownUntil = H().nextDemandAt(c, t);
      const gain = H().gain(c, t), rest = H().resting(c), closed = K.depts.filter(d => !H().isOpen(c, d.id));
      return `${View.hero(c, `Hospital group · ${H().open(c).length} departments`, t)}
        <div class="card tight">
          ${View.kv('Doctors', `${c.doctors} of ${K.maxDoctors}`)}
          ${rest ? View.kv('Resting', `<span class="amber">${rest}</span>`) : ''}
          ${View.kv('Patients change in', Fmt.time((shownUntil - t) / 1000), 'ho:next')}
        </div>
        ${View.section('Departments', 'Tap to move doctors')}
        <div class="list">${H().open(c).map(d => {
          const n = c.at[d.id], want = H().patients(c, d.id, t);
          return `<button class="item" data-act="hodept" data-arg="${d.id}"><div class="badge-ic">${Icon(d.icon, 20)}</div>
            <div class="grow"><div class="name">${d.name}</div>
              <div class="sub"><span>${n} doctors, work for ${want}</span></div>
              <div class="bar ${n > want ? 'amber' : 'green'}" style="margin-top:6px"><i style="width:${Math.min(1, n / Math.max(1, want)) * 100}%"></i></div></div>
            <div class="right">${Fmt.perHr(H().deptIncome(c, d.id, t), true)}</div></button>`;
        }).join('')}</div>
        ${gain >= 1 ? `<button class="btn primary" style="margin-top:10px" data-act="hoshare">Share out the doctors <span class="sub">+${Fmt.perHr(gain, true)}</span></button>` : ''}
        <p class="hint">A doctor without enough patients earns ${Math.round(K.idle * 100)}%. ${season(t)}</p>
        ${View.section('Hire doctors', Fmt.money(K.doctorPrice, true) + ' each')}
        <div class="card">${c.doctors >= K.maxDoctors ? '<p class="hint" style="margin:0">You have all the doctors you can get.</p>'
          : '<button class="btn primary" data-act="hohire" data-dis="ho:nh">Hire doctors</button><p class="hint" style="margin:10px 0 0">New doctors start where patients are waiting.</p>'}</div>
        ${closed.length ? `${View.section('Open a department')}
        <div class="list">${closed.map(d => `<div class="item"><div class="badge-ic">${Icon(d.icon, 20)}</div>
          <div class="grow"><div class="name">${d.name}</div><div class="sub"><span class="green">${Fmt.perHr(d.rate, true)}</span><span>per busy doctor</span></div></div>
          <button class="btn small primary" data-act="hoopen" data-arg="${d.id}" data-dis="ho:no:${d.id}">${Fmt.money(E.up(c, d.price), true)}</button></div>`).join('')}</div>` : ''}
        ${View.section('Numbers')}
        <div class="card tight">${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'ho:tax')}</div>
        ${View.closeButton(c)}`;
    },
    live(c, s, t) {
      if (shownUntil && t >= shownUntil) { shownUntil = 0; setTimeout(() => UI.render()); }   // new patients: redraw once
      const out = { 'ho:next': Fmt.time((H().nextDemandAt(c, t) - t) / 1000), 'ho:tax': Fmt.money(c.taxDebt), 'ho:nh': H().canHire(s, c) < 1 };
      for (const d of K.depts) out['ho:no:' + d.id] = s.cash < E.up(c, d.price);
      return out;
    },
    actions: {
      hodept(c, id) { openDept(c, id); },
      hoshare(c) { if (H().shareOut(c, UI.now())) UI.toast('stethoscope', 'Doctors shared out', 'Everyone is where they earn the most'); },
      hoopen(c, id) {
        const d = H().dept(id);
        if (H().openDept(UI.state(), c, id, UI.now())) UI.toast(d.icon, `${d.name} is open`, 'Now give it some doctors');
      },
      hohire(c) {
        View.qtySheet({
          icon: 'stethoscope', title: 'Hire doctors', unitPrice: K.doctorPrice,
          sub: () => `${c.doctors} of ${K.maxDoctors}. Your departments keep about ${H().roomFor(c)} busy.`,
          max: () => H().canHire(UI.state(), c),
          buy(n) { const ok = H().hire(UI.state(), c, n, UI.now()); if (ok) UI.toast('stethoscope', `${Fmt.count(n)} hired`); return ok; },
        });
      },
    },
  };

  // How many doctors work here? Extra ones come from those who are resting.
  function openDept(c, id) {
    const d = H().dept(id), t = () => UI.now();
    UI.sheet({
      render: p => `<div class="center"><div class="badge-ic lg">${Icon(d.icon, 28)}</div>
          <h2>${d.name}</h2><p>${Fmt.money(d.rate, true)} an hour for each busy doctor. There is work for ${H().patients(c, id, t())} now.</p></div>
        ${View.numPicker('n', { label: 'Doctors', value: p.n, min: 0, max: H().mostFor(c, id), chips: [0, H().patients(c, id, t())], maxChip: true })}
        <div class="card tight">${View.kv('This department earns', '', 'hd:inc')}${View.kv('Doctors resting', '', 'hd:rest')}</div>
        <p>To move doctors here, first take them out of another department. Resting doctors earn nothing.</p>
        <button class="btn primary" data-act="go">Done</button>`,
      live: p => ({ 'hd:inc': Fmt.perHr(H().deptIncome(c, id, t(), p.n), true), 'hd:rest': Fmt.count(H().mostFor(c, id) - p.n) }),
      actions: { go(a, el, p) { H().assign(c, id, Math.round(p.n)); } },
    }, { n: c.at[id] });
  }
})();
