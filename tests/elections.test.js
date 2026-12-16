// Elections from strategy (roadmap R2): the plan screen, filing, election night, and several cycles in bulk.
const {open,shot}=require('./lib');
async function finishCampaign(p){await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();L.newGame();for(let t=0;t<18;t++)L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()})}
async function clearModals(p){for(let i=0;i<8;i++){await p.waitForTimeout(120);if(await require('./lib').passNight(p))continue;if(await p.$eval('#modal',m=>m.hidden))return;
  const c=await p.$('#mbody .choice');if(c){await c.click();continue}for(const id of['#nContinue','#mNext']){const n=await p.$(id);if(n){await n.click();break}}}}
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:7,viewport:{width:1360,height:900}});
  await finishCampaign(p);await p.click('#rHQ');await p.waitForTimeout(300);
  // 2027 and 2028 down-ballot races were decided on the way in
  const w0=await p.evaluate(()=>{const c=__LS.powerCount();return{c,mn:__LS.W.offices['sen-MN-1'].holder.status,house:c.house.D+c.house.R}});
  ok(w0.c.senate.D+w0.c.senate.R===100&&w0.c.governor.D+w0.c.governor.R===50&&w0.house===435,'offices complete after catch-up '+JSON.stringify(w0.c));
  ok(w0.mn!=='pending appointment','Minnesota special decided in 2027');
  // The plan screen for November 2029 (New Jersey and Virginia governors)
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(150);
  const rows=await p.$$eval('#hqbody .prace',r=>r.length);ok(rows===2,'2029 offers two governor races: '+rows);
  await p.click('#plAuto');await p.waitForTimeout(150);
  await p.check('[data-pc="gov-VA@2029"]');await p.waitForTimeout(150);
  await p.selectOption('[data-pp="gov-VA@2029"]','3');await p.waitForTimeout(100);
  await p.click('[data-msg="ground"]');await p.waitForTimeout(100);
  // the budget the party can afford depends on what the 2028 campaign left (its ballot team spends on petitions)
  const want=await p.$eval('#plB',e=>{const v=Math.min(2,+e.max);e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));return +(+e.value).toFixed(1)});await p.waitForTimeout(150);
  const plan=await p.evaluate(()=>{const x=__LS.planFor();return{races:Object.keys(x.races),pri:x.races['gov-VA@2029'].pri,msg:x.msg,budget:x.budget}});
  ok(plan.races.includes('gov-VA@2029')&&plan.pri===3&&plan.msg==='ground'&&Math.abs(plan.budget-want)<1e-9&&want>0,'plan edited through the UI '+JSON.stringify(plan));
  await p.screenshot({path:shot('el-plan.png')});
  // Run to filing (end of June) without modals, then check the lock
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;for(let i=0;i<6;i++)L.hqEndMonth();L.AUTO=false;L.showHQ()});
  const lk=await p.evaluate(()=>{const x=__LS.planFor();return{locked:x.locked,m:__LS.W.hq.m,spend:x.spend&&Object.keys(x.spend).length}});
  ok(lk.locked&&lk.m===6&&lk.spend>=1,'plan locked at filing '+JSON.stringify(lk));
  // Through October in bulk, then November with the UI: election night appears
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;for(let i=0;i<4;i++)L.hqEndMonth();L.AUTO=false;L.showHQ()});
  await p.click('#hqEnd');await p.waitForTimeout(500);
  const live=await p.evaluate(()=>({on:document.querySelector('#night').classList.contains('on'),bar:!!document.querySelector('#evbar .evnums'),calls:document.querySelectorAll('#calls li').length}));
  ok(live.on&&live.bar,'the 2029 results come in live '+JSON.stringify(live));
  await p.screenshot({path:shot('el-live.png')});
  await require('./lib').passNight(p);await p.waitForTimeout(250);
  const night=await p.evaluate(()=>({t:document.querySelector('#mtitle')&&document.querySelector('#mtitle').textContent,map:!!document.querySelector('#elm')}));
  ok(/won|No wins|sat this/i.test(night.t||'')&&night.map,'election night shown '+JSON.stringify(night));
  await p.screenshot({path:shot('el-night.png')});
  await clearModals(p);
  const rec=await p.evaluate(()=>{const r=__LS.lastDown();return r&&{y:r.year,n:r.ours.length,won:r.won}});
  ok(rec&&rec.y===2029&&rec.n>=1,'2029 recorded '+JSON.stringify(rec));
  await p.click('[data-hqmode="el"]');await p.waitForTimeout(100);await p.click('[data-hqtab="cal"]');await p.waitForTimeout(100);
  ok(await p.$('[data-night="2029"]'),'last election summary offered');
  // Reload keeps the world
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>__LS.lastDown()&&__LS.lastDown().year===2029),'results survive a reload');
  // Bulk: through November 2033 with the suggested plan, checking that every count adds up
  const bulk=await p.evaluate(()=>{const L=__LS;L.AUTO=true;const W=L.W,bad=[],S=L.STATES.filter(s=>s.ab!=='DC');W.hq.autoPlan=true;
    for(let i=0;i<48;i++){const o=W.parties.P.org,top=[...S].sort((a,b)=>o.chapters[b.ab]-o.chapters[a.ab]);
      L.hqEnqueue({a:'fund'});L.hqEnqueue({a:'chapter',s:top[i%10].ab});L.hqEnqueue({a:i%2?'recruit':'drive',s:top[i%6].ab,aim:'governor'});L.hqEndMonth();
      const c=L.powerCount();if(c.senate.D+c.senate.R+c.senate.P!==100||c.governor.D+c.governor.R+c.governor.P!==50||c.house.D+c.house.R+c.house.P!==435)bad.push(W.hq.y+'-'+W.hq.m)}
    const recs=W.history.filter(h=>h.down&&h.hq).map(h=>({y:h.year,n:h.ours.length,won:h.won}));
    return{y:W.hq.y,m:W.hq.m,bad,recs,pres:W.history.filter(h=>h.kind==='presidential'&&!h.down&&h.year>2028).map(h=>h.year+':'+(h.auto?'auto':'campaign')),c:L.powerCount(),s:+L.hqStanding().toFixed(3)}});
  console.log(JSON.stringify(bulk));
  ok(bulk.bad.length===0,'seat counts always add up');
  ok(bulk.recs.map(r=>r.y).join().startsWith('2029,2030,2031,2032'),'an election every November 2029–2032');
  ok(bulk.pres.join().startsWith('2032:'),'2032 presidential race decided');
  ok(bulk.s>.01&&bulk.s<=.45,'support in range');
  // A party in debt can still hold a (free) fundraiser; its incumbents file for re-election on their own.
  const extra=await p.evaluate(()=>{const L=__LS,W=L.W,o=W.parties.P.org,h=W.hq;L.AUTO=true;
    const t0=o.treasury;o.treasury=-1;h.queue=[];const debt=L.hqEnqueue({a:'fund'});h.queue=[];o.treasury=t0;
    let y=h.y+1,rs=[];for(;y<h.y+5;y++){rs=L.racesFor(y).filter(r=>r.kind==='senate'||r.kind==='governor');if(rs.length)break}
    const r=rs.find(r=>W.offices[r.office]&&W.offices[r.office].holder&&!W.offices[r.office].holder.termLimited);if(!r)return{debt};
    W.offices[r.office].holder.party='P';const sy=h.y,sm=h.m,sp=h.plan;h.y=y;h.m=0;let inc=null;
    for(let k=0;k<30&&inc===null;k++){h.plan=null;const pl=L.planFor(W);if(pl&&!pl.open[r.office])inc=!!pl.races[r.id]}   // retirements open the seat
    h.y=sy;h.m=sm;h.plan=sp;return{debt,inc,id:r.id}});
  console.log(JSON.stringify(extra));
  ok(extra.debt===true,'fundraiser allowed while in debt');
  ok(extra.inc!==false,'incumbent files for re-election');
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: elections from strategy');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
