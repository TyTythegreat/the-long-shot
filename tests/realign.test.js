// Realignment: a major party that falls behind yours loses its own voters and can collapse.
// Two-way strategic voting (squeezeThird), the national poll, erosion each month, the collapse event and its
// switchers, the strength card and Rivals tab, the achievement, and the state surviving a reload.
const {open,shot,passNight}=require('./lib');
async function clearModals(p){for(let i=0;i<8;i++){await p.waitForTimeout(150);if(await passNight(p))continue;if(await p.$eval('#modal',m=>m.hidden))return;
  const c=await p.$('#mbody .choice');if(c){await c.click();continue}for(const id of['#nContinue','#mNext']){const n=await p.$(id);if(n){await n.click();break}}}}
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:21,viewport:{width:1360,height:900}});
  await p.evaluate(()=>{const L=__LS;L.AUTO=true;L.newDraft();L.newGame();for(let t=0;t<18;t++)L.endTurn();L.computeFinal();L.AUTO=false;L.showResults()});
  await p.click('#rHQ');await p.waitForTimeout(300);await clearModals(p);

  // Strategic voting runs both ways
  const sq=await p.evaluate(()=>{const L=__LS;
    const a=L.squeezeThird({t:.35,d:.4,r:.2},{D:0,R:0},.8),b=L.squeezeThird({t:.35,d:.4,r:.2},{D:0,R:1},.8),
      c=L.squeezeThird({t:.15,d:.45,r:.4},{D:0,R:1},.8),d=L.squeezeThird({t:.35,d:.2,r:.4},{D:0,R:0},.8);
    const tot=x=>+(x.t+x.d+x.r).toFixed(6);return{a,b,c,d,ta:tot(a),tb:tot(b)}});
  ok(Math.abs(sq.a.r-.164)<1e-6&&Math.abs(sq.a.t-.3788)<1e-6&&sq.ta===.95,'a third-place party loses some voters, mostly to the closer leader '+JSON.stringify(sq.a));
  ok(sq.b.r<sq.a.r&&sq.b.t>sq.a.t&&sq.tb===.95,'a collapsing party loses far more '+JSON.stringify(sq.b));
  ok(sq.c.t===.15&&sq.c.r===.4,'nothing happens when your party is the one in third');
  ok(sq.d.d<.2&&sq.d.r>.4&&sq.d.t<.36,'voters of a third-place party you are far from mostly go to the other side '+JSON.stringify(sq.d));

  // The national poll
  const np=await p.evaluate(()=>{const L=__LS,W=L.W,q=L.natPoll(W);return{q,s:L.hqStanding(W),rl:JSON.stringify(L.realignOf(W))}});
  ok(Math.abs(np.q.P+np.q.D+np.q.R-.98)<1e-6&&Math.abs(np.q.P-np.s)<1e-9&&np.q.D>0&&np.q.R>0,'the national poll adds up '+JSON.stringify(np));

  // Make the party big and right-leaning enough to pass the Republicans
  const big=await p.evaluate(()=>{const L=__LS,W=L.W,o=W.parties.P.org;o.N=.85;o.reputation=80;o.treasury=Math.max(o.treasury,40);
    for(const s of L.STATES)o.chapters[s.ab]=Math.max(o.chapters[s.ab]||0,50);
    L.fillFrom(W.parties.P.platform,{e:.3,s:.55,n:.6});const q=L.natPoll(W);return{q,fr:L.partyFR(W)}});
  ok(big.q.P>big.q.R&&big.fr>.6,'a big right-leaning party polls ahead of the Republicans '+JSON.stringify(big));

  // A month ahead of them: their coalition starts to come apart, and national support picks some of it up
  const m1=await p.evaluate(()=>{const L=__LS,W=L.W;L.AUTO=true;const e0=W.realign.R.e,s0=L.standingParts(W);L.hqEnqueue({a:'fund'});L.hqEndMonth();
    const e1=W.realign.R.e;W.realign.R.e=.6;const s1=L.standingParts(W);W.realign.R.e=e1;L.AUTO=false;return{e0,e1,ahead:W.realign.R.ahead,sw0:s0.realign,sw1:s1.realign,t0:s0.total,t1:s1.total}});
  ok(m1.e1>m1.e0&&m1.ahead===1,'outpolling a party erodes it '+JSON.stringify(m1));
  ok(m1.sw0>=0&&m1.sw1>m1.sw0&&m1.t1>m1.t0,'switchers add to national support '+JSON.stringify(m1));

  // The collapse
  const pre=await p.evaluate(()=>{const L=__LS,W=L.W,pc=L.powerCount(W);W.realign.R.e=.97;L.rlBump(W,'R',.05,'test');return{gone:W.realign.R.gone,show:W.realign.show,P:pc.house.P+pc.senate.P+pc.governor.P,R:pc.house.R+pc.senate.R+pc.governor.R,sw:L.rlSwitchers(W,'R')}});
  ok(pre.gone>0&&pre.show==='R','reaching the end breaks the party apart '+JSON.stringify({gone:pre.gone,show:pre.show}));
  await p.evaluate(()=>{const L=__LS;L.hqEnqueue({a:'fund'});L.hqEndMonth()});await p.waitForTimeout(300);
  for(let i=0;i<6;i++){if(await passNight(p))continue;const t=await p.$eval('#mtitle',x=>x.textContent).catch(()=>'');if(t.includes('breaking apart'))break;
    const c=await p.$('#mbody .choice');if(c){await c.click();await p.waitForTimeout(120);const n=await p.$('#mNext');if(n)await n.click();await p.waitForTimeout(200)}else break}
  const title=await p.$eval('#mtitle',x=>x.textContent).catch(()=>'');
  ok(title.includes('Republicans are breaking apart'),'the collapse event opens: '+title);
  await p.screenshot({path:shot('realign-event.png')});
  const doors=await p.$$eval('#mbody .choice',bs=>bs.map(b=>b.textContent));
  if(doors.some(t=>t.includes('Open the doors'))){const bs=await p.$$('#mbody .choice');for(const bb of bs)if((await bb.textContent()).includes('Open the doors')){await bb.click();break}}
  else{const c=await p.$('#mbody .choice');if(c)await c.click()}
  await p.waitForTimeout(150);const res=await p.textContent('#mbody .res').catch(()=>'');await p.click('#mNext').catch(()=>{});await p.waitForTimeout(200);await clearModals(p);
  const post=await p.evaluate(()=>{const L=__LS,W=L.W,pc=L.powerCount(W);L.checkLegacy(W);return{show:W.realign.show,P:pc.house.P+pc.senate.P+pc.governor.P,R:pc.house.R+pc.senate.R+pc.governor.R,ach:!!(W.legacy&&W.legacy.got&&W.legacy.got.whig!=null)||JSON.stringify(W.legacy||{}).includes('whig')}});
  ok(!post.show,'the event is shown once');
  ok(doors.some(t=>t.includes('Open the doors'))?post.P>pre.P&&post.R<pre.R:true,'switchers join when the doors open '+JSON.stringify({pre:[pre.P,pre.R],post:[post.P,post.R],res}));
  ok(post.ach,'the Realignment achievement is earned');

  // Shown at headquarters
  await p.click('[data-hqtab="act"]').catch(()=>{});await p.waitForTimeout(150);
  const card=await p.textContent('.strength').catch(()=>'');
  ok(card.includes('National poll')&&card.includes('broke apart'),'the strength card shows the national poll and the collapse: '+card.slice(0,300));
  await p.click('[data-hqtab="riv"]');await p.waitForTimeout(150);
  const riv=await p.textContent('#hqbody');
  ok(/Broken apart in \d{4}/.test(riv)&&riv.includes('are the two main parties'),'the Rivals tab shows the collapse and the new two-party race');
  await p.screenshot({path:shot('realign-rivals.png'),fullPage:true});

  // Survives a reload
  const before=await p.evaluate(()=>JSON.stringify(__LS.W.realign));
  await p.evaluate(()=>{location.reload()});await p.waitForTimeout(400);await p.click('#bCont');await p.waitForTimeout(300);await clearModals(p);
  const after=await p.evaluate(()=>JSON.stringify(__LS.W.realign));
  ok(before===after,'realignment survives a reload');

  // A year on: elections and erosion keep running without errors
  const fin=await p.evaluate(()=>{const L=__LS,W=L.W;L.AUTO=true;W.hq.autoPlan=true;let n=0;const y=W.hq.y+1;
    while(W.hq.y<y&&n++<14){L.hqEnqueue({a:'fund'});L.hqEndMonth()}return{y:W.hq.y,e:[W.realign.D.e,W.realign.R.e],st:+L.hqStanding(W).toFixed(3)}});
  ok(fin.e.every(x=>x>=0&&x<=1)&&fin.st>0&&fin.st<=.55,'a year on, the numbers stay in range '+JSON.stringify(fin));
  console.log(JSON.stringify({sq:sq.a,np:np.q,big:big.q,m1,fin}));
  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: realign');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
