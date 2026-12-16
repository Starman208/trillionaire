/* tools/balance.js — prints each business's price, income and payback time
   (how many hours of income it takes to earn back what you put in).
   Run: /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/balance.js */
['js/data.js','js/economy.js','js/biz/leveled.js','js/biz/fleet.js','js/biz/construction.js','js/biz/dealership.js','js/biz/it.js','js/biz/bank.js','js/biz/oil.js','js/biz/airline.js','js/biz/clothing.js','js/biz/programme.js','js/biz/ridehail.js','js/biz/carmaker.js','js/biz/mining.js','js/biz/power.js','js/biz/chips.js','js/biz/ailab.js','js/shares.js'].forEach(f=>load(f));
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
