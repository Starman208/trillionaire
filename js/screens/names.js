/* =====================================================================
   screens/names.js — EDIT A COMPANY'S NAME AND LOGO (a pop-up sheet)
   Opened with "Edit" at the top of a company's screen. Rules: js/names.js
   ===================================================================== */

const NamesView = (() => {
  const E = Economy, K = E.D.names;
  const attr = x => String(x).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  function open(uid) {
    const c = E.byUid(UI.state(), uid), ty = E.type(c.type), own = c.logo || {};
    UI.sheet({
      render(p) {
        const color = p.color || ty.accent;
        // The first icon and colour are the usual ones for this kind of company.
        const icons = [null, ...K.icons].map(x => `<button class="${p.icon === x ? 'on' : ''}" data-act="icon" data-arg="${x || ''}"
          aria-label="${x || 'Usual icon'}">${Icon(x || ty.icon, 22)}</button>`).join('');
        const colors = [null, ...K.colors].map(x => `<button class="paint ${p.color === x ? 'on' : ''}" style="--paint:${x || ty.accent}"
          data-act="color" data-arg="${x || ''}" aria-label="${x ? 'Colour ' + x : 'Usual colour'}"></button>`).join('');
        return `<div class="center"><div class="badge-ic lg" style="--c:${color}">${Icon(p.icon || ty.icon, 28)}</div><h2>Name and logo</h2></div>
          <label class="text-box"><span class="k">Name</span>
            <input type="text" data-text="name" maxlength="${K.max}" value="${attr(p.name)}" placeholder="${attr(Names.firstName(c))}" autocomplete="off" enterkeyhint="done"></label>
          <div class="logo-icons" style="--c:${color}">${icons}</div>
          <div class="seg logo-colors">${colors}</div>
          <button class="btn primary" data-act="save">Save</button>
          <button class="btn" data-act="reset">Back to the original</button>
          <button class="btn" data-act="close-sheet">Cancel</button>`;
      },
      actions: {
        icon(x, el, p) { p.icon = x || null; return 'keep'; },
        color(x, el, p) { p.color = x || null; return 'keep'; },
        reset(x, el, p) { p.name = Names.firstName(c); p.icon = p.color = null; return 'keep'; },
        save(x, el, p) { Names.edit(c, p); UI.toast('pencil', 'Saved', c.name); },
      },
    }, { name: c.name, icon: own.icon || null, color: own.color || null });
  }

  return { open };
})();
