/* =====================================================================
   screens/board.js — THE BOARD OF DIRECTORS (Headquarters → Board)
   Three seats, and a sheet with the people you can put on one.
   The rules are in js/board.js.
   ===================================================================== */
const BoardView = (() => {
  const E = Economy, K = E.D.board;
  const face = d => TakeoverView.face(d.name, d.color);
  const words = d => `<div class="sub"><span class="green">${d.good}</span></div><div class="sub"><span class="amber">${d.bad}</span></div>`;
  const left = (s, i, t) => Fmt.time((s.board.seats[i].free - t) / 1000);

  // What everyone on the board adds up to: [label, key, word when lower, word when higher].
  const TOTALS = [
    ['Business income', ['income', 'business'], 'lower', 'higher'], ['Rent and dividends', ['income', 'invest'], 'lower', 'higher'],
    ['Tax', ['tax'], 'lower', 'higher'], ['Upgrades', ['upgrades'], 'cheaper', 'dearer'], ['New timers', ['time'], 'shorter', 'longer'],
    ['Managers\' share', ['manager'], 'lower', 'higher'], ['Merger fees and takeovers', ['fees'], 'cheaper', 'dearer'], ['World event bonuses', ['events'], 'weaker', 'stronger'],
  ];
  function totals(s) {
    const rows = TOTALS.map(([label, keys, less, more]) => {
      const x = Math.round((keys.reduce((a, k) => a * E.board(s, k), 1) - 1) * 1000) / 10;
      return x ? View.kv(label, `${Math.abs(x)}% ${x < 0 ? less : more}`) : '';
    }).join('');
    return rows ? `${View.section('Together')}<div class="card tight">${rows}</div>` : '';
  }

  function seat(s, i, t) {
    const x = s.board.seats[i];
    if (!x) return `<div class="item"><div class="badge-ic">${Icon('user', 20)}</div><div class="grow"><div class="name">Empty seat</div></div>
      <button class="btn small primary" data-act="choose" data-arg="${i}">Hire</button></div>`;
    const d = Board.person(x.id), wait = x.free > t;
    return `<div class="item">${face(d)}<div class="grow"><div class="name">${d.role}</div><div class="sub"><span>${d.name}</span></div>${words(d)}</div>
      ${wait ? `<div class="right"><div class="sub">Swap in</div><span data-live="bo:left:${i}">${left(s, i, t)}</span></div>` : `<button class="btn small" data-act="choose" data-arg="${i}">Swap</button>`}</div>`;
  }

  // Redraws the page once when a seat can be swapped again.
  let shown = '';
  const key = (s, t) => s.board.seats.map(x => (x && x.free > t ? 1 : 0)).join('');

  UI.screen('board', {
    title: 'Board',
    render(p, s, t) {
      if (!s.hq) return `<p class="hint">The board of directors meets in your headquarters. Build that first.</p>
        <button class="btn primary" data-act="open" data-to="hq">Headquarters</button>`;
      Board.look(s, t);                          // you have seen who may be swapped
      shown = key(s, t);
      return `<p class="hint">Each director makes one thing better and one thing worse for your whole empire. Hiring costs ${K.hireHours} hours of your income. After that, the seat can't change for ${K.swapDays} days.</p>
        ${View.section('Seats', `${s.board.seats.filter(Boolean).length} of ${K.seats}`)}
        <div class="list">${s.board.seats.map((x, i) => seat(s, i, t)).join('')}</div>
        ${totals(s)}
        <p class="hint">Directors don't count as boosts. Upgrades are everything that makes a company bigger for good: levels, places, land, production lines, research, branches and regions. Not vehicles, planes, rides, power plants, wells, stock or staff, and not your headquarters or real estate.</p>`;
    },
    live(p, s, t) {
      const out = {};
      if (!s.hq) return out;
      if (key(s, t) !== shown) { shown = key(s, t); setTimeout(() => UI.render()); }
      s.board.seats.forEach((x, i) => { if (x && x.free > t) out['bo:left:' + i] = left(s, i, t); });
      return out;
    },
    actions: { choose: i => openChoose(Number(i)) },
  });

  function openChoose(i) {
    const WHY = { wait: 'This seat can\'t change yet', income: 'You need some income first', cash: 'Not enough cash' };
    UI.sheet({
      render(p, s, t) {
        const old = s.board.seats[i];
        return `<div class="center"><h2>${old ? `Swap ${Board.person(old.id).name}` : 'Hire a director'}</h2>
            <p>Costs <b data-live="bo:cost">${Fmt.money(Board.cost(s, t), true)}</b>: ${K.hireHours} hours of your income without boosts. You can't change this seat again for ${K.swapDays} days.</p></div>
          <div class="list" style="background:var(--surface-2)">${K.directors.map(d => `<div class="item">${face(d)}
            <div class="grow"><div class="name">${d.role}</div><div class="sub"><span>${d.name}</span></div>${words(d)}</div>
            ${Board.has(s, d.id) ? '<span class="pill green">On the board</span>' : `<button class="btn small primary" data-act="hire" data-arg="${d.id}" data-dis="bo:no">Hire</button>`}</div>`).join('')}</div>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      live: (p, s, t) => ({ 'bo:cost': Fmt.money(Board.cost(s, t), true), 'bo:no': !!Board.seatBlocker(s, i, t) }),
      actions: {
        hire(id) {
          const s = UI.state(), why = Board.seatBlocker(s, i, UI.now()), d = Board.person(id);
          if (why) return UI.toast('lock', WHY[why] || 'Not possible now', '', true);
          if (Board.hire(s, i, id, UI.now())) UI.toast('users', `${d.name} joined the board`, d.good);
        },
      },
    });
  }

  // The row on the Headquarters page.
  const row = s => {
    const on = s.board.seats.filter(Boolean).map(x => Board.person(x.id).role);
    return `${View.section('Board of directors')}<div class="list"><button class="item" data-act="open" data-to="board"><div class="badge-ic">${Icon('users', 20)}</div>
      <div class="grow"><div class="name">${on.length ? on.join(', ') : 'Hire up to 3 directors'}</div><div class="sub">${on.length} of ${K.seats} seats taken</div></div>${Icon('chevron-right', 18)}</button></div>`;
  };
  return { row };
})();
