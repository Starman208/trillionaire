/* =====================================================================
   screens/robotaxi.js — THE ROBOTAXI COMPANY'S SCREEN
   Top: the test drives, finished ones first: take the licence or drive
   on. Then your cities with their licences, the software, and the cities
   you can still buy cars for. The rules are in js/biz/robotaxi.js.
   ===================================================================== */
(() => {
  const E = Economy, K = E.D.robotaxi, HOUR = E.HOUR, R = () => E.mechanics.robotaxi;
  let shown = '';          // what the screen looks like now (redraw when it changes)

  const look = c => JSON.stringify([c.tests.map(x => [x.id, x.until > 0, x.grade]), Object.values(c.cities).map(x => [x.grade, x.until > 0])]);
  const left = (at, t) => Fmt.time((at - t) / 1000);
  const earns = (id, grade) => Fmt.perHr(R().city(id).perHr * R().payOf(grade), true);
  const streets = id => K.streets[R().city(id).streets].name;

  // One line about a city's licence (plain text: it updates live).
  function licence(c, id, t) {
    const x = R().find(c, id);
    return !x.grade ? 'No licence yet: test-drive first' : x.until ? `Grade ${x.grade} · ${left(x.until, t)} left` : 'Grade 1 · licence ended';
  }

  function testCard(c, x, s, t) {
    const m = R().city(x.id), now = R().find(c, x.id), done = R().waits(x), go = R().canGoOn(x);
    const p = go ? R().chance(s, c, x.id, x.grade + 1) : 0;
    return `<div class="card">
      <div class="item" style="padding:0 0 10px">${Media.photo(m.wiki, 'map-pin', 'thumb')}
        <div class="grow"><div class="name">${m.name}</div><div class="sub">${streets(x.id)}</div></div>
        <span class="pill ${done ? (x.over ? 'amber' : 'green') : 'blue'}">${done ? `Grade ${x.grade}` : 'Testing'}</span></div>
      ${done ? `${x.over ? `<div class="req">${Icon('alert', 16)}<span>${K.incidents[x.how]}. Nobody was hurt, but the test is over and it cost ${K.incident} grades.</span></div>` : ''}
        ${now.until ? `<p class="hint" style="margin:0 0 8px">The old licence (grade ${now.grade}, ${left(now.until, t)} left) counts until you take this one.</p>` : ''}
        <button class="btn ${go && p >= 0.75 ? '' : 'primary'}" data-act="rxtake" data-arg="${x.id}">Take the licence <span class="sub">${earns(x.id, x.grade)}</span></button>
        ${go ? `<button class="btn ${p >= 0.75 ? 'primary' : ''}" data-act="rxon" data-arg="${x.id}">Drive on: ${Fmt.pct(p)} for grade ${x.grade + 1} <span class="sub">${earns(x.id, x.grade + 1)}</span></button>
          <p class="hint" style="margin:8px 0 0">An incident would end the test at grade ${Math.max(1, x.grade - K.incident)}.</p>` : ''}`
      : `${View.kv(`Going for grade ${x.grade + 1}`, `${Fmt.pct(x.chance)} chance`)}
        ${View.kv('Ready in', left(x.until, t), 'rx:t:' + x.id)}
        <div class="bar" style="margin-top:6px"><i data-w="rx:w:${x.id}" style="width:${(1 - (x.until - t) / (K.testHours * HOUR)) * 100}%"></i></div>`}</div>`;
  }

  CompanyScreens.robotaxi = {
    status(c) {
      const n = R().mine(c).filter(m => R().find(c, m.id).grade).length, wait = c.tests.filter(R().waits).length;
      return `<span>${Icon('map-pin', 13)} ${n}/${K.cities.length} driverless</span>${wait ? `<span>${wait} test${wait === 1 ? '' : 's'} finished</span>` : ''}`;
    },

    render(c, s, t) {
      shown = look(c);
      const mine = R().mine(c), rest = K.cities.filter(m => !R().find(c, m.id)), free = R().freeTeams(c), soft = R().softPrice(c);
      const tests = c.tests.slice().sort((a, b) => (a.until || 0) - (b.until || 0)), lab = s.companies.some(x => x.type === 'ailab');
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : 'Robotaxi company', t)}
        <div class="card tight">
          ${View.kv('Human drivers', Fmt.perHr(K.base))}
          ${View.kv('Driverless cities', `${mine.filter(m => R().find(c, m.id).grade).length} of ${K.cities.length}`)}
        </div>
        ${View.section('Test drives', `${free} of ${K.teams} teams free`)}
        ${tests.length ? tests.map(x => testCard(c, x, s, t)).join('')
          : `<div class="card empty">${Icon('selfdrive', 32)}<div>${mine.length ? 'No tests running. Start one in a city below.' : 'Buy cars for your first city below, then test-drive there.'}</div></div>`}
        ${mine.length ? `${View.section('Your cities')}
        <div class="list">${mine.map(m => {
          const busy = R().testOf(c, m.id);
          return `<div class="item">${Media.photo(m.wiki, 'map-pin', 'thumb')}
            <div class="grow"><div class="name">${m.name}</div>
              <div class="sub"><span data-live="rx:l:${m.id}">${licence(c, m.id, t)}</span></div>
              <div class="sub"><span>${streets(m.id)}</span><span class="green">${Fmt.perHr(R().cityIncome(c, m.id), true)}</span></div></div>
            ${busy ? (R().waits(busy) ? '<span class="pill green">Your call</span>' : '<span class="pill blue">Testing</span>') : `<button class="btn small ${R().find(c, m.id).until ? '' : 'primary'}" data-act="rxtest" data-arg="${m.id}" ${free > 0 ? '' : 'disabled'}>Test</button>`}</div>`;
        }).join('')}</div>` : ''}
        ${View.section('Driving software', `Level ${c.level} of ${K.software.prices.length}`)}
        <div class="card">
          ${View.kv('Adds to every chance', `+${Math.round(c.level * K.software.add * 100)} points`)}
          ${View.kv('Your AI lab helps', lab ? `<span class="green">+${Math.round(K.labAdd * 100)} points</span>` : `+${Math.round(K.labAdd * 100)} if you own one`)}
          ${soft === null ? '<p class="hint" style="margin:8px 0 0">This is the best software there is.</p>'
            : `<button class="btn primary" style="margin-top:8px" data-act="rxsoft" data-dis="rx:ns">Level ${c.level + 1} <span class="sub">${Fmt.money(soft, true)}</span></button>`}</div>
        ${rest.length ? `${View.section('Go driverless in a new city')}
        <div class="list">${rest.map(m => `<div class="item">${Media.photo(m.wiki, 'map-pin', 'thumb')}
            <div class="grow"><div class="name">${m.name}</div>
              <div class="sub"><span>${streets(m.id)}</span></div><div class="sub"><span>${Fmt.perHr(m.perHr, true)} at 100%</span></div></div>
            <button class="btn small primary" data-act="rxcars" data-arg="${m.id}" data-dis="rx:n:${m.id}">${Fmt.money(R().carsPrice(c, m.id), true)}</button></div>`).join('')}</div>` : ''}
        ${View.section('Grades')}
        <div class="card tight">${K.grades.map((g, i) => View.kv(`Grade ${i + 1} earns ${Fmt.pct(g.pay)}`, i ? `${Fmt.pct(g.chance)} chance` : 'Always')).join('')}</div>
        <p class="hint">Easy streets add 10 points to every chance, busy streets take 10 off. An incident ends the test and costs ${K.incident} grades, never below grade 1. A licence lasts ${K.licenceHours / 24} days, then the city drops to grade 1. Test for the next one early: the old one counts until you take the new one.</p>
        ${View.section('Numbers')}
        <div class="card tight">${View.money3(c)}${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'rx:tax')}</div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t) {
      // A test finished or a licence ended: redraw once.
      if (shown && look(c) !== shown) { shown = ''; setTimeout(() => UI.render()); }
      const out = { 'rx:tax': Fmt.money(c.taxDebt), 'rx:ns': s.cash < R().softPrice(c) };
      for (const x of c.tests) if (x.until) {
        out['rx:t:' + x.id] = left(x.until, t);
        out['rx:w:' + x.id] = 1 - (x.until - t) / (K.testHours * HOUR);
      }
      for (const m of K.cities) {
        if (R().find(c, m.id)) out['rx:l:' + m.id] = licence(c, m.id, t);
        else out['rx:n:' + m.id] = s.cash < R().carsPrice(c, m.id);
      }
      return out;
    },

    actions: {
      rxcars(c, id) {
        const name = R().city(id).name;
        if (R().buyCars(UI.state(), c, id)) UI.toast('car', `Cars for ${name}`, 'Now test-drive there to get a licence');
        else UI.toast('alert', 'Not enough cash', '', true);
      },
      rxtest(c, id) {
        if (R().begin(UI.state(), c, id, UI.now())) UI.toast('selfdrive', `Testing in ${R().city(id).name}`, `Your call in ${K.testHours} hours`);
        else UI.toast('info', 'All teams are busy', 'Finish a test drive first', true);
      },
      rxon(c, id) { if (R().driveOn(UI.state(), c, id, UI.now())) UI.toast('selfdrive', 'Driving on', `Your call in ${K.testHours} hours`); },
      rxtake(c, id) {
        const x = R().testOf(c, id), now = R().find(c, id), go = () => {
          if (R().take(UI.state(), c, id, UI.now())) UI.toast('award', `${R().city(id).name}: grade ${now.grade}`, `Licence for ${K.licenceHours / 24} days`);
        };
        // Worse than the licence that is still running? Ask first.
        if (!x || !now.until || now.grade <= x.grade) return go();
        UI.confirm({ icon: 'clock', title: 'Swap a better licence?', ok: `Take grade ${x.grade}`, onOk: go,
          body: `${R().city(id).name} still has grade ${now.grade} for ${left(now.until, UI.now())}. You can leave this test waiting until then, but its team stays busy.` });
      },
      rxsoft(c) { if (R().buySoftware(UI.state(), c)) UI.toast('chip', `Driving software level ${c.level}`, `+${Math.round(K.software.add * 100)} points on every chance`); },
    },
  };
})();
