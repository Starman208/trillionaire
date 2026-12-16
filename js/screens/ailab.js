/* =====================================================================
   screens/ailab.js — THE AI LAB'S SCREEN
   ---------------------------------------------------------------------
   Top: income, then the slider that splits computing power between
   serving customers and training, the training run, and data centres.
   The slider is a normal View.numPicker: while you drag it shows what
   would happen; "Use this split" makes it real.
   The rules are in js/biz/ailab.js.
   ===================================================================== */

(() => {
  const E = Economy, K = E.D.ailab, T = K.train, HOUR = E.HOUR;
  const A = () => E.mechanics.ailab;
  const left = ms => Fmt.time(ms / 1000);

  CompanyScreens.ailab = {
    status(c, t) {
      return `<span>${Icon('brain', 13)} Model ${c.model + 1}</span>` +
        (c.run ? View.timerPill('air:' + c.uid, (A().endsAt(c) - t) / 1000) : A().isDone(c) ? '' : '<span>Not training</span>');
    },
    rowLive(c, t, out) { if (c.run) out['air:' + c.uid] = left(A().endsAt(c) - t); },

    render(c, s, t, p) {
      const done = A().isDone(c);
      return `${View.hero(c, c.mergedFrom ? 'Merged from ' + c.mergedFrom.length + ' companies' : 'AI lab', t)}
        <div class="card tight">
          ${View.kv('Your model', `Model ${c.model + 1} of ${K.models + 1}`)}
          ${View.kv('Computing power', `×${A().compute(c).toFixed(2)}`)}
          ${View.kv('If everything served customers', Fmt.perHr(A().full(c), true))}
        </div>
        ${done ? `<div class="card center">${Icon('trophy', 30)}<div style="margin-top:8px">Your last model is trained. All computing power now serves customers.</div></div>` : `
        ${View.section('Training', `Model ${c.model + 2}`)}
        <div class="card">
          ${c.run ? `<div class="kv" style="padding-top:0"><span class="k">Ready in</span><span class="v" data-live="ai:left">${left(A().endsAt(c) - t)}</span></div>
            <div class="bar"><i data-w="ai:w" style="width:${A().doneAt(c, t) / A().need(c) * 100}%"></i></div>`
            : `${View.kv('Earns', `<span class="green">${K.gain * 100}% more than now</span>`)}
               ${View.kv('Takes with this split', left(A().need(c) / A().speed(c) * HOUR))}
               <button class="btn primary" style="margin-top:8px" data-act="airun" data-dis="ai:nr">Start training <span class="sub">${Fmt.money(A().fee(c), true)}</span></button>`}
        </div>
        ${View.section('Split the computing power')}
        <div class="card">
          ${View.numPicker('split', { label: 'Used for training', value: value(c, p), min: T.min, max: T.max, step: T.step, suffix: '%', chips: [10, 20, 35, 50, 70], fmt: x => x + '%' })}
          ${View.kv(c.run ? 'You earn' : 'You earn while training', '', 'ai:earn')}
          ${View.kv(c.run ? 'This model is ready in' : 'Training would take', '', 'ai:time')}
          <button class="btn primary" style="margin-top:8px" data-act="aisplit" data-dis="ai:same">Use this split</button>
        </div>
        <p class="hint">Training speed doesn't grow evenly: 25% of the power already trains at half speed, and 81% at nine tenths. Train little to earn more now, or about a third to grow fastest over weeks. With no training going, everything serves customers.</p>`}
        ${View.section('Data centres', `${c.centres} of ${K.centres}`)}
        <div class="card">
          ${c.centres >= K.centres ? '<p class="hint" style="margin:0">You have every data centre.</p>' : `
            ${View.kv('Adds', `<span class="green">${K.centreGain * 100}% computing power</span>`)}
            ${c.centreUntil ? View.kv('Ready in', View.timerPill('ai:centre', (c.centreUntil - t) / 1000))
              : `${View.kv('Takes', left(A().centreHours(c) * HOUR))}<button class="btn primary" style="margin-top:8px" data-act="aicentre" data-dis="ai:nc">Build data centre ${c.centres + 1} <span class="sub">${Fmt.money(A().centreCost(c), true)}</span></button>`}
            <p class="hint" style="margin:10px 0 0">It speeds up training and serves more customers. The price rises with your income.</p>`}
        </div>
        ${View.section('Numbers')}
        <div class="card tight">
          ${View.kv('Spent on training', Fmt.money(c.trainSpent))}
          ${View.kv('Earned so far', Fmt.money(c.earned), 'ai:earned')}
          ${View.kv('Unpaid tax', Fmt.money(c.taxDebt), 'ai:tax')}
        </div>
        ${View.closeButton(c)}`;
    },

    live(c, s, t, p) {
      const v = value(c, p), work = A().need(c) - (c.run ? A().doneAt(c, t) : 0);
      const out = {
        'ai:earned': Fmt.money(c.earned), 'ai:tax': Fmt.money(c.taxDebt), 'ai:nr': !A().canTrain(s, c), 'ai:nc': !A().canBuild(s, c),
        'ai:earn': Fmt.perHr(A().full(c) * (1 - v / 100), true), 'ai:time': left(work / A().speed(c, v) * HOUR),
        'ai:same': v === c.train, 'ai:centre': left(c.centreUntil - t),
      };
      if (c.run) { out['ai:left'] = left(A().endsAt(c) - t); out['ai:w'] = A().doneAt(c, t) / A().need(c); }
      return out;
    },

    actions: {
      airun(c) {
        if (A().startRun(UI.state(), c, UI.now())) UI.toast('brain', `Training model ${c.model + 2}`, `Ready in ${left(A().endsAt(c) - UI.now())}`);
      },
      aisplit(c, arg, el, p) {
        A().setTrain(c, value(c, p), UI.now());
        delete p.split;
        UI.toast('sliders', `${c.train}% for training`, `${100 - c.train}% serves customers`);
      },
      aicentre(c) { if (A().build(UI.state(), c, UI.now())) UI.toast('chip', 'Building a data centre', `Ready in ${left(c.centreUntil - UI.now())}`); },
    },
  };
  // The slider's position: where you dragged it (kept in the screen's p),
  // or else the split in use.
  const value = (c, p) => (p && p.split !== undefined ? p.split : c.train);
})();
