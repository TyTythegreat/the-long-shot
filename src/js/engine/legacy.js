/* ===== Legacy (roadmap R8): achievements, a running score, and retiring =====
 Achievements unlock as they happen (checked every month at headquarters, so results from a campaign count as
 soon as you are back). The legacy score adds up: points for each achievement, office held over time (a House
 seat, a senator, a governor, the presidency, by the month), policies that became law, and your best
 presidential result. Retiring ends the story with a verdict; the save stays, so you can keep playing.
 State: W.legacy = {ach:{id:month}, acc (office points so far), retired (month or 0)}. Saves: schema 11. */
const TIER_PTS={1:10,2:25,3:60};
const presRecs=w=>w.history.filter(h=>h.kind==='presidential'&&!h.down&&!h.auto&&h.pv);
const bestPres=w=>Math.max(0,...presRecs(w).map(h=>h.pv.t));
const presWins=w=>presRecs(w).filter(h=>h.winner==='P').length;
const LEGACY_ACH=[
 {id:'fed',t:1,n:'Federal funding',d:'Win 5% of the presidential vote',chk:w=>bestPres(w)>=.05},
 {id:'house1',t:1,n:'First House seat',d:'Elect a member of Congress',chk:w=>powerCount(w).house.P>0||w.history.some(h=>h.down&&h.won&&h.won.house>0)},
 {id:'gov1',t:1,n:'First governor',d:'Win a governor\'s race',chk:w=>powerCount(w).governor.P>0||w.history.some(h=>h.down&&h.won&&h.won.governor>0)},
 {id:'sen1',t:1,n:'First senator',d:'Win a Senate seat',chk:w=>powerCount(w).senate.P>0||w.history.some(h=>h.down&&h.won&&h.won.senate>0)},
 {id:'ev',t:1,n:'On the board',d:'Win electoral votes',chk:w=>presRecs(w).some(h=>h.ev.t>0)},
 {id:'law',t:1,n:'From idea to law',d:'See one of your policies become law',chk:w=>(w.parties.P.wins||[]).length>0},
 {id:'members',t:1,n:'A million members',d:'Grow the party to a million members',chk:w=>orgOf(w).members>=1e6},
 {id:'decade',t:1,n:'Here to stay',d:'Run the party for ten years',chk:w=>w.hq&&w.hq.hist.length>=120},
 {id:'perot',t:2,n:'Bigger than Perot',d:'Beat Ross Perot\'s 18.9% (1992)',chk:w=>bestPres(w)>.189},
 {id:'moose',t:2,n:'Bull Moose',d:'Beat Theodore Roosevelt\'s 27.4% (1912), the best third-party result',chk:w=>bestPres(w)>.274},
 {id:'second',t:2,n:'Runner-up',d:'Finish ahead of a major party in the presidential vote',chk:w=>presRecs(w).some(h=>h.pv.t>Math.min(h.pv.d,h.pv.r))},
 {id:'king',t:2,n:'Kingmaker',d:'Send a presidential election to the House',chk:w=>presRecs(w).some(h=>h.house)},
 {id:'swing',t:2,n:'Balance of power',d:'Hold the seats that decide who runs the House or Senate',chk:w=>['house','senate'].some(k=>{const c=powerCount(w)[k];return c.P>0&&!chamber(w,k).ctl})},
 {id:'caucus',t:2,n:'A real caucus',d:'Hold 25 House seats',chk:w=>powerCount(w).house.P>=25},
 {id:'sen5',t:2,n:'Senate bloc',d:'Hold 5 Senate seats',chk:w=>powerCount(w).senate.P>=5},
 {id:'gov5',t:2,n:'Statehouse power',d:'Hold 5 governorships',chk:w=>powerCount(w).governor.P>=5},
 {id:'fifty',t:2,n:'Coast to coast',d:'Build a chapter of 40 or more in every state',chk:w=>STATES.every(s=>s.ab==='DC'||(orgOf(w).chapters[s.ab]||0)>=40)},
 {id:'major',t:2,n:'A major party',d:'Hold more House seats than the Democrats or the Republicans',chk:w=>{const c=powerCount(w).house;return c.P>Math.min(c.D,c.R)}},
 {id:'whig',t:3,n:'Realignment',d:'Break apart the Democrats or the Republicans, as the Republicans did to the Whigs',chk:w=>!!w.realign&&RIV.some(p=>w.realign[p].gone)},
 {id:'wh',t:3,n:'The White House',d:'Win the presidency',chk:w=>presWins(w)>0||(w.offices.pres.holder&&w.offices.pres.holder.party==='P')},
 {id:'reelect',t:3,n:'Four more years',d:'Win the presidency twice',chk:w=>presWins(w)>=2},
 {id:'landslide',t:3,n:'Landslide',d:'Win 400 electoral votes',chk:w=>presRecs(w).some(h=>h.ev.t>=400)},
 {id:'speaker',t:3,n:'Speaker\'s gavel',d:'Win a majority in the House',chk:w=>chamber(w,'house').ctl==='P'},
 {id:'senmaj',t:3,n:'Senate majority',d:'Win a majority in the Senate',chk:w=>chamber(w,'senate').ctl==='P'},
 {id:'trifecta',t:3,n:'Trifecta',d:'Hold the presidency, the House and the Senate at once',chk:w=>w.offices.pres.holder&&w.offices.pres.holder.party==='P'&&chamber(w,'house').ctl==='P'&&chamber(w,'senate').ctl==='P'}];
const LACH=Object.fromEntries(LEGACY_ACH.map(a=>[a.id,a]));
const ensureLegacy=w=>w.legacy||(w.legacy={ach:{},acc:0,retired:0});

/* Office points per year: a House seat .12, a senator .6, a governor 1, the presidency 5 (counted monthly). */
function officeRate(w){const c=powerCount(w),pr=w.offices.pres.holder&&w.offices.pres.holder.party==='P';return(c.house.P*.12+c.senate.P*.6+c.governor.P+(pr?5:0))/12}
function legacyScore(w){const L=ensureLegacy(w),ach=sum(Object.keys(L.ach).map(id=>LACH[id]?TIER_PTS[LACH[id].t]:0)),wins=(w.parties.P.wins||[]).length,best=Math.round(bestPres(w)*100);
 const parts={ach,office:Math.round(L.acc),laws:wins*8,best};return{...parts,total:ach+parts.office+parts.laws+best}}
const LEGACY_RANKS=[[0,'A footnote','Remembered by political scientists and almost no one else.'],[40,'A protest vote','It gave frustrated voters somewhere to go, and the parties noticed.'],
 [90,'A serious challenger','It changed a few races and the way the parties talked.'],[180,'A regional power','In its strongholds it was the party to beat.'],
 [320,'A third major party','For a generation, American politics had three parties that mattered.'],[550,'A new party system','It broke the two-party mold, as the Republicans did in the 1850s.'],
 [900,'A political realignment','It remade American politics. Historians will date an era from its rise.']];
const legacyRank=s=>[...LEGACY_RANKS].reverse().find(r=>s>=r[0]);

/* Check every achievement; returns the newly unlocked ones. */
function checkLegacy(w,quiet){const L=ensureLegacy(w),i=w.hq?hqIndex(w.hq):0,got=[];
 for(const a of LEGACY_ACH)if(L.ach[a.id]==null){let ok=false;try{ok=!!a.chk(w)}catch(e){ok=false}if(ok){L.ach[a.id]=i;got.push(a)}}
 if(!quiet)for(const a of got){hqNews(`Achievement: ${a.n}. ${a.d}.`,'good',w);toast(`Achievement unlocked: ${a.n}`,'ach')}
 return got}
addOrgPhase({id:'legacy',run(w,rep){const L=ensureLegacy(w);L.acc=+(L.acc+officeRate(w)).toFixed(3);
 const got=checkLegacy(w);if(got.length)rep.push(`Achievement${got.length>1?'s':''}: ${got.map(a=>a.n).join(', ')}.`)}},{after:'census'});
/* What the founding campaign already earned counts from the first month at headquarters. */
Hooks.on('hq:start',w=>{const got=checkLegacy(w,true);if(got.length)hqNews(`Achievements from the ${w.hq.y-1} campaign: ${got.map(a=>a.n).join(', ')}. Open Legacy to see them.`,'good',w)},{id:'legacy'});
