/* =====================================================================
   data/vanity.js — MORE THINGS TO SHOW OFF (batch 43)
   ---------------------------------------------------------------------
   Adds aircraft, yachts and homes to the shops in data.js, opens the
   watch shop, and says which filter button shows which items.
   (The new cars are in cars.js, next to the older ones.)

     id      never change or reuse one: saved games remember items by it
     wiki    the Wikipedia article whose lead photo is shown
     once    there is only one of these in the world: once you own it, you
             can't buy a second (after selling it, you can again)
     whole   show the whole photo instead of filling the box (for tall
             photos; paintings and watches always do)
   ===================================================================== */

(() => {
  const I = GameData.items, cat = id => I.cats.find(c => c.id === id);

  cat('plane').list.push(
    { id: 'icona5',     name: 'Icon A5',                wiki: 'Icon_A5',                                price: 400_000 },
    { id: 'cessna172',  name: 'Cessna 172 Skyhawk',     wiki: 'Cessna_172',                             price: 450_000 },
    { id: 'extra300',   name: 'Extra EA-300',           wiki: 'Extra_EA-300',                           price: 500_000 },
    { id: 'r44',        name: 'Robinson R44',           wiki: 'Robinson_R44',                           price: 600_000 },
    { id: 'pc12',       name: 'Pilatus PC-12',          wiki: 'Pilatus_PC-12',                          price: 6e6 },
    { id: 'twinotter',  name: 'DHC-6 Twin Otter',       wiki: 'De_Havilland_Canada_DHC-6_Twin_Otter',   price: 8e6 },
    { id: 'pc24',       name: 'Pilatus PC-24',          wiki: 'Pilatus_PC-24',                          price: 13e6 },
    { id: 'h160',       name: 'Airbus H160',            wiki: 'Airbus_Helicopters_H160',                price: 20e6 },
    { id: 'p51',        name: 'P-51 Mustang',           wiki: 'North_American_P-51_Mustang',            price: 40e6 },
    { id: 'spitfire',   name: 'Supermarine Spitfire',   wiki: 'Supermarine_Spitfire',                   price: 50e6 },
    { id: 'lineage',    name: 'Embraer Lineage 1000',   wiki: 'Embraer_Lineage_1000',                   price: 500e6 },
    { id: 'b787',       name: 'Boeing 787 Dreamliner',  wiki: 'Boeing_787_Dreamliner',                  price: 20e9 },
    { id: 'b747',       name: 'Boeing 747-8',           wiki: 'Boeing_747-8',                           price: 50e9 },
    { id: 'a380',       name: 'Airbus A380',            wiki: 'Airbus_A380',                            price: 100e9 },
    { id: 'concorde',   name: 'Concorde',               wiki: 'Concorde',                               price: 300e9 },
  );

  // From Christina O on, and Endeavour: real ships, so only one of each.
  cat('yacht').list.push(
    { id: 'hobie',       name: 'Hobie Cat',       wiki: 'Hobie_Cat',                price: 15_000, whole: true },
    { id: 'endeavour',   name: 'Endeavour',       wiki: 'Endeavour_(yacht)',        price: 250e6, whole: true, once: true },
    { id: 'christina',   name: 'Christina O',     wiki: 'Christina_O',              price: 2e9, once: true },
    { id: 'seacloud',    name: 'Sea Cloud',       wiki: 'Sea_Cloud',                price: 3e9, once: true },
    { id: 'ladymoura',   name: 'Lady Moura',      wiki: 'Lady_Moura',               price: 4e9, once: true },
    { id: 'venusyacht',  name: 'Venus',           wiki: 'Venus_(yacht)',            price: 7e9, once: true },
    { id: 'maltese',     name: 'Maltese Falcon',  wiki: 'Maltese_Falcon_(yacht)',   price: 10e9, once: true },
    { id: 'blackpearl',  name: 'Black Pearl',     wiki: 'Black_Pearl_(yacht)',      price: 15e9, once: true },
    { id: 'risingsun',   name: 'Rising Sun',      wiki: 'Rising_Sun_(yacht)',       price: 30e9, once: true },
    { id: 'octopus',     name: 'Octopus',         wiki: 'Octopus_(yacht)',          price: 40e9, once: true },
    { id: 'koru',        name: 'Koru',            wiki: 'Koru_(yacht)',             price: 70e9, once: true },
    { id: 'alsaid',      name: 'Al Said',         wiki: 'Al_Said_(yacht)',          price: 120e9, once: true },
    { id: 'azzam',       name: 'Azzam',           wiki: 'Azzam_(2013_yacht)',       price: 200e9, once: true },
    { id: 'eclipse',     name: 'Eclipse',         wiki: 'Eclipse_(yacht)',          price: 500e9, once: true },
  );

  cat('home').list.push(
    { id: 'goa',            name: 'Beach villa in Goa',                wiki: 'Goa',                                price: 1e6 },
    { id: 'ubud',           name: 'Villa in Ubud, Bali',               wiki: 'Ubud_Palace',                        price: 1.5e6 },
    { id: 'hallstatt',      name: 'Lake house in Hallstatt',           wiki: 'Hallstatt',                          price: 2e6 },
    { id: 'alibag',         name: 'Beach house in Alibag',             wiki: 'Alibag',                             price: 3e6 },
    { id: 'santorini',      name: 'Cave house in Santorini',           wiki: 'Oia,_Greece',                        price: 5e6 },
    { id: 'udaipur',        name: 'Lakeside haveli in Udaipur',        wiki: 'Udaipur',                            price: 7e6 },
    { id: 'venice',         name: 'Palazzo in Venice',                 wiki: 'Venice',                             price: 150e6 },
    { id: 'aspen',          name: 'Ski lodge in Aspen',                wiki: 'Aspen,_Colorado',                    price: 300e6 },
    { id: 'portofino',      name: 'Harbour villa in Portofino',        wiki: 'Portofino',                          price: 400e6 },
    { id: 'sttropez',       name: 'Villa in Saint-Tropez',             wiki: 'Saint-Tropez',                       price: 1e9 },
    { id: 'hamptons',       name: 'Estate in the Hamptons',            wiki: 'East_Hampton_(village),_New_York',   price: 1.5e9 },
    { id: 'eilean',         name: 'Eilean Donan Castle',               wiki: 'Eilean_Donan',                       price: 3e9, once: true },
    { id: 'hydepark',       name: 'Flat in One Hyde Park, London',     wiki: 'One_Hyde_Park',                      price: 5e9 },
    { id: 'cptower',        name: 'Penthouse in Central Park Tower',   wiki: 'Central_Park_Tower',                 price: 7e9 },
    { id: 'balbianello',    name: 'Villa del Balbianello, Lake Como',  wiki: 'Villa_del_Balbianello',              price: 10e9, once: true },
    { id: 'highclere',      name: 'Highclere Castle',                  wiki: 'Highclere_Castle',                   price: 30e9, once: true },
    { id: 'biltmore',       name: 'Biltmore Estate',                   wiki: 'Biltmore_Estate',                    price: 40e9, once: true },
    { id: 'chenonceau',     name: 'Château de Chenonceau',             wiki: 'Château_de_Chenonceau',              price: 80e9, once: true },
    { id: 'umaid',          name: 'Umaid Bhawan Palace, Jodhpur',      wiki: 'Umaid_Bhawan_Palace',                price: 120e9, once: true },
    { id: 'lakshmi',        name: 'Lakshmi Vilas Palace, Vadodara',    wiki: 'Lakshmi_Vilas_Palace,_Vadodara',     price: 200e9, once: true },
    { id: 'neuschwanstein', name: 'Neuschwanstein Castle',             wiki: 'Neuschwanstein_Castle',              price: 500e9, once: true },
    { id: 'chambord',       name: 'Château de Chambord',               wiki: 'Château_de_Chambord',                price: 1000e9, once: true },
  );

  // Watches: no options, so the shop shows the price straight away (like
  // paintings), but you can own as many of the same one as you like.
  I.cats.push({ id: 'watch', name: 'Watches', shop: 'Watch shop', place: 'Watch box', icon: 'watch', color: '#e07a5f', quiet: true, whole: true,
    options: [],
    list: [
      { id: 'f91w',         name: 'Casio F-91W',               by: 'Digital watch',                wiki: 'Casio_F-91W',                price: 25 },
      { id: 'tank',         name: 'Cartier Tank',              by: 'Dress watch',                  wiki: 'Cartier_Tank',               price: 4_000 },
      { id: 'speedmaster',  name: 'Omega Speedmaster',         by: 'The watch worn on the Moon',   wiki: 'Omega_Speedmaster',          price: 10_000 },
      { id: 'navitimer',    name: 'Breitling Navitimer',       by: "Pilot's watch",                wiki: 'Breitling_Navitimer',        price: 25_000 },
      { id: 'submariner',   name: 'Rolex Submariner',          by: "Diver's watch",                wiki: 'Rolex_Submariner',           price: 50_000 },
      { id: 'monacowatch',  name: 'TAG Heuer Monaco',          by: 'Square racing watch',          wiki: 'TAG_Heuer_Monaco',           price: 100_000 },
      { id: 'gmt',          name: 'Rolex GMT-Master II',       by: "Traveller's watch",            wiki: 'Rolex_GMT-Master_II',        price: 500_000 },
      { id: 'daydate',      name: 'Rolex Day-Date',            by: 'Gold dress watch',             wiki: 'Rolex_Day-Date',             price: 2e6 },
      { id: 'daytona',      name: 'Rolex Cosmograph Daytona',  by: 'Racing watch',                 wiki: 'Rolex_Cosmograph_Daytona',   price: 10e6 },
      { id: 'royaloak',     name: 'Audemars Piguet Royal Oak', by: 'Luxury sports watch',          wiki: 'Audemars_Piguet_Royal_Oak',  price: 100e6 },
      { id: 'nautilus',     name: 'Patek Philippe Nautilus',   by: 'Luxury sports watch',          wiki: 'Patek_Philippe_Nautilus',    price: 1e9 },
    ] });

  // What a shop calls its things ("79 models"). The rest say "models".
  cat('home').word = 'homes'; cat('art').word = 'paintings'; cat('watch').word = 'watches';

  /* Filter buttons: [name, ids]. Every item is in one group. "Classics" and
     "Famous ships" are extra buttons (extra: true): their items are also in
     another group. */
  const groups = {
    car: [
      ['Everyday', 'fiat500 mini beetle mx5 golf mustang hilux civicr supra delorean corvette models x7 lc cayenne lexuslc cyber taycan m8 rr gtr m5 911 rs6 amggt r8 gclass'],
      ['Sports and luxury', 'etype testarossa contgt urus mc20 huracan db12 720s 296 temerario cullinan purosangue spectre phantom sf90 revuelto'],
      ['Supercars', 'stratos lfa countach db5 valhalla cobra carreragt p1 918 300sl 959 veyron w1 nevera evija sp3 miura'],
      ['Hypercars', 'utopia amgone jesko f40 t50 huayra chiron valkyrie f80 laferrari tourbillon divo'],
      ['Legends', 'gt40 centodieci f1 boattail royale 250gto 300slr'],
      ['Classics', 'fiat500 beetle delorean etype testarossa stratos countach db5 cobra 300sl 959 miura f40 gt40 royale 250gto 300slr', true],
    ],
    plane: [
      ['Helicopters', 'r44 bell505 s76 aw139 h160'],
      ['Propeller planes', 'icona5 cessna172 extra300 pc12 twinotter p51 spitfire'],
      ['Private jets', 'sf50 hondajet phenom pc24 ch300 longitude falcon lineage g650 g7500'],
      ['Airliners', 'bbj acj b787 b747 a380 concorde'],
    ],
    yacht: [
      ['Sailing', 'hobie cruiser racer endeavour wally huisman seacloud superyacht maltese blackpearl koru'],
      ['Motor yachts', 'princess azimut christina ladymoura venusyacht giga risingsun octopus alsaid azzam eclipse'],
      ['Famous ships', 'endeavour christina seacloud ladymoura venusyacht maltese blackpearl risingsun octopus koru alsaid azzam eclipse', true],
    ],
    home: [
      ['City', 'mumbai soho udaipur kyoto venice mayfair monaco hydepark cptower belair'],
      ['By the sea', 'goa alibag santorini malibu portofino amalfi sttropez hamptons palm borabora'],
      ['Country and mountains', 'cotswolds ubud hallstatt gstaad jackson aspen'],
      ['Castles and palaces', 'eilean loire balbianello highclere biltmore chenonceau umaid lakshmi neuschwanstein chambord'],
    ],
    art: [
      ['Before 1800', 'swing arnolfini milkmaid pearl venus nightwatch monalisa'],
      ['1800 to 1870', 'hokusai gleaners haywain wanderer temeraire liberty'],
      ['Impressionists', 'parasol haystacks lilies moulin impression'],
      ['Van Gogh', 'alyscamps bedroom irises crows cafe sunflowers starry'],
      ['Modern', 'scream gauguin cards jatte kiss'],
    ],
    watch: [
      ['Everyday', 'f91w tank speedmaster navitimer'],
      ['Luxury', 'submariner monacowatch gmt daydate'],
      ['Collector', 'daytona royaloak nautilus'],
    ],
  };
  for (const c of I.cats) {
    c.groups = groups[c.id].map(([name, ids, extra]) => ({ name, ids: ids.split(' '), extra: !!extra }));
    // Cheapest first: the shops show this order, and the Items tab shows the
    // photo of the last (dearest) one.
    c.list.sort((a, b) => a.price - b.price);
  }
})();
