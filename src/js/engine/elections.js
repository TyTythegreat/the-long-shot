/* ===== Elections from strategy (roadmap R2) =====
 Between presidential campaigns the party contests elections from one plan per election year (W.hq.plan):
 which races to contest, who runs, a national message and an election budget. Filing closes at the end of
 June; then the plan locks and the money is spent. In November every race on the ballot is decided:
 Senate and governor races with resolveRace's voting systems, House delegations district by district.
 Results go to W.offices (holders, House splits), W.history and the party's org.
 The party's share in a race starts from its national support and how well it did in that state, then
 world-only race modifiers in RACE_MODS (entries with t(race,ctx)) scale it: chapter, candidate, spending,
 reputation, message. Share modifiers (entries with apply) such as incumbency run afterwards. */
const FILING_MONTH=5,ELECTION_MONTH=10;                    // end of June; November
const KINDF={governor:1.05,senate:.95,house:.92};
const PRI={1:{n:'Low',w:1},2:{n:'Normal',w:2},3:{n:'Target',w:4}};
const RETIRE_P=.12;                                       // chance an eligible incumbent retires in a given cycle
const MESSAGES=[
 {id:'reform',n:'Clean up Washington',d:'Term limits, a stock-trading ban, fair maps. Works everywhere, better with a strong reputation.',
  mult:(r,w)=>1.03+orgOf(w).reputation/1000},
 {id:'wallet',n:'Kitchen-table economy',d:'Prices, wages and housing. Broadens your appeal where you\'re weakest.',
  mult:(r,w,c)=>c.rel<1?1.1:1.02},
 {id:'ground',n:'Ground game',d:'Doors over ads. Strong chapters count for much more, weak ones for less.',
  mult:(r,w)=>.88+orgOf(w).chapters[r.st]/100*.34},
 {id:'protest',n:'A vote on the president',d:'Make it a referendum on the White House. Big gains where the president\'s party holds the seat, small losses elsewhere.',
  mult:(r,w,c)=>c.presHeld?1.14:.95}];
const MSG=Object.fromEntries(MESSAGES.map(m=>[m.id,m]));

/* World-only modifiers: each scales the party's share before the major parties' floors apply. */
RACE_MODS.add({id:'chapter',t:(r,c)=>.6+c.ch*.008});
RACE_MODS.add({id:'candidate',t:(r,c)=>.72+c.q*.055});
RACE_MODS.add({id:'spending',t:(r,c)=>.7+.6*(1-Math.exp(-c.spend/c.need))});
RACE_MODS.add({id:'reputation',t:(r,c)=>.8+c.rep/250});
/* The difficulty setting, once the party runs its own races. */
RACE_MODS.add({id:'difficulty',t:(r,c,w)=>diffHQ(w).race});
RACE_MODS.add({id:'message',t:(r,c,w)=>MSG[c.msg]?MSG[c.msg].mult(r,w,c):1});
/* If the party holds the White House, the midterm curse falls on it. */
RACE_MODS.add({id:'presParty',t:(r,c)=>c.presP&&electionKind(r.year)!=='presidential'?.72+(c.presAp??50)/400:1});

/* ===== The plan ===== */
const petitionCost=ab=>FEE[ab]?FEE[ab]:+(SM[ab].sig*7e-6).toFixed(2);
const hasLine=(ab,y,w=W)=>{const b=w.parties.P.ballot[ab];return!!(b&&b.line&&b.until>=y)};
const contestable=r=>r.kind!=='president';
function planFor(w=W){const h=w.hq;if(!h)return null;
 if(h.plan&&h.plan.y===h.y)return h.plan.done?null:h.plan;
 const rs=racesFor(h.y).filter(contestable);if(!rs.length||h.m>ELECTION_MONTH)return null;
 const open={};
 for(const r of rs){if(r.kind==='house')continue;const o=w.offices[r.office],hd=o&&o.holder;
  if(!hd||hd.termLimited||hd.status==='pending appointment'||Math.random()<RETIRE_P)open[r.office]=1}
 const races={};for(const r of rs){const o=w.offices[r.office];   // your incumbents run again unless they retire
  if(r.kind==='house'?o&&o.split&&o.split.P>0:o&&o.holder&&o.holder.party==='P'&&!open[r.office])races[r.id]={pri:3,cid:null,inc:1}}
 return h.plan={y:h.y,races,msg:'reform',budget:0,locked:false,open,touched:false}}
const keepIncumbents=(p,w=W)=>{for(const r of planRaces(p,w)){const o=w.offices[r.office];
 if(r.kind==='house'?o&&o.split&&o.split.P>0:o&&o.holder&&o.holder.party==='P'&&!(p.open&&p.open[r.office]))p.races[r.id]=p.races[r.id]||{pri:3,cid:null,inc:1}}};
const planRaces=(p,w=W)=>racesFor(p.y).filter(contestable);
const benchById=(id,w=W)=>w.parties.P.bench.find(c=>c.id===id);
/* Your own officeholder running again for the seat (not House delegations, which count seats). */
function incP(r,w=W){const o=w.offices[r.office],h=o&&o.holder,p=w.hq&&w.hq.plan;
 return r.kind!=='house'&&h&&h.party==='P'&&!(p&&p.y===r.year&&p.open&&p.open[r.office])?h:null}
function candOf(r,e,w=W){if(e&&e.fuse)return{q:5,name:null};const hd=incP(r,w);if(hd)return{q:hd.q||5,name:hd.name,inc:true};
 const c=e&&e.cid&&benchById(e.cid,w);
 if(!c)return{q:r.kind==='house'?3:2,name:null};return{q:clamp(c.q-(c.aim===r.kind?0:1),1,10),name:c.name,id:c.id}}
const raceNeed=r=>.3+SM[r.st].votes*.35;
function raceSpend(p,w=W){const on=planRaces(p,w).filter(r=>p.races[r.id]);const wt=r=>PRI[p.races[r.id].pri||2].w*Math.sqrt(SM[r.st].votes+.2);
 const tot=sum(on.map(wt))||1;return Object.fromEntries(on.map(r=>[r.id,p.budget*wt(r)/tot]))}
const planPetitions=(p,w=W)=>{const st=new Set(planRaces(p,w).filter(r=>p.races[r.id]&&!hasLine(r.st,p.y,w)).map(r=>r.st));
 return{states:[...st],cost:sum([...st].map(petitionCost))}};
function planCost(p,w=W){if(p.locked)return{budget:p.budget,pet:p.pet||0,total:p.budget+(p.pet||0)};const pt=planPetitions(p,w).cost;return{budget:p.budget,pet:pt,total:p.budget+pt}}
function setContest(id,on,w=W){const p=planFor(w);if(!p||p.locked)return;if(on&&pactSide(p,id)==='theirs')return;if(!on&&pactSide(p,id)==='mine')return;p.touched=true;if(on)p.races[id]=p.races[id]||{pri:2,cid:null};else delete p.races[id]}
function setCand(id,cid,w=W){const p=planFor(w);if(!p||p.locked||!p.races[id])return;p.touched=true;
 if(cid)for(const k in p.races)if(p.races[k].cid===cid)p.races[k].cid=null;p.races[id].cid=cid||null}

/* ===== One race ===== */
/* Share of the party's vote that comes from Republicans (the rest from Democrats), from where its platform sits. */
function partyFR(w=W){const ax=axesOf(w.parties.P.platform),dD=dist(ax,PARTY.D),dR=dist(ax,PARTY.R);return clamp(dD/(dD+dR+.01),.2,.8)}
const lastPres=w=>{for(let i=w.history.length-1;i>=0;i--)if(w.history[i].share&&!w.history[i].auto)return w.history[i];return null};
function raceCtx(r,w,p,spendMap){const o=orgOf(w),lp=lastPres(w),e=p&&p.races[r.id],pres=w.offices.pres.holder,pp=pres&&pres.party;
 const off=w.offices[r.office],hd=off&&off.holder,c=candOf(r,e,w);
 const held=r.kind==='house'?off&&off.control:hd&&(hd.party==='I'?hd.caucus:hd.party);
 return{ch:o.chapters[r.st]||0,q:c.q,cand:c,spend:spendMap?spendMap[r.id]||0:0,need:raceNeed(r),rep:o.reputation,msg:p?p.msg:'reform',
  rel:lp&&lp.pv.t>0?clamp(lp.share[r.st]/lp.pv.t,.35,2.2):.6+o.chapters[r.st]/100,
  presHeld:!!pp&&held===pp,presP:pp==='P',presAp:pp==='P'?apOf(pres):null,
  ap:r.kind==='house'?(off&&off.split&&off.split.P?caucusOf(w).ap:null):hd&&hd.party==='P'&&!(p&&p.open&&p.open[r.office])?apOf(hd):null,open:!!(p&&p.open&&p.open[r.office]),coat:coatOf(w,r)}}
/* In a presidential year with your nominee on the ballot, the ticket carries (or drags) the party's candidates. */
const presRecord=(w,y)=>w.history.find(h=>h.year===y&&h.kind==='presidential'&&!h.down&&!h.auto&&h.pv);
function coatOf(w,r){const pc=presRecord(w,r.year);return pc&&pc.share?pc.share[r.st]||0:null}
/* The party's raw share before the floors: national support × how this state took to you × race modifiers. */
function partyT(r,w,c){let T=hqStanding(w)*c.rel*(KINDF[r.kind]||1);for(const m of RACE_MODS.all())if(m.t)T*=m.t(r,c,w);
 if(c.coat!=null)T=.55*T+.35*c.coat*(KINDF[r.kind]||1);return T}
/* Shares in a race. o.fc: forecast to use; o.noise: add the race's uncertainty; o.contest: the party runs; o.L: lean override. */
function worldRaceShares(r,w,p,o={}){const fc=o.fc||forecastFor(r.year,w),c=o.ctx||raceCtx(r,w,p,o.spend);
 const L=(o.L!=null?o.L:fc.lean[r.st]||0)+(o.noise?gauss()*4:0),O=.02,D0=(1-O)*clamp(.5+L/200,.04,.96),R0=1-O-D0;
 let sh={t:0,d:D0,r:R0};
 if(o.contest){let T=(o.T!=null?o.T:partyT(r,w,c))*(o.noise?Math.max(.4,1+gauss()*.12):1);
  const fR=partyFR(w),rl=w.realign,eD=rl?rl.D.e:0,eR=rl?rl.R.e:0,tR=softCap(T*fR,rlTake(.62,eR)*R0),tD=softCap(T*(1-fR),rlTake(.62,eD)*D0);sh={t:tR+tD,d:D0-tD,r:R0-tR};
  if(rl)sh=squeezeThird(sh,{D:eD,R:eR},fR)}
 for(const m of RACE_MODS.all())if(m.apply){const n=m.apply(sh,r,{w,world:true,ctx:c,contest:o.contest,p});if(n)sh=n}
 const tot=sh.t+sh.d+sh.r;for(const k in sh)sh[k]=Math.max(0,sh[k])/tot;return sh}

/* House: every district in the state. Returns seats won by party and the party's best and average share. */
function houseRace(r,w,p,o={}){const fc=o.fc||forecastFor(r.year,w),c=o.ctx||raceCtx(r,w,p,o.spend),L0=(fc.lean[r.st]||0)+(o.noise?gauss()*2.5:0);
 const off=w.offices[r.office],mine=(off&&off.split&&off.split.P)||0,T0=o.contest?partyT(r,w,c):0;
 const ds=districts(r.st),ranked=[...ds].sort((a,b)=>b.aff-a.aff).map(d=>d.i);
 const seats={D:0,R:0,P:0};let best=0,avg=0,close=0;
 for(const d of ds){const L=L0+d.off,inc=ranked.indexOf(d.i)<mine?.05:0;
  const T=o.contest?T0*(1+.3*d.aff)*(1+.15*Math.max(0,1-Math.abs(L)/40))+inc:0;
  const sh=worldRaceShares(r,w,p,{fc,ctx:c,L,noise:o.noise,contest:o.contest,T});
  const win=sh.t>sh.d&&sh.t>sh.r?'P':sh.d>=sh.r?'D':'R';seats[win]++;
  best=Math.max(best,sh.t);avg+=sh.t/ds.length;if(win!=='P'&&o.contest&&Math.max(sh.d,sh.r)-sh.t<.04)close++}
 return{seats,best,avg,close}}

/* Expected result for the plan screen: no noise. */
function estRace(r,w=W,p=planFor(w)){const sp=p?raceSpend(p,w):{},hyp=p&&!p.races[r.id]?{...p,races:{...p.races,[r.id]:{pri:2,cid:null}}}:p;
 const c=raceCtx(r,w,hyp,sp);if(!(r.id in sp))c.spend=p&&p.budget?p.budget/(Object.keys(p.races).length+1):0;
 if(r.kind==='house'){const h=houseRace(r,w,hyp,{ctx:c,contest:true});return{t:h.best,avg:h.avg,seats:h.seats.P,close:h.close,house:true,ctx:c}}
 const sh=worldRaceShares(r,w,hyp,{ctx:c,contest:true}),fz=p&&p.races[r.id]&&p.races[r.id].fuse;
 if(fz){const f=fuseShares(sh,fz),k=fz==='D'?'d':'r',ally=f.sh[k]-f.sh[k==='d'?'r':'d'];return{...f.sh,t:f.line,fuse:fz,ally,lead:-1,ctx:c}}
 return{...sh,lead:sh.t-Math.max(sh.d,sh.r),ctx:c}}

/* A suggested plan: contest the races where the party is most competitive, as far as the treasury allows. */
function autoPlan(w=W,{share=.6,minT=.17,max=30}={}){const p=planFor(w);if(!p||p.locked)return null;const o=orgOf(w);
 p.races={};p.touched=true;p.budget=Math.max(0,o.treasury*share*.85);
 const base={...p,races:{},budget:p.budget/6};
 /* Statewide races by how close you'd be; House delegations by the seats in reach. */
 const scored=planRaces(p,w).filter(r=>pactSide(p,r.id)!=='theirs').map(r=>({r,e:estRace(r,w,base)})).map(x=>({...x,s:x.e.house?(x.e.seats?.02+x.e.seats*.03:x.e.t-.42):x.e.lead+.06}))
  .filter(x=>x.e.t>=minT).sort((a,b)=>b.s-a.s).slice(0,max);
 let pet=0;const lines=new Set();
 for(const x of scored){const need=!hasLine(x.r.st,p.y,w)&&!lines.has(x.r.st)?petitionCost(x.r.st):0;
  if(pet+need>o.treasury*.5)continue;pet+=need;if(need)lines.add(x.r.st);p.races[x.r.id]={pri:2,cid:null}}
 if(p.pact)for(const id of p.pact.mine)p.races[id]={pri:3,cid:null};
 keepIncumbents(p,w);
 const on=scored.filter(x=>p.races[x.r.id]);on.slice(0,5).forEach(x=>p.races[x.r.id].pri=3);
 /* Candidates: the best person on the bench in each state, preferring the office they were recruited for. */
 const used=new Set();
 for(const x of on.filter(x=>x.r.kind!=='house').concat(on.filter(x=>x.r.kind==='house'))){
  const c=w.parties.P.bench.filter(c=>c.st===x.r.st&&!used.has(c.id)&&c.aim!=='president').sort((a,b)=>(b.q+(b.aim===x.r.kind?1:0))-(a.q+(a.aim===x.r.kind?1:0)))[0];
  if(c){used.add(c.id);p.races[x.r.id].cid=c.id}}
 p.msg=MESSAGES.map(m=>m.id).sort((a,b)=>msgScore(b,p,w)-msgScore(a,p,w))[0];
 p.budget=+Math.max(0,o.treasury*share-pet).toFixed(1);return p}
function msgScore(id,p,w){const rs=planRaces(p,w).filter(r=>p.races[r.id]);if(!rs.length)return 0;
 return sum(rs.map(r=>{const c=raceCtx(r,w,{...p,msg:id});return MSG[id].mult(r,w,c)}))/rs.length}

/* End of June: the plan locks, petitions are filed and the election budget is spent. */
function lockPlan(w=W,rep=[]){const p=planFor(w);if(!p||p.locked)return;const o=orgOf(w);
 if(AUTO&&!p.touched&&w.hq.autoPlan)autoPlan(w);
 let pt=planPetitions(p,w);
 /* Can't pay every petition: drop the most expensive states first. */
 while(pt.cost>o.treasury&&pt.states.length){const st=pt.states.sort((a,b)=>petitionCost(b)-petitionCost(a))[0];
  for(const r of planRaces(p,w))if(r.st===st)delete p.races[r.id];pt=planPetitions(p,w)}
 p.budget=+clamp(p.budget,0,Math.max(0,o.treasury-pt.cost)).toFixed(2);
 o.treasury-=p.budget+pt.cost;p.pet=pt.cost;p.spend=raceSpend(p,w);p.locked=true;
 for(const st of pt.states)w.parties.P.ballot[st]={line:true,until:p.y,petition:true};
 const n=Object.keys(p.races).length;
 if(n){rep.push(`Filing closed: the ${w.parties.P.name} is running in ${n} race${n>1?'s':''} and spent ${money(p.budget+pt.cost)} on the campaign${pt.cost?` (${money(pt.cost)} of it on petitions)`:''}.`);
  hqNews(`Filing closes. ${n} ${w.parties.P.abbr||'party'} candidate${n>1?'s':''} will be on the ballot in November.`,'good',w)}
 else{rep.push('Filing closed with no candidates from your party.');hqNews('Filing closes. Your party sits this election out.','info',w)}}

/* ===== Election night ===== */
const nextSenateYear=(cls,y)=>{for(let k=y+1;k<y+8;k++)if(senateUp(cls,k))return k;return y+6};
const isOpen=(r,w,p)=>{if(p&&p.y===r.year)return!!p.open[r.office];const h=w.offices[r.office]&&w.offices[r.office].holder;
 return!h||!!h.termLimited||h.status==='pending appointment'||Math.random()<RETIRE_P};
function seatWon(r,party,cand,y,w,open){const o=w.offices[r.office],h=o.holder,incRan=h&&!open;
 const keep=incRan&&(h.party==='I'?h.caucus:h.party)===party&&h.status!=='pending appointment';
 const next=r.kind==='senate'?nextSenateYear(o.cls,y):y+(GOV_TWO_YEAR.includes(r.st)?2:4);
 const name=keep?h.name:party==='P'?(cand&&cand.name)||randName():randName();
 o.holder={name,party,caucus:party==='I'?h.caucus:party,next,since:y+1,
  termLimited:r.kind==='governor'?(keep&&!GOV_TWO_YEAR.includes(r.st)):undefined,status:'confirmed',flip:!keep&&h&&h.party!==party?h.party:null,
  q:party==='P'?(keep?h.q:cand&&cand.q)||5:undefined,ap:party==='P'&&keep?h.ap:undefined};
 return o.holder}
function powerCount(w=W){const off=Object.values(w.offices),c={senate:{D:0,R:0,P:0},governor:{D:0,R:0,P:0},house:{D:0,R:0,P:0}};
 for(const o of off){if(o.kind==='house'){if(o.split)for(const k in o.split)c.house[k]+=o.split[k];continue}
  if((o.kind==='senate'||o.kind==='governor')&&o.holder){const p=o.holder.party==='I'?o.holder.caucus:o.holder.party;if(c[o.kind][p]!=null)c[o.kind][p]++}}
 return c}

/* Decide every race in year y. contest=false decides them without the party (used to catch up 2027 and 2028). */
function resolveElections(y,w=W,{contest=true,fc,pres:doPres=true}={}){const p=contest&&w.hq.plan&&w.hq.plan.y===y?w.hq.plan:null,on=p&&p.locked?p.races:{};
 const before=powerCount(w),ours=[],flips=[],calls=[],P=w.parties.P;let pres=null;
 /* Your nominee already ran: no automatic race, and the down-ballot follows the presidential result. */
 const pc=presRecord(w,y);
 if(pc){doPres=false;pres={campaign:true,win:pc.winner,ev:{P:pc.ev.t,D:pc.ev.d,R:pc.ev.r},name:pc.winner==='P'?pc.cand:pc.opp[pc.winner],pv:pc.pv.t,cand:pc.cand};
  if(!fc){const m=moodFor(y,w);fc={year:y,mood:m,lean:Object.fromEntries(ENT.map(e=>[e.id,pc.dr&&pc.dr[e.id]!=null?.5*pc.dr[e.id]+.5*(lean0(e.id)+m):lean0(e.id)+m]))}}}
 fc=fc||forecastFor(y,w);
 const spend=p&&p.spend||{};
 for(const r of racesFor(y)){
  if(r.kind==='president'){if(doPres)pres=autoPresident(y,w,fc);continue}
  const run=!!on[r.id],c=raceCtx(r,w,p,spend);if(r.kind!=='house')c.open=isOpen(r,w,p);
  if(r.kind==='house'){const o=w.offices[r.office],h=houseRace(r,w,p,{fc,ctx:c,noise:true,contest:run});
   o.split=h.seats;o.seats=houseSeats(o.st);o.control=controlOf(h.seats);calls.push({k:'house',st:r.st,s:{...h.seats},ours:run?1:0});
   if(run)ours.push({id:r.id,k:'house',st:r.st,t:+h.avg.toFixed(4),best:+h.best.toFixed(4),seats:h.seats.P,of:r.seats,c:c.cand.name,close:h.close});
   continue}
  let sh=worldRaceShares(r,w,p,{fc,ctx:c,noise:true,contest:run});const fz=run&&on[r.id].fuse,fu=fz?fuseShares(sh,fz):null;if(fu)sh=fu.sh;
  const dec=RACE_SYSTEMS.get(systemFor(r)).decide(sh);
  const party=PKEY[dec.win],hd=seatWon(r,party,c.cand,y,w,c.open);if(fu&&party===fz)hd.ally='P';
  if(hd.flip)flips.push({id:r.id,k:r.kind,st:r.st,from:hd.flip,to:party,name:hd.name});
  calls.push({k:r.kind,st:r.st,w:party,n:hd.name,t:+sh.t.toFixed(3),d:+sh.d.toFixed(3),r:+sh.r.toFixed(3),sp:r.special?1:0,ours:run?1:0,fl:hd.flip?1:0});
  if(run)ours.push({id:r.id,k:r.kind,st:r.st,t:+(fu?fu.line:sh.t).toFixed(4),d:+sh.d.toFixed(4),r:+sh.r.toFixed(4),win:party,c:fu?hd.name:c.cand.name||hd.name,cid:fu?undefined:c.cand.id,special:!!r.special,runoff:!!dec.runoff,
   ...(fu?{fuse:fz,decisive:party===fz&&fu.line>Math.abs(sh.d-sh.r)}:{})})}
 const after=powerCount(w);
 const won={senate:ours.filter(x=>x.k==='senate'&&x.win==='P').length,governor:ours.filter(x=>x.k==='governor'&&x.win==='P').length,house:sum(ours.filter(x=>x.k==='house').map(x=>x.seats)),ally:ours.filter(x=>x.fuse&&x.win===x.fuse).length};
 const rec={year:y,kind:electionKind(y),down:true,hq:contest,ours,flips,won,before,after,pres,msg:p&&p.msg,calls};
 for(const h of w.history)delete h.calls;   // only the latest night is kept for replay
 if(contest){applyResults(rec,w);if(p)p.done=true}
 w.history.push(rec);if(contest)P.history.push(y);Hooks.emit('election:world',w,rec);return rec}

/* After the votes: winners leave the bench for office, ballot lines, and what the result does to the party. */
function applyResults(rec,w){const P=w.parties.P,o=orgOf(w),y=rec.year;
 for(const x of rec.ours){
  if(x.k!=='house'&&x.win==='P'&&x.cid){P.bench=P.bench.filter(c=>c.id!==x.cid)}
  if(x.t>=(x.fuse?FUSE_RETAIN:PARTY_RULES.ballotRetainShare))P.ballot[x.st]={line:true,until:y+PARTY_RULES.ballotRetainYears,approx:true}}
 P.officeholders=Object.values(w.offices).filter(x=>(x.kind==='senate'||x.kind==='governor')&&x.holder&&x.holder.party==='P').map(x=>({office:x.id,kind:x.kind,st:x.st,name:x.holder.name,since:x.holder.since}));
 const big=rec.won.senate+rec.won.governor,hs=rec.won.house,ran=rec.ours.length;
 o.reputation+=Math.min(10,big*2.5+hs*.3)-(ran>=5&&!big&&!hs?4:0);
 o.N=clamp(o.N+Math.min(.05,big*.012+hs*.002)+(ran?.015:0),0,.97);
 o.unity+=big||hs?4:ran?-5:0;
 const votes=sum(rec.ours.map(x=>x.t*SM[x.st].votes*(x.k==='house'?.9:1)));
 o.members+=Math.round(votes*1e6*.0015);o.donors+=Math.round(votes*1e6*.0003)}

/* Presidential years in the world, until running a nominee arrives (R3): Democrats and Republicans only. */
function autoPresident(y,w,fc){const h=w.offices.pres.holder,nat=gauss()*2,ev={D:0,R:0,P:0},dr={};
 if(h&&h.party==='P'){const lp=lastPres(w),T=hqStanding(w)*1.25;
  for(const e of ENT){const rel=lp&&lp.pv.t>0?clamp((lp.share[e.st.ab]||0)/lp.pv.t,.35,2.2):1,t=Math.min(.6,T*rel*(1+gauss()*.08)),m=(fc.lean[e.id]!=null?fc.lean[e.id]:lean0(e.id))+nat+gauss()*2;
   const d=(1-t)*(.5+m/200),r=1-t-d;dr[e.id]=+m.toFixed(2);ev[t>d&&t>r?'P':d>=r?'D':'R']+=e.ev}
  const win=ev.P>=270?'P':ev.D>=ev.R?'D':'R';if(win==='P')h.termLimited=true;else w.offices.pres.holder={party:win,name:wpick(NOM[win])[0],since:y+1};
  w.history.push({year:y,kind:'presidential',auto:true,ev,winner:win,name:w.offices.pres.holder.name,dr,natDR:+nat.toFixed(2)});return{win,ev,name:w.offices.pres.holder.name}}
 const incRuns=h&&(h.party==='D'||h.party==='R')&&!h.termLimited&&h.since<=y-3&&h.since>y-5;
 for(const e of ENT){const m=(fc.lean[e.id]!=null?fc.lean[e.id]:lean0(e.id))+nat+gauss()*2+(incRuns?(h.party==='D'?2:-2):0);dr[e.id]=+m.toFixed(2);ev[m>=0?'D':'R']+=e.ev}
 const win=ev.D>=ev.R?'D':'R',name=incRuns&&h.party===win?h.name:wpick(NOM[win])[0];
 w.offices.pres.holder={party:win,name:name===(h&&h.name)&&!incRuns?randName():name,since:y+1,termLimited:incRuns&&h.party===win};
 const natDR=sum(STATES.map(s=>dr[s.ab]*s.votes))/sum(STATES.map(s=>s.votes));
 w.history.push({year:y,kind:'presidential',auto:true,ev,winner:win,name:w.offices.pres.holder.name,dr,natDR:+natDR.toFixed(2)});
 return{win,ev,name:w.offices.pres.holder.name}}

/* ===== Catching the world up after 2028, and loading older headquarters saves ===== */
function catchUp(w=W){if(w.r2)return;w.r2=1;seedHouse(w);
 /* 2027: Kentucky, Louisiana and Mississippi governors and the Minnesota Senate special, in a mood like the 2026 one. */
 const f27={year:2027,mood:4,lean:Object.fromEntries(ENT.map(e=>[e.id,lean0(e.id)+4]))};
 resolveElections(2027,w,{contest:false,fc:f27});
 /* 2028: the down-ballot races, from the presidential result (two-party margin in each state). */
 /* Down the ballot, voters split tickets: half the presidential margin, half the usual lean. */
 const rec=lastPres(w),f28={year:2028,mood:0,lean:Object.fromEntries(ENT.map(e=>[e.id,rec&&rec.dr&&rec.dr[e.id]!=null?.5*rec.dr[e.id]+.5*lean0(e.id):lean0(e.id)]))};
 const r28=resolveElections(2028,w,{contest:false,fc:f28,pres:false});
 const pc=r28.after;
 hqNews(`Down the ballot in 2028: the Senate is ${pc.senate.D} D, ${pc.senate.R} R; the House ${pc.house.D} D, ${pc.house.R} R; governors ${pc.governor.D} D, ${pc.governor.R} R.`,'info',w)}
Hooks.on('hq:start',w=>catchUp(w),{id:'elections'});

/* ===== Vacancies: a senator leaves early, the governor appoints, a special election follows ===== */
const VACANCY_WHY=['resigns to join the cabinet','retires early for health reasons','dies in office','resigns amid a scandal','resigns to run a university'];
function specialYear(h,cls){let y=h.y%2===0&&h.m<FILING_MONTH?h.y:h.y+(h.y%2===0?2:1);return senateUp(cls,y)?null:y}
addOrgPhase({id:'vacancy',run(w,rep){if(Math.random()>.012)return;const h=w.hq;w.specials=w.specials||[];
 const pool=Object.values(w.offices).filter(o=>o.kind==='senate'&&o.holder&&o.holder.party!=='P'&&!w.specials.some(s=>s.office===o.id)&&!SPECIALS.some(s=>s.office===o.id&&s.year>=h.y));
 if(!pool.length)return;const o=pick(pool),why=pick(VACANCY_WHY),gov=w.offices['gov-'+o.st].holder,gp=gov?gov.party:o.holder.party,old=o.holder;
 const y=specialYear(h,o.cls);
 o.holder={name:randName(),party:gp,caucus:gp,next:y||nextSenateYear(o.cls,h.y-1),since:h.y,status:'appointed'};
 if(y)w.specials.push({office:o.id,year:y,reason:`${old.name} ${why}`});
 const msg=`Senator ${old.name} (${old.party}-${o.st}) ${why}. Governor ${gov?gov.name:''} appoints ${o.holder.name} (${gp})${y?`; a special election is set for November ${y}`:''}.`;
 rep.push(msg);hqNews(msg,'info',w)}},{before:'calendar'});
