/* tools/balance.js — prints each business's price, income and payback time
   (how many hours of income it takes to earn back what you put in).
   Run: /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/balance.js */
['js/data.js','js/data/managers.js','js/data/themepark.js','js/data/hospital.js','js/data/tvnet.js','js/data/telecom.js','js/data/pharma.js','js/data/mediagroup.js', 'js/data/resort.js', 'js/data/megastore.js', 'js/data/robotaxi.js','js/data/takeovers.js', 'js/data/launches.js', 'js/data/restaurant.js', 'js/data/insurance.js', 'js/data/payments.js', 'js/data/railway.js', 'js/data/delivery.js', 'js/data/robots.js', 'js/data/paths.js', 'js/data/expansion.js', 'js/data/execs.js', 'js/data/suppliers.js','js/economy.js','js/biz/leveled.js','js/biz/fleet.js','js/biz/construction.js','js/biz/dealership.js','js/biz/it.js','js/biz/bank.js','js/biz/oil.js','js/biz/airline.js','js/biz/clothing.js','js/biz/programme.js','js/biz/launches.js','js/biz/ridehail.js','js/biz/carmaker.js','js/biz/mining.js','js/biz/power.js','js/biz/chips.js','js/biz/ailab.js','js/biz/farm.js','js/biz/foodgiant.js','js/biz/themepark.js','js/biz/hospital.js','js/biz/tvnet.js','js/biz/telecom.js','js/biz/pharma.js','js/biz/mediagroup.js', 'js/biz/resort.js', 'js/biz/megastore.js', 'js/biz/robotaxi.js', 'js/biz/restaurant.js', 'js/biz/insurance.js', 'js/biz/payments.js','js/biz/railway.js','js/biz/delivery.js','js/biz/robots.js','js/shares.js','js/managers.js','js/takeovers.js', 'js/suppliers.js', 'js/teams.js', 'js/paths.js', 'js/expansion.js'].forEach(f=>load(f));
const E=Economy,D=E.D,M=E.mechanics; const f=x=>x>=1e12?(x/1e12).toFixed(2)+'T':x>=1e9?(x/1e9).toFixed(2)+'B':x>=1e6?(x/1e6).toFixed(2)+'M':(x/1e3).toFixed(1)+'K';
// leveled
for (const ty of ['shop','factory']) for (const v of D.leveled[ty].variants){let inv=v.price,hrs=0;for(let l=1;l<v.maxLevel;l++){inv+=M.leveled.upgradeCost(v,l);hrs+=M.leveled.upgradeSeconds(v,l)/3600;} print(ty,v.id,'price',f(v.price),'inc1',f(v.income1),'payback',(v.price/v.income1).toFixed(1)+'h','| maxed: invest',f(inv),'income',f(v.incomeMax),'timers',hrs.toFixed(1)+'h','ROI',(inv/v.incomeMax).toFixed(1)+'h');}
// fleet best model ROI
for (const ty of ['taxi','shipping']){const k=D.fleet[ty];for(const m of k.models.slice(0,1).concat(k.models.slice(-1))){const life=M.fleet.lifeHours(ty,m);print(ty,m.name,'payback',(m.price/m.incomeHr).toFixed(1)+'h','life',life.toFixed(0)+'h','x',(m.incomeHr*life/m.price).toFixed(2));} print(ty,'max capacity',k.maxCapacity);}
// bank
{const B=D.bank;let inv=B.price,hrs=0;for(let l=1;l<B.levels;l++){inv+=M.bank.upgradeCost({level:l});hrs+=M.bank.upgradeSeconds({level:l})/3600;} const cap=B.vaultMax, gap=(B.loan.max-B.deposit.min); print('bank maxed invest',f(inv),'income at full vault widest gap',f(cap*gap/100*B.incomeK),'timers',hrs.toFixed(0)+'h');
 print('bank L1 income full', f(B.vault1*(B.loan.start-B.deposit.start)/100*B.incomeK));}
// oil
{let sp=0,inc=0;for(const c of M.oil.CONTRACTS){} const C=M.oil.CONTRACTS; print('oil c1 pay',f(C[0].pay),'c62',f(C[61].pay));}
// construction sale per hour per building
for (const b of D.construction.buildings){let cost=0;for(const r of D.construction.resources){ if(!r.reusable) cost+=(b.needs[r.id]||0)*r.price;} print('build',b.name,'sale',f(b.sale),'materials',f(cost),'profit/h',f((b.sale-cost)/b.hours),'builders',b.needs.builders);}
// IT projects
for (const p of D.it.projects) print('it',p.name,'pay',f(p.pay),'h',p.hours,'skill',p.need.dev+p.need.design+p.need.lead+p.need.test);
// ride-hailing app: a player who checks in every 8h, launches the cheapest city they can afford from the app's own
// income and runs promos in every city (right = how often they read the news correctly)
for (const [who,right,gap] of [['good',1,8],['average',0.7,8],['careless',0.33,24]]) {
  const RH=M.ridehail,R=D.ridehail,s=E.newGame(0);s.cash=150e6;const c=E.startCompany(s,'ridehail',null,0);c.seed=42;let t=0,n=0,marks=[];
  for(let d=1;d<=21*24/gap;d++){E.advance(s,t+=gap*E.HOUR);E.payTax(s,c.uid,t);
    for(const x of c.cities){const k=RH.clue(c,x.id,t).kind;RH.promote(s,c,x.id,(n++*0.618)%1<right?k:R.promos.find(p=>p.id!==k).id,t);}
    const m=R.cities.find(y=>!RH.find(c,y.id)&&!(c.launch&&c.launch.id===y.id));if(m)RH.launch(s,c,m.id,t);
    if(t%(72*E.HOUR)===0)marks.push('day '+t/24/E.HOUR+': '+c.cities.length+' cities '+f(E.incomePerHr(c,t))+'/h');}
  print('ride-hailing',who,'|',marks.join(' | '),'| promos cost',f(c.promoSpent),'earned',f(c.earned));
}
// car maker: a player who reinvests only the app's own income, always matches the buyers' taste, and designs a
// replacement when a car starts to fade (average income is after development costs)
for (const [who,gap,price] of [['every 8h, high',8,'high'],['every 8h, fair',8,'fair'],['once a day, low',24,'low'],['every 3 days, low',72,'low']]) {
  const CM=M.carmaker,K=D.carmaker,s=E.newGame(0);s.cash=600e6;const c=E.startCompany(s,'carmaker',null,0);c.seed=42;let t=0,marks=[],last=0,days=30;
  for(let h=gap;h<=days*24;h+=gap){E.advance(s,t=h*E.HOUR);E.payTax(s,c.uid,t);
    c.lines.forEach((l,i)=>{ if(l.dev||(l.car&&t<CM.fadesAt(l.car)-CM.devTime(l.car.group)))return;
      const g=K.groups.filter(g=>!c.lines.some((x,j)=>j!==i&&(x.dev||x.car||{}).group===g.id)&&s.cash>=CM.devCost(g.id)).pop();
      if(g){const w=CM.wants(c,g.id,t);CM.develop(s,c,i,{name:'x',group:g.id,body:w.body,engine:w.engine,price},t);} });
    if(c.lines.every(l=>l.dev||l.car))CM.buyLine(s,c);
    if(h%(144)===0){marks.push('day '+h/24+': '+c.lines.length+' lines '+f(E.incomePerHr(c,t))+'/h');}
    if(h===18*24)last=c.earned-c.devSpent;}
  print('car maker',who,'|',marks.join(' | '),'| days 18-30 average',f((c.earned-c.devSpent-last)/(12*24))+'/h');
}

// shares: owning the most you can of everything, and a perfect trader (buys every company at its low, sells at its high) against just holding
{const S=Shares;let cost=0,div=0;for(const c of S.list){cost+=S.maxOwn(c.id)*c.price;div+=S.maxOwn(c.id)*S.dividend(c.id);}print('shares: 10% of everything costs',f(cost),'dividends',f(div)+'/h','average payback',(cost/div).toFixed(0)+'h');
for(const k in D.shares.kinds){let hold=0,trade=0,n=0;for(const seed of [1,2,3,4,5])for(const c of S.list.filter(c=>c.kind===k)){const s={sharesSeed:seed,createdAt:0};let own=false,at=0,gain=0;for(let h=0;h<24*30;h++){const p=S.price(s,c.id,h*E.HOUR)/c.price,l=S.label(s,c.id,h*E.HOUR);if(!own&&l==='cheap'){own=true;at=p*1.01;}else if(own&&l==='dear'){gain+=p*0.99-at;own=false;}if(own)gain+=1/D.shares.kinds[k].payback;}trade+=gain;hold+=720/D.shares.kinds[k].payback;n++;}print('shares',k,'| profit in 30 days per $1 of normal price: just holding',(hold/n).toFixed(2),'| buying at Cheap, selling at Expensive',(trade/n).toFixed(2));}}

// mining: always the best mineral you can afford, opening a new mine the moment a crew is free
{const MI=M.mining,s=E.newGame(0);s.cash=300e6;const c=E.startCompany(s,'mining',null,0);c.seed=3;let t=0,marks=[],cost=0,at18=0;
 for(let h=1;h<=720;h++){E.advance(s,t=h*E.HOUR);E.payTax(s,c.uid,t);
  if(MI.idle(c)&&!c.sites.length&&!c.survey){const m=D.mining.minerals.filter(m=>s.cash>=MI.digCost(m.id)+MI.surveyCost(m.id)).pop();if(m)MI.survey(s,c,m.id,t);}
  c.crews.forEach((w,i)=>{if(!w.mine&&!w.dig&&c.sites.length){const x=c.sites.slice().sort((a,b)=>(b.lo+b.hi)*(b.rlo+b.rhi)-(a.lo+a.hi)*(a.rlo+a.rhi))[0];MI.dig(s,c,x.id,i,t);}});
  if(!MI.idle(c))MI.buyCrew(s,c);
  if(h===360)at18=c.earned-c.digSpent; if(h%120===0)marks.push('day '+h/24+': '+c.crews.length+' crews '+f(E.incomePerHr(c,t))+'/h');}
 print('mining |',marks.join(' | '),'| days 15-30 average after costs',f((c.earned-c.digSpent-at18)/360)+'/h');}
// power: reinvests its own income; keeps nuclear at half the grid, solar 30%, wind 15%, gas for the rest
{const P=M.power,s=E.newGame(0);s.cash=1e9+200e6;const c=E.startCompany(s,'power',null,0);c.seed=3;let t=0,marks=[];const mix={nuclear:.5,solar:.3,wind:.15,gas:.5};
 for(let h=1;h<=1200;h++){E.advance(s,t=h*E.HOUR);E.payTax(s,c.uid,t);const g=P.gridOf(c);let full=true;
  for(const id in mix){const want=Math.ceil(g*mix[id]/100)*100-c.plants[id];if(want>0&&!c.builds[id]){full=false;const n=Math.min(want,Math.floor(s.cash/P.plant(id).price/100)*100);if(n>=100)P.build(s,c,id,n,t);}}
  if(full)P.grow(s,c,t);
  if(h%240===0)marks.push('day '+h/24+': '+g+' MW '+f(P.average(c,t))+'/h');}
 print('power |',marks.join(' | '),'| invested',f(c.invested),'payback',(c.invested/P.average(c,t)).toFixed(0)+'h');}
// chip maker: reinvests its own income. "good" = right after prices change, moves a line whenever that pays off before
// the next change; "advice" = only switches lines the to-do list would name; "stays" = never switches
for(const who of ['good','advice','stays']){const C=M.chips,tot=[],sw=[];for(const seed of [1,2,3,4]){const s=E.newGame(0);s.cash=6e9;const c=E.startCompany(s,'chips',null,0);c.seed=seed;let t=0;const ids=['phone','car','ai','graphics','memory','phone'];
 // what the whole company would earn until the next price change if line i made `id`
 const until=(i,id)=>{const x={...c,lines:c.lines.map((l,j)=>j===i&&l.chip!==id?{chip:id,y:D.chips.yield.start,at:t}:l)},end=C.nextPricesAt(c,t);let a=0;for(let u=t;u<end;u+=E.HOUR)a+=C.incomePerHr(x,u);return a;};
 for(let h=1;h<=960;h++){E.advance(s,t=h*E.HOUR);E.payTax(s,c.uid,t);if(!C.startResearch(s,c,t)&&!C.nextStep(c)||c.node>=2)C.buyLine(s,c);
  const fresh=C.nextPricesAt(c,t)-t>(D.chips.priceDays*24-8)*E.HOUR&&h%4===0;
  c.lines.forEach((l,i)=>{if(!l.chip)return C.switchTo(c,i,ids[i],t);if(!fresh||who==='stays')return;

   const b=D.chips.kinds.map(k=>k.id).sort((x,y)=>until(i,y)-until(i,x))[0];if(b!==l.chip&&(who==='good'||C.until(c,i,b,t)>1.15*C.until(c,i,l.chip,t)))C.switchTo(c,i,b,t);});}
 tot.push(c.earned);sw.push(c.switches);}
 print('chips 40 days,',who,'| earned per seed',tot.map(f).join(' '),'| switches',sw.join(' '));}
// AI lab: total profit after training fees and centres, for each split
for(const tr of [5,10,20,35,50,70,90]){const A=M.ailab,s=E.newGame(0);s.cash=60e9;s.slotsBought=1;const c=E.startCompany(s,'ailab',null,0);A.setTrain(c,tr,0);let t=0,marks=[];
 for(let h=2;h<=720;h+=2){E.advance(s,t=h*E.HOUR);E.payTax(s,c.uid,t);A.startRun(s,c,t);A.build(s,c,t);if([72,168,336,504,720].includes(h))marks.push('day '+h/24+' '+f(c.earned-c.trainSpent-c.invested+50e9)+' (model '+(c.model+1)+')');}
 print('AI lab',tr+'% training | profit so far',marks.join(' | '));}

// managers: profit per hour over 30 days from a company that stays the same size, with the jobs done by a manager, or by
// hand at every check-in (tax, fees, vehicles and materials taken off). "by hand" leaves out what the player would expand.
{const MG=Managers,DAY=24*E.HOUR;
 const setup={
  taxi(s,c){c.capacity=100;M.fleet.buy(s,c,'corolla',100,0);}, shipping(s,c){c.capacity=100;M.fleet.buy(s,c,D.fleet.shipping.models.slice(-1)[0].id,100,0);},
  construction(s,c,t){const b=D.construction.buildings[3];D.construction.buildings.forEach(x=>c.built[x.id]=99);M.construction.buildMany(s,c,b.id,5,0);},
  dealership(s,c){c.bayLevel=2;c.showLevel=2;c.spec='premium';},
  it(s,c){c.seats=60;for(let i=0;i<60;i++)M.it.interview(s,c,['junior','middle','designer','lead','tester'][i%5],1,0);},
  oil(s,c){}, airline(s,c){c.licences=['me'];c.planes.S=50;for(const f of M.airline.FLIGHTS)if(f.region==='me')M.airline.launch(s,c,f.id,0);},
  mining(s,c){while(M.mining.buyCrew(s,c));}, chips(s,c){while(M.chips.buyLine(s,c));}, shop(){}, power(){},
  themepark(s,c){while(M.themepark.buyLand(s,c));for(const [id,n] of Object.entries(D.themepark.managerPlan))for(let i=0;i<n;i++)M.themepark.build(s,c,id,0);},
  hospital(s,c){for(const d of D.hospital.depts)M.hospital.openDept(s,c,d.id,0);M.hospital.hire(s,c,190,0);},
  tvnet(s,c){while(M.tvnet.buyChannel(s,c,0));for(const y of M.tvnet.advice(c,0).empty)M.tvnet.make(s,c,y.ch.id,y.i,M.tvnet.bestKind(c,y.ch.id,y.i),'',0);},
  telecom(s,c){while(M.telecom.buyLicence(s,c,0));M.telecom.mapOf(c.seed).forEach((x,i)=>{if(x!=='sea')c.towers[i]={g:6,next:0,until:0};});},
  restaurant(s,c){c.open=12;},
  insurance(s,c){for(const l of D.insurance.lines)c.lines[l.id]=0;}, payments(s,c){c.signed=12;}, railway(s,c){c.tracks=D.railway.tracks.map((_,i)=>i);}, delivery(s,c){for(const p of D.delivery.places)c.houses[p.id]=5;}, robots(s,c){for(const k of D.robots.kinds){c.lines[k.id]=5;c.stock[k.id]={n:0,at:0};}},
  clothing(){}, ridehail(s,c){for(const x of D.ridehail.cities)c.cities.push({id:x.id,share:80,holdUntil:8*E.HOUR,promo:null,won:true});},
  carmaker(s,c){while(M.carmaker.buyLine(s,c));c.lines.forEach((l,i)=>{const g=D.carmaker.groups[i];M.carmaker.develop(s,c,i,{...M.carmaker.wants(c,g.id,0),group:g.id,price:'fair',color:'x'},0);});} };
 const hand={
  tvnet(s,c,t){const V=M.tvnet,a=V.advice(c,t);for(const y of [...a.empty,...a.flops])V.make(s,c,y.ch.id,y.i,V.bestKind(c,y.ch.id,y.i),'',t);for(const y of a.stale)y.x.show.rating==='hit'?V.renew(s,c,y.ch.id,y.i,t):V.make(s,c,y.ch.id,y.i,V.bestKind(c,y.ch.id,y.i),'',t);},
  restaurant(s,c,t){M.restaurant.setBest(c,t);},
  insurance(s,c,t){const I=M.insurance;for(const y of I.waiting(c,t))I.decide(s,c,y.n,I.answerFor(y.risk),t);}, payments(s,c,t){M.payments.setBest(c,t);}, railway(s,c,t){M.railway.setBest(c,t);const n=M.railway.nextPeriodAt(t);M.railway.setBest(c,n);}, delivery(s,c,t){M.delivery.setBest(c,t);}, robots(s,c,t){const R=M.robots;for(const k of R.mine(c))if(R.priceOf(c,k.id,t)>1||R.fullAt(c,k.id,t)<t+10*E.HOUR||R.isFull(c,k.id,t))R.sell(s,c,k.id,t);},
  telecom(s,c,t){M.telecom.sendMasts(s,c,t);},
  themepark(s,c,t){const P=M.themepark;P.setTicket(c,P.bestTicket(t));for(const r of c.rides)if(P.novelty(r,t)<=0.87)P.refresh(s,c,r.id,t);}, hospital(s,c,t){M.hospital.shareOut(c,t);},
  taxi:(s,c,t)=>M.fleet.replaceAll(s,c,t), shipping:(s,c,t)=>M.fleet.replaceAll(s,c,t),
  construction(s,c,t){const n=M.construction.readyCount(c);M.construction.sellAll(s,c,t);M.construction.buildMany(s,c,D.construction.buildings[3].id,n,t);},
  // checks everything, repairs only what pays, and stays 10 minutes a visit: two rounds of the market
  dealership(s,c,t){const X=M.dealership;const tend=()=>{for(const x of c.cars.filter(y=>y.state==='bay')){X.diagnoseAll(s,c,x.id);const p=D.dealership.parts.map((_,i)=>i).filter(i=>X.worthRepairing(x,i));if(p.length)X.repair(s,c,x.id,p,t);else X.list(s,c,x.id,t);}};tend();X.market(c,t);while(X.buy(s,c,0,t));tend();},
  it(s,c,t){M.it.repeatAll(c,t);}, oil(s,c,t){M.oil.sign(c,t);}, airline(s,c,t){if(c.serviceDue-t<9*E.HOUR)M.airline.service(s,c,t);},
  mining(s,c,t){const I=M.mining;c.crews.forEach((w,i)=>{if(!w.mine&&!w.dig&&c.sites.length){const x=c.sites.slice().sort((a,b)=>(b.lo+b.hi)*(b.rlo+b.rhi)-(a.lo+a.hi)*(a.rlo+a.rhi))[0];I.dig(s,c,x.id,i,t);}});if(c.sites.length<=3)I.survey(s,c,'gold',t);},
  chips(s,c,t){c.lines.forEach((l,i)=>{const b=D.chips.kinds.map(k=>[M.chips.until(c,i,k.id,t),k.id]).sort((x,y)=>y[0]-x[0])[0];if(!l.chip||b[0]>1.1*M.chips.until(c,i,l.chip,t))M.chips.switchTo(c,i,b[1],t);});}, shop(){}, power(){},
  clothing(s,c,t){const B=M.clothing,x=B.trends(c,t).filter(x=>!B.launched(c,x.id)).sort((a,b)=>b.max-a.max)[0];if(x)B.launch(s,c,x.id,Object.fromEntries(B.KEYS.map((k,i)=>[k,x.a[i]])),x.max,t);},
  ridehail(s,c,t){const R=M.ridehail;for(const x of c.cities)if(!x.promo&&t>=x.holdUntil)R.promote(s,c,x.id,R.clue(c,x.id,t).kind,t);},
  carmaker(s,c,t){const C=M.carmaker;c.lines.forEach((l,i)=>{const o=l.car;if(!l.dev&&(!o||C.fadesAt(o)<=t+6*E.HOUR)){const g=D.carmaker.groups[i];C.develop(s,c,i,{...C.wants(c,g.id,t),group:g.id,price:'fair',color:'x'},t);}});} };
 const run=(ty,gap)=>{const s=E.newGame(0);s.cash=1e13;s.slotsBought=9;const c=E.startCompany(s,ty,ty==='shop'?'large':null,0);c.seed=5;setup[ty](s,c);
  if(ty==='it'){for(const p of D.it.projects.slice().reverse())M.it.startMany(s,c,p.id,9,0);}
  if(!gap){MG.hire(c,0);MG.set(c,{mineral:'gold'});}
  let start=0;for(let h=1;h<=36*24;h++){E.advance(s,h*E.HOUR);const hour=h%24;
   if(gap&&(gap===8?[8,14,20,23].includes(hour):h%gap===0)){E.payTax(s,c.uid,h*E.HOUR);hand[ty](s,c,h*E.HOUR);}
   if(h===6*24)start=s.cash-c.taxDebt;}
  return (s.cash-c.taxDebt-start)/(30*24);};
 for(const ty in setup){const m=run(ty,0);print('manager',ty.padEnd(12),'| manager',f(m)+'/h','| by hand 4x a day',f(run(ty,8))+'/h','| once a day',f(run(ty,24))+'/h','| every 3 days',f(run(ty,71))+'/h');}
}
// theme park and hospital: a manager with the switch on, using only the company's own income (plus a little to start)
for(const [ty,cash] of [['restaurant',110e3],['insurance',300e6],['payments',13e9],['railway',36e9],['delivery',61e9],['robots',81e9],['themepark',16e6],['hospital',35e6],['tvnet',400e6],['telecom',2.5e9]]){const s=E.newGame(0);s.cash=cash;s.slotsBought=9;const c=E.startCompany(s,ty,null,0),marks=[];c.seed=3;Managers.hire(c,0);Managers.set(c,{expand:true});
 for(let h=24;h<=1440;h+=24){E.advance(s,h*E.HOUR);if([1,3,5,7,10,14,20,30,60].includes(h/24))marks.push('day '+h/24+' '+f(E.incomePerHr(c,h*E.HOUR))+'/h invested '+f(c.invested));}
 print('managed',ty,'|',marks.join(' | '));}
// power, space, holding: a manager with the switch on, using only the company's own income
for(const [ty,cash] of [['power',1e9],['space',2e9],['holding',100e9]]){const s=E.newGame(0);s.cash=cash;s.slotsBought=9;const c=E.startCompany(s,ty,null,0),marks=[];c.seed=3;Managers.hire(c,0);Managers.set(c,{invest:true,expand:true});
 for(let h=24;h<=1920;h+=24){E.advance(s,h*E.HOUR);if(h%240===0)marks.push('day '+h/24+' '+f(ty==='power'?M.power.average(c,h*E.HOUR):E.incomePerHr(c,h*E.HOUR))+'/h'+(ty==='power'?' '+M.power.gridOf(c)+' MW '+JSON.stringify(c.plants):' stage '+c.stage)+' '+Managers.share(c)*100+'%');}
 print('managed',ty,'|',marks.join(' | '));}
// a growing taxi company started with $100K: a manager who expands and buys one model, against a player who puts all the
// company's cash into +20 places and the same model at every check-in (awake 8:00-23:00, every 3 hours)
for(const id of ['corolla',D.fleet.taxi.models[4].id]){const out=[];for(const who of ['manager','by hand']){const s=E.newGame(0);s.cash=120e3;const c=E.startCompany(s,'taxi',null,0),F=M.fleet,marks=[];
 if(who==='manager'){Managers.hire(c,0);Managers.set(c,{expand:true,models:[id]});}
 for(let h=1;h<=240;h++){E.advance(s,h*E.HOUR);const hour=(h+8)%24;if(who!=='manager'&&hour>=8&&hour%3===2){E.payTax(s,c.uid,h*E.HOUR);F.replaceAll(s,c,h*E.HOUR);F.buy(s,c,id,F.maxBuyable(s,c,id),h*E.HOUR);if(!F.free(c))[2,1,0].some(i=>F.expand(s,c,i,h*E.HOUR));}
  if([24,72,120,240].includes(h))marks.push('day '+h/24+' '+c.capacity+' places '+f(E.incomePerHr(c,h*E.HOUR))+'/h cash '+f(s.cash));}
 print('growing taxi',id,who,'|',marks.join(' | '),'| groups of cars',c.batches.length);}}
// farm: a player who plants one crop everywhere at each check-in, sells when the price is at least usual (or the silo
// can't take the next harvest), and buys fields, then upgrades, with the farm's own money. Profit is after seeds.
for (const [who,gap,crop] of [['every 2h, lettuce',2,'lettuce'],['every 4h, potatoes',4,'potatoes'],['every 8h, wheat',8,'wheat'],['every 12h, strawberries',12,'strawberries'],['once a day, grapes',24,'grapes']]) {
  const FA=M.farm,s=E.newGame(0);s.cash=500e3;const c=E.startCompany(s,'farm',null,0);c.seed=7;let t=0,marks=[],at=0;
  for(let h=gap;h<=30*24;h+=gap){E.advance(s,t=h*E.HOUR);E.payTax(s,c.uid,t);FA.harvestAll(s,c,t);
   for(const id of Object.keys(c.silo))if(FA.priceMult(c,id,t)>=1||FA.room(c)<FA.yieldOf(c)*c.fields.length)FA.sell(s,c,id,t);FA.harvestAll(s,c,t);
   FA.plantAll(s,c,crop,t);while(s.cash>FA.crop(crop).seed*20&&(FA.buyField(s,c)||FA.buyTractors(s,c)||FA.buyIrrigation(s,c)||FA.buySilo(s,c)))FA.plantAll(s,c,crop,t);
   if(h===24)marks.push('day 1 profit '+f((c.sales-c.seedSpent)/24)+'/h');if(h===48)at=c.sales-c.seedSpent;}
  print('farm',who,'|',marks.join(' | '),'| end:',c.fields.length,'fields',c.tractors?'tractors':'',c.irrigation?'irrigation':'','silo',FA.siloCap(c)+'t','| days 2-30 profit',f((c.sales-c.seedSpent-at)/(28*24))+'/h','| paid back',(c.earned/E.invested(c)).toFixed(1)+'x');
}
// food giant: a player who reinvests only its own income: every check-in puts the best brands at eye level, launches a
// brand when there's room (cheapest useful mix of tags), and gets listed in the next region when it can pay
for (const [who,gap,sort] of [['every 8h, sorts shelves',8,true],['every 8h, never sorts',8,false],['once a day, sorts',24,true]]) {
  const G=M.foodgiant,K=D.foodgiant,s=E.newGame(0);s.cash=60e6+20e6;s.slotsBought=1;const c=E.startCompany(s,'foodgiant',null,0);c.seed=5;let t=0,marks=[];
  const plan=[['baby','finest','high'],['snacks','basic','low'],['cereal','good','fair'],['drinks','good','fair'],['frozen','good','low'],['baby','good','fair']];
  const fill=()=>{for(const x of c.regions){const free=c.brands.filter(b=>!x.spots.includes(b.id));x.spots.forEach((id,i)=>{if(!id&&free.length)G.place(c,x.id,i,free.shift().id);});if(sort)G.arrange(c,x.id,t);}};
  for(let h=0;h<=30*24;h+=gap){E.advance(s,t=h*E.HOUR);E.payTax(s,c.uid,t);
   const p=plan[c.brands.length];if(p&&c.brands.length<3*c.regions.length)G.launchBrand(s,c,{cat:p[0],quality:p[1],price:p[2]},t);
   const r=G.nextRegion(c);if(r)G.enter(s,c,r.id,t);fill();
   if([72,168,336,720].includes(h))marks.push('day '+h/24+': '+c.regions.length+' regions '+c.brands.length+' brands '+f(E.incomePerHr(c,t))+'/h');}
  print('food giant',who,'|',marks.join(' | '),'| invested',f(E.invested(c)),'earned',f(c.earned));
}

// pharma company and media group: 30 days from the merger with only their own income (plus a little to start), averaged over 12 seeds.
// by hand = every 8 hours, buying labs or rooms when there is 1.5x the price; manager = with the switch on
{const N=12,H=E.HOUR,B=(s,c)=>s.cash-c.taxDebt;
 const ph={start(){},go(s,c,t){const P=M.pharma,D2=D.pharma;while(P.labPrice(c)&&s.cash>P.labPrice(c)*1.5)P.buyLab(s,c);const a=P.advice(c);for(const i of a.ready)P.run(s,c,i,t);for(const i of a.free)P.begin(s,c,i,P.best(c,s.cash)||'flu','',t);}};
 const only=id=>({go(s,c,t){const P=M.pharma;while(P.labPrice(c)&&s.cash>P.labPrice(c)*1.5)P.buyLab(s,c);const a=P.advice(c);for(const i of a.ready)P.run(s,c,i,t);for(const i of a.free)P.begin(s,c,i,id,'',t);}});
 const me=(f,price)=>({go(s,c,t){const G=M.mediagroup;if(price)G.setPrice(c,price==='best'?G.bestPrice(c,t):price);while(G.roomPrice(c)&&s.cash>G.roomPrice(c)*1.5)G.buyRoom(s,c);for(const o of G.offers(c,G.round(c,t)).reverse()){if(o.size==='small'&&c.rooms>=8)continue;const pay=o.usual*f[['quiet','normal','hot'].indexOf(o.interest)];if(pay)G.bid(s,c,o.size,pay,t);}}});
 const go=(ty,cash,who,plan,gap)=>{const marks=[3,7,14,21,30,45],sum=marks.map(()=>0);let subs=0,froze=0;
  for(let k=1;k<=N;k++){const s=E.newGame(0);s.cash=cash+E.type(ty).from;s.slotsBought=9;s.events={list:[],slot:1e9};const c=E.startCompany(s,ty,null,0);c.seed=k*77;let last=B(s,c)+E.value(c,0)-c.invested,j=0;
   if(!plan){Managers.hire(c,0);Managers.set(c,{expand:true});}
   for(let h=0;h<=45*24;h+=plan?gap:8){if(h)E.advance(s,h*H);if(E.isFrozen(c,h*H))froze++;if(h===marks[j]*24){const now=B(s,c)+E.value(c,h*H)-c.invested;sum[j]+=now-last;last=now;j++;}
    if(plan){E.payTax(s,c.uid,h*H);plan.go(s,c,h*H);}}
   subs+=ty==='mediagroup'?M.mediagroup.subscribers(c,45*24*H)/N:0;}
  print(who.padEnd(28),'| after costs, per hour, up to day',marks.map((d,j)=>d+': '+f(sum[j]/N/((d-(marks[j-1]||0))*24))).join(' | '),froze?'FROZEN '+froze:'',subs?'subscribers '+Math.round(subs)+'M':'');};
 go('pharma',30e9,'pharma by hand',ph,8);go('pharma',30e9,'pharma once a day',ph,24);go('pharma',30e9,'pharma manager',null);
 for(const a of D.pharma.areas)go('pharma',30e9,'pharma only '+a.id,only(a.id),8);
 go('mediagroup',112e9,'media usual price',me([1,1,1]),8);go('mediagroup',112e9,'media smart bids, best price',me([0.95,1.1,1.25],'best'),8);go('mediagroup',112e9,'media always top',me([1,1.2,1.5]),8);go('mediagroup',112e9,'media bargains only',me([0.8,0.95,0]),8);
 go('mediagroup',112e9,'media always low',me([1,1,1],'low'),8);go('mediagroup',112e9,'media always high',me([1,1,1],'high'),8);go('mediagroup',112e9,'media once a day',me([1,1.1,1.25],'best'),24);go('mediagroup',112e9,'media manager',null);
}

// resort group: 45 days from the merger with only its own income (plus the first resorts' price), 12 seeds
{const N=12,H=E.HOUR,Z=new Date(2026,11,22,8).getTime();
 const go=(who,gap,sendIt,mgr)=>{const marks=[3,7,14,21,30,45],sum=marks.map(()=>0);let fin=0,fr=0,inv=0,at=0;
  for(let k=1;k<=N;k++){const s=E.newGame(Z);s.cash=31e9;s.slotsBought=9;s.keepCash=0;s.events={list:[],slot:1e9};const c=E.startCompany(s,'resort',null,Z),R=M.resort;c.seed=k*77;at+=E.incomePerHr(c,Z)/N;let last=0,j=0;
   if(mgr){Managers.hire(c,Z);Managers.set(c,{expand:true});}
   for(let h=0;h<=45*24;h+=gap){const t=Z+h*H;if(h)E.advance(s,t);if(E.isFrozen(c,t))fr++;
    if(h===marks[j]*24){const now=c.earned;sum[j]+=now-last;last=now;j++;}
    if(!mgr){E.payTax(s,c.uid,t);while(c.planes<R.rooms(c)&&R.planePrice(c)&&s.cash>R.planePrice(c))R.buyPlane(s,c);for(let x=R.nextStep(c);x&&R.build(s,c,x.id,t);x=R.nextStep(c));if(sendIt)R.sendBest(c,t);else if(R.waiting(c))for(const p of R.open(c))R.send(s,c,p.id,R.mostFor(c,p.id),t);}
    if(!fin&&R.rooms(c)===30)fin=h/24;}inv+=c.invested/N;}
  print(who.padEnd(24),'| start',f(at),'| per hour up to day',marks.map((d,j)=>d+': '+f(sum[j]/N/((d-(marks[j-1]||0))*24))).join(' | '),'| all built day',fin.toFixed(0),'invested',f(inv),fr?'FROZEN '+fr:'');};
 go('resort by hand 3x a day',8,true);go('resort once a day',24,true);go('resort never re-sends',8,false);go('resort manager',8,true,true);
 const s=E.newGame(0);s.cash=1e18;s.slotsBought=9;const o=E.startCompany(s,'oil',null,0);print('oil, every contract',f(D.oil.contracts?Array.from({length:62},(_,i)=>D.oil.contracts.pay1*Math.pow(1.21e9/D.oil.contracts.pay1,i/61)).reduce((a,b)=>a+b,0):0)+'/h');}

// takeovers: what the companies cost and earn, at both ends of "how far built", and what talking saves
for (const p of D.takeovers.people) { const type=p.types[0]; print('takeover', type.padEnd(9), [0.4,0.7].map(size=>{ const c=Takeovers.build({type,size,seed:5},1e12), v=E.value(c,1e12), i=type==='power'?M.power.typical(c):E.incomePerHr(c,1e12); return `${size*100}% built: value ${f(v)} ask ${f(v*D.takeovers.ask)} income ${f(i)}/h payback at ask ${(v*D.takeovers.ask/i).toFixed(0)}h`; }).join(' | '), '| fortune', f(p.fortune)); }

// expansion: what a fully built company earns after all three steps (own income at its best + the steps), and the Holding company
{const best=ty=>{const m=D.fleet[ty].models.slice(-1)[0],l=M.fleet.lifeHours(ty,m);return D.fleet[ty].maxCapacity*(m.incomeHr-m.price/l);};
 for(const [ty,i] of [['shop',D.leveled.shop.variants.slice(-1)[0].incomeMax],['taxi',best('taxi')],['shipping',best('shipping')],['factory',D.leveled.factory.variants.slice(-1)[0].incomeMax],['oil',M.oil.CONTRACTS.reduce((a,x)=>a+x.pay,0)],['space',M.programme.incomeWith({type:'space'},12)]]){const x=[0,1,2].map(k=>Expansion.stepOf(ty,k));print('expanded',ty,'own',f(i),'+',f(x.reduce((a,y)=>a+y.income,0)),'=',f(i+x.reduce((a,y)=>a+y.income,0))+'/h','| cost',f(x.reduce((a,y)=>a+y.price,0)),'| pays back',x.map(y=>(y.price/y.income).toFixed(0)+'h').join(' '));}
 const h={type:'holding'};let c=0;for(let k=0;k<12;k++)c+=M.programme.stage(h,k).cost;print('holding: start',f(M.programme.incomeWith(h,0)),'| all stages',f(M.programme.incomeWith(h,12))+'/h for',f(c));}

// rocket launches: the Space agency at a fixed stage, 400 days. By hand = at every check-in the free pads get the launch with the best
// chance × pay for the time the pad is taken. Net = after the manager's fee.
{const L=M.programme.extra({type:'space'}),K=D.launches,DAYS=400;
 const byHand=(c,t,gap)=>{while(L.free(c)>0){const w=L.waiting(c,t);let best=null;for(const r of L.rockets(c))for(const x of L.forecast(c,t))if(x.ok){const n=Math.min(r.carries,w.length),pay=L.payPerHr(w.slice(0,n)),p=r.chance[x.sky],worth=pay*(p+(1-p)*K.insurance)/Math.pow(Math.ceil((x.at-t)/E.HOUR/gap)*gap,L.pads(c)*2<L.perRound(c)?1:0.5);if(n&&(!best||worth>best.worth))best={worth,r,x,n};}
   if(!best)return;L.book(c,best.r.id,w.slice(0,best.n).map(y=>y.n),best.x.at,t);}};
 const run=(stage,who)=>{const s=E.newGame(0);s.cash=1e15;s.slotsBought=9;s.events={list:[],slot:1e9};const c=E.startCompany(s,'space',null,0);c.stage=stage;let t=1000;E.advance(s,t);while(L.buyPad(s,c));
  if(who==='manager')Managers.hire(c,t);const t0=c.earned;
  for(let h=1;h<=DAYS*24;h++){t=h*E.HOUR;const hour=h%24;if(who==='4x'?[8,13,18,23].includes(hour):who==='1x'?hour===9:h%12===0){E.advance(s,t);if(who!=='manager'){E.payTax(s,c.uid,t);if(who!=='none')byHand(c,t,who==='4x'?6:24);}}}
  return{perHr:(c.earned-t0)*(1-Managers.cut(c,s))/(DAYS*24),n:s.rockets.n/DAYS,ok:s.rockets.ok/s.rockets.n};};
 for(let st=4;st<=12;st++){const no=M.programme.incomeWith({type:'space'},st),x=['4x','1x','manager'].map(w=>run(st,w));print('launches: stage',st,'| without',f(no)+'/h','| 4x a day',f(x[0].perHr),'(+'+((x[0].perHr/no-1)*100).toFixed(0)+'%, '+x[0].n.toFixed(1)+' a day, '+(x[0].ok*100).toFixed(0)+'% work) | once a day',f(x[1].perHr),'(+'+((x[1].perHr/no-1)*100).toFixed(0)+'%) | manager, after the fee',f(x[2].perHr),'('+((x[2].perHr/x[0].perHr-1)*100).toFixed(0)+'%, '+x[2].n.toFixed(1)+' a day, '+(x[2].ok*100).toFixed(0)+'% work)');}}

// super mergers: 60 days with everything open. By hand = a look every 8 hours; after the manager's fee where there is one.
{const G=M.megastore,K=D.megastore,H=E.HOUR,DAYS=60,N=6;
 // By hand: the lists worth most now. One that isn't full yet, or is quiet, may be worth more later, so that counts against it.
 const best=(c,k,t)=>{const p=G.pages(c)[k],at=Math.max(t,p.from);return c.depts.map(id=>{const full=G.fullAt(p.page,p.since,id,at),m=G.moodOf(p,id);return{id,full,v:G.extra(c,id,full,m)-(m==='quiet'?0.75:0.55)*G.normal(c,id)*K.wish*full};}).filter(x=>x.full>0).sort((a,b)=>b.v-a.v).slice(0,G.spots(c)).map(x=>x.id);};
 const go=(who,hand,mgr,own)=>{let sum=0;for(let k=1;k<=N;k++){const s=E.newGame(0);s.cash=1e16;s.slotsBought=20;s.events={list:[],slot:1e12};const c=E.startCompany(s,'megastore',null,0);c.seed=k*77;c.depts=K.depts.map(d=>d.id);c.since=Object.fromEntries(c.depts.map(id=>[id,0]));
   if(own)for(const ty of new Set(K.depts.filter(d=>d.makers.length).map(d=>d.makers[0])))E.startCompany(s,ty,D.leveled[ty]?D.leveled[ty].variants[0].id:null,0);
   if(mgr)Managers.hire(c,0);for(let h=0;h<=DAYS*24;h+=8){const t=h*H;E.advance(s,t);if(!mgr)E.payTax(s,c.uid,t);if(hand)G.plan(s,c,0,best(c,0,t),t);}
   sum+=c.earned*(1-Managers.cut(c,s))/(DAYS*24)/N;}print('megastore',who.padEnd(26),f(sum)+'/h');};
 go('front page never used');go('by hand 3x a day',true);go('by hand, own products',true,false,true);go('manager',false,true);
 // Growing on its own income only, from the day of the merger.
 const s=E.newGame(0);s.slotsBought=9;s.events={list:[],slot:1e12};const c=E.startCompany(Object.assign(s,{cash:1e16}),'megastore',null,0);s.cash=0;let start=E.incomePerHr(c,0),h=0,days=[];
 for(;h<4000&&c.depts.length<K.depts.length;h+=8){const t=h*H;E.advance(s,t);E.payTax(s,c.uid,t);const d=G.nextDept(c);if(d&&G.build(s,c,d.id,t))days.push(d.id+' '+(h/24).toFixed(1));G.plan(s,c,0,best(c,0,t),t);}
 print('megastore grows by itself: start',f(start)+'/h | all open on day',(h/24).toFixed(1),'| started on day:',days.join(', '));}
{const R=M.robotaxi,K=D.robotaxi,H=E.HOUR,DAYS=300,N=6;
 // By hand: drive on whenever the average result pays more; keep the old licence if the new one is worse.
 const worth=(s,c,id,g)=>{if(g>=R.TOP)return R.payOf(R.TOP);const p=R.chance(s,c,id,g+1);return Math.max(R.payOf(g),p*worth(s,c,id,g+1)+(1-p)*R.payOf(Math.max(1,g-2)));};
 const look=(s,c,t,again)=>{for(const x of c.tests.filter(R.waits)){const g=x.grade,now=c.cities[x.id],p=g<R.TOP?R.chance(s,c,x.id,g+1):0;if(R.canGoOn(x)&&p*worth(s,c,x.id,g+1)+(1-p)*R.payOf(Math.max(1,g-2))>R.payOf(g))R.driveOn(s,c,x.id,t);else if(!now.until||now.grade<=g)R.take(s,c,x.id,t);}
   let need=R.needTest(c,t,48);if(again)need=need.concat(R.mine(c).map(m=>m.id).filter(id=>!need.includes(id)&&!R.testOf(c,id)&&c.cities[id].grade<=2));
   for(const id of need.sort((a,b)=>R.city(b).perHr*(1.2-R.payOf(c.cities[b].grade))-R.city(a).perHr*(1.2-R.payOf(c.cities[a].grade))))R.begin(s,c,id,t);};
 const go=(who,level,mgr,again)=>{let sum=0;for(let k=1;k<=N;k++){const s=E.newGame(0);s.cash=1e16;s.slotsBought=20;s.events={list:[],slot:1e12};const c=E.startCompany(s,'robotaxi',null,0);c.seed=k*77;c.level=level;for(const m of K.cities)R.buyCars(s,c,m.id);if(mgr)Managers.hire(c,0);let e0=0;
   for(let h=0;h<=DAYS*24;h+=8){const t=h*H;E.advance(s,t);if(h===480)e0=c.earned;if(!mgr){E.payTax(s,c.uid,t);look(s,c,t,again);}}
   sum+=(c.earned-e0)*(1-Managers.cut(c,s))/((DAYS-20)*24)/N;}print('robotaxi',who.padEnd(27),f(sum)+'/h');};
 const top=K.software.prices.length;
 go('by hand 3x a day',0);go('by hand, best software',top);go('manager',0,true);go('by hand, tests grade 1-2 again',0,false,true);
 const s=E.newGame(0);s.slotsBought=9;s.events={list:[],slot:1e12};const c=E.startCompany(Object.assign(s,{cash:1e16}),'robotaxi',null,0);s.cash=0;let start=E.incomePerHr(c,0),h=0,cars=0;
 for(;h<9000&&(R.nextCity(c)||c.level<top);h+=8){const t=h*H;E.advance(s,t);E.payTax(s,c.uid,t);for(let x=R.nextCity(c);x&&R.buyCars(s,c,x.id);x=R.nextCity(c));if(!R.nextCity(c)){cars=cars||h/24;while(c.level<top&&R.buySoftware(s,c));}look(s,c,t);}
 print('robotaxi grows by itself: start',f(start)+'/h | cars in every city on day',cars.toFixed(1),'| best software on day',(h/24).toFixed(1));}
