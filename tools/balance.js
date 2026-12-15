/* tools/balance.js — prints each business's price, income and payback time
   (how many hours of income it takes to earn back what you put in).
   Run: /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc tools/balance.js */
['js/data.js','js/economy.js','js/biz/leveled.js','js/biz/fleet.js','js/biz/construction.js','js/biz/dealership.js','js/biz/it.js','js/biz/bank.js','js/biz/oil.js','js/biz/airline.js','js/biz/clothing.js','js/biz/programme.js','js/biz/ridehail.js'].forEach(f=>load(f));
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
