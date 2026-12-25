/* ---- Batch 19: more cars in the showroom ---- */
(() => {
  const E = Economy, cars = Items.cat('car').list, T0 = 1e12;
  check('79 cars in the showroom', cars.length === 79);
  check('every car has its own id', new Set(cars.map(m => m.id)).size === cars.length);
  check('no car is listed twice', new Set(cars.map(m => m.wiki)).size === cars.length);
  check('every car has a brand, name, photo and price', cars.every(m => m.brand && m.name && m.wiki && m.price > 0));
  check('the dearest car is last (its photo is on the Items tab)', cars[cars.length - 1].price === Math.max(...cars.map(m => m.price)));

  const g = E.newGame(T0); g.cash = 400e9;
  const a = Items.buy(g, 'car', '250gto', { engine: 2, equip: 1 }, T0), b = Items.buy(g, 'car', '250gto', {}, T0);
  check('a new car takes the same options', a.price === Math.round(100e9 * 1.75));
  check('and can be bought more than once', b && Items.owned(g, 'car').length === 2);
  check('selling a new car gives back 70%', near(Items.sell(g, b.n), 100e9 * 0.7) && Items.owned(g, 'car').length === 1);
})();
