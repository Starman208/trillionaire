/* =====================================================================
   data/cars.js — 50 MORE CARS FOR THE CAR SHOWROOM (batches 19, 43)
   ---------------------------------------------------------------------
   The first 29 cars are in data.js (items → cats → car). This file adds
   50 more to the same list, so every rule for cars works for these too.
   The order here is only for reading: js/data/vanity.js sorts by price.
   Which filter a car belongs to is in vanity.js too.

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
  { id: 'mc20',       brand: 'Maserati',      name: 'Maserati MC20',           wiki: 'Maserati_MC20',            price: 2.5e6 },
  // Luxury and hypercars
  { id: 'phantom',    brand: 'Rolls-Royce',   name: 'Rolls-Royce Phantom',     wiki: 'Rolls-Royce_Phantom_VIII', price: 15e6 },
  { id: 'nevera',     brand: 'Rimac',         name: 'Rimac Nevera',            wiki: 'Rimac_Nevera',             price: 400e6 },
  { id: 'amgone',     brand: 'Mercedes-Benz', name: 'Mercedes-AMG One',        wiki: 'Mercedes-AMG_One',         price: 1.2e9 },
  { id: 'valkyrie',   brand: 'Aston Martin',  name: 'Aston Martin Valkyrie',   wiki: 'Aston_Martin_Valkyrie',    price: 3e9 },
  { id: 'centodieci', brand: 'Bugatti',       name: 'Bugatti Centodieci',      wiki: 'Bugatti_Centodieci',       price: 12e9 },
  { id: 'boattail',   brand: 'Rolls-Royce',   name: 'Rolls-Royce Boat Tail',   wiki: 'Rolls-Royce_Boat_Tail',    price: 40e9 },
  // Classics
  { id: 'etype',      brand: 'Jaguar',        name: 'Jaguar E-Type',           wiki: 'Jaguar_E-Type',            price: 1e6 },
  { id: '300sl',      brand: 'Mercedes-Benz', name: 'Mercedes 300 SL',         wiki: 'Mercedes-Benz_300_SL',     price: 250e6 },
  { id: 'f40',        brand: 'Ferrari',       name: 'Ferrari F40',             wiki: 'Ferrari_F40',              price: 1.5e9 },
  { id: 'f1',         brand: 'McLaren',       name: 'McLaren F1',              wiki: 'McLaren_F1',               price: 25e9 },
  { id: '250gto',     brand: 'Ferrari',       name: 'Ferrari 250 GTO',         wiki: 'Ferrari_250_GTO',          price: 100e9 },
  /* ---- 30 more in batch 43 ---- */
  // Everyday
  { id: 'fiat500',    brand: 'Fiat',          name: 'Fiat 500',                wiki: 'Fiat_500',                      price: 20_000 },
  { id: 'beetle',     brand: 'Volkswagen',    name: 'VW Beetle',               wiki: 'Volkswagen_Beetle',             price: 30_000 },
  { id: 'hilux',      brand: 'Toyota',        name: 'Toyota Hilux',            wiki: 'Toyota_Hilux',                  price: 45_000 },
  { id: 'civicr',     brand: 'Honda',         name: 'Honda Civic Type R',      wiki: 'Honda_Civic_Type_R',            price: 46_000 },
  { id: 'delorean',   brand: 'DMC',           name: 'DMC DeLorean',            wiki: 'DMC_DeLorean',                  price: 70_000 },
  { id: 'rs6',        brand: 'Audi',          name: 'Audi RS 6',               wiki: 'Audi_RS_6',                     price: 130_000 },
  // Sports and luxury
  { id: 'testarossa', brand: 'Ferrari',       name: 'Ferrari Testarossa',      wiki: 'Ferrari_Testarossa',            price: 1.5e6 },
  { id: 'temerario',  brand: 'Lamborghini',   name: 'Lamborghini Temerario',   wiki: 'Lamborghini_Temerario',         price: 8e6 },
  // Supercars
  { id: 'stratos',    brand: 'Lancia',        name: 'Lancia Stratos',          wiki: 'Lancia_Stratos',                price: 40e6 },
  { id: 'lfa',        brand: 'Lexus',         name: 'Lexus LFA',               wiki: 'Lexus_LFA',                     price: 50e6 },
  { id: 'countach',   brand: 'Lamborghini',   name: 'Lamborghini Countach',    wiki: 'Lamborghini_Countach',          price: 60e6 },
  { id: 'db5',        brand: 'Aston Martin',  name: 'Aston Martin DB5',        wiki: 'Aston_Martin_DB5',              price: 80e6 },
  { id: 'valhalla',   brand: 'Aston Martin',  name: 'Aston Martin Valhalla',   wiki: 'Aston_Martin_Valhalla',         price: 100e6 },
  { id: 'cobra',      brand: 'AC',            name: 'AC Cobra',                wiki: 'AC_Cobra',                      price: 120e6 },
  { id: 'carreragt',  brand: 'Porsche',       name: 'Porsche Carrera GT',      wiki: 'Porsche_Carrera_GT',            price: 150e6 },
  { id: '918',        brand: 'Porsche',       name: 'Porsche 918 Spyder',      wiki: 'Porsche_918_Spyder',            price: 200e6 },
  { id: '959',        brand: 'Porsche',       name: 'Porsche 959',             wiki: 'Porsche_959',                   price: 250e6 },
  { id: 'veyron',     brand: 'Bugatti',       name: 'Bugatti Veyron',          wiki: 'Bugatti_Veyron',                price: 300e6 },
  { id: 'w1',         brand: 'McLaren',       name: 'McLaren W1',              wiki: 'McLaren_W1',                    price: 350e6 },
  { id: 'evija',      brand: 'Lotus',         name: 'Lotus Evija',             wiki: 'Lotus_Evija',                   price: 400e6 },
  { id: 'sp3',        brand: 'Ferrari',       name: 'Ferrari Daytona SP3',     wiki: 'Ferrari_Daytona_SP3',           price: 500e6 },
  { id: 'miura',      brand: 'Lamborghini',   name: 'Lamborghini Miura',       wiki: 'Lamborghini_Miura',             price: 500e6 },
  // Hypercars
  { id: 'utopia',     brand: 'Pagani',        name: 'Pagani Utopia',           wiki: 'Pagani_Utopia',                 price: 1e9 },
  { id: 't50',        brand: 'Gordon Murray', name: 'Gordon Murray T.50',      wiki: 'Gordon_Murray_Automotive_T.50', price: 2e9 },
  { id: 'f80',        brand: 'Ferrari',       name: 'Ferrari F80',             wiki: 'Ferrari_F80',                   price: 4e9 },
  { id: 'laferrari',  brand: 'Ferrari',       name: 'LaFerrari',               wiki: 'LaFerrari',                     price: 4e9 },
  { id: 'tourbillon', brand: 'Bugatti',       name: 'Bugatti Tourbillon',      wiki: 'Bugatti_Tourbillon',            price: 5e9 },
  // Legends
  { id: 'gt40',       brand: 'Ford',          name: 'Ford GT40',               wiki: 'Ford_GT40',                     price: 10e9 },
  { id: 'royale',     brand: 'Bugatti',       name: 'Bugatti Royale',          wiki: 'Bugatti_Royale',                price: 75e9 },
  { id: '300slr',     brand: 'Mercedes-Benz', name: 'Mercedes-Benz 300 SLR',   wiki: 'Mercedes-Benz_300_SLR',         price: 250e9 },
);
