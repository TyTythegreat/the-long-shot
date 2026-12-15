// Party headquarters (roadmap R1): from the 2028 results into the monthly loop, through the UI and in bulk.
const {open,shot}=require('./lib');
// A passive 2028 run as a shortcut to headquarters; the ballot team stays off so the money it would spend on
// petitions reaches the party treasury, as these checks assume.
async function finishCampaign(p){await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft().assist={ballot:false};L.newGame();for(let t=0;t<18;t++)L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()})}
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:42,viewport:{width:1360,height:900}});
  await finishCampaign(p);
  ok(await p.$('#rHQ'),'results screen offers party headquarters');
  await p.screenshot({path:shot('hq-results.png'),fullPage:false});
  await p.click('#rHQ');await p.waitForTimeout(400);
  const start=await p.evaluate(()=>{const W=__LS.W,o=W.parties.P.org;return{scr:document.querySelector('.screen.on').id,y:W.hq.y,m:W.hq.m,members:o.members,t:o.treasury,bench:W.parties.P.bench.length,ch:Object.keys(o.chapters).length}});
  ok(start.scr==='hq'&&start.y===2029&&start.m===0&&start.ch===51&&start.bench>=4,'HQ opens in January 2029 '+JSON.stringify(start));
  // Use the UI: national actions, a state action, a training, then end the month
  await p.click('[data-hqa="drive"]');await p.click('[data-hqa="fund"]');
  await p.click('#hqm path[data-s="OH"]');await p.waitForTimeout(150);
  await p.click('[data-hqa="chapter"]');
  const q=await p.evaluate(()=>__LS.W.hq.queue.map(q=>q.a).join());
  ok(q==='drive,fund,chapter','three actions queued: '+q);
  ok(await p.$eval('[data-hqa="media"]',e=>e.disabled).catch(()=>true),'action limit reached');
  await p.screenshot({path:shot('hq-state.png')});
  await p.click('#hqEnd');
  for(let i=0;i<6;i++){await p.waitForTimeout(150);if(await p.$eval('#modal',m=>m.hidden))break;const c=await p.$('#mbody .choice');if(c){await c.click();continue}const n=await p.$('#mNext');if(n)await n.click()}
  const m1=await p.evaluate(()=>({m:__LS.W.hq.m,q:__LS.W.hq.queue.length,news:__LS.W.hq.news.length}));
  ok(m1.m===1&&m1.q===0,'month advanced '+JSON.stringify(m1));
  // Convention
  await p.click('[data-hqtab="plat"]');await p.click('[data-hqa="convention"]');await p.waitForTimeout(150);
  await p.selectOption('#cvI','crime');await p.waitForTimeout(100);
  const opt=await p.$('#mbody .opt:not(.on)');if(opt)await opt.click();
  await p.click('#cvAdopt');await p.click('#cvDone');await p.waitForTimeout(150);
  const cv=await p.evaluate(()=>({last:__LS.W.hq.lastConv,ap:__LS.W.hq.apSpent}));
  ok(cv.last===2029*12+1&&cv.ap===2,'convention held '+JSON.stringify(cv));
  for(const t of['bench','cal','state','act']){await p.click(`[data-hqtab="${t}"]`);await p.waitForTimeout(80)}
  await p.click('[data-hqtab="cal"]');await p.screenshot({path:shot('hq-cal.png')});
  // Reload mid-year: HQ comes back
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(400);
  const back=await p.evaluate(()=>({scr:document.querySelector('.screen.on').id,m:__LS.W.hq.m,conv:__LS.W.hq.lastConv}));
  ok(back.scr==='hq'&&back.m===1&&back.conv===2029*12+1,'HQ restored after reload '+JSON.stringify(back));
  // Bulk: 36 months with a simple bot, check the numbers stay sane
  const bulk=await p.evaluate(()=>{const L=__LS;L.AUTO=true;const W=L.W,o=()=>W.parties.P.org,S=L.STATES.filter(s=>s.ab!=='DC'),bad=[];
    for(let i=0;i<36;i++){const top=[...S].sort((a,b)=>o().chapters[b.ab]-o().chapters[a.ab]);
      if(o().treasury<2)L.hqEnqueue({a:'fund'});L.hqEnqueue({a:'chapter',s:top[5+i%10].ab});L.hqEnqueue({a:i%3?'drive':'recruit',s:top[i%5].ab,aim:'house'});
      L.hqEndMonth();const x=o(),ch=Object.values(x.chapters);
      if(!(x.members>0&&ch.every(v=>v>=0&&v<=100)&&x.reputation>=0&&x.reputation<=100&&x.unity>=0&&x.unity<=100))bad.push(i)}
    const x=o();return{y:W.hq.y,m:W.hq.m,members:x.members,t:+x.treasury.toFixed(1),s:+L.hqStanding().toFixed(3),bench:W.parties.P.bench.length,bad,elections:W.hq.news.filter(n=>/Election Day/.test(n.x)).length}});
  console.log(JSON.stringify(bulk));
  ok(bulk.bad.length===0,'values in range');ok(bulk.y===2032&&bulk.m===1,'calendar advanced 36 months');ok(bulk.elections===3,'Election Days 2029, 2030, 2031 noted');
  ok(bulk.t>-5&&bulk.s>.01&&bulk.s<.45,'treasury and support plausible');
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: party headquarters');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
