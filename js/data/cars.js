/* =====================================================================
   data/cars.js — 20 MORE CARS FOR THE CAR SHOWROOM (batch 19)
   ---------------------------------------------------------------------
   The first 29 cars are in data.js (items → cats → car). This file adds
   20 more to the same list, so every rule for cars works for these too.
   The shop sorts by price, so the order here is only for reading, but
   keep the most expensive car last: its photo is shown on the Items tab.

     id     never change or reuse one: saved games remember cars by it
     wiki   the Wikipedia article whose lead photo is shown
   ===================================================================== */

GameData.items.cats.find(c => c.id === 'car').list.push(
  // First cars
  { id: 'mini',       brand: 'Mini',          name: 'Mini Cooper',             wiki: 'Mini_Hatch',               price: 30_000 },
  { id: 'mx5',        brand: 'Mazda',         name: 'Mazda MX-5',              wiki: 'Mazda_MX-5',               price: 32_000 },
  { id: 'golf',       brand: 'Volkswagen',    name: 'VW Golf',                 wiki: 'Volkswagen_Golf',          price: 35_000 },
  { id: 'mustang',    brand: 'Ford',          name: 'Ford Mustang',            wiki: 'Ford_Mustang',             price: 45_000 },
  // Sports cars
  { id: 'corvette',   brand: 'Chevrolet',     name: 'Chevrolet Corvette',      wiki: 'Chevrolet_Corvette',       price: 75_000 },
  { id: 'lexuslc',    brand: 'Lexus',         name: 'Lexus LC',                wiki: 'Lexus_LC',                 price: 100_000 },
  { id: 'gtr',        brand: 'Nissan',        name: 'Nissan GT-R',             wiki: 'Nissan_GT-R',              price: 120_000 },
  { id: 'r8',         brand: 'Audi',          name: 'Audi R8',                 wiki: 'Audi_R8',                  price: 160_000 },
  { id: 'mc20',       brand: 'Maserati',      name: 'Maserati MC20',           wiki: 'Maserati_MC20',            price: 240_000 },
  // Luxury and hypercars
  { id: 'phantom',    brand: 'Rolls-Royce',   name: 'Rolls-Royce Phantom',     wiki: 'Rolls-Royce_Phantom_VIII', price: 500_000 },
  { id: 'nevera',     brand: 'Rimac',         name: 'Rimac Nevera',            wiki: 'Rimac_Nevera',             price: 2.2e6 },
  { id: 'amgone',     brand: 'Mercedes-Benz', name: 'Mercedes-AMG One',        wiki: 'Mercedes-AMG_One',         price: 2.7e6 },
  { id: 'valkyrie',   brand: 'Aston Martin',  name: 'Aston Martin Valkyrie',   wiki: 'Aston_Martin_Valkyrie',    price: 3.5e6 },
  { id: 'centodieci', brand: 'Bugatti',       name: 'Bugatti Centodieci',      wiki: 'Bugatti_Centodieci',       price: 9e6 },
  { id: 'boattail',   brand: 'Rolls-Royce',   name: 'Rolls-Royce Boat Tail',   wiki: 'Rolls-Royce_Boat_Tail',    price: 28e6 },
  // Classics
  { id: 'etype',      brand: 'Jaguar',        name: 'Jaguar E-Type',           wiki: 'Jaguar_E-Type',            price: 200_000 },
  { id: '300sl',      brand: 'Mercedes-Benz', name: 'Mercedes 300 SL',         wiki: 'Mercedes-Benz_300_SL',     price: 1.8e6 },
  { id: 'f40',        brand: 'Ferrari',       name: 'Ferrari F40',             wiki: 'Ferrari_F40',              price: 3e6 },
  { id: 'f1',         brand: 'McLaren',       name: 'McLaren F1',              wiki: 'McLaren_F1',               price: 20e6 },
  { id: '250gto',     brand: 'Ferrari',       name: 'Ferrari 250 GTO',         wiki: 'Ferrari_250_GTO',          price: 50e6 },
);
