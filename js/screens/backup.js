/* =====================================================================
   screens/backup.js — BACKUP & RESTORE
   ---------------------------------------------------------------------
   backup      save a backup file, restore a daily copy, a file or a code
   Also here:
     BackupView.card      the weekly reminder on the Business tab
     BackupView.offer     "your save can't be read" when the game opens
     BackupView.full      "your game isn't being saved"
   The rules behind it (what is stored where) are in js/save.js.
   ===================================================================== */

(() => {
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = at => { const d = new Date(at); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
  const what = x => `${Fmt.money(x.worth)}, ${Fmt.count(x.companies)} ${x.companies === 1 ? 'company' : 'companies'}`;

  // "today", "yesterday", "8 days ago" (counting midnights), or "never".
  function ago(at, now) {
    if (!at) return 'never';
    const midnight = x => new Date(x).setHours(0, 0, 0, 0);
    const n = Math.round((midnight(now) - midnight(at)) / 864e5);
    return n < 1 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
  }

  /* ---------- Save a backup file ---------- */
  // The old-fashioned way: the browser downloads the file.
  function download(file) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  let sharing = false;   // the share sheet is open: ignore a second tap
  async function saveFile() {
    const s = UI.state();
    if (sharing || s.dev) return;
    const file = new File([JSON.stringify(s)], Save.fileName(Date.now()), { type: 'application/json' });
    sharing = true;
    try {
      // On an iPhone this opens the share sheet → Save to Files. It must
      // start straight from a tap, or the phone refuses.
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
      else download(file);
    } catch (e) {
      if (e.name === 'AbortError') return;   // you closed the sheet: no backup made
      download(file);                        // sharing didn't work: download instead
    } finally { sharing = false; }
    Save.backedUp();
    UI.toast('check', 'Backup saved', file.name);
    UI.render();
  }

  /* ---------- Restoring ---------- */
  // Asks first, keeps the current game as "Before restore", then swaps.
  function askRestore(game, x, from) {
    const swap = () => { Main.replaceState(game); UI.toast('check', 'Game restored', what(x)); };
    UI.confirm({
      icon: 'upload', title: 'Replace your game?',
      body: `${from} from ${day(x.at)}: ${what(x)}. Your current game is kept as "Before restore", so you can undo this.`,
      ok: 'Restore', danger: true,
      onOk() {
        if (Save.keepBefore(UI.state())) return swap();
        UI.confirm({
          icon: 'alert', color: 'var(--red)', title: 'No room to keep your current game',
          body: "This phone's storage for the game is full, so this restore can't be undone. Save a backup file first if you might want your current game back.",
          ok: 'Restore anyway', danger: true, onOk: swap,
        });
      },
    });
  }

  // Opens the phone's file picker. The input stays on the page (hidden)
  // until the next time, because an iPhone may forget a loose one.
  let picker = null;
  function pickFile() {
    if (picker) picker.remove();
    picker = document.createElement('input');
    picker.type = 'file';
    picker.accept = '.json,application/json';
    picker.hidden = true;
    picker.addEventListener('change', async () => {
      const file = picker.files[0];
      if (!file) return;
      const x = Save.readFile(await file.text().catch(() => ''));
      if (!x) return UI.toast('alert', "That file didn't work", 'Pick a Trillionaire backup file', true);
      askRestore(x.game, x, 'Backup');
    });
    document.body.appendChild(picker);
    picker.click();
  }

  /* ---------- The screen ---------- */
  const row = (x, name) => `<div class="item"><div class="grow"><div class="name">${name}</div><div class="sub">${what(x)}</div></div>
    <button class="btn small" data-act="copyback" data-arg="${x.id}">Restore</button></div>`;

  function fileCard(t) {
    return `<div class="card">
        <div class="name" style="font-weight:600;margin-bottom:6px">Backup file</div>
        <p class="hint" style="margin:0 0 10px">Last backup: <b>${ago(Save.lastBackup(), t)}</b>. Choose "Save to Files" to keep it safe even if this phone's copy is lost.</p>
        <button class="btn primary" data-act="savefile">${Icon('download', 18)} Save backup</button>
        <button class="btn" style="margin-top:8px" data-act="pickfile">${Icon('upload', 18)} Restore from file</button>
      </div>`;
  }
  function copyList() {
    const list = Save.copies(), b = Save.before();
    return `${View.section('Daily copies', list.length)}
      ${list.length || b ? `<div class="list">${b ? row(b, `Before restore · ${day(b.at)}`) : ''}${list.map(x => row(x, day(x.at))).join('')}</div>` : ''}
      <p class="hint">The game keeps one copy a day by itself, for the last 7 days you played. They're stored on this phone only.</p>`;
  }

  UI.screen('backup', {
    title: 'Backup & restore',
    render(p, s, t) {
      return `${s.dev ? '<p class="hint">Backup files and daily copies are for your real game only. Switch off developer mode to use them.</p>' : fileCard(t) + copyList() + View.section('Backup codes')}
        <div class="card">
          <div class="name" style="font-weight:600;margin-bottom:6px">Your backup code</div>
          <p class="hint" style="margin:0 0 10px">Copy this and keep it somewhere safe (e.g. Notes). It holds your whole game.</p>
          <textarea id="bk-out" readonly>${Save.exportCode(s)}</textarea>
          <button class="btn" style="margin-top:8px" data-act="copy">${Icon('copy', 18)} Copy code</button>
        </div>
        <div class="card">
          <div class="name" style="font-weight:600;margin-bottom:6px">Restore from a code</div>
          <textarea id="bk-in" placeholder="Paste a backup code here"></textarea>
          <button class="btn primary" style="margin-top:8px" data-act="restore">${Icon('upload', 18)} Restore</button>
        </div>`;
    },
    actions: {
      savefile() { saveFile(); },
      pickfile() { pickFile(); },
      copyback(id) {
        if (UI.state().dev) return;
        const x = id === 'before' ? Save.before() : Save.copies().find(c => c.id === id);
        const game = x && Save.openCopy(id);
        if (!game) return UI.toast('alert', "That copy can't be read", 'Try another day', true);
        askRestore(game, x, 'Copy');
      },
      copy() {
        const box = document.getElementById('bk-out');
        const done = () => UI.toast('copy', 'Copied', 'Paste it somewhere safe');
        if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(done, () => { box.select(); });
        else { box.select(); document.execCommand('copy'); done(); }
        return false;
      },
      restore() {
        const code = document.getElementById('bk-in').value;
        const st = Save.importCode(code);
        if (!st) return UI.toast('alert', "That code didn't work", 'Check you copied all of it', true);
        UI.confirm({
          icon: 'upload', title: 'Replace your game?',
          body: 'Your current game will be replaced by the one in this code.',
          ok: 'Restore', danger: true,
          onOk: () => { Main.replaceState(st); UI.toast('check', 'Game restored'); },
        });
      },
    },
  });

  /* ---------- The weekly reminder (Business tab) ---------- */
  function card(s, t) {
    if (!Save.remind(s, t)) return '';
    const last = Save.lastBackup();
    return `<div class="card tight" style="margin:14px 0">
        <b>Time for a backup</b>
        <div class="muted">${last ? `Your last one was ${ago(last, t)}.` : "You haven't saved one yet."} It keeps your game safe if this phone loses it.</div>
        <div class="btns" style="margin:10px 0 0">
          <button class="btn primary" data-act="savefile">${Icon('download', 18)} Save backup</button>
          <button class="btn" data-act="backuplater">Later</button>
        </div></div>`;
  }

  /* ---------- When something is wrong ---------- */
  // The save can't be read. `stay` = this sheet can't be tapped away: the
  // game waits (and saves nothing) until you've chosen. choose(game) gets
  // the copy, or null for a new game.
  function offer(choose) {
    const good = Save.newestGood();
    UI.sheet({
      stay: true,
      render: p => `<div class="center"><div class="badge-ic lg" style="--c:var(--red)">${Icon('alert', 28)}</div>
          <h2>Your save can't be read</h2>
          <p>${good ? `Your newest good copy is from ${day(good.copy.at)}: ${what(good.copy)}.`
            : 'There is no daily copy to go back to. If you have a backup file or code, start a new game, then restore it in Settings → Backup & restore.'}</p>
          ${p.sure ? '<p class="red">A new game replaces the damaged save for good.</p>' : ''}</div>
        ${good ? '<button class="btn primary" data-act="useCopy">Restore this copy</button>' : ''}
        <button class="btn${p.sure ? ' warn' : ''}" data-act="fresh">${p.sure ? 'Yes, start a new game' : 'Start a new game'}</button>`,
      actions: {
        useCopy() { choose(good.game); },
        fresh(a, el, p) {
          if (!p.sure) { p.sure = true; return 'keep'; }
          choose(null);
        },
      },
    });
  }

  // The phone refuses to store the game.
  const full = () => UI.confirm({
    icon: 'alert', color: 'var(--red)', title: "Your game isn't being saved",
    body: "This phone's storage for the game is full or blocked. Save a backup file now, so you don't lose what you do from here.",
    ok: 'Open Backup & restore',
    onOk: () => UI.openIn('profile', 'backup'),
  });

  window.BackupView = { card, saveFile, offer, full };
})();
