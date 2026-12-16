// Living rivals (roadmap R7): threat and mood, a party copying one of your issues, triangulation in January,
// campaigns against you in an election year and your counter-campaign, a copied issue becoming law, and the
// rivals' positions surviving a reload.
const {open,shot}=require('./lib');
async function clearModals(p){for(let i=0;i<8;i++){await p.waitForTimeout(150);if(await require('./lib').passNight(p))continue;if(await p.$eval('#modal',m=>m.hidden))return;
  const c=await p.$('#mbody .choice');if(c){await c.click();continue}for(const id of['#nContinue','#mNext']){const n=await p.$(id);if(n){await n.click();break}}}}
async function choose(p,label){const bs=await p.$$('#mbody .choice');for(const b of bs){if((await b.textContent()).includes(label)){await b.click();await p.waitForTimeout(120);
  const res=await p.textContent('#mbody .res');await p.click('#mNext');await p.waitForTimeout(150);return res}}return null}
const runTo=(p,y,m)=>p.evaluate(([y,m])=>{const L=__LS,W=L.W;L.AUTO=true;W.hq.autoPlan=true;let n=0;
  while((W.hq.y<y||W.hq.y===y&&W.hq.m<m)&&n++<60){L.hqEnqueue({a:'fund'});L.hqEndMonth()}
  L.AUTO=false;L.showHQ();return{y:W.hq.y,m:W.hq.m}},[y,m]);
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:12,viewport:{width:1360,height:900}});
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();L.newGame();for(let t=0;t<18;t++)L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()});
  await p.click('#rHQ');await p.waitForTimeout(300);await clearModals(p);

  // Threat and mood
  const t0=await p.evaluate(()=>{const L=__LS,W=L.W;L.ensureRivals(W);
    return{st:L.hqStanding(W),t:['D','R'].map(q=>L.threatOf(W,q)),m:['D','R'].map(q=>L.rivalMood(W,q)),from:L.fromOf(W,'D')+L.fromOf(W,'R'),
      same:['D','R'].every(q=>['e','s','n'].every(a=>L.PARTY[q][a]===L.PARTY0[q][a]))}});
  ok(t0.t.every(x=>x>=0&&x<=1)&&t0.m.every(x=>['quiet','wary','hostile','court'].includes(x))&&Math.abs(t0.from-1)<1e-9&&t0.same,'threat, mood and vote origin are sane at the start '+JSON.stringify(t0));
  const tiny=await p.evaluate(()=>{const L=__LS,W=L.W,o=W.parties.P.org,n=o.N;o.N=.02;const r=['D','R'].map(q=>L.rivalMood(W,q));o.N=n;return r});
  ok(tiny.every(x=>x==='quiet'),'a party nobody has heard of is ignored '+JSON.stringify(tiny));

  // Make the party big enough for the major parties to notice (this seed's bot run ends small)
  const big=await p.evaluate(()=>{const L=__LS,W=L.W,o=W.parties.P.org;o.N=.8;o.reputation=80;o.treasury=Math.max(o.treasury,40);
    ['OH','PA','MI','WI','AZ','NV','GA','NC','CO','ME'].forEach(ab=>o.chapters[ab]=Math.max(o.chapters[ab]||0,45));
    return{st:+L.hqStanding(W).toFixed(3),t:['D','R'].map(q=>+L.threatOf(W,q).toFixed(2)),m:['D','R'].map(q=>L.rivalMood(W,q))}});
  ok(big.st>=.2&&big.m.some(x=>x!=='quiet'),'a big party gets noticed '+JSON.stringify(big));

  // The Rivals tab
  await p.click('[data-hqtab="riv"]');await p.waitForTimeout(150);
  ok((await p.$$('#hqbody .rival')).length===2&&await p.$('#hqbody .compass'),'Rivals tab shows both parties and the compass');

  // A party copies one of your issues; you call it a pale copy
  const sq0=await p.evaluate(()=>__LS.rivalSqueeze(__LS.W));
  await p.evaluate(()=>{const L=__LS,W=L.W;W.parties.P.org.reputation=70;L.rivalEvent(()=>{},'coopt')});await p.waitForTimeout(250);
  const title=await p.evaluate(()=>!document.querySelector('#modal').hidden&&document.querySelector('#mtitle').textContent);
  ok(/copy your/.test(title||''),'co-opt event '+title);
  let cp=null;
  if(title){await p.screenshot({path:shot('rivals-coopt.png')});await choose(p,'pale copy');
    cp=await p.evaluate(()=>{const L=__LS,W=L.W;for(const q of['D','R'])for(const id in W.rivals[q].adopted){const a=W.rivals[q].adopted[id];
        const mine=L.optOf(W.parties.P.platform,id),theirs=L.optOf(L.partyPlat(q,W),id);return{q,id,fight:a.fight,mine:mine[0],theirs:theirs[0],sq:L.rivalSqueeze(W),cand:L.cooptCands(W,q).some(c=>c.is.id===id)}}return null});
    ok(cp&&cp.fight===1&&cp.mine===cp.theirs&&cp.sq>sq0&&!cp.cand,'the copied position is now theirs and squeezes you '+JSON.stringify({sq0,cp}))}

  // Into the 2030 election year: triangulation and targeted states
  await runTo(p,2030,1);
  const tri=await p.evaluate(()=>{const L=__LS,W=L.W;return['D','R'].map(q=>{const r=W.rivals[q];return{q,mood:L.rivalMood(W,q),d:r.drift,tg:r.targets,tgY:r.tgY,
    synced:['e','s','n'].every(a=>Math.abs(L.PARTY[q][a]-(L.PARTY0[q][a]+r.drift[a]))<1e-3),mag:Math.hypot(r.drift.e,r.drift.s,r.drift.n)}})});
  ok(tri.some(x=>x.mag>0)&&tri.every(x=>x.synced&&x.mag<=.18+1e-6),'parties triangulate toward you, within limits, and the vote model sees it '+JSON.stringify(tri));
  const hostile=tri.filter(x=>x.mood==='hostile');
  ok(hostile.every(x=>x.tgY===2030&&x.tg.length>0&&x.tg.length<=3),'hostile parties target up to three of your states '+JSON.stringify(hostile));
  const tq=tri.find(x=>x.tg.length);
  if(tq){const ab=tq.tg[0];
    await p.evaluate(ab=>{const W=__LS.W;W.hq.tab='state';W.hq.sel=ab;__LS.showHQ()},ab);await p.waitForTimeout(200);
    ok(await p.$('#hqbody .hqadv.warn')&&await p.$('#hqbody [data-hqa="counter"]'),'State tab warns and offers a counter-campaign');
    await p.screenshot({path:shot('rivals-state.png')});
    const ch0=await p.evaluate(ab=>__LS.W.parties.P.org.chapters[ab],ab);
    const queued=await p.evaluate(ab=>__LS.hqEnqueue({a:'counter',s:ab}),ab);
    await p.evaluate(()=>{__LS.AUTO=true;__LS.hqEndMonth();__LS.AUTO=false;__LS.showHQ()});await clearModals(p);
    const ct=await p.evaluate(ab=>{const L=__LS,W=L.W;return{c:L.countered(W,ab),ch:W.parties.P.org.chapters[ab],again:L.hqEnqueue({a:'counter',s:ab})}},ab);
    ok(queued!==false&&ct.c&&ct.ch>ch0+2&&ct.again===false,'counter-campaign stops the attack and rallies the chapter '+JSON.stringify({ab,ch0,ct}))}
  else console.log('note: no party targeted the player in 2030 with this seed');

  // A copied issue comes due: law if the party holds power, dropped otherwise
  const ex=await p.evaluate(()=>{const L=__LS,W=L.W,idx=W.hq.y*12+W.hq.m,q=L.holdsPower(W,'D')?'D':L.holdsPower(W,'R')?'R':'D',r=W.rivals[q];
    const id=Object.keys(r.adopted)[0]||Object.keys(W.rivals[q==='D'?'R':'D'].adopted)[0]||'guns';
    r.adopted={[id]:{i:idx-48,lv:{}}};L.AUTO=true;L.hqEndMonth();L.AUTO=false;
    return{q,id,power:L.holdsPower(W,q),gone:!r.adopted[id],done:r.done&&r.done[id]!=null,log:r.log.map(x=>x.x).find(x=>/law|drop/.test(x))}});
  ok(ex.gone&&ex.done&&(ex.power?/becomes law/.test(ex.log||''):/drop/.test(ex.log||'')),'a copy expires after four years '+JSON.stringify(ex));
  await clearModals(p);

  // Reload: the rivals' moves come back with the save
  const before=await p.evaluate(()=>JSON.stringify(__LS.PARTY));
  await p.reload();await p.waitForTimeout(300);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  const after=await p.evaluate(()=>({P:JSON.stringify(__LS.PARTY),scr:document.querySelector('.screen.on').id,r:!!__LS.W.rivals}));
  ok(after.P===before&&after.scr==='hq'&&after.r,'rival positions survive a reload '+JSON.stringify({before,after}));

  // A new game starts from the parties' usual positions
  const fresh=await p.evaluate(()=>{const L=__LS;L.newDraft();return['D','R'].every(q=>['e','s','n'].every(a=>L.PARTY[q][a]===L.PARTY0[q][a]))});
  ok(fresh,'a new game resets the major parties');

  // Two more years in bulk
  await p.evaluate(()=>{location.reload()});await p.waitForTimeout(400);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  await runTo(p,2033,0);
  const fin=await p.evaluate(()=>{const L=__LS,W=L.W;return{y:W.hq.y,st:+L.hqStanding(W).toFixed(3),sq:+L.rivalSqueeze(W).toFixed(3),
    ad:['D','R'].map(q=>Object.keys(W.rivals[q].adopted).length),log:['D','R'].map(q=>W.rivals[q].log.length)}});
  console.log(JSON.stringify(fin));
  ok(fin.y===2033&&fin.st>0&&fin.st<1&&fin.sq>=0&&fin.sq<=.06&&fin.ad.every(n=>n<=3),'two more years run '+JSON.stringify(fin));
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: rivals');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
