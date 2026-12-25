/* =====================================================================
   screens/round.js — THE SLIM BAR WHILE YOU GO THROUGH YOUR TO-DOS
   ---------------------------------------------------------------------
   RoundView.button(n) → "Go through all 8" for the To do card
   RoundView.start()   → open the first to-do and show the bar

   Round (js/round.js) decides what's next. UI.strip puts the bar between
   the page and the tabs, so it can never cover a button.
   ===================================================================== */

const RoundView = (() => {
  const button = n => (n > 1 && !Round.on()
    ? `<button class="btn small primary" style="width:100%;margin-bottom:10px" data-act="round">${Icon('checklist', 16)} Go through all ${n}</button>` : '');

  // The words on the bar. Looking takes some work, so once a second (and
  // after every tap, see `changed`) is enough.
  let words = {}, lookedAt = 0;
  function live(s, t) {
    if (Math.abs(t - lookedAt) < 1000) return words;
    lookedAt = t;
    const { todo, left, here } = Round.look(s, t);
    words = todo ? {
      'rd:top': `Next${here ? ', also here' : ''} · ${left} left`,
      'rd:title': TodoView.text(todo, s, t).title.replace(/<[^>]*>/g, ''),   // words only, no HTML
      'rd:go': 'Next',
    } : { 'rd:top': 'This is the last one', 'rd:title': 'Nothing after this', 'rd:go': 'Finish' };
    return words;
  }

  // Exactly what tapping the to-do's row on Today does.
  function show(todo) {
    const s = UI.state();
    UI.home('today');
    UI.press(TodoView.text(todo, s, UI.now()).go);
  }

  function stop() { Round.stop(); UI.strip(null); }

  function start() {
    const first = Round.start(UI.state(), UI.now());
    if (!first) return;
    lookedAt = 0;
    UI.strip(bar);
    show(first);
  }

  function next() {
    const { todo, left } = Round.next(UI.state(), UI.now());
    if (todo) return show(todo);
    stop();
    UI.home('today');
    UI.toast('check', left ? `${left} left for later` : 'All done', left ? 'Still on your to-do list' : 'Nothing left on your to-do list');
  }

  const bar = {
    html: () => `<button class="icon-btn" data-act="stop" aria-label="Stop going through the list">${Icon('x', 18)}</button>
      <div class="grow"><div class="muted" data-live="rd:top"></div><b data-live="rd:title"></b></div>
      <button class="btn small primary" data-act="next" data-live="rd:go">Next</button>`,
    live,
    changed: () => { lookedAt = 0; },
    left: stop,                          // you went back to Today yourself
    actions: { next, stop },
  };

  return { button, start, stop };
})();
