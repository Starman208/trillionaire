/* =====================================================================
   data/megastore.js — NUMBERS FOR THE ONLINE MEGASTORE (batch 42)
   Rules: js/biz/megastore.js.
     perHr   what a department sells by itself
     makers  own one of these companies and it sells 20% more
             (Fashion and Groceries come from the companies you merged)
   ===================================================================== */
GameData.megastore = {
  startWith: ['fashion', 'groceries'],
  ownBonus: 0.2,
  depts: [                                       // cheapest first
    { id: 'fashion',   name: 'Fashion',         icon: 'shirt',  price: 0,      hours: 0,  perHr: 200e6,  makers: [] },
    { id: 'groceries', name: 'Groceries',       icon: 'basket', price: 0,      hours: 0,  perHr: 400e6,  makers: [] },
    { id: 'home',      name: 'Home & garden',   icon: 'sofa',   price: 3.5e9,  hours: 4,  perHr: 250e6,  makers: ['factory', 'construction'] },
    { id: 'fresh',     name: 'Fresh food',      icon: 'leaf',   price: 7e9,    hours: 5,  perHr: 410e6,  makers: ['farm', 'restaurant'] },
    { id: 'health',    name: 'Health',          icon: 'pill',   price: 14e9,   hours: 7,  perHr: 660e6,  makers: ['hospital', 'pharma'] },
    { id: 'jewels',    name: 'Jewellery',       icon: 'gem',    price: 28e9,   hours: 9,  perHr: 1.1e9,  makers: ['mining'] },
    { id: 'films',     name: 'Films & music',   icon: 'film',   price: 56e9,   hours: 11, perHr: 1.8e9,  makers: ['tvnet', 'mediagroup'] },
    { id: 'phones',    name: 'Phones',          icon: 'phone',  price: 110e9,  hours: 14, perHr: 2.9e9,  makers: ['telecom'] },
    { id: 'computers', name: 'Computers',       icon: 'laptop', price: 225e9,  hours: 18, perHr: 4.7e9,  makers: ['chips', 'ailab'] },
    { id: 'trips',     name: 'Trips',           icon: 'plane',  price: 450e9,  hours: 24, perHr: 7.7e9,  makers: ['airline', 'resort'] },
  ],
  // The front page
  pageHours: 8,                                  // then the next one starts
  spots: [[7, 3], [4, 2], [0, 1]],               // from 7 departments 3 spots, from 4: 2, else 1
  ahead: 2,                                      // pages you can plan besides the one on now
  fillHours: 24,                                 // an empty wish list is full after this long
  wish: 2,                                       // a full list sells this much EXTRA (so 3 times in all)
  mood: { hot: 1.6, normal: 1, quiet: 0.5 },     // × what a wish list sells
  hot: 2, quiet: 3,                              // how many departments, for every page
  managerFrom: 1 / 3,                            // halfway through a page, a manager only uses lists this full
  todoAt: 0.1,                                   // remind you when a better page would sell 10% more
  todoHours: 4,                                  // with less time left than this, it's about the next page
};
