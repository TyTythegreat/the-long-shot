// Party politics (roadmap R6): factions, a walkout and split, demands, a defection, a statewide primary,
// fusion voting in New York, a stand-down pact, the 2030 election with both, and a presidential primary in 2032.
const {open,shot}=require('./lib');
async function clearModals(p){for(let i=0;i<8;i++){await p.waitForTimeout(150);if(await require('./lib').passNight(p))continue;if(await p.$eval('#modal',m=>m.hidden))return;
  const c=await p.$('#mbody .choice');if(c){await c.click();continue}for(const id of['#nContinue','#mNext']){const n=await p.$(id);if(n){await n.click();break}}}}
async function choose(p,label){const bs=await p.$$('#mbody .choice');for(const b of bs){if((await b.textContent()).includes(label)){await b.click();await p.waitForTimeout(120);
  const res=await p.textContent('#mbody .res');await p.click('#mNext');await p.waitForTimeout(150);return res}}return null}
const runTo=(p,y,m)=>p.evaluate(([y,m])=>{const L=__LS,W=L.W;L.AUTO=true;W.hq.autoPlan=true;const seen=new Set();let n=0;
  while((W.hq.y<y||W.hq.y===y&&W.hq.m<m)&&n++<60){L.hqEnqueue({a:'fund'});L.hqEndMonth();for(const k in W.hq.evUsed)if(k.startsWith('p:'))seen.add(k)}
  L.AUTO=false;L.showHQ();return{y:W.hq.y,m:W.hq.m,seen:[...seen]}},[y,m]);
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:12,viewport:{width:1360,height:900}});
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();L.newGame();for(let t=0;t<18;t++)L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()});
  await p.click('#rHQ');await p.waitForTimeout(300);await clearModals(p);

  // Factions in the Platform tab
  await p.click('[data-hqtab="plat"]');await p.waitForTimeout(150);
  const facs=await p.$$eval('#hqbody .fac',r=>r.map(x=>x.querySelector('b').textContent));
  ok(facs.length===3,'three factions shown '+JSON.stringify(facs));
  ok(await p.$('#hqbody [data-hqa="summit"]'),'unity summit tile');
  const f0=await p.evaluate(()=>__LS.W.parties.P.org.factions.map(f=>({t:f.type,s:f.size,m:Math.round(f.mood)})));
  ok(f0.reduce((a,f)=>a+f.s,0)>=98&&f0.every(f=>f.m>=50&&f.m<=75),'sizes add up and moods start content '+JSON.stringify(f0));
  await p.screenshot({path:shot('party-factions.png')});

  // A demand: promise a vote, then adopt it from the Platform tab
  await p.evaluate(()=>{const W=__LS.W;W.parties.P.org.factions.forEach(f=>f.mood=70);W.parties.P.org.factions[0].mood=50;__LS.partyEvent(()=>{},'demand')});await p.waitForTimeout(250);
  ok((await p.textContent('#mtitle')).includes('want a new position'),'demand event');
  await p.screenshot({path:shot('party-demand.png')});
  await choose(p,'Promise a vote');
  const dm=await p.evaluate(()=>{const f=__LS.W.parties.P.org.factions.find(f=>f.dem);return f?{id:f.id,due:f.dem.due,is:f.dem.is}:null});
  ok(dm&&dm.due>=2029*12+12,'promise recorded with a deadline '+JSON.stringify(dm));
  await p.click('[data-hqtab="plat"]');await p.waitForTimeout(150);
  ok((await p.textContent('#hqbody')).includes('Promised by'),'promise shown on the faction card');
  await p.click(`[data-fgrant="${dm.id}"]`);await p.waitForTimeout(200);
  const g=await p.evaluate(id=>{const L=__LS,f=L.W.parties.P.org.factions.find(f=>f.id===id);return{dem:f.dem,ap:L.W.hq.apSpent,rec:L.W.parties.P.record[0].x}},dm.id);
  ok(!g.dem&&g.ap===1&&/Adopted/.test(g.rec),'adopting the demand clears it and costs an HQ action '+JSON.stringify(g));

  // A walkout: let them go, and the splinter party splits your vote
  const s0=await p.evaluate(()=>{const L=__LS,W=L.W,o=W.parties.P.org;o.factions[1].mood=12;return{st:L.hqStanding(W),mem:o.members}});
  await p.evaluate(()=>__LS.partyEvent(()=>{},'walkout'));await p.waitForTimeout(250);
  ok((await p.textContent('#mtitle')).includes('walk out'),'walkout event');
  await p.screenshot({path:shot('party-walkout.png')});
  const wr=await choose(p,'Let them go');
  const s1=await p.evaluate(()=>{const L=__LS,W=L.W,o=W.parties.P.org;return{st:L.hqStanding(W),mem:o.members,n:o.factions.length,sp:W.parties.P.splinter,hit:L.splinterHit(W)}});
  ok(wr&&s1.sp&&s1.n===2&&s1.mem<s0.mem&&s1.st<s0.st&&s1.hit>0,'split: splinter party, fewer members, lower support '+JSON.stringify({s0,s1:{...s1,sp:s1.sp&&s1.sp.n}}));
  await p.click('[data-hqtab="plat"]');await p.waitForTimeout(150);
  ok(await p.$('#hqbody .splinter'),'splinter notice in the Platform tab');

  // A defection: a moderate Democrat or Republican joins
  const df=await p.evaluate(()=>{const L=__LS,W=L.W,o=W.parties.P.org;o.reputation=75;o.N=.8;W.parties.P.splinter=null;const before=L.powerCount(W);L.partyEvent(()=>{},'defect');
    return{before,t:document.querySelector('#mtitle')&&document.querySelector('#mtitle').textContent}});
  ok(/switch parties/.test(df.t||''),'defection event '+df.t);
  await p.screenshot({path:shot('party-defect.png')});
  await choose(p,'Welcome them');
  const da=await p.evaluate(()=>__LS.powerCount(__LS.W));
  const gained=['senate','governor','house'].some(k=>da[k].P>df.before[k].P);
  ok(gained,'the defector now sits with your party '+JSON.stringify({b:df.before,a:da}));
  await p.click('[data-hqtab="bench"]');await p.waitForTimeout(150);

  // On to the 2030 plan
  const r1=await runTo(p,2030,1);ok(r1.y===2030&&r1.m===1,'reached February 2030 '+JSON.stringify(r1));
  await clearModals(p);
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(200);
  ok(await p.$('#hqbody [data-pact="D"]'),'pact buttons in the plan');
  // Fusion in New York: contest the governor's race and cross-endorse the Democrat
  const ny=await p.evaluate(()=>{const L=__LS,W=L.W,p=L.planFor(W);p.races={};const r=L.racesFor(2030).find(x=>x.st==='NY'&&x.kind==='governor');L.setContest(r.id,true);W.hq.showAll=true;L.showHQ();return r.id});
  await p.waitForTimeout(150);
  const sel=await p.$(`[data-pfuse="${ny}"]`);ok(sel,'fusion choice on the New York race');
  if(sel){await sel.selectOption('D');await p.waitForTimeout(200)}
  const fe=await p.evaluate(id=>{const L=__LS,W=L.W,r=L.racesFor(2030).find(x=>x.id===id),e=L.estRace(r);return{fuse:W.hq.plan.races[id].fuse,e:{fuse:e.fuse,t:e.t,ally:e.ally}}},ny);
  ok(fe.fuse==='D'&&fe.e.fuse==='D'&&fe.e.t>0,'fusion set and estimated '+JSON.stringify(fe));
  ok((await p.textContent('#hqbody')).includes('Fusion'),'fusion tag on the race');
  await p.screenshot({path:shot('party-fusion.png')});
  // A pact: take whichever party has races to trade
  const pa=await p.evaluate(()=>{const L=__LS,W=L.W;for(const pt of['R','D']){const s=L.pactSides(W,pt);if(s.mine.length){L.applyPact(W,pt,s);return{pt,...s}}}return null});
  if(pa){await p.evaluate(()=>__LS.showHQ());await p.waitForTimeout(150);
    const pv=await p.evaluate(pa=>{const L=__LS,W=L.W,p=W.hq.plan;const t=pa.theirs[0];if(t)L.setContest(t,true);const m=pa.mine[0];L.setContest(m,false);
      L.autoPlan(W);return{theirsOn:!!(t&&p.races[t]),mineOn:pa.mine.every(id=>p.races[id]),txt:document.querySelector('#hqbody').textContent}},pa);
    ok(!pv.theirsOn&&pv.mineOn&&pv.txt.includes('Stand-down pact'),'pact holds: you stand down and they do too '+JSON.stringify({pa,theirsOn:pv.theirsOn,mineOn:pv.mineOn}));
    await p.evaluate(()=>__LS.showHQ());await p.screenshot({path:shot('party-pact.png')});
    const lift=await p.evaluate(pa=>{const L=__LS,W=L.W,p=W.hq.plan,r=L.racesFor(2030).find(x=>x.id===pa.mine[0]);const a=L.estRace(r).t;const keep=p.pact;p.pact=null;const b=L.estRace(r).t;p.pact=keep;return{a,b}},pa);
    ok(lift.a>lift.b+.05,'the partner standing down lifts your share '+JSON.stringify(lift));
  }else console.log('no pact available this seed');
  // Keep the New York fusion race after autoPlan, then a statewide primary
  await p.evaluate(id=>{const L=__LS,W=L.W,p=W.hq.plan;p.races[id]={pri:2,cid:null,fuse:'D'}},ny);
  const pr=await p.evaluate(()=>{const L=__LS,W=L.W,p=W.hq.plan,P=W.parties.P;const id=Object.keys(p.races).find(k=>!k.startsWith('house')&&!p.races[k].fuse);if(!id)return null;
    const r=L.racesFor(2030).find(x=>x.id===id);let c=P.bench.find(c=>c.st===r.st&&c.aim!=='president');if(!c){c={id:'tst1',name:'Pat Rivera',st:r.st,aim:r.kind,q:6};P.bench.push(c)}
    p.races[id].cid=c.id;p.prim=0;for(const f of P.org.factions){f.mood=40;f.size=Math.max(f.size,25)}W.hq.evUsed['p:primary']=-99;L.partyEvent(()=>{},'primary');return{id,t:document.querySelector('#mtitle').textContent}});
  ok(pr&&/challenger/.test(pr.t),'primary challenge '+JSON.stringify(pr));
  if(pr){await p.screenshot({path:shot('party-primary.png')});const res=await choose(p,'Let the members decide');ok(res&&/(wins the primary|Upset)/.test(res),'primary result: '+res)}
  await p.evaluate(()=>{for(const f of __LS.W.parties.P.org.factions)f.mood=62});

  // Election Day 2030
  const r2=await runTo(p,2030,11);
  const el=await p.evaluate(ny=>{const L=__LS,W=L.W,ld=L.lastDown(W);if(!ld||ld.year!==2030)return null;const x=ld.ours.find(o=>o.id===ny);
    return{n:ld.ours.length,ny:x,ally:ld.won.ally,line:W.parties.P.ballot.NY,pact:!!(W.hq.plan&&W.hq.plan.pact)}},ny);
  ok(el&&el.ny&&el.ny.fuse==='D'&&el.ny.t>0&&el.ally!=null,'2030 results include the fusion race '+JSON.stringify(el));
  ok(!el||!el.ny||el.ny.t<.02||(el.line&&el.line.until>2030),'fusion line keeps the New York ballot spot '+JSON.stringify(el&&{t:el.ny&&el.ny.t,line:el.line}));
  // Election night shows it
  await p.evaluate(()=>{const L=__LS;L.openNight(L.lastDown(L.W),()=>{})});await p.waitForTimeout(250);
  ok((await p.textContent('#mbody')).includes('also on your line'),'election night lists the cross-endorsed race');
  await p.screenshot({path:shot('party-night.png')});
  await clearModals(p);

  // 2032: a challenge for the presidential nomination
  const r3=await runTo(p,2032,0);ok(r3.y===2032&&r3.m===0,'reached January 2032 '+JSON.stringify(r3));
  await clearModals(p);
  const pp=await p.evaluate(()=>{const L=__LS,W=L.W,pp=L.presPlanFor(W);if(!pp)return null;pp.primary=0;pp.launched=false;W.hq.evUsed['p:pprimary']=-99;
    const o=W.parties.P.org;if(!o.factions.length)L.ensureFactions(W);o.factions[0].mood=30;const n=L.presOptions(W).find(x=>x.id===pp.nom);if(n&&n.inc)return{inc:true};
    L.partyEvent(()=>{},'pprimary');return{t:document.querySelector('#mtitle').textContent}});
  ok(pp&&(pp.inc||/challenges/.test(pp.t)),'presidential primary challenge '+JSON.stringify(pp));
  if(pp&&!pp.inc){await p.screenshot({path:shot('party-pprimary.png')});await choose(p,'vice-presidential');
    const vp=await p.evaluate(()=>{const pp=__LS.presPlanFor(__LS.W);return{k:pp.vpOpts[0].k,vp:pp.vp,name:pp.vpOpts[0].name}});
    ok(vp.k==='fac'&&vp.vp===0,'faction leader on the ticket '+JSON.stringify(vp))}

  // Reload, then three years in bulk
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  const rl=await p.evaluate(()=>({f:__LS.W.parties.P.org.factions.length,scr:document.querySelector('.screen.on').id}));
  ok(rl.f>=2&&rl.scr==='hq','factions survive a reload '+JSON.stringify(rl));
  const r4=await runTo(p,2035,0);
  const fin=await p.evaluate(()=>{const W=__LS.W,o=W.parties.P.org;return{y:W.hq.y,uni:Math.round(o.unity),f:o.factions.map(f=>[f.type,f.size,Math.round(f.mood)]),mem:o.members,rep:Math.round(o.reputation)}});
  console.log(JSON.stringify({fin,seen:r4.seen}));
  ok(fin.y===2035&&fin.uni>=0&&fin.uni<=100&&fin.f.length>=2&&fin.f.every(x=>x[2]>=0&&x[2]<=100),'three more years run '+JSON.stringify(fin));
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: party politics');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
