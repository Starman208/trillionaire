/* =====================================================================
   biz/mining.js — RULES FOR MINING
   ---------------------------------------------------------------------
   Survey for a mineral → three sites turn up → pick one → a crew opens
   a mine there → it earns every hour until the site runs dry, and then
   the crew needs a new site.

     - A site has a richness (80%…120% of the mineral's usual income) and
       a size (3 to 8 days of digging). You first see a range for both;
       a closer look gives the exact numbers.
     - One crew works one mine. Sending a crew that is still digging
       means leaving the old mine behind.
   Numbers are in data.js → mining.

   The company stores:
     seed     for the random sites (see the generator below)
     survey   { mineral, until } or null
     sites    [{ id, mineral, days, rich, lo, hi, rlo, rhi, look, known }]
                days, rich   the real numbers (hidden until `known`)
                lo…hi        the range of days shown, rlo…rhi of richness
                look         when the closer look is done (0 = none going)
     nextSite the number the next site gets
     crews    [{ mine, dig }]
                mine { mineral, rich, at, endsAt }  digging now, or null
                dig  { mineral, rich, days, until } being opened, or null
     opened, digSpent   totals for the Numbers card
   ===================================================================== */

(() => {
  const E = (typeof Economy !== 'undefined') ? Economy : require('../economy.js');
  const K = E.D.mining, HOUR = E.HOUR, DAY = 24 * HOUR;

  const mineral = id => K.minerals.find(m => m.id === id);
  // The next random number. How many were drawn so far is in the save, so
  // closing the app and trying again gives the same sites.
  const rnd = c => E.mix(c.seed, c.drawn = (c.drawn || 0) + 1);
  const round = (x, digits) => Number(x.toFixed(digits));

  /* ---------- Surveys and sites ---------- */

  const surveyCost = id => mineral(id).perHr * K.surveyHours;
  const lookCost = site => mineral(site.mineral).perHr * K.lookHours;
  const site = (c, id) => c.sites.find(x => x.id === id);

  // Why a survey can't start ('' = it can).
  function surveyBlocker(s, c, id) {
    if (!mineral(id)) return 'mineral';
    if (c.survey) return 'busy';
    if (c.sites.length + K.sitesPerSurvey > K.maxSites) return 'full';
    if (s.cash < surveyCost(id)) return 'cash';
    return '';
  }
  function survey(s, c, id, now) {
    if (surveyBlocker(s, c, id)) return false;
    s.cash -= surveyCost(id);
    c.digSpent += surveyCost(id);
    c.survey = { mineral: id, until: now + K.surveyTime * HOUR };
    return true;
  }

  // A range `width` wide that contains x, kept between min and max.
  function range(c, x, width, [min, max], digits) {
    const from = Math.max(min, Math.min(max - width, x - width * rnd(c)));
    return [Math.min(x, round(from, digits)), Math.max(x, round(from + width, digits))];
  }
  function findSite(c, mineralId) {
    const days = round(K.days[0] + (K.days[1] - K.days[0]) * rnd(c), 1);
    const rich = round(K.rich[0] + (K.rich[1] - K.rich[0]) * rnd(c), 2);
    const [lo, hi] = range(c, days, K.blur.days, K.days, 1);
    const [rlo, rhi] = range(c, rich, K.blur.rich, K.rich, 2);
    c.sites.push({ id: c.nextSite++, mineral: mineralId, days, rich, lo, hi, rlo, rhi, look: 0, known: false });
  }

  function look(s, c, id, now) {
    const x = site(c, id);
    if (!x || x.known || x.look || s.cash < lookCost(x)) return false;
    s.cash -= lookCost(x);
    c.digSpent += lookCost(x);
    x.look = now + K.lookTime * HOUR;
    return true;
  }
  // Forget a site you don't want (makes room for a new survey).
  function drop(c, id) {
    const i = c.sites.findIndex(x => x.id === id);
    if (i < 0) return false;
    c.sites.splice(i, 1);
    return true;
  }

  /* ---------- Opening mines ---------- */

  const digCost = mineralId => mineral(mineralId).perHr * K.digHours;
  function digBlocker(s, c, siteId, crewNo) {
    const x = site(c, siteId), crew = c.crews[crewNo];
    if (!x || !crew) return 'none';
    if (x.look) return 'look';
    if (crew.dig) return 'busy';
    if (s.cash < digCost(x.mineral)) return 'cash';
    return '';
  }
  function dig(s, c, siteId, crewNo, now) {
    if (digBlocker(s, c, siteId, crewNo)) return false;
    const x = site(c, siteId), cost = digCost(x.mineral);
    s.cash -= cost;
    c.digSpent += cost;
    c.opened++;
    // The crew leaves its old mine (if any) right away.
    c.crews[crewNo] = { mine: null, dig: { mineral: x.mineral, rich: x.rich, days: x.days, until: now + mineral(x.mineral).hours * HOUR } };
    drop(c, siteId);
    E.did(s, 'mine', 1, now);               // for the daily goals
    return true;
  }
  const idle = c => c.crews.filter(w => !w.mine && !w.dig).length;

  const nextCrewPrice = c => E.up(c, K.crewPrices[c.crews.length - K.startCrews] ?? null);
  function buyCrew(s, c) {
    const p = nextCrewPrice(c);
    if (p === null || s.cash < p) return false;
    s.cash -= p;
    c.invested += p;
    c.crews.push({ mine: null, dig: null });
    return true;
  }

  const mineIncome = m => mineral(m.mineral).perHr * m.rich;

  E.register('mining', {
    create(typeId, variantId, now) {
      const m = K.startMine;
      const crews = Array.from({ length: K.startCrews }, () => ({ mine: null, dig: null }));
      crews[0].mine = { mineral: m.mineral, rich: m.rich, at: now || 0, endsAt: (now || 0) + m.days * DAY };
      return {
        price: K.price,
        baseName: 'Mining company',
        fields: { seed: Math.floor(Math.random() * 1e9), drawn: 0, survey: null, sites: [], nextSite: 1, crews, opened: 0, digSpent: 0 },
      };
    },
    incomePerHr: (c, t) => c.crews.reduce((a, w) => a + (w.mine && w.mine.endsAt > t ? mineIncome(w.mine) : 0), 0),
    nextEvent(c, t) {
      let n = Infinity;
      const at = x => { if (x > t && x < n) n = x; };
      if (c.survey) at(c.survey.until);
      for (const x of c.sites) at(x.look);
      for (const w of c.crews) { if (w.mine) at(w.mine.endsAt); if (w.dig) at(w.dig.until); }
      return n;
    },
    applyEvents(c, t, report) {
      if (c.survey && c.survey.until <= t) {
        const id = c.survey.mineral;
        for (let i = 0; i < K.sitesPerSurvey; i++) findSite(c, id);
        c.survey = null;
        report.events.push({ job: 'routine', uid: c.uid, icon: 'pickaxe', text: `${c.name}: ${K.sitesPerSurvey} ${mineral(id).name.toLowerCase()} sites found`, sub: 'Pick one to dig' });
      }
      for (const x of c.sites) if (x.look && x.look <= t) {
        x.look = 0;
        x.known = true;
        report.events.push({ uid: c.uid, icon: 'search', text: `${c.name}: site ${x.id} checked`, sub: 'Its exact numbers are in' });
      }
      for (const w of c.crews) {
        if (w.dig && w.dig.until <= t) {
          const { mineral: id, rich, days } = w.dig;
          w.mine = { mineral: id, rich, at: t, endsAt: t + days * DAY };
          w.dig = null;
          report.events.push({ job: 'routine', uid: c.uid, icon: 'pickaxe', text: `${c.name}: ${mineral(id).name.toLowerCase()} mine open`, sub: 'Earning every hour' });
        }
        if (w.mine && w.mine.endsAt <= t) {
          report.events.push({ job: 'routine', uid: c.uid, icon: 'pickaxe', warn: true, text: `${c.name}: a ${mineral(w.mine.mineral).name.toLowerCase()} mine ran dry`, sub: 'The crew needs a new site' });
          w.mine = null;
        }
      }
    },
    // The company and its crews, plus what's left of each mine's price.
    value(c, t) {
      let v = c.invested;
      for (const w of c.crews) {
        if (w.dig) v += digCost(w.dig.mineral);
        // (The mine that came with the company is part of its price.)
        else if (w.mine && w.mine.endsAt > t && w.mine.at > c.createdAt) v += digCost(w.mine.mineral) * (w.mine.endsAt - t) / (w.mine.endsAt - w.mine.at);
      }
      return v;
    },
    timers(c) {
      const out = [];
      if (c.survey) out.push({ key: 'survey', label: `${mineral(c.survey.mineral).name} survey`, rate: 'small', endsAt: c.survey.until, set: t => { c.survey.until = t; } });
      for (const x of c.sites) if (x.look) out.push({ key: 'look-' + x.id, label: `Closer look at site ${x.id}`, rate: 'small', endsAt: x.look, set: t => { x.look = t; } });
      c.crews.forEach((w, i) => { if (w.dig) out.push({ key: 'dig-' + i, label: `Crew ${i + 1}: ${mineral(w.dig.mineral).name.toLowerCase()} mine`, rate: 'part', endsAt: w.dig.until, set: t => { w.dig.until = t; } }); });
      return out;
    },
    shift(c, back) {
      if (c.survey) c.survey.until = back(c.survey.until);
      for (const x of c.sites) x.look = back(x.look);
      for (const w of c.crews) {
        if (w.mine) { w.mine.at = back(w.mine.at); w.mine.endsAt = back(w.mine.endsAt); }
        if (w.dig) w.dig.until = back(w.dig.until);
      }
    },

    // Extra helpers the screens use:
    mineral, site, surveyCost, surveyBlocker, survey, lookCost, look, drop, digCost, digBlocker, dig, idle, nextCrewPrice, buyCrew, mineIncome,
  });
})();
