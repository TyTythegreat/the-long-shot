// Checks the multi-election scaffolding: calendar, offices, races, the world record and the v3 save.
const {open}=require('./lib');
(async()=>{
  const {b,p,errs}=await open();
  const out=await p.evaluate(()=>{
    const L=window.__LS,fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
    // Calendar
    const ed=y=>{const d=L.electionDay(y);return`${d.getMonth()+1}/${d.getDate()}`};
    ok(ed(2028)==='11/7'&&ed(2030)==='11/5'&&ed(2032)==='11/2'&&ed(2026)==='11/3','election days');
    const s28=L.makeSeason(2028);ok(s28.beats.map(b=>b.turn).join()==='9,11,14,14,15,16','2028 beat turns');
    ok(s28.tStart(0).getMonth()===2&&s28.tStart(0).getDate()===7,'2028 starts March 7');
    const s32=L.makeSeason(2032);ok(s32.kind==='presidential'&&s32.beats.length===6,'2032 season');
    const s30=L.makeSeason(2030);ok(s30.kind==='midterm'&&s30.turns===12,'2030 midterm season');
    // Offices
    const cnt={};for(const l of Object.values(L.SENATE_CLASS))for(const ab of l)cnt[ab]=(cnt[ab]||0)+1;
    ok(Object.keys(cnt).length===50&&Object.values(cnt).every(n=>n===2),'each state has two Senate classes');
    const k=(y,kind)=>L.racesFor(y).filter(r=>r.kind===kind).length;
    ok(k(2028,'senate')===35&&k(2027,'senate')===1&&k(2030,'senate')===33&&k(2032,'senate')===33,'Senate seats up by year, with the MN 2027 and TN 2028 specials');
    ok(k(2028,'governor')===11&&k(2030,'governor')===36&&k(2027,'governor')===3&&k(2029,'governor')===2,'governor races by year');
    ok(L.racesFor(2028).filter(r=>r.kind==='house').reduce((a,r)=>a+r.seats,0)===435,'435 House seats');
    ok(k(2028,'president')===1&&k(2030,'president')===0,'presidential years');
    // A campaign creates a world
    L.AUTO=true;L.newDraft();const G=L.newGame(),W=L.W;
    ok(W&&G.wid===W.id&&W.parties.P.name===G.party.name&&G.cycle.year===2028,'world created at launch');
    ok(Object.keys(W.offices).length===1+100+50+50,'office count');
    const db=L.simulateDownballot(2028);ok(db.length===35+11+50&&db.every(r=>['t','d','r'].includes(r.win)),'down-ballot races resolve');
    const off=Object.values(W.offices),sen=off.filter(o=>o.kind==='senate'),gov=off.filter(o=>o.kind==='governor');
    const nOf=(a,f)=>a.filter(f).length;
    ok(sen.every(o=>o.holder)&&gov.every(o=>o.holder),'every Senate seat and governorship has a holder');
    ok(nOf(sen,o=>o.holder.caucus==='D')===56&&nOf(sen,o=>o.holder.party==='R')===44&&nOf(gov,o=>o.holder.party==='D')===30,'2027 totals: Senate 56-44, governors 30-20');
    ok(nOf(sen,o=>o.holder.flipped2026)===9&&nOf(gov,o=>o.holder.flipped2026)===6,'2026 flips: 9 Senate, 6 governor');
    const nc=L.nextCycle();ok(nc.year===2030&&nc.kind==='midterm'&&!nc.playable,'next cycle is the 2030 midterm');
    for(let t=0;t<18;t++)L.endTurn();
    L.computeFinal();L.showResults();
    ok(L.W.history.length===1&&L.W.history[0].year===2028&&L.W.stage==='between','result recorded');
    ok(L.W.offices.pres.holder.since===2029,'presidency updated');
    const d=L.loadSave();ok(d&&d.schema===11&&d.W&&d.W.history.length===1,'current save holds the world');
    return{fails,hist:L.W.history[0].pv,won:L.W.history[0].won.length,ballot:Object.keys(L.W.parties.P.ballot).length};
  });
  // Reload: the world comes back with the campaign
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(500);
  const back=await p.evaluate(()=>({h:__LS.W&&__LS.W.history.length,same:__LS.G.wid===__LS.W.id}));
  if(back.h!==1||!back.same)out.fails.push('world restored on continue');
  // A v1 save is imported once, and not again after "new game"
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();const g=L.newGame();delete g.wid;delete g.cycle;
    localStorage.clear();localStorage.setItem('longshot2028.save.v1',JSON.stringify(g))});
  await p.reload();await p.waitForTimeout(300);
  const imp=await p.evaluate(()=>!!__LS.loadSave());
  await p.click('#bCont');await p.waitForTimeout(400);
  const mig=await p.evaluate(()=>({w:!!__LS.W,wid:__LS.G.wid===__LS.W.id,v1:!!localStorage.getItem('longshot2028.save.v1'),v3:!!localStorage.getItem('longshot.save.v3')}));
  if(!imp||!mig.w||!mig.wid||!mig.v1||!mig.v3)out.fails.push('v1 import '+JSON.stringify({imp,...mig}));
  await p.evaluate(()=>{localStorage.removeItem('longshot.save.v3');localStorage.setItem('longshot.save.v1-imported','1')});
  if(await p.evaluate(()=>__LS.hasSave()))out.fails.push('v1 save re-imported after clearing');
  console.log(JSON.stringify({pv:out.hist,won:out.won,ballotLines:out.ballot}));
  console.log(out.fails.length?'FAIL: '+out.fails.join('; '):'PASS: world, calendar, offices, races and saves');
  console.log(errs.length?errs:'no page errors');await b.close();process.exit(out.fails.length||errs.length?1:0)})();
