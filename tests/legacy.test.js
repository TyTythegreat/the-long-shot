// The long game (roadmap R8): the 2030 census (projection, the count, seats and electoral votes, new districts),
// voter groups drifting, achievements and the legacy score, retiring, saves (including an older save past 2030
// that takes the census on load), and a new game putting everything back.
const {open,shot}=require('./lib');
async function clearModals(p){for(let i=0;i<8;i++){await p.waitForTimeout(150);if(await require('./lib').passNight(p))continue;if(await p.$eval('#modal',m=>m.hidden))return;
  const c=await p.$('#mbody .choice');if(c){await c.click();continue}for(const id of['#nContinue','#mNext','#lgClose']){const n=await p.$(id);if(n){await n.click();break}}}}
const runTo=(p,y,m)=>p.evaluate(([y,m])=>{const L=__LS,W=L.W;L.AUTO=true;W.hq.autoPlan=true;let n=0;
  while((W.hq.y<y||W.hq.y===y&&W.hq.m<m)&&n++<80){L.hqEnqueue({a:'fund'});L.hqEndMonth()}
  L.AUTO=false;L.showHQ();return{y:W.hq.y,m:W.hq.m}},[y,m]);
const totals=p=>p.evaluate(()=>{const L=__LS,S=L.STATES.filter(s=>s.ab!=='DC');return{ev:L.ENT.reduce((t,e)=>t+e.ev,0),seats:S.reduce((t,s)=>t+L.houseSeats(s.ab),0),
  dist:S.every(s=>L.districts(s.ab).length===L.houseSeats(s.ab)),tx:L.SM.TX.ev,ca:L.SM.CA.ev,txE:L.EM.TX.ev,drift:L.BLOCS.some(b=>b.sh!==b.sh0)}});
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:12,viewport:{width:1360,height:900}});

  // The method and the data: 2020 populations give today's seats; the projection matches the January 2026 consensus
  const m=await p.evaluate(()=>{const L=__LS,s20=L.apportion(L.POP20),pr=L.projectedCensus(2030).seats;
    return{same:Object.keys(L.SEATS20).every(k=>s20[k]===L.SEATS20[k]),pr:['TX','FL','CA','NY','GA','NC','AZ','ID','UT','IL','MN','OR','PA','RI','WI','MI','OH'].map(k=>k+(pr[k]-L.SEATS20[k]))}});
  ok(m.same,'Huntington-Hill on 2020 populations reproduces today\'s seats');
  ok(m.pr.join(' ')==='TX4 FL3 CA-4 NY-2 GA1 NC1 AZ1 ID1 UT1 IL-1 MN-1 OR-1 PA-1 RI-1 WI-1 MI0 OH0','2030 projection '+m.pr.join(' '));

  await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();L.newGame();for(let t=0;t<18;t++)L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()});
  await p.click('#rHQ');await p.waitForTimeout(300);await clearModals(p);
  const t0=await totals(p);
  ok(t0.ev===538&&t0.seats===435&&t0.tx===40&&t0.ca===54&&!t0.drift,'2028 seats and voter groups as today '+JSON.stringify(t0));
  ok(await p.$('#hqLeg'),'Legacy button in the header');

  // Projection in the Elections tab before the count
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(150);
  ok(/projected to move these House seats/.test(await p.textContent('#hqbody')),'projected census in the Elections tab');

  // A first House seat: an achievement, and office time starts counting
  await p.evaluate(()=>{const W=__LS.W,o=W.offices['house-OH'];o.split.R-=1;o.split.P=(o.split.P||0)+1});
  await runTo(p,2029,2);
  const a1=await p.evaluate(()=>{const L=__LS,W=L.W,Lg=L.ensureLegacy(W);return{ach:Object.keys(Lg.ach),acc:Lg.acc,score:L.legacyScore(W).total,news:W.hq.news.some(n=>/Achievement: First House seat/.test(n.x))}});
  ok(a1.ach.includes('house1')&&a1.acc>0&&a1.score>=10&&a1.news,'first House seat unlocks an achievement '+JSON.stringify(a1));

  // Into 2031: the census
  await p.evaluate(()=>{const o=__LS.W.parties.P.org;o.N=.7;o.reputation=75;o.treasury=Math.max(o.treasury,40)});
  await runTo(p,2031,1);
  const c=await p.evaluate(()=>{const L=__LS,W=L.W,c=L.currentCensus(W);return c&&{y:c.y,ch:L.seatChanges(c,L.SEATS20).length,tx:c.seats.TX,ca:c.seats.CA,news:W.hq.news.some(n=>/2030 census is in/.test(n.x))}});
  const t1=await totals(p);
  ok(c&&c.y===2030&&c.ch>=10&&c.tx>=41&&c.ca<=49&&c.news,'the 2030 census is taken in January 2031 '+JSON.stringify(c));
  ok(t1.ev===538&&t1.seats===435&&t1.dist&&t1.tx===c.tx+2&&t1.txE===t1.tx&&t1.drift,'seats, electoral votes, districts and voter groups move '+JSON.stringify(t1));
  const bl=await p.evaluate(()=>{const B=__LS.BLOCS,s=B.reduce((t,b)=>t+b.sh,0),s0=B.reduce((t,b)=>t+b.sh0,0);return{s,s0,prog:B.find(b=>b.id==='prog').sh>B.find(b=>b.id==='prog').sh0,est:B.find(b=>b.id==='est').sh<B.find(b=>b.id==='est').sh0}});
  ok(Math.abs(bl.s-bl.s0)<.002&&bl.prog&&bl.est,'voter groups drift and still add up '+JSON.stringify(bl));

  // The announcement and the census map
  await p.evaluate(()=>{__LS.W.census.show=2030;__LS.censusEvent(()=>{})});await p.waitForTimeout(250);
  ok(/census moves/.test(await p.textContent('#mtitle')),'census announcement');
  await p.screenshot({path:shot('legacy-census.png')});
  await p.click('#mbody .choice');await p.waitForTimeout(120);await p.click('#mNext');await p.waitForTimeout(250);
  ok(await p.$('[data-hqmode="cen"].on')&&/Gained House seats/.test(await p.textContent('#hqlegend')),'census map view');
  await p.click('[data-hqtab="cal"]');await p.waitForTimeout(150);
  const tx=await p.textContent('#hqbody');ok(/The 2030 census set House seats/.test(tx)&&/Voter groups since 2028/.test(tx),'census and voter groups in the Elections tab');

  // Legacy view, then retire
  await p.click('#hqLeg');await p.waitForTimeout(250);
  ok((await p.$$('#mbody .ach .got')).length>=1&&await p.$('#mbody .ltiles'),'legacy view shows score and achievements');
  await p.screenshot({path:shot('legacy-view.png')});
  await p.click('#lgRetire');await p.waitForTimeout(120);await p.click('#lgYes');await p.waitForTimeout(250);
  const fin=await p.evaluate(()=>({k:document.querySelector('#mbody .kick').textContent,r:__LS.W.legacy.retired}));
  ok(/history remembers/.test(fin.k)&&fin.r>0,'retiring shows the verdict '+JSON.stringify(fin));
  await p.screenshot({path:shot('legacy-final.png')});
  await p.click('#lgClose');await p.waitForTimeout(200);

  // Reload: the census and the legacy come back
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  const t2=await totals(p),lg=await p.evaluate(()=>({ach:Object.keys(__LS.W.legacy.ach).length,r:__LS.W.legacy.retired}));
  ok(t2.ev===538&&t2.tx===t1.tx&&t2.drift&&lg.ach>=1&&lg.r>0,'census, voter groups and legacy survive a reload '+JSON.stringify({t2,lg}));

  // An older save (schema 10, no census) already past 2030 takes the census when it loads
  await p.evaluate(()=>{const k='longshot.save.v3',d=JSON.parse(localStorage.getItem(k));d.schema=10;delete d.W.census;delete d.W.legacy;localStorage.setItem(k,JSON.stringify(d))});
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  const mg=await p.evaluate(()=>{const L=__LS,c=L.currentCensus(L.W);return{y:c&&c.y,tx:L.SM.TX.ev}});
  ok(mg.y===2030&&mg.tx>=43,'an older save past 2030 takes the census on load '+JSON.stringify(mg));

  // A new game starts from today's map
  const nw=await p.evaluate(()=>{const L=__LS;L.newDraft();return{tx:L.SM.TX.ev,ca:L.EM.CA.ev,drift:L.BLOCS.some(b=>b.sh!==b.sh0)}});
  ok(nw.tx===40&&nw.ca===54&&!nw.drift,'a new game resets seats and voter groups '+JSON.stringify(nw));

  // Back to the saved game, and on to 2033 (the 2032 elections on the new map)
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  await runTo(p,2033,1);
  const end=await p.evaluate(()=>{const L=__LS,W=L.W,h=W.offices['house-TX'],pc=L.powerCount(W);return{y:W.hq.y,txSeats:h.seats,txSplit:Object.values(h.split).reduce((a,b)=>a+b,0),house:pc.house.D+pc.house.R+pc.house.P,score:L.legacyScore(W).total}});
  console.log(JSON.stringify(end));
  ok(end.y===2033&&end.txSeats===end.txSplit&&end.txSeats>=41&&end.house===435,'the 2032 House is elected on the new seats '+JSON.stringify(end));
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: the long game');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
