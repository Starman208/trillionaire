/* ---- v3.2: cheaper business slots, and the one-time refund ---- */
(() => {
  const T0 = 1e12;
  // A save from before v3.2 has no slotRefund mark.
  const old = (bought, dev) => { const s = E.newGame(T0); s.cash = 1000; s.slotsBought = bought; if (dev) s.dev = true; delete s.slotRefund; return JSON.stringify(s); };
  const load = text => Save.readFile(text).game;
  check('slots: slot 15 costs $250M, slot 36 $2T', D.slotPrices[6] === 250e6 && D.slotPrices[27] === 2e12 && D.slotPrices.length === 28);
  check('slots: 9 to 14 cost what they did', D.slotPrices.slice(0, 6).join() === D.slotPricesOld.slice(0, 6).join());
  check('slots: no price went up', D.slotPrices.every((p, i) => p <= D.slotPricesOld[i]));
  const s = load(old(7));
  check('slots: slot 15 at the old price gives $250M back', s.cash === 1000 + 250e6 && s.slotsBought === 7);
  check('slots: the refund comes only once', load(JSON.stringify(s)).cash === s.cash);
  check('slots: nothing back for slots 9 to 14', load(old(6)).cash === 1000);
  check('slots: nothing back in developer mode', load(old(28, true)).cash === 1000);
  const n = E.newGame(T0); n.cash = 1e9; for (let i = 0; i < 7; i++) E.buySlot(n);
  check('slots: a new game gets no refund', load(JSON.stringify(n)).cash === n.cash);
})();
