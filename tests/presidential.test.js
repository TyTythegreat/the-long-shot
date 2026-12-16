// Presidential years from the world (roadmap R3): nominate, let the party run it, take over, come back, keep going.
const {open,shot}=require('./lib');
async function finishCampaign(p){await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();L.newGame();for(let t=0;t<18;t++)L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()})}
const bulk=(p,n)=>p.evaluate(n=>{const L=__LS;L.AUTO=true;const W=L.W,S=L.STATES.filter(s=>s.ab!=='DC');W.hq.autoPlan=true;
  for(let i=0;i<n;i++){const o=W.parties.P.org,top=[...S].sort((a,b)=>o.chapters[b.ab]-o.chapters[a.ab]);
    L.hqEnqueue({a:'fund'});L.hqEnqueue({a:'chapter',s:top[i%10].ab});L.hqEnqueue({a:i%2?'recruit':'drive',s:top[i%6].ab,aim:'governor'});L.hqEndMonth()}
  L.AUTO=false;if(W.stage==='hq')L.showHQ();return{y:W.hq.y,m:W.hq.m}},n);
async function clearModals(p){for(let i=0;i<8;i++){await p.waitForTimeout(150);if(await require('./lib').passNight(p))continue;if(await p.$eval('#modal',m=>m.hidden))return;
  const c=await p.$('#mbody .choice');if(c){await c.click();continue}for(const id of['#nContinue','#mNext']){const n=await p.$(id);if(n){await n.click();break}}}}
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:11,viewport:{width:1360,height:900}});
  await finishCampaign(p);await p.click('#rHQ');await p.waitForTimeout(300);await clearModals(p);
  const at=await bulk(p,36);ok(at.y===2032&&at.m===0,'reached January 2032 '+JSON.stringify(at));
  await clearModals(p);
  // Nominate and set the strategy through the UI
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(200);
  ok(await p.$('#hqbody .pres #prN'),'presidential section offers a nominee');
  const nopt=await p.$$eval('#prN option',o=>o.map(x=>x.value));
  if(nopt.length>1){await p.selectOption('#prN',nopt[1]);await p.waitForTimeout(150)}
  await p.click('[data-pvp="1"]');await p.waitForTimeout(100);
  await p.click('#prSug');await p.waitForTimeout(100);
  const chip=await p.$('.tchip:not(.on)');const tg0=await p.evaluate(()=>__LS.presPlanFor().targets.length);
  if(chip&&tg0<6){await chip.click();await p.waitForTimeout(100)}
  await p.selectOption('#prI','hot');await p.waitForTimeout(100);
  await p.click('[data-pdb="viral"]');await p.waitForTimeout(100);
  const bmax=await p.$eval('#prB',e=>{e.value=e.max;e.dispatchEvent(new Event('change',{bubbles:true}));return +e.max});await p.waitForTimeout(100);
  const pp=await p.evaluate(()=>{const x=__LS.presPlanFor();return{nom:x.nom,vp:x.vp,t:x.targets.length,deb:x.deb,budget:x.budget}});
  ok(pp.vp===1&&pp.t>=1&&pp.deb==='viral'&&Math.abs(pp.budget-bmax)<1e-9&&(nopt.length<2||pp.nom===nopt[1]),'strategy set through the UI '+JSON.stringify(pp));
  await p.screenshot({path:shot('pres-plan.png')});
  await p.click('#prParty');await p.waitForTimeout(200);
  const l=await p.evaluate(()=>{const L=__LS,x=L.presPlanFor();return{launched:x.launched,running:x.running,y:L.G.cycle.year,season:L.SEASONY,phase:L.G.phase,scr:document.querySelector('.screen.on').id}});
  ok(l.launched&&l.running&&l.y===2032&&l.season===2032&&l.phase==='campaign'&&l.scr==='hq','party-run campaign launched '+JSON.stringify(l));
  // Months pass: the party runs the campaign
  await bulk(p,5);await clearModals(p);
  const mid=await p.evaluate(()=>({turn:__LS.G.turn,m:__LS.W.hq.m,deb:__LS.G.debK}));
  ok(mid.turn>=6&&mid.m===5&&mid.deb==='zing','campaign turns run month by month '+JSON.stringify(mid));
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(150);ok(await p.$('.prpoll'),'live polls shown');
  await p.click('[data-hqmode="pres"]');await p.waitForTimeout(150);await p.screenshot({path:shot('pres-running.png')});
  // Reload mid-campaign: headquarters comes back with the 2032 campaign
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  const rl=await p.evaluate(()=>({scr:document.querySelector('.screen.on').id,y:__LS.G.cycle.year,season:__LS.SEASONY,turn:__LS.G.turn}));
  ok(rl.scr==='hq'&&rl.y===2032&&rl.season===2032&&rl.turn===mid.turn,'reload keeps the running campaign '+JSON.stringify(rl));
  // Take over, finish the campaign by hand (bulk), and come back
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(150);await p.click('#prTake');await p.waitForTimeout(300);
  const tk=await p.evaluate(()=>({scr:document.querySelector('.screen.on').id,stage:__LS.W.stage,turn:__LS.G.turn}));
  ok(tk.scr==='game'&&tk.stage==='campaign'&&tk.turn===mid.turn,'took over the campaign '+JSON.stringify(tk));
  await p.screenshot({path:shot('pres-takeover.png')});
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;while(L.G.phase==='campaign')L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()});
  await p.waitForTimeout(200);ok(await p.$('#rHQ'),'results offer the way back');
  await p.click('#rHQ');await p.waitForTimeout(600);
  const night=await p.evaluate(()=>({t:document.querySelector('#mtitle')&&document.querySelector('#mtitle').textContent,m:__LS.W.hq.m,y:__LS.W.hq.y}));
  ok(night.y===2032&&night.m===11&&!!night.t,'back at HQ in December 2032 with election night '+JSON.stringify(night));
  await p.screenshot({path:shot('pres-night.png')});await clearModals(p);
  const after=await p.evaluate(()=>{const W=__LS.W;return{camp:W.history.some(h=>h.year===2032&&h.kind==='presidential'&&h.pv&&!h.down),down:W.history.some(h=>h.year===2032&&h.down&&h.hq),pres:W.offices.pres.holder,stage:W.stage}});
  ok(after.camp&&after.down&&(after.pres.since===2033||after.pres.termLimited&&after.pres.since===2029)&&after.stage==='hq','2032 recorded: campaign and down-ballot '+JSON.stringify(after));
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(150);ok(await p.$('#prRes'),'full results offered');
  // And on into the 2034 midterm
  const fin=await p.evaluate(()=>{const L=__LS;L.AUTO=true;const W=L.W;for(let i=0;i<24;i++)L.hqEndMonth();const c=L.powerCount();
    return{y:W.hq.y,m:W.hq.m,downs:W.history.filter(h=>h.down&&h.hq).map(h=>h.year),sum:[c.senate.D+c.senate.R+c.senate.P,c.governor.D+c.governor.R+c.governor.P,c.house.D+c.house.R+c.house.P]}});
  console.log(JSON.stringify(fin));
  ok(fin.y===2034&&fin.m===11&&fin.downs.includes(2033)&&fin.downs.includes(2034)&&fin.sum.join()==='100,50,435','2033 and 2034 decided after the presidential year '+JSON.stringify(fin));
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: presidential years');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
