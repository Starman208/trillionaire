/* =====================================================================
   data/legacy.js — NUMBERS FOR "YOUR LEGACY" (batch 25)
   Headquarters (rules: js/hq.js) and Charitable foundation (js/giving.js).
   ===================================================================== */
GameData.hq = {
  price: 250e6,
  moveCost: 0.1,                                 // moving costs 10% of what you've put in
  cities: [
    { id: 'newyork',   name: 'New York',  wiki: 'New_York_City' },
    { id: 'london',    name: 'London',    wiki: 'London' },
    { id: 'dubai',     name: 'Dubai',     wiki: 'Downtown_Dubai' },
    { id: 'mumbai',    name: 'Mumbai',    wiki: 'Mumbai' },
    { id: 'singapore', name: 'Singapore', wiki: 'Marina_Bay,_Singapore' },   // Singapore's own article shows its flag
    { id: 'tokyo',     name: 'Tokyo',     wiki: 'Tokyo' },
  ],
  // step = what one level does (tax smaller, timers shorter, offers bigger)
  depts: [
    { id: 'legal',    name: 'Legal',        icon: 'shield', step: 0.02, text: 'tax bills are', word: 'smaller' },
    { id: 'research', name: 'Research',     icon: 'atom',   step: 0.03, text: 'new timers are', word: 'shorter' },
    { id: 'press',    name: 'Press office', icon: 'phone',  step: 0.1,  text: 'phone call offers are', word: 'bigger' },
  ],
  levels: [                                      // the same for every department
    { price: 500e6, hours: 4 },
    { price: 3e9,   hours: 8 },
    { price: 18e9,  hours: 12 },
    { price: 100e9, hours: 24 },
    { price: 600e9, hours: 48 },
  ],
  lobby: { price: 1e9, places: 3 },
  block: { price: 1e9, growth: 2, metres: 40, storeys: 10 },
  // Real things to grow past, in metres.
  heights: [
    { name: 'Statue of Liberty', m: 93 }, { name: 'Great Pyramid', m: 139 }, { name: 'Eiffel Tower', m: 330 },
    { name: 'Empire State Building', m: 443 }, { name: 'Taipei 101', m: 508 }, { name: 'Shanghai Tower', m: 632 },
    { name: 'Burj Khalifa', m: 828 }, { name: 'Mount Everest', m: 8849 },
  ],
};
GameData.giving = {
  opensAt: 1e9,                                  // net worth
  unit: 1e6,                                     // you give whole millions
  projects: [                                    // the same five steps for every cause
    { cost: 10e6,  lives: 20e3 },
    { cost: 200e6, lives: 400e3 },
    { cost: 4e9,   lives: 8e6 },
    { cost: 60e9,  lives: 100e6 },
    { cost: 1e12,  lives: 400e6 },
  ],
  perLife: 5000,                                 // once everything is done
  people: 8.2e9,                                 // on Earth
  // names: the five projects. letters: [who writes, what they say].
  causes: [
    { id: 'water', name: 'Clean water', icon: 'droplet', color: '#3b9fe0',
      names: ['Village wells', 'Pumps for a province', 'A river made clean', 'Water for a whole country', 'Safe water everywhere'],
      letters: [
        ['Amina, 9', 'I used to walk two hours for water. Now the well is next to my school, and I am never late.'],
        ['A village elder', 'The pumps have not stopped once. The children look stronger already.'],
        ['A fisherman', 'My grandfather told me there were fish in this river. Today I caught one.'],
        ['A health minister', 'The ward for water diseases closed this week. There was nobody left in it.'],
        ['The world water council', 'Tonight, for the first time in history, everyone can turn on a tap and drink.'],
      ] },
    { id: 'schools', name: 'Schools', icon: 'pencil', color: '#d9a23a',
      names: ['Books and desks', 'A hundred new schools', 'Teachers for a region', 'School for every child in 20 countries', 'A classroom for everyone'],
      letters: [
        ['Class 3B', 'Thank you for the desks! We wrote our names under them. That is a secret.'],
        ['A head teacher', 'We opened with 40 pupils. By Friday there were 300.'],
        ['A new teacher', 'I learned to read at 15. This morning I taught my first lesson.'],
        ['An education minister', 'A whole generation can now read this letter. That is your work.'],
        ['A student in her last year', 'No child I know has ever missed school for money. They find it strange that we once did.'],
      ] },
    { id: 'hospitals', name: 'Hospitals', icon: 'hospital', color: '#e07a7a',
      names: ['A travelling clinic', 'Ten rural hospitals', 'Ambulances for a region', 'Surgery for 30 countries', 'A doctor for everyone'],
      letters: [
        ['A nurse', 'The bus broke down once. The whole village pushed it to the next patient.'],
        ['A young father', 'The hospital is ten minutes away now. My daughter was born there on Tuesday.'],
        ['An ambulance driver', 'We used to arrive too late. Now we arrive.'],
        ['A surgeon', 'I trained for this for twenty years. You gave me a room to do it in.'],
        ['The world health council', 'Nobody on Earth is more than an hour from a doctor. We checked twice.'],
      ] },
    { id: 'vaccines', name: 'Vaccines', icon: 'shield', color: '#4fbf9f',
      names: ['Fridges for vaccines', 'A measles campaign', 'A vaccine for malaria', 'The end of polio', 'A vaccine for the next pandemic'],
      letters: [
        ['A pharmacist', 'It is 41 degrees outside and 4 degrees inside. Every dose is safe.'],
        ['A school doctor', 'Not one case this winter. The waiting room has cobwebs.'],
        ['A researcher', 'We failed 211 times. Number 212 works.'],
        ['A polio survivor', 'I am one of the last who had it. I am so glad to be one of the last.'],
        ['A team of 900 scientists', 'If the next one comes, we are ready in days. Sleep well.'],
      ] },
  ],
};
