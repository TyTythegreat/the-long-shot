// Help for new players (roadmap R9): the ballot team files petitions, Fill my schedule books every open slot,
// and difficulty can be changed any time, including at headquarters, where it shapes races, income and how
// hard the major parties push. Also: older saves start with the ballot team off.
const {open,shot}=require('./lib');
(async()=>{
  const fails=[],ok=(c,m)=>{if(!c)fails.push(m)};
  const {b,p,errs}=await open({seed:21,viewport:{width:1360,height:900}});

  // The ballot team: on by default, off when chosen; with it on a campaign that never petitions still makes every ballot
  const team=await p.evaluate(()=>{const L=__LS,run=on=>{const D=L.newDraft();D.assist={ballot:on};L.newGame();const G=L.G;L.AUTO=true;
      const def=G.assist.ballot;for(let t=0;t<18;t++)L.endTurn();L.AUTO=false;return{def,on:L.STATES.filter(s=>G.st[s.ab].status==='on').length}};
    const D=L.newDraft();L.newGame();const dflt=L.G.assist.ballot;
    return{dflt,yes:run(true),no:run(false)}});
  console.log('ballot team',JSON.stringify(team));
  ok(team.dflt===true,'new campaigns start with the ballot team on');
  ok(team.yes.def===true&&team.yes.on>=49,'with the ballot team a passive campaign, which never raises money, still makes nearly every ballot '+team.yes.on);
  ok(team.no.def===false&&team.no.on<10,'without it a passive campaign misses nearly every ballot '+team.no.on);

  // Fill my schedule: every slot booked, petitions due are left room for, a second press books nothing
  const fill=await p.evaluate(()=>{const L=__LS;L.newDraft();L.newGame();L.AUTO=true;L.endTurn();L.endTurn();L.endTurn();L.AUTO=false;const G=L.G;
    const b=L.fillSchedule(),res=L.petitionReserve(G),again=L.fillSchedule();
    return{n:b.length,c:L.slotUsed('c'),cm:L.slotMax('c'),v:L.slotUsed('v'),money:G.money,res,again:again.length,fo:b.filter(q=>q.a==='fo').length,ads:b.filter(q=>q.a==='ads').length}});
  console.log('fill',JSON.stringify(fill));
  ok(fill.c===fill.cm&&fill.v===1,'Fill my schedule books every candidate and running-mate slot');
  ok(fill.money>=fill.res-1e-6,'it leaves money for petitions that are due');
  ok(fill.again===0,'a second press books nothing');
  ok(fill.fo<=3&&fill.ads<=2,'it opens at most three field offices and two ad buys at a time');

  // The button and the ballot switch on screen
  await p.evaluate(()=>{__LS.newDraft();__LS.newGame();__LS.showGame()});await p.waitForTimeout(300);
  ok(!!(await p.$('[data-fill]')),'the Fill my schedule button shows while slots are open');
  await p.click('[data-fill]');await p.waitForTimeout(250);
  ok(!(await p.$('[data-fill]')),'and goes away once the schedule is full');
  await p.click('[data-tab="ballot"]');await p.waitForTimeout(200);
  await p.click('[data-bteam]');await p.waitForTimeout(200);
  ok(await p.evaluate(()=>__LS.G.assist.ballot===false),'the Ballot tab switches the ballot team off');

  // Settings: difficulty changes the running campaign and carries to headquarters and the next campaign
  await p.click('#bSet');await p.waitForTimeout(250);await p.screenshot({path:shot('assist-settings.png')});
  await p.click('[data-sdiff="easy"]');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>__LS.G.diff==='easy'),'difficulty can be changed mid-campaign');
  await p.click('#sTeam');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>__LS.G.assist.ballot===true),'settings switch the ballot team back on');
  await p.click('#sDone');await p.waitForTimeout(150);
  const hq=await p.evaluate(()=>{const L=__LS;L.AUTO=true;for(let t=L.G.turn;t<18;t++){L.fillSchedule();L.endTurn()}L.computeFinal();L.hqStart();L.AUTO=false;
    const W=L.W,mod=L.RACE_MODS.all().find(m=>m.id==='difficulty');const easy={race:mod.t({},{},W),hq:L.diffHQ(W)};
    L.setDifficulty('hard');const hard={race:mod.t({},{},W),diff:W.diff,g:L.G.diff};L.setDifficulty('normal');
    return{wd:'easy',easy,hard,normal:L.diffHQ(W)}});
  console.log('hq',JSON.stringify(hq));
  ok(hq.easy.race>1&&hq.easy.hq.inc>1&&hq.easy.hq.threat<1,'easy helps the party at headquarters');
  ok(hq.hard.race<1&&hq.hard.diff==='hard'&&hq.hard.g==='hard','hard hurts it, and the setting reaches both campaign and world');
  ok(hq.normal.race===1&&hq.normal.inc===1&&hq.normal.threat===1,'realistic changes nothing at headquarters');
  await p.evaluate(()=>__LS.showHQ());await p.waitForTimeout(300);
  for(let i=0;i<6&&!(await p.$eval('#modal',m=>m.hidden));i++){const c=await p.$('#mbody .choice');if(c)await c.click();await p.waitForTimeout(120);for(const id of['#mNext','#nContinue']){const n=await p.$(id);if(n){await n.click();break}}await p.waitForTimeout(120)}
  ok(!!(await p.$('#hqSet')),'headquarters has a settings button');
  await p.click('#hqSet');await p.waitForTimeout(200);
  ok(!(await p.$('#sTeam')),'at headquarters settings show difficulty only');
  await p.click('[data-sdiff="hard"]');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>__LS.W.diff==='hard'),'difficulty can be changed at headquarters');
  await p.click('#sDone');

  // An older save without the ballot team field: it reads as off
  const old=await p.evaluate(()=>{const L=__LS;const g={st:{},queue:[],turn:0,phase:'campaign'};return L.assistOf(g).ballot});
  ok(old===false,'a save from before R9 starts with the ballot team off');

  console.log(fails.length?'FAIL: '+fails.join('; '):'PASS: help for new players');console.log(errs.length?errs:'no page errors');
  await b.close();process.exit(fails.length||errs.length?1:0)})();
