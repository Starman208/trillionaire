/* =====================================================================
   data/orders.js — BIG ORDERS (batch 33). Rules: js/orders.js.
   All customers are made up. {co} becomes the names of the companies.
   needs: which kinds of company must work together. No needs = any 2 or
   3 of your companies will do, so there is always an order that fits.
   ===================================================================== */
GameData.orders = {
  minCompanies: 3,   // nobody orders before you own this many
  firstHours: 1,     // the first one comes this long after that
  every: [48, 54],   // hours from one order to the next
  waitHours: 48,     // how long you have to send every company
  workHours: 6,      // a company you send works on it this long…
  slow: 0.25,        // …and earns this much less meanwhile
  payHours: 4,       // pay = this many hours of your whole empire's income
  atLeast: 2,        // …and always this many times what the work costs
  anyChance: 0.2,    // how often it's one of the orders without needs
  stories: [
    { id: 'cafes',    icon: 'utensils',    who: 'Bellamy Coffee',        title: 'Open 40 cafés',             needs: ['restaurant', 'farm', 'shipping'], text: 'We want 40 cafés open by the weekend. Can {co} do it together?' },
    { id: 'stadium',  icon: 'crane',       who: 'Port Alder City Council', title: 'Build a stadium',         needs: ['construction', 'power', 'factory'], text: 'The big final is coming and we have no stadium. We need {co}.' },
    { id: 'terminal', icon: 'plane',       who: 'Larkmoor Airport',      title: 'Fill a new terminal',       needs: ['shop', 'airline', 'taxi'],        text: 'Our new terminal is beautiful and completely empty. Bring us {co}.' },
    { id: 'parade',   icon: 'ferris',      who: 'The Lantern Festival',  title: 'Run a city festival',       needs: ['themepark', 'taxi', 'shop'],      text: 'Half a million visitors, one weekend. We are counting on {co}.' },
    { id: 'wing',     icon: 'hospital',    who: 'Saint Orla Trust',      title: 'Add a hospital wing',       needs: ['construction', 'hospital'],       text: 'A new wing with 200 beds. {co} would be the perfect team.' },
    { id: 'fleetcar', icon: 'car',         who: 'Marlowe Consulting',    title: 'Supply 500 company cars',   needs: ['dealership', 'insurance'],        text: 'Every consultant gets a car, fully insured. Can {co} sort it out?' },
    { id: 'city',     icon: 'wifi',        who: 'Newhaven Bay',          title: 'Connect a smart city',      needs: ['telecom', 'it', 'power'],         text: 'Even our lamp posts should be online. We would like {co}.' },
    { id: 'bankapp',  icon: 'bank',        who: 'Copperfield Savings',   title: 'Launch a banking app',      needs: ['bank', 'it'],                     text: 'Our customers still queue at a counter. Please send {co}.' },
    { id: 'premiere', icon: 'tv',          who: 'Halcyon Pictures',      title: 'Host a film premiere',      needs: ['tvnet', 'taxi'],                  text: 'Red carpet, live on TV, stars arriving all evening. {co}, please!' },
    { id: 'holiday',  icon: 'sun',         who: 'Sunnyside Clubs',       title: 'Send 9,000 on holiday',     needs: ['airline', 'themepark', 'insurance'], text: 'Nine thousand members, one dream holiday. We need {co}.' },
    { id: 'newtown',  icon: 'train',       who: 'Everfield New Town',    title: 'Put a town on the map',     needs: ['railway', 'construction', 'mining'], text: 'We have a field and big plans. {co} can do the rest.' },
    { id: 'phone',    icon: 'chip',        who: 'Pebble Phones',         title: 'Launch a new phone',        needs: ['chips', 'telecom', 'shop'],       text: 'One million phones on launch day. Only {co} can manage that.' },
    { id: 'fuel',     icon: 'droplet',     who: 'Isle of Corran',        title: 'Fuel an island',            needs: ['oil', 'shipping'],                text: 'Winter is coming and our tanks are low. Can {co} help?' },
    { id: 'vaccine',  icon: 'pill',        who: 'Global Care Alliance',  title: 'Deliver a vaccine',         needs: ['pharma', 'airline'],              text: 'Thirty countries are waiting. We trust {co} with this.' },
    { id: 'uniform',  icon: 'shirt',       who: 'Grand Meridian Hotels', title: 'Dress 80,000 staff',        needs: ['clothing', 'shipping'],           text: 'New uniforms in every hotel, on the same day. Over to {co}.' },
    { id: 'pantry',   icon: 'basket',      who: 'Hearth & Home Markets', title: 'Stock 900 supermarkets',    needs: ['foodgiant', 'shipping'],          text: 'Our shelves are bare. Can {co} fill them?' },
    { id: 'helpers',  icon: 'robot',       who: 'Golden Years Homes',    title: 'Bring in robot helpers',    needs: ['robots', 'hospital'],             text: 'Our residents would love a helping hand. We need {co}.' },
    { id: 'parcels',  icon: 'box',         who: 'Tinsel & Co',           title: 'Deliver a million gifts',   needs: ['delivery', 'shop'],               text: 'A million presents, all in time. {co}, are you ready?' },
    { id: 'rides',    icon: 'taxi',        who: 'Westmarch Region',      title: 'Replace every old bus',     needs: ['ridehail', 'carmaker'],           text: 'Our buses are older than our drivers. {co} should take over.' },
    { id: 'tickets',  icon: 'receipt',     who: 'Encore Tickets',        title: 'Sell out a world tour',     needs: ['payments', 'tvnet'],              text: 'Last time our website fell over. This time we want {co}.' },
    { id: 'orbit',    icon: 'rocket',      who: 'Skylark Networks',      title: 'Launch 60 satellites',      needs: ['space', 'telecom'],               text: 'Internet from space, everywhere. It takes {co}.' },
    { id: 'series',   icon: 'film',        who: 'Nightowl Streaming',    title: 'Make a hit series',         needs: ['mediagroup', 'it'],               text: 'Ten episodes everyone will talk about. We want {co}.' },
    { id: 'helpdesk', icon: 'brain',       who: 'Ministry of Forms',     title: 'Answer 4 million letters',  needs: ['ailab', 'it'],                    text: 'We are a little behind on our mail. Can {co} catch up for us?' },
    { id: 'wedding',  icon: 'palm',        who: 'The Royal House of Ardenne', title: 'Host a royal wedding', needs: ['resort', 'airline'],              text: 'Two thousand guests, one island. Naturally we thought of {co}.' },
    // These fit any companies.
    { id: 'expo',     icon: 'globe',       who: 'World Expo',            title: 'Fill a pavilion',           text: 'We want the best of business under one roof: {co}.' },
    { id: 'record',   icon: 'trophy',      who: 'The Record Book',       title: 'Break a world record',      text: 'The largest team effort ever filmed. We picked {co}.' },
    { id: 'island',   icon: 'tower',       who: 'A Mysterious Billionaire', title: 'Set up a private island', text: 'Don\'t ask questions. Just send {co}.' },
    { id: 'jubilee',  icon: 'crown',       who: 'Kingdom of Vellmark',   title: 'Prepare a jubilee',         text: 'Fifty years on the throne deserves a party. We need {co}.' },
  ],
};
