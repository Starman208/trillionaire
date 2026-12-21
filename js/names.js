/* =====================================================================
   names.js — COMPANY NAMES AND LOGOS
   ---------------------------------------------------------------------
   A company you edit gets two extra fields in the save:
     c.firstName   the name it was opened with (to go back to it)
     c.logo        { icon, color }   either can be null = the usual one
   Company history writes names down as plain text, so old lines keep the
   old name. The edit sheet is in js/screens/names.js.
   ===================================================================== */

const Names = (() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('./economy.js');
  const K = E.D.names;

  // Names go straight into the page, so characters that mean something in HTML are removed.
  const clean = text => [...String(text || '').replace(/[<>&"`]/g, '').replace(/\s+/g, ' ').trim()].slice(0, K.max).join('').trim();

  // Icon and colour of a company: its own logo, or the usual one for its type.
  function look(c) {
    const ty = E.type(c.type), own = c.logo || {};
    return { icon: own.icon || ty.icon, color: own.color || ty.accent };
  }

  const firstName = c => c.firstName || c.name;

  // Saves the edit sheet. An empty name = back to the first name.
  function edit(c, { name, icon, color }) {
    const first = firstName(c);
    // Untouched text stays exactly as it is ("Oil & Gas A" has an & we'd remove).
    const text = String(name == null ? c.name : name).trim();
    c.name = text === c.name || text === first ? text : clean(text) || first;
    if (c.name === first) delete c.firstName; else c.firstName = first;
    const logo = { icon: K.icons.includes(icon) ? icon : null, color: K.colors.includes(color) ? color : null };
    if (logo.icon || logo.color) c.logo = logo; else delete c.logo;
  }

  return { clean, look, firstName, edit };
})();

if (typeof module !== 'undefined') module.exports = Names;
