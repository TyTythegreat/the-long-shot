// Officeholders (roadmap R5): a party with a governor, a senator and a House bloc that decides the majority.
// Uses the People tab, the Speaker election, a key vote, a budget and a scandal, then runs two years.
const {open,shot}=require('./lib');
async function clearModals(p){for(let i=0;i<8;i++){await p.waitForTimeout(150);if(await require('./lib').passNight(p))continue;if(await p.$eval('#modal',m=>m.hidden))return;
  const c=await p.$('#mbody .choice');if(c){await c.click();continue}for(const id of['#nContinue','#mNext']){const n=await p.$(id);if(n){await n.click();break}}}}
async function choose(p,label){const bs=await p.$$('#mbody .choice');for(const b of bs){if((await b.textContent()).includes(label)){await b.click();await p.waitForTimeout(120);
  const res=await p.textContent('#mbody .res');await p.click('#mNext');await p.waitForTimeout(150);return res}}return null}
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:8,viewport:{width:1360,height:900}});
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();L.newGame();for(let t=0;t<18;t++)L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()});
  await p.click('#rHQ');await p.waitForTimeout(300);await clearModals(p);
  // Before any office: the People tab explains
  await p.click('[data-hqtab="bench"]');await p.waitForTimeout(150);
  ok((await p.textContent('#hqbody')).includes('Nobody yet'),'People tab explains offices before any are held');
  // Give the party offices: Ohio's governor, an Arizona senator, and 30 House seats that decide the majority
  const set=await p.evaluate(()=>{const L=__LS,W=L.W;
    Object.assign(W.offices['gov-OH'].holder,{party:'P',name:'Dana Whitlock',q:6});
    const s=Object.values(W.offices).find(x=>x.kind==='senate'&&x.st==='AZ');Object.assign(s.holder,{party:'P',caucus:'P',name:'Ray Okafor',q:6});
    const hs=Object.values(W.offices).filter(x=>x.kind==='house').sort((a,b)=>b.seats-a.seats);let need=30;
    for(const x of hs){if(need<=0)break;const n=Math.min(3,x.split.D,need);if(n>0){x.split.D-=n;x.split.P=(x.split.P||0)+n;x.control=L.controlOf(x.split);need-=n}}
    let c=L.powerCount().house;for(const x of hs){if(c.D<218)break;const n=Math.min(2,x.split.D);if(n>0){x.split.D-=n;x.split.R+=n;x.control=L.controlOf(x.split)}c=L.powerCount().house}
    L.showHQ();W.hq.tab='bench';L.showHQ();const k=L.chamber(W,'house');return{k,y:W.hq.y,m:W.hq.m,sid:s.id}});
  ok(set.k.pivotal&&set.k.P===30&&set.y===2029&&set.m===0,'House where your members decide the majority '+JSON.stringify(set.k));
  await p.click('[data-hqtab="bench"]');await p.waitForTimeout(150);
  const rows=await p.$$eval('#hqbody .oh',r=>r.map(x=>x.textContent));
  ok(rows.length===3&&rows.some(t=>t.includes('Governor of Ohio'))&&rows.some(t=>t.includes('Senator from Arizona'))&&rows.some(t=>t.includes('30 House members')),'People tab lists officeholders '+JSON.stringify(rows));
  ok(await p.$('#hqbody .dtag'),'People tab says your members decide the House majority');
  await p.screenshot({path:shot('office-people.png')});
  // January of an odd year: the month ends with the Speaker election
  await p.click('#hqEnd');await p.waitForTimeout(400);
  ok((await p.textContent('#mtitle')).includes('Speaker'),'Speaker election comes first');
  await p.screenshot({path:shot('office-speaker.png')});
  const sp=await choose(p,'Back the Democrat');ok(sp&&sp.includes('Speaker'),'Speaker result shown');
  await clearModals(p);
  const after=await p.evaluate(()=>{const P=__LS.W.parties.P;return{partner:P.partner,until:P.partnerUntil,rec:P.record&&P.record[0].x,y:__LS.W.hq.m}});
  ok(after.partner==='D'&&after.until===2031&&/Speaker/.test(after.rec),'Democratic partner for two years '+JSON.stringify(after));
  // A key House vote, with the deal on offer
  await p.evaluate(()=>{const L=__LS;L.officeEvent(()=>{},'housevote')});await p.waitForTimeout(250);
  ok((await p.textContent('#mtitle')).startsWith('House vote'),'House vote event');
  const opts=await p.$$eval('#mbody .choice b',x=>x.map(e=>e.textContent));
  ok(opts.includes('Trade your votes for changes'),'deal offered when your members decide '+JSON.stringify(opts));
  await p.screenshot({path:shot('office-vote.png')});
  const r1=await choose(p,'Trade your votes');ok(!!r1,'vote result shown');
  const v=await p.evaluate(()=>{const P=__LS.W.parties.P;return{rec:P.record[0].x,wins:(P.wins||[]).length}});
  ok(/House: (traded|talks)/.test(v.rec),'vote recorded '+JSON.stringify(v));
  // A governor's budget
  await p.evaluate(()=>{const L=__LS;L.officeEvent(()=>{},'budget')});await p.waitForTimeout(250);
  ok((await p.textContent('#mtitle')).includes('budget gap in Ohio'),'Ohio budget event');
  const ap0=await p.evaluate(()=>__LS.apOf(__LS.W.offices['gov-OH'].holder));
  await choose(p,'Raise taxes');
  const ap1=await p.evaluate(()=>({ap:__LS.apOf(__LS.W.offices['gov-OH'].holder),budY:__LS.W.offices['gov-OH'].holder.budY}));
  ok(ap1.ap<ap0&&ap1.budY===2029,'raising taxes costs approval '+JSON.stringify([ap0,ap1]));
  // Scandal: the senator resigns and the governor appoints a successor
  const sc=await p.evaluate(()=>{const L=__LS,W=L.W;for(const x of Object.values(W.offices))if(x.kind==='house'&&x.split)x.split.P=0;L.officeEvent(()=>{},'scandal');return document.querySelector('#mtitle').textContent});
  ok(sc.includes('Ray Okafor')||sc.includes('Dana Whitlock'),'scandal names an officeholder: '+sc);
  const res=await choose(p,'Demand their resignation');
  const ss=await p.evaluate(sid=>{const W=__LS.W,s=W.offices[sid].holder,g=W.offices['gov-OH'].holder;return{sen:s.name,party:s.party,status:s.status,gov:g.name,special:(W.specials||[]).some(x=>x.office===sid),next:s.next}},set.sid);
  ok(res&&(ss.sen!=='Ray Okafor'&&ss.status==='appointed'&&(ss.special||ss.next===2030)||ss.gov!=='Dana Whitlock'),'resignation replaces the officeholder '+JSON.stringify(ss));
  // Approval matters at the ballot box: the 2030 Ohio governor's race
  const est=await p.evaluate(()=>{const L=__LS,W=L.W,g=W.offices['gov-OH'].holder;if(g.party!=='P')return null;const r=L.racesFor(2030).find(x=>x.st==='OH'&&x.kind==='governor');
    W.hq.y=2030;W.hq.m=2;g.ap=80;const hi=L.estRace(r).t;g.ap=20;const lo=L.estRace(r).t;g.ap=50;W.hq.y=2029;W.hq.m=1;return{hi,lo}});
  ok(!est||est.hi>est.lo*1.08,'higher approval helps the incumbent '+JSON.stringify(est));
  // Reload, then two years in bulk
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  await p.click('[data-hqtab="bench"]');await p.waitForTimeout(150);
  const rl=await p.evaluate(()=>({oh:document.querySelectorAll('#hqbody .oh').length,rec:document.querySelectorAll('#hqbody .rec li').length,tab:__LS.W.hq.tab,scr:document.querySelector('.screen.on').id,modal:!document.querySelector('#modal').hidden,P:__LS.myHolders(__LS.W).length,r:(__LS.W.parties.P.record||[]).length}));
  ok(rl.oh>=1&&rl.rec>=3,'People tab and record survive a reload '+JSON.stringify(rl));
  const fin=await p.evaluate(()=>{const L=__LS;L.AUTO=true;const W=L.W;W.hq.autoPlan=true;const seen=new Set();
    for(let i=0;i<24;i++){L.hqEnqueue({a:'fund'});L.hqEndMonth();for(const k in W.hq.evUsed)if(k.startsWith('o:'))seen.add(k)}
    const aps=L.myHolders(W).map(x=>L.apOf(x.holder)),o=W.parties.P.org;return{y:W.hq.y,m:W.hq.m,aps,rep:o.reputation,uni:o.unity,seen:[...seen],rec:W.parties.P.record.length}});
  console.log(JSON.stringify(fin));
  ok(fin.y===2031&&fin.aps.every(a=>a>=5&&a<=95)&&fin.rep>=0&&fin.rep<=100&&fin.rec>=4,'two more years run '+JSON.stringify(fin));
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: officeholders');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
