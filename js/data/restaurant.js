/* =====================================================================
   data/restaurant.js — NUMBERS FOR THE RESTAURANT CHAIN (batch 29)
   Rules: js/biz/restaurant.js.
   ===================================================================== */
GameData.restaurant = {
  price: 110e3,                 // the first branch is included
  menuSize: 6,
  bill: 40,                     // what every guest pays, whatever they eat
  kitchen: 7.5,                   // minutes of cooking a kitchen has per possible guest
  taste: 20,                    // every day a dish moves up to 20 points up or down
  trend: 10,                    // from this many points we call it "in" or "out"
  todoAt: 0.85,                 // remind you when the menu earns less than 85% of the best one
  // cost = ingredients ($), mins = cooking time, pop = usual popularity (out of 100)
  dishes: [
    { id: 'fries',     name: 'Fries',          cost: 5,  mins: 3,  pop: 58 },
    { id: 'burger',    name: 'Burger',         cost: 12, mins: 7,  pop: 84 },
    { id: 'pizza',     name: 'Pizza',          cost: 10, mins: 9,  pop: 88 },
    { id: 'pasta',     name: 'Pasta',          cost: 8,  mins: 8,  pop: 76 },
    { id: 'salad',     name: 'Salad',          cost: 5,  mins: 3,  pop: 54 },
    { id: 'soup',      name: 'Soup',           cost: 4,  mins: 4,  pop: 52 },
    { id: 'tacos',     name: 'Tacos',          cost: 13, mins: 5,  pop: 74 },
    { id: 'sushi',     name: 'Sushi',          cost: 15, mins: 10, pop: 92 },
    { id: 'steak',     name: 'Steak',          cost: 18, mins: 11, pop: 95 },
    { id: 'curry',     name: 'Curry',          cost: 10, mins: 11, pop: 82 },
    { id: 'chicken',   name: 'Fried chicken',  cost: 13, mins: 8,  pop: 85 },
    { id: 'fish',      name: 'Fish and chips', cost: 12, mins: 7,  pop: 74 },
    { id: 'noodles',   name: 'Noodles',        cost: 9,  mins: 6,  pop: 72 },
    { id: 'dumplings', name: 'Dumplings',      cost: 11, mins: 10, pop: 80 },
    { id: 'pancakes',  name: 'Pancakes',       cost: 6,  mins: 5,  pop: 60 },
    { id: 'icecream',  name: 'Ice cream',      cost: 8,  mins: 2,  pop: 60 },
    { id: 'cake',      name: 'Cheesecake',     cost: 10, mins: 2,  pop: 62 },
    { id: 'lobster',   name: 'Lobster',        cost: 20, mins: 12, pop: 98 },
  ],
  firstMenu: ['fries', 'burger', 'pasta', 'salad', 'soup', 'pancakes'],
  // Branches open in this order. guests = how many could come every hour.
  branches: [
    { name: 'Corner street',    guests: 900 },
    { name: 'Market square',    guests: 1100, price: 140e3, hours: 1 },
    { name: 'Train station',    guests: 1300, price: 190e3, hours: 2 },
    { name: 'University',       guests: 1550, price: 260e3, hours: 3 },
    { name: 'Office district',  guests: 1900, price: 350e3, hours: 4 },
    { name: 'Old harbour',      guests: 2250, price: 480e3, hours: 6 },
    { name: 'Shopping mall',    guests: 2700, price: 650e3, hours: 6 },
    { name: 'Theatre street',   guests: 3250, price: 870e3, hours: 8 },
    { name: 'Beach front',      guests: 3900, price: 1.15e6, hours: 8 },
    { name: 'Football stadium', guests: 4700, price: 1.5e6, hours: 10 },
    { name: 'City centre',      guests: 5600, price: 2e6,   hours: 10 },
    { name: 'Airport',          guests: 6750, price: 2.6e6, hours: 12 },
  ],
};
