/* ===== Party headquarters: the monthly loop between elections =====
 After a campaign the party lives on in W. Each turn is one month: queue up to HQ_AP actions
 (ORG_ACTIONS), then the month resolves through ORG_PHASES and maybe one event (HQ_EVENTS).
 State: W.hq (calendar, queue, news, history) and W.parties.P.org (treasury, members, chapters…).
 Money is in millions of dollars, like the campaign. */
const HQ_AP=3;
const orgOf=(w=W)=>w.parties.P.org;
const hqIndex=h=>h.y*12+h.m;
const hqMonthName=(h=W.hq)=>MONTHS[h.m]+' '+h.y;
const chapterAvg=o=>{const v=Object.values(o.chapters);return v.length?sum(v)/v.length:0};
/* The ground game nationally: chapter strength weighted by each state's electoral votes, so Texas counts for more than Wyoming. */
const chapterReach=o=>{let t=0,v=0;for(const s of STATES){t+=(o.chapters[s.ab]||0)*s.ev;v+=s.ev}return v?t/v:0};
const uid=()=>Math.random().toString(36).slice(2,9);
const AIMS={house:'U.S. House',senate:'U.S. Senate',governor:'Governor',president:'President'};
function hqNews(x,k='info',w=W){const h=w.hq;h.news.unshift({i:hqIndex(h),x,k});h.news.length=Math.min(h.news.length,60)}

/* ===== Bench: people who could run for office under your banner ===== */
function newCandidate(st,{aim='house',q=4,name}={}){return{id:uid(),name:name||randName(),st,aim,q:clamp(Math.round(q),1,10)}}
function initialBench(g,o){const b=[Object.assign(newCandidate(g.cand.home,{aim:'president',q:(g.cand.cha+g.cand.exp)/2,name:g.cand.name}),
   {prev:true,prevYear:g.cycle.year,bg:g.cand.bg,stats:{cha:g.cand.cha,exp:g.cand.exp,med:g.cand.med,fund:g.cand.fund,N:g.N}}),
  newCandidate(g.vp.home,{aim:'senate',q:6,name:g.vp.name})];
 const top=STATES.filter(s=>s.ab!=='DC').sort((a,b)=>o.chapters[b.ab]-o.chapters[a.ab]).slice(0,3);
 for(const s of top)b.push(newCandidate(s.ab,{aim:'house',q:3+o.chapters[s.ab]/25+rnd(-1,1)}));return b}

/* ===== Starting the party's first year from the campaign result ===== */
function hqStart(g=G){const w=ensureWorld(g);w.diff=w.diff||g.diff||'normal';if(w.hq){w.stage='hq';return w}
 const r=g.res,pv=r.pv.t,P=w.parties.P,o=P.org,rec=w.history.find(h=>h.year===g.cycle.year),met=!!(rec&&rec.goal&&rec.goal.met);
 Object.assign(o,{treasury:+Math.max(.5,g.money*.5+1).toFixed(2),members:Math.round(15000+pv*1.6e6*(.6+g.N*.6)),
  donors:Math.round(4000+pv*4e5*(.5+g.N)),volunteers:Math.round(g.vol*.35),N:clamp(g.N*.85,.05,.9),
  reputation:Math.round(clamp(35+pv*80+(met?8:0),5,95)),unity:78,chapters:{}});
 for(const s of STATES){const x=g.st[s.ab];o.chapters[s.ab]=Math.round(clamp(r.ent[s.ab].t*160+(x.fo?12:0)+(x.status==='on'?6:0),2,85))}
 P.bench=initialBench(g,o);
 w.stage='hq';w.hq={y:g.cycle.year+1,m:0,apSpent:0,queue:[],news:[],hist:[],lastConv:-99,evUsed:{},tab:'act',sel:g.cand.home,mode:'ch'};
 w.year=w.hq.y;
 hqNews(`The ${P.name} opens its national headquarters. ${comma(o.members)} members carry the party into ${w.hq.y}.`,'good',w);
 w.hq.hist.push(hqSnap(w));Hooks.emit('hq:start',w);return w}

/* National support the party would get in a poll today: name recognition, reputation, platform appeal, organisation. */
function standingParts(w=W){const o=orgOf(w),pf=w.parties.P.platform,iss=ISSUES.filter(is=>!(pf.dodge&&pf.dodge[is.id]));
 const app=iss.length?sum(iss.map(is=>natSup(optOf(pf,is.id))))/iss.length/50:1;
 /* Being known only counts in full once there is an organization behind the name. */
 const reach=chapterReach(o),rl=w.realign,p={base:.012,name:.24*o.N*(.4+o.reputation/125)*app*(.65+.35*Math.min(1,reach/30)),ground:reach/100*.14,office:officeBonus(w),
  realign:rl?RIV.reduce((a,q)=>a+rl[q].e*rlProx(w,q),0)*.09:0};   // voters inherited from a major party coming apart
 const E=rl?Math.max(rl.D.e,rl.R.e):0,knee=.33+.12*E,raw0=p.base+p.name+p.ground+p.office+p.realign,raw=raw0*(1-splinterHit(w))*(1-rivalSqueeze(w))*(1+rivalBoost(w));
 const total=clamp(raw>knee?knee+(raw-knee)*.5:raw,.01,.45+.1*E),k=total/raw0;   // above a third of the country each point is harder to win, until a major party breaks apart
 return{base:p.base*k,name:p.name*k,ground:p.ground*k,office:p.office*k,realign:p.realign*k,total,app}}
function hqStanding(w=W){return standingParts(w).total}
/* The best a presidential run could do if the election were today: the ceiling in every state, weighted by votes. */
function presCeiling(w=W){const c=partyCap(w);let t=0,v=0;const by=[];
 for(const s of STATES){const k=c.n*capFactor(c.ch[s.ab]);t+=k*s.votes;v+=s.votes;by.push([s.ab,k])}
 by.sort((a,b)=>b[1]-a[1]);return{nat:t/v,top:by.slice(0,3)}}
/* Holding office makes a party look real: a little national support for each seat. */
function officeBonus(w){let b=0;for(const x of Object.values(w.offices)){if(x.kind==='house'){b+=((x.split&&x.split.P)||0)*.0007;continue}
 if((x.kind==='senate'||x.kind==='governor')&&x.holder&&x.holder.party==='P')b+=.003}
 const pr=w.offices.pres&&w.offices.pres.holder;return Math.min(.025,b)+(pr&&pr.party==='P'?.008+(apOf(pr)-50)*.0004:0)}
/* 0–100 summary of how strong the party is. */
const hqSnap=w=>{const o=orgOf(w);return{i:hqIndex(w.hq),s:+hqStanding(w).toFixed(4),t:+o.treasury.toFixed(2),m:o.members}};

/* ===== Monthly actions ===== */
const apUsed=(h=W.hq)=>h.apSpent+sum(h.queue.map(q=>(ORG_ACTIONS.get(q.a)||{}).ap||1));
const chapterCost=ab=>+(.25+SM[ab].ev*.025).toFixed(2);
/* o.seed: a founded party's first donors are its leader's network, until its first presidential run. */
const fundEst=w=>{const o=orgOf(w);return(.25+o.donors/300000+hqStanding(w)*3+(o.seed&&!lastPres(w)?o.seed:0))*(.5+o.N)*(o.reputation/60)};
ORG_ACTIONS.add({id:'chapter',ico:'fo',label:'Build the chapter',state:true,ap:1,cost:q=>chapterCost(q.s),
 sub:(w,ab)=>`Strength ${Math.round(orgOf(w).chapters[ab])}/100 · ${money(chapterCost(ab))}`,
 qlabel:q=>`Build the ${SM[q.s].name} chapter`,
 run(w,q,rep){const o=orgOf(w),s0=o.chapters[q.s],gain=(8+rnd(0,5))*(1-s0/100)*(1+Math.min(.5,o.volunteers/40000));
  o.chapters[q.s]=clamp(s0+gain,0,100);o.members+=Math.round(150+gain*40);
  rep.push(`The ${SM[q.s].name} chapter grew from ${Math.round(s0)} to ${Math.round(o.chapters[q.s])}.`)}});
ORG_ACTIONS.add({id:'drive',ico:'rally',label:'Membership drive',ap:1,cost:()=>.8,sub:()=>'New members and small donors · $800K',
 qlabel:()=>'National membership drive',
 run(w,q,rep){const o=orgOf(w),k=(.5+o.N)*(o.reputation/60)*rnd(.8,1.2),m=Math.round((3000+Math.sqrt(o.members)*15)*k),d=Math.round(m*.25);
  o.members+=m;o.donors+=d;rep.push(`The membership drive signed up ${comma(m)} members and ${comma(d)} donors.`)}});
ORG_ACTIONS.add({id:'fund',ico:'fund',label:'Party fundraiser',ap:1,cost:()=>0,sub:w=>`About ${money(fundEst(w))}`,
 qlabel:()=>'Party fundraiser',
 run(w,q,rep){const a=fundEst(w)*rnd(.75,1.25);orgOf(w).treasury+=a;rep.push(`The fundraiser raised ${money(a)}.`)}});
ORG_ACTIONS.add({id:'media',ico:'media',label:'Media push',ap:1,cost:()=>1,sub:()=>'Name recognition · $1M',
 qlabel:()=>'National media push',
 run(w,q,rep){const o=orgOf(w);o.N=clamp(o.N+.04*(1-o.N)*rnd(.7,1.3),0,.97);
  if(Math.random()<.15){o.reputation-=4;rep.push('Media push: a spokesperson\'s interview went badly, and reputation took a hit.')}
  else{o.reputation+=1.5;rep.push('The media push raised the party\'s profile.')}}});
ORG_ACTIONS.add({id:'recruit',ico:'endorse',label:'Recruit a candidate',state:true,ap:1,cost:()=>.25,
 sub:(w,ab)=>`Quality depends on the ${SM[ab].name} chapter · $250K`,
 qlabel:q=>`Recruit a ${AIMS[q.aim||'house']} candidate in ${SM[q.s].name}`,
 avail:w=>w.parties.P.bench.length<BENCH_MAX,
 run(w,q,rep){const o=orgOf(w),aim=q.aim||'house',pen={senate:1.5,governor:1.5}[aim]||0;
  const c=newCandidate(q.s,{aim,q:1.5+o.chapters[q.s]/20+o.reputation/40-pen+rnd(-1.5,1.5)});w.parties.P.bench.push(c);
  rep.push(`Recruited ${c.name} of ${SM[q.s].name} to run for ${AIMS[aim]} (quality ${c.q}/10).`)}});
ORG_ACTIONS.add({id:'train',ico:'prep',label:'Train a candidate',ap:1,cost:()=>.4,sub:()=>'+1 quality · $400K',
 qlabel:q=>{const c=W.parties.P.bench.find(c=>c.id===q.cid);return`Train ${c?c.name:'a candidate'}`},
 run(w,q,rep){const c=w.parties.P.bench.find(c=>c.id===q.cid);if(!c)return;if(c.q<10)c.q++;rep.push(`${c.name} finished candidate training (quality ${c.q}/10).`)}});
/* The convention happens at once (it opens the platform editor), so it is not queued. */
ORG_ACTIONS.add({id:'convention',ico:'gavel',label:'Policy convention',immediate:true,ap:2,cost:()=>1,
 sub:w=>convReady(w)?'Change up to 3 positions without a flip-flop penalty · $1M':`Next possible in ${12-(hqIndex(w.hq)-w.hq.lastConv)} months`});
const convReady=(w=W)=>hqIndex(w.hq)-w.hq.lastConv>=12;

function hqEnqueue(q){const w=W,h=w.hq,o=orgOf(w),A=ORG_ACTIONS.get(q.a);if(!A)return false;
 if(A.avail&&!A.avail(w,q.s)){toast('Not available right now');return false}
 q.cost=+A.cost(q).toFixed(3);
 if(apUsed(h)+(A.ap||1)>HQ_AP){toast('No HQ actions left this month');return false}
 if(q.cost>0&&q.cost>o.treasury+1e-9){   // a free fundraiser is always allowed, even in debt
 toast('The party can\'t afford that');return false}
 o.treasury-=q.cost;h.queue.push(q);if(!AUTO){renderHQ();toast('Scheduled: '+A.qlabel(q))}return true}
function hqDequeue(i){const h=W.hq,q=h.queue.splice(i,1)[0];if(q)orgOf().treasury+=q.cost||0;renderHQ()}

/* ===== End of month ===== */
const ORG_PHASES=[
 {id:'actions',run(w,rep){for(const q of w.hq.queue){const A=ORG_ACTIONS.get(q.a);if(A&&A.run)A.run(w,q,rep)}w.hq.queue=[]}},
 {id:'chapters',run(w){const o=orgOf(w),v=Math.min(1.2,o.volunteers/20000);
  for(const ab in o.chapters){const s=o.chapters[ab];o.chapters[ab]=clamp(s-.25-s*.003+v*(1-s/100),0,100)}}},
 {id:'members',run(w){const o=orgOf(w);
  o.members=Math.max(500,Math.round(o.members*(1+.006*(o.N-.3)+.004*(o.reputation-50)/50-.006)+chapterAvg(o)*60));
  o.donors=Math.max(100,Math.round(o.donors*(.995+.004*(o.reputation-50)/50)));
  o.volunteers=Math.round(o.volunteers*.95+o.members*.0015)}},
 {id:'money',run(w,rep){const o=orgOf(w);let inc=o.members*.5e-6+o.donors*1.2e-6+sum(Object.values(o.chapters))/100*.008;const cost=.03+.09*Math.min(1,o.members/150000)+o.members*.2e-6+sum(Object.values(o.chapters))/100*.005;
  inc*=diffHQ(w).inc;o.treasury+=inc-cost;rep.push(`Dues and small donors brought in ${money(inc)}; staff and chapters cost ${money(cost)}.`);
  if(o.treasury<0)rep.push('The party is in debt. Hold a fundraiser before spending more.')}},
 {id:'drift',run(w){const o=orgOf(w);o.N=clamp(o.N+(.12-o.N)*.015,0,.97);
  o.reputation=clamp(o.reputation+(50-o.reputation)*.02,0,100);o.unity=clamp(o.unity+(75-o.unity)*.04,0,100)}},
 {id:'calendar',run:(w,rep)=>hqCalendar(w,rep)}];
function addOrgPhase(ph,{before,after}={}){const i=ORG_PHASES.findIndex(p=>p.id===(before||after));
 if(i<0)ORG_PHASES.push(ph);else ORG_PHASES.splice(after?i+1:i,0,ph);return ph}

const KLAB={president:['presidential race','presidential race'],senate:['Senate race','Senate races'],governor:['governor race','governor races'],house:['House seat','House seats']};
const tallyOf=rs=>{const c={};for(const r of rs)c[r.kind]=(c[r.kind]||0)+(r.kind==='house'?r.seats:1);return c};
const raceTally=rs=>Object.entries(tallyOf(rs)).map(([k,n])=>`${n} ${KLAB[k][n>1?1:0]}`).join(', ');
/* For the header: "President · 34 Senate · 11 governors · House". */
const raceTallyShort=rs=>Object.entries(tallyOf(rs)).map(([k,n])=>k==='president'?'President':k==='house'?(n>=400?'House':`${n} House`):k==='senate'?`${n} Senate`:`${n} governor${n>1?'s':''}`).join(' · ');
/* The election year: planning opens in January, filing closes at the end of June, votes are counted in November
 (engine/elections.js). */
function hqCalendar(w,rep){const h=w.hq,rs=racesFor(h.y);if(!rs.length)return;
 if(rs.some(r=>r.kind==='president')){if(h.m===0)hqNews(`${h.y} is a presidential year. Choose your nominee in the Elections tab before the end of February.`,'info',w);
  if(h.m===PRES_DEADLINE)presDeadline(w,rep)}
 if(h.m===0)hqNews(`${h.y} is an election year: ${raceTally(rs)} in November. Choose your races in the Elections tab before filing closes at the end of June.`,'info',w);
 if(h.m===FILING_MONTH-2&&planFor(w)&&!Object.keys(planFor(w).races).length)hqNews('Two months until filing closes, and the party has no candidates yet.','bad',w);
 if(h.m===FILING_MONTH){planFor(w);lockPlan(w,rep)}
 if(h.m===ELECTION_MONTH){const rec=resolveElections(h.y,w);h.nightPending=rec.year;
  rep.push(`Election Day: ${nightHeadline(rec)}.`);hqNews(`Election Day ${h.y}: ${nightHeadline(rec)}.`,rec.won.senate+rec.won.governor+rec.won.house?'good':'info',w)}}

let hqBusy=false;
function hqEndMonth(){if(hqBusy||!W||W.stage!=='hq')return;hqBusy=true;
 const w=W,h=w.hq,o=orgOf(w),rep=[],label=hqMonthName(h);
 const before={t:o.treasury+sum(h.queue.map(q=>q.cost||0)),m:o.members,s:hqStanding(w),r:o.reputation};
 Hooks.emit('hq:month:start',w,rep);
 for(const ph of ORG_PHASES)ph.run(w,rep);
 const seq=[];if(h.nightPending){const y=h.nightPending;h.nightPending=0;const rec=w.history.find(x=>x.down&&x.hq&&x.year===y);if(rec)seq.push(n=>hqLiveNight(rec,n))}
 for(const f of monthEvents(w))seq.push(n=>f(n));
 seq.push(n=>hqFinish(rep,before,label,n));hqRun(seq)}
/* At most one surprise a month. Priority events (a walkout, a new Congress choosing a Speaker) always run;
 otherwise there is an EVENT_P chance of one event, drawn by weight from the office, party, rival and HQ pools. */
const EVENT_P=.55,HQ_P=.4,HQ_EV_COOL=24;
function monthEvents(w){const pri=[];if(w.census&&w.census.show)pri.push(censusEvent);if(w.realign&&w.realign.show)pri.push(realignEvent);if(hasOffice(w)&&officePri(w))pri.push(officeEvent);if(partyPri(w))pri.push(partyEvent);
 if(pri.length||Math.random()>=EVENT_P)return pri;
 const opts=[[HQ_P,hqEvent],[PARTY_P,partyEvent]];if(hasOffice(w))opts.push([OFFICE_P,officeEvent]);const rw=rivalWeight(w);if(rw)opts.push([rw,rivalEvent]);
 let r=Math.random()*sum(opts.map(o=>o[0]));for(const[p,f]of opts)if((r-=p)<0)return[f];return[opts[0][1]]}
function hqRun(list){const f=list.shift();if(!f){hqBusy=false;return}f(()=>hqRun(list))}
function hqEvent(next){const w=W,h=w.hq;
 const pool=HQ_EVENTS.filter(e=>(!e.when||e.when(w))&&!(e.once&&h.evUsed[e.id]!=null)&&!(h.evUsed[e.id]!=null&&hqIndex(h)-h.evUsed[e.id]<HQ_EV_COOL));
 for(let i=0;i<6&&pool.length;i++){const e=pool.splice(Math.floor(Math.random()*pool.length),1)[0],spec=e.make(w);if(!spec)continue;
  h.evUsed[e.id]=hqIndex(h);
  ask({...spec,choices:spec.choices.map(c=>({...c,fx:()=>{const out=c.fx(orgOf(w),w);hqNews(`${spec.title}: ${out}`,c.k||'info',w);return out}}))},next);return}
 next()}
function hqFinish(rep,before,label,next){const w=W,h=w.hq,o=orgOf(w);
 h.m++;if(h.m>11){h.m=0;h.y++}w.year=h.y;h.apSpent=0;
 if(o.reputation>before.r)o.reputation=before.r+(o.reputation-before.r)*clamp((100-before.r)/50,.1,1);   // harder to gain near the top
 o.reputation=clamp(o.reputation,0,100);o.unity=clamp(o.unity,0,100);o.N=clamp(o.N,0,.97);trimBench(w);
 h.hist.push(hqSnap(w));if(h.hist.length>240)h.hist.shift();
 Hooks.emit('hq:month:end',w,rep);save();
 if(AUTO){next();return}
 h.review={label,ds:hqStanding(w)-before.s,dm:o.members-before.m,dt:o.treasury-before.t,rep:rep.slice(0,12)};
 renderHQ();next()}
/* The bench holds at most BENCH_MAX people: the weakest who aren't running anywhere leave. */
const BENCH_MAX=30;
function trimBench(w){const P=w.parties.P;if(P.bench.length<=BENCH_MAX)return;const used=new Set();
 const pl=w.hq.plan;if(pl)for(const e of Object.values(pl.races||{}))if(e.cid)used.add(e.cid);
 const pp=w.hq.pres;if(pp&&typeof pp.nom==='string')used.add(pp.nom.replace(/^b:/,''));
 const drop=P.bench.filter(c=>!used.has(c.id)&&!used.has(String(c.id))).sort((a,b)=>a.q-b.q).slice(0,P.bench.length-BENCH_MAX);
 P.bench=P.bench.filter(c=>!drop.includes(c))}

/* Policy convention: applied by the convention screen (ui/hq.js). */
function hqConvention(changes){const w=W,h=w.hq,o=orgOf(w),pf=w.parties.P.platform;
 for(const c of changes){Object.assign(pf.plat,c.plat);pf.dodge=pf.dodge||{};if(c.duck)pf.dodge[c.id]=1;else delete pf.dodge[c.id]}
 bump();o.treasury-=1;h.apSpent+=2;h.lastConv=hqIndex(h);
 o.unity=clamp(o.unity+4-2*Math.max(0,changes.length-1),0,100);
 w.parties.P.ideo=ideoName(axesOf(pf));
 hqNews(changes.length?`The ${w.parties.P.name} convention adopts new positions on ${changes.map(c=>IM[c.id].n.toLowerCase()).join(', ')}.`:`The ${w.parties.P.name} convention reaffirms the platform.`,'good',w);
 Hooks.emit('hq:convention',w,changes);save()}

