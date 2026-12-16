// Start options (roadmap R4): found a party in 2027 through the setup screens, run 2027 from headquarters,
// bank ballot petitions, nominate the founder in 2028, play the campaign, and come back for 2029.
const {open,shot}=require('./lib');
async function clearModals(p){for(let i=0;i<8;i++){await p.waitForTimeout(150);if(await require('./lib').passNight(p))continue;if(await p.$eval('#modal',m=>m.hidden))return;
  const c=await p.$('#mbody .choice');if(c){await c.click();continue}for(const id of['#nContinue','#mNext']){const n=await p.$(id);if(n){await n.click();break}}}}
const months=(p,n,act)=>p.evaluate(([n,act])=>{const L=__LS,W=L.W;L.AUTO=true;
  for(let i=0;i<n;i++){if(act==='pet'&&L.petYear(W)){const S=L.STATES.filter(s=>L.petN(W,s.ab)>0).sort((a,b)=>b.ev/b.sig-a.ev/a.sig);
      let k=0;for(const s of S){if(k>=2)break;if(L.hqEnqueue({a:'petition',s:s.ab}))k++}}
    L.hqEnqueue({a:'fund'});if(W.hq.queue.length<3)L.hqEnqueue({a:'chapter',s:W.parties.P.bench[0].st});L.hqEndMonth()}
  L.AUTO=false;if(W.stage==='hq')L.showHQ();return{y:W.hq.y,m:W.hq.m}},[n,act]);
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:4,viewport:{width:1360,height:900}});
  // Setup: choose to found a party; the running-mate step is skipped
  await p.click('#bNew');await p.waitForTimeout(200);
  await p.click('[data-start="found"]');await p.waitForTimeout(100);
  ok(await p.$('#steps button.skip[data-step="2"]'),'running-mate step marked as skipped');
  await p.screenshot({path:shot('found-setup.png')});
  await p.click('#sNext');await p.waitForTimeout(100);
  ok((await p.textContent('#sform h3')).includes('leader'),'step 2 asks for the party leader');
  await p.click('[data-bg="mayor"]');await p.waitForTimeout(50);
  await p.click('#sNext');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>__LS.D.step)===3,'Next skips the running mate');
  await p.click('#sBack');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>__LS.D.step)===1,'Back skips the running mate');
  for(let i=0;i<3;i++){await p.click("#sNext");await p.waitForTimeout(80)}
  ok(await p.evaluate(()=>__LS.D.step)===5,"reached the last step");
  ok((await p.textContent('#fLaunch')).includes('Found'),'launch button founds the party');
  await p.click('#fLaunch');await p.waitForTimeout(300);
  ok(await p.$('#mbody .choice'),'founding-day choice offered');
  const tr0=await p.evaluate(()=>__LS.W.parties.P.org.treasury);
  await p.click('#mbody .choice:nth-child(2)');await p.waitForTimeout(100);await p.click('#mNext');await p.waitForTimeout(200);
  const st=await p.evaluate(()=>{const L=__LS,W=L.W,P=W.parties.P;return{scr:document.querySelector('.screen.on').id,y:W.hq.y,m:W.hq.m,found:W.found,phase:L.G.phase,
    lead:P.bench[0].lead&&P.bench[0].aim==='president',tr:P.org.treasury,seed:P.org.seed,hist:W.history.length,house:Object.values(W.offices).some(o=>o.kind==='house'&&o.split)}});
  ok(st.scr==='hq'&&st.y===2027&&st.m===0&&st.found===2027&&st.phase==='founding'&&st.lead&&st.hist===0&&st.house,'headquarters opens in January 2027 '+JSON.stringify(st));
  ok(st.tr>tr0,'big-donor launch added money');
  await p.screenshot({path:shot('found-hq.png')});
  // The State tab: petitions are not open yet
  await p.click('[data-hqtab="state"]');await p.waitForTimeout(150);
  const pet0=await p.$eval('[data-hqa="petition"]',e=>({dis:e.disabled,t:e.textContent})).catch(()=>null);
  ok(pet0&&pet0.dis&&pet0.t.includes('Opens July 2027'),'petition drive shown, opening July 2027 '+JSON.stringify(pet0));
  ok(!(await p.$('[data-hqmode="res"]')),'no "last result" map before the party has run');
  // A governor candidate for Kentucky, recruited through the UI
  await p.evaluate(()=>{const W=__LS.W;W.hq.sel='KY';W.hq.aim='governor';__LS.showHQ();W.hq.tab='state'});await p.waitForTimeout(100);
  await p.click('[data-hqtab="state"]');await p.waitForTimeout(100);
  await p.click('[data-hqa="recruit"]');await p.waitForTimeout(100);
  await p.click('#hqEnd');await p.waitForTimeout(300);await clearModals(p);
  const ky=await p.evaluate(()=>__LS.W.parties.P.bench.some(c=>c.st==='KY'&&c.aim==='governor'));ok(ky,'recruited a Kentucky governor candidate');
  // Reload at headquarters: the founding template comes back with the world
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  const rl=await p.evaluate(()=>({scr:document.querySelector('.screen.on').id,m:__LS.W.hq.m,phase:__LS.G.phase}));
  ok(rl.scr==='hq'&&rl.m===1&&rl.phase==='founding','reload keeps the founded party '+JSON.stringify(rl));
  // Contest the Kentucky governor's race from the Elections tab, then on through filing
  const kyId=await p.evaluate(()=>__LS.racesFor(2027).find(r=>r.st==='KY'&&r.kind==='governor').id);
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(150);
  await p.check(`[data-pc="${kyId}"]`);await p.waitForTimeout(150);
  ok(await p.evaluate(id=>!!__LS.planFor().races[id],kyId),'Kentucky race contested through the UI');
  await p.screenshot({path:shot('found-2027.png')});
  let at=await months(p,5);ok(at.y===2027&&at.m===6,'reached July 2027 '+JSON.stringify(at));
  await clearModals(p);
  const pl=await p.evaluate(()=>{const W=__LS.W;const pl=W.hq.plan;return pl&&{y:pl.y,locked:!!pl.locked,n:Object.keys(pl.races).length}});
  ok(pl&&pl.y===2027&&pl.locked&&pl.n>=1,'2027 plan filed with a race '+JSON.stringify(pl));
  // July: petitions open. One through the UI, in Tennessee
  await p.evaluate(()=>{const W=__LS.W;W.hq.sel='TN';W.hq.tab='state';__LS.showHQ()});await p.waitForTimeout(150);
  const pet1=await p.$eval('[data-hqa="petition"]',e=>({dis:e.disabled,t:e.textContent}));
  ok(!pet1.dis&&pet1.t.includes('signatures'),'petition drive open in July '+JSON.stringify(pet1));
  await p.click('[data-hqa="petition"]');await p.waitForTimeout(100);await p.click('#hqEnd');await p.waitForTimeout(300);await clearModals(p);
  const tn=await p.evaluate(()=>{const P=__LS.W.parties.P;return P.pet&&{y:P.pet.y,tn:P.pet.sig.TN}});
  ok(tn&&tn.y===2028&&tn.tn>=275,'Tennessee signatures banked for 2028 '+JSON.stringify(tn));
  at=await months(p,4,'pet');await clearModals(p);
  const y27=await p.evaluate(()=>{const W=__LS.W,r=W.history.find(h=>h.year===2027&&h.down);return r&&{hq:r.hq,ours:r.ours.length,ky:r.ours.some(x=>x.st==='KY')}});
  ok(at.y===2027&&at.m===11&&y27&&y27.hq&&y27.ky,'2027 races decided with the party in Kentucky '+JSON.stringify(y27));
  at=await months(p,1,'pet');await clearModals(p);
  ok(at.y===2028&&at.m===0,'reached January 2028 '+JSON.stringify(at));
  // January 2028: the founder heads the list of nominees
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(150);
  const nom=await p.evaluate(()=>{const L=__LS,o=L.presOptions()[0];return{lead:o.lead,role:o.role,q:L.petQualified(L.W,2028).length,txt:document.querySelector('#hqbody .pres').textContent}});
  ok(nom.lead&&nom.role.includes('founder'),'founder is the first choice '+JSON.stringify({lead:nom.lead,role:nom.role}));
  ok(nom.q>=2&&nom.txt.includes('Banked petitions'),'banked petitions shown '+nom.q);
  await p.screenshot({path:shot('found-nominate.png')});
  const tmpl=await p.evaluate(()=>({D:__LS.G.opp.D.name,R:__LS.G.opp.R.name,diff:__LS.G.diff}));
  await p.click('#prDirect');await p.waitForTimeout(300);
  const c=await p.evaluate(()=>{const L=__LS,G=L.G;return{scr:document.querySelector('.screen.on').id,y:G.cycle.year,phase:G.phase,D:G.opp.D.name,R:G.opp.R.name,diff:G.diff,tn:G.st.TN.sig,lead:G.cand.name===L.W.parties.P.bench[0].name}});
  ok(c.scr==='game'&&c.y===2028&&c.phase==='campaign'&&c.lead,'2028 campaign under direct control '+JSON.stringify(c));
  ok(c.D===tmpl.D&&c.R===tmpl.R&&c.diff===tmpl.diff,'opponents and difficulty from setup '+JSON.stringify([tmpl,c]));
  ok(c.tn>=275,'banked signatures carried into the campaign');
  await p.screenshot({path:shot('found-campaign.png')});
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;while(L.G.phase==='campaign')L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()});
  await p.waitForTimeout(200);await p.click('#rHQ');await p.waitForTimeout(600);
  const back=await p.evaluate(()=>{const W=__LS.W;return{y:W.hq.y,m:W.hq.m,camp:W.history.some(h=>h.year===2028&&h.pv&&!h.down),down:W.history.some(h=>h.year===2028&&h.down&&h.hq),lead:W.parties.P.bench.some(c=>c.prev&&c.prevYear===2028)||!!W.parties.P.president}});
  ok(back.y===2028&&back.m===11&&back.camp&&back.down&&back.lead,'back at headquarters for election night 2028 '+JSON.stringify(back));
  await clearModals(p);
  await p.click('[data-hqtab="state"]');await p.waitForTimeout(100);
  ok(await p.$('[data-hqmode="res"]'),'"2028 result" map once the party has run');
  const fin=await p.evaluate(()=>{const L=__LS;L.AUTO=true;for(let i=0;i<12;i++)L.hqEndMonth();const W=L.W,c=L.powerCount();
    return{y:W.hq.y,m:W.hq.m,y29:W.history.some(h=>h.year===2029&&h.down),sum:[c.senate.D+c.senate.R+c.senate.P,c.governor.D+c.governor.R+c.governor.P,c.house.D+c.house.R+c.house.P]}});
  ok(fin.y===2029&&fin.m===11&&fin.y29&&fin.sum.join()==='100,50,435','on into 2029 '+JSON.stringify(fin));
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: found a party');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
