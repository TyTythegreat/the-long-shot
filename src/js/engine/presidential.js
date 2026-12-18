/* ===== Presidential years from the world (roadmap R3) =====
 In a presidential year the party nominates someone (W.hq.pres) and the campaign is built from the world by
 campaignFromWorld(): the same 18-turn campaign as 2028, starting with the party's ballot lines, name
 recognition, chapters, volunteers and any federal funding. It is then either
 - party-run: the campaign manager (botTurn) plays the turns month by month while headquarters carries on,
   following the plan's target states, message and debate approach; or
 - under direct control: the player plays it on the campaign screen, and hqReturn() brings the party back.
 Either way the result is recorded by recordElection() and the year's down-ballot races follow. */
const PRES_DEADLINE=1;                                    // nominate by the end of February
const DEB_APPROACH=[
 {id:'plan',n:'Detailed plans',d:'Prepare hard and answer with specifics. Wins people over when it lands.',k:'plan'},
 {id:'outsider',n:'Call out both parties',d:'The outsider\'s case. Charisma matters most.',k:'both'},
 {id:'safe',n:'Stay safe',d:'Personal stories and no risks. A modest payoff.',k:'story'},
 {id:'viral',n:'Go for viral moments',d:'Zingers over prep. High risk, high reward.',k:'zing'}];
const DEBM=Object.fromEntries(DEB_APPROACH.map(d=>[d.id,d]));

/* ===== The major parties' nominees for any year ===== */
function majorNominees(y,w=W){const h=w.offices.pres.holder,out={},prev=G&&G.opp;
 if(G&&G.phase==='founding'&&G.cycle&&G.cycle.year===y&&prev)return JSON.parse(JSON.stringify(prev));   // a founded party's first race: the field drawn at setup
 if(prev&&prev.D&&prev.D.lane==='generic')return{D:{name:'Democratic nominee',home:'',lane:'generic',str:gauss()},R:{name:'Republican nominee',home:'',lane:'generic',str:gauss()}};
 for(const p of['D','R']){
  if(h&&h.party===p&&!h.termLimited&&h.since===y-3){out[p]={name:h.name,home:h.home||'',lane:h.lane||'establishment',str:gauss()+.4,inc:true};continue}
  const ran=new Set(w.history.filter(x=>x.opp).map(x=>x.opp[p]));if(h&&h.party===p)ran.add(h.name);
  const pool=NOM[p].filter(n=>!(h&&h.name===n[0])).map(n=>[n[0],n[1],n[2],n[3]*(ran.has(n[0])?.2:.5)]);
  const offs=Object.values(w.offices).filter(o=>(o.kind==='governor'||o.kind==='senate')&&o.holder&&o.holder.party===p&&o.holder.status!=='pending appointment');
  for(const o of offs.sort(()=>Math.random()-.5).slice(0,8))pool.push([o.holder.name,o.st,pick(['progressive','populist','conservative','establishment','moderate'].filter(l=>p==='D'?l!=='conservative':l!=='progressive')),o.kind==='governor'?6:3]);
  const n=wpick(pool);out[p]={name:n[0],home:n[1],lane:n[2],str:gauss()}}
 return out}

/* ===== Your nominee ===== */
function presOptions(w=W){const P=w.parties.P,out=[],ph=w.offices.pres.holder;
 if(ph&&ph.party==='P'&&!ph.termLimited)out.push({id:'pres',name:ph.name,home:ph.home||'OH',q:8,role:'The president, running for a second term',bg:'gov',inc:true,
  stats:(P.bench.find(c=>c.name===ph.name)||{}).stats});
 for(const x of Object.values(w.offices))if((x.kind==='governor'||x.kind==='senate')&&x.holder&&x.holder.party==='P')
  out.push({id:'o:'+x.id,name:x.holder.name,home:x.st,q:x.holder.q||6,role:x.kind==='governor'?`Governor of ${SM[x.st].name}`:`Senator from ${SM[x.st].name}`,bg:x.kind==='governor'?'gov':'sen',office:1});
 for(const c of P.bench){if(ph&&ph.party==='P'&&c.name===ph.name)continue;
  out.push({id:'b:'+c.id,name:c.name,home:c.st,q:c.q,role:c.prev?`Your ${c.prevYear||''} nominee`.replace('  ',' '):c.lead?'Party founder and leader':`${AIMS[c.aim]} candidate, ${SM[c.st].name}`,bg:c.bg||'mayor',prev:!!c.prev,lead:!!c.lead,stats:c.stats})}
 return out.sort((a,b)=>(!!b.inc-!!a.inc)||(!!(b.prev||b.lead)-!!(a.prev||a.lead))||(b.q+(b.office?1:0))-(a.q+(a.office?1:0)))}
/* The nominee's campaign stats: a past nominee keeps theirs (and gains experience); others follow quality. */
function nomineeOf(pp,w=W){const o=presOptions(w).find(x=>x.id===pp.nom)||presOptions(w)[0];if(!o)return null;
 const bg=BG[o.bg]||BG.mayor,f=k=>clamp(Math.round(bg[k]+(o.q-6)*.6),1,10),org=orgOf(w);
 const s=o.stats?{cha:o.stats.cha,exp:Math.min(10,o.stats.exp+1),med:o.stats.med,fund:o.stats.fund}:{cha:f('cha'),exp:f('exp'),med:f('med'),fund:f('fund')};
 const N=o.prev||o.inc||o.lead?Math.max(org.N,(o.stats&&o.stats.N||0)*.75):org.N*.8+(o.q-5)*.01+(o.office?.04:0);
 return{...o,...s,bg:bg.id,N:clamp(N,.05,.9)}}
function presPlanFor(w=W){const h=w.hq;if(!h||electionKind(h.y)!=='presidential'||h.m>ELECTION_MONTH)return h&&h.pres&&h.pres.y===h.y?h.pres:null;
 if(h.pres&&h.pres.y===h.y)return h.pres;const o=presOptions(w)[0];
 return h.pres={y:h.y,nom:o?o.id:null,vpOpts:genVPs(o?o.home:'OH'),vp:0,mode:'party',targets:[],issue:'hot',deb:'plan',budget:+Math.max(0,orgOf(w).treasury*.5).toFixed(1),launched:false,running:false,sit:false}}
function setNominee(id,w=W){const pp=presPlanFor(w);if(!pp||pp.launched)return;pp.nom=id;const n=nomineeOf(pp,w);pp.vpOpts=genVPs(n?n.home:'OH');pp.vp=0}
/* Suggested strategy: target the states where the party ran best, put half the treasury behind the ticket. */
function presAuto(w=W){const pp=presPlanFor(w);if(!pp)return null;const lp=lastPres(w),o=orgOf(w);
 const sc=s=>(lp?lp.share[s.ab]||0:0)*(1+s.ev/25)+(o.chapters[s.ab]||0)/400;
 if(!pp.launched||pp.running)pp.targets=STATES.filter(s=>s.ab!=='DC').sort((a,b)=>sc(b)-sc(a)).slice(0,6).map(s=>s.ab);
 if(!pp.launched)pp.budget=+Math.max(0,o.treasury*.5).toFixed(1);return pp}
/* Federal funding: a party that won 5% last time gets public money in proportion to its vote (scaled to the game). */
function fedFunds(w=W){const lp=lastPres(w);return w.parties.P.org.fedFunding&&lp?+(30*clamp(lp.pv.t/.34,0,1)).toFixed(1):0}
const houseControl=w=>Object.fromEntries(STATES.filter(s=>s.ab!=='DC').map(s=>{const o=w.offices['house-'+s.ab];return[s.ab,(o&&o.control)||HOUSE[s.ab]]}));

/* ===== Building a campaign from the world ===== */
function campaignFromWorld(w,y,pp){const P=w.parties.P,o=orgOf(w),pf=P.platform,prev=G,n=nomineeOf(pp,w),vp=pp.vpOpts[pp.vp]||pp.vpOpts[0],first=!lastPres(w),diff=w.diff||(prev&&prev.diff)||'normal';
 setSeason(makeSeason(y,'presidential'));
 const bg=BG[n.bg],A=archOf({dna:P.dna}),Y=styleOf({dna:P.dna}),st={};
 for(const s of STATES){const ch=o.chapters[s.ab]||0;st[s.ab]={lc:ch/100*.12,pers:0,att:0,fo:ch>=60,sig:0,status:hasLine(s.ab,y,w)?'on':'pending',poll:null,visits:0,feePaid:false};if(st[s.ab].status==='pending')st[s.ab].sig=petHave(w,s.ab,y)}
 st[n.home].lc+=.12*(1-st[n.home].lc);st[vp.home].lc+=.06*(1-st[vp.home].lc);
 const opp=majorNominees(y,w),fed=fedFunds(w);
 const g={v:1,phase:'campaign',dna:JSON.parse(JSON.stringify(P.dna||DEFDNA)),pk:{},party:{name:P.name,abbr:P.abbr,color:P.color,icon:P.icon,slogan:P.slogan,ideo:P.ideo},
  cand:{name:n.name,bg:bg.id,home:n.home,cha:n.cha,exp:Math.min(10,n.exp+(vp.b.exp||0)),med:n.med,fund:n.fund+(vp.b.fund||0)},
  vp:{name:vp.name,title:vp.title,home:vp.home,b:vp.b,k:vp.k},plat:{...pf.plat},dodge:{...(pf.dodge||{})},pv:2,sigs:JSON.parse(JSON.stringify(pf.sigs||[])),core:[...(pf.core||[])],
  diff,assist:{ballot:prev&&prev.assist?!!prev.assist.ballot:true},opp,turn:0,money:+(pp.budget+fed+bg.money*(first?.5*(DIFF[diff]||DIFF.normal).money:.25)+(vp.b.money||0)).toFixed(2),self:(n.prev||n.lead)&&prev&&prev.cand.name===n.name?prev.self||0:0,
  vol:Math.round(o.volunteers*.6+400+(vp.b.vol||0)),eth:0,N:n.N,st,dp:{},env:(opp.R.str-opp.D.str)*.8+gauss()*.8,bounce:{D:0,R:0},coopt:rivalCoopt(w),staff:{},queue:[],hist:[],news:[],
  mods:{cons:(A.cons||0)+(Y.cons||0)+winsBonus(w)+(n.inc?(apOf(w.offices.pres.holder)-50)*.0008:0),viab:0},prep:0,endorse:[],flags:{},evUsed:{},bank:{},bankN:0,tab:'state',mode:'proj',sel:n.home,debated:[],
  wid:w.id,cycle:{year:y,kind:'presidential'},lean:forecastFor(y,w).lean,house:houseControl(w),fed,nom:pp.nom};
 g.cap=partyCap(w);g.rl=rlCampaign(w);g.tire=presTire(w);G=g;useLeans(g);g.sal=coreSal(g);g.eth=ethBase(g);g.hot=pickHot(g);g.shift={};g.bm={};g.lyd=A.lyd||0;
 if(g.dna.arch==='region')for(const s of STATES)if(s.region===g.dna.region)st[s.ab].lc+=.08*(1-st[s.ab].lc);
 bump();computePolls(g);computePolls(g);g.hist.push({t:g.poll,d:g.pollD,r:g.pollR});
 const lines=STATES.filter(s=>st[s.ab].status==='on').length;
 news(`${opp.D.name}${opp.D.inc?' (the incumbent)':''} and ${opp.R.name}${opp.R.inc?' (the incumbent)':''} lead the major-party fields.`);
 news(`The ${P.name} nominates ${n.name} for president, with ${vp.name} as running mate.${lines?` The party starts on the ballot in ${lines} state${lines>1?'s':''}.`:''}${fed?` Federal funding: ${money(fed)}.`:''}`,'good');
 Hooks.emit('game:new',g);return g}

/* The national ceiling: a little more than twice the party's standing for a small party, closer to its
 standing as it grows (a presidential run brings exposure, but third parties fade by Election Day). */
/* Time for a change: after two terms in the White House, voters tire of your party too (forecast.js does the same for the major parties). */
function presTerms(w,party){let n=0;for(const x of w.history.filter(x=>x.kind==='presidential'&&!x.down&&x.winner).sort((a,b)=>b.year-a.year)){if(x.winner===party)n++;else break}return n}
const presTire=w=>{const ph=w.offices.pres&&w.offices.pres.holder;return ph&&ph.party==='P'?Math.max(.85,1-.05*Math.max(0,presTerms(w,'P')-1)):1};   // read by shares() as g.tire
function partyCap(w){const S=hqStanding(w),o=orgOf(w);return{n:+(.02+S*1.55).toFixed(4),ch:{...o.chapters}}}

/* ===== Launching, running and taking over ===== */
function launchPres(mode,w=W,rep=[]){const pp=presPlanFor(w);if(!pp||pp.launched||pp.sit)return null;const o=orgOf(w);
 if(!presOptions(w).length){pp.sit=true;hqNews('The party has no one to nominate for president: recruit candidates first.','bad',w);return null}
 pp.budget=+clamp(pp.budget,0,Math.max(0,o.treasury)).toFixed(2);o.treasury-=pp.budget;
 if(!pp.targets.length){const b=pp.budget;presAuto(w);pp.budget=b}
 const g=campaignFromWorld(w,pp.y,pp);pp.launched=true;pp.mode=mode;pp.running=mode==='party';
 const msg=`${g.cand.name} accepts the ${w.parties.P.name}'s nomination for president${mode==='party'?'. The party will run the campaign.':'.'}`;
 rep.push(msg);hqNews(msg,'good',w);
 if(mode==='direct')goDirect(w);else save();return g}
/* Leave headquarters for the campaign screen. The down-ballot plan is filed now, since headquarters pauses. */
function goDirect(w=W){const pp=w.hq.pres;pp.running=false;pp.mode='direct';
 const p=planFor(w);if(p&&!p.locked&&w.hq.m<=FILING_MONTH)lockPlan(w,[]);
 w.stage='campaign';save();if(!AUTO){closeModal();gmapBuilt=false;show('game');renderGame();scrollTo(0,0)}}

/* The campaign manager: one turn of the party-run campaign (adapted from the strong bot in tests/sim-strong.js). */
function botTurn(g,pp){const S=STATES,t=g.turn,tset=new Set(pp.targets||[]);
 const tg=S.filter(s=>g.st[s.ab].status!=='off').map(s=>({s,v:((g.st[s.ab].poll&&g.st[s.ab].poll.t)||.01)*(1+s.ev/20)*(tset.has(s.ab)?3:1)})).sort((a,b)=>b.v-a.v).map(o=>o.s);
 if(!tg.length)tg.push(SM[g.cand.home]);
 if(t===0&&g.money>6)g.staff.mgr=true;if(t===1&&g.money>6)g.staff.dig=true;if(t===3&&g.money>10)g.staff.field=true;
 const due=S.filter(s=>g.st[s.ab].status==='pending'&&dlTurn(s)<=t+2&&!qualified(g.st[s.ab],s)).sort((a,b)=>(tset.has(b.ab)-tset.has(a.ab))||(b.ev/(b.sig+1)-a.ev/(a.sig+1)));
 for(const s of due){if(FEE[s.ab]){if(!g.st[s.ab].feePaid)enqueue({a:'fee',s:s.ab,cost:FEE[s.ab]});continue}
  const n=Math.ceil(s.sig*1.25-g.st[s.ab].sig);if(n<=0)continue;const c=n*cps(s);if(c<g.money-.5)enqueue({a:'pet',s:s.ab,n,cost:c})}
 if(g.self>=25&&g.money<20){g.self-=25;g.money+=25}
 const sp=pp.issue==='hot'?g.hot:pp.issue,spOk=!!sp&&(String(sp).startsWith('pk:')?!!planksOf(g)[+String(sp).slice(3)]:!(g.dodge&&g.dodge[sp])),viral=pp.deb==='viral';
 for(let i=0;i<slotMax('c');i++){let q;
  if(g.money<4)q={a:'fund',s:i%2?'NY':'CA',slot:'c'};
  else if(t>=11&&t<=15&&g.prep<3&&i===0&&!viral)q={a:'prep',slot:'c'};
  else if(i===1&&t%2===0)q={a:'media',slot:'c'};
  else if(i===2&&t%3===1)q={a:'endorse',slot:'c'};
  else if(i===3&&t>=1&&spOk)q={a:'speech',slot:'c',i:sp};
  else q={a:i%2?'town':'rally',s:tg[i%Math.min(6,tg.length)].ab,slot:'c'};
  enqueue(q)}
 enqueue(g.money<6?{a:'fund',s:'TX',slot:'v'}:{a:'rally',s:tg[Math.min(1,tg.length-1)].ab,slot:'v'});
 if(g.money>12)for(const s of tg.slice(0,6)){const c=adCost(s);if(c*2<g.money*.15)enqueue({a:'ads',s:s.ab,l:2,cost:c*2})}
 if(g.money>8&&t<12)for(const s of tg.slice(0,10))if(!g.st[s.ab].fo){const c=foCost(s);if(c<g.money*.1)enqueue({a:'fo',s:s.ab,cost:c})}
 if(g.money>50)enqueue({a:'natads',cost:12});
 g.debK=(DEBM[pp.deb]||DEBM.plan).k}

/* Run the party's campaign up to the end of this month; in November, count the votes. */
function runPartyCampaign(w,rep){const h=w.hq,pp=h.pres;if(!pp||!pp.running||!G||G.cycle.year!==h.y)return;
 const until=new Date(h.y,h.m+1,1),a=AUTO,s=SILENT,d0=G.debated.length,p0=G.poll,t0=G.turn;AUTO=true;SILENT=true;
 G.cap=partyCap(w);G.rl=rlCampaign(w);
 try{let guard=0;while(G.phase==='campaign'&&tStart(G.turn)<until&&guard++<20){botTurn(G,pp);endTurn()}}finally{AUTO=a;SILENT=s}
 if(G.turn>t0){const nd=G.debated.length-d0,dl=nd?` ${G.cand.name} was on the debate stage${nd>1?` ${nd} times`:''} this month.`:'';
  const line=`Campaign: ${G.cand.name} polls ${pct(G.poll)} (${pct(G.pollD)} D, ${pct(G.pollR)} R)${p0!=null?`, ${G.poll>=p0?'up':'down'} ${Math.abs((G.poll-p0)*100).toFixed(1)} pts`:''}.${dl}`;
  rep.push(line);hqNews(line,G.poll>=(p0||0)?'good':'info',w)}
 if(G.phase==='eday'&&h.m===ELECTION_MONTH){computeFinal();const out=finalOutcome(G);G.phase='done';w.stage='hq';
  pp.running=false;pp.done=true;pp.back=1;orgFromCampaign(w,G);
  const t=`${out.nm[out.winner]} wins the presidency. ${G.cand.name}: ${pct(G.res.pv.t)} and ${G.res.ev.t} electoral vote${G.res.ev.t===1?'':'s'}.`;
  rep.push(t);hqNews(t,out.winner==='t'?'good':'info',w)}}
addOrgPhase({id:'campaign',run:(w,rep)=>runPartyCampaign(w,rep)},{before:'vacancy'});
/* End of February: a party that hasn't launched its campaign nominates its best candidate and runs it. */
function presDeadline(w,rep){const pp=presPlanFor(w);if(!pp||pp.launched||pp.sit)return;
 if(!pp.touched||!pp.targets.length)presAuto(w);launchPres('party',w,rep)}

/* What a presidential campaign leaves the party with. */
function orgFromCampaign(w,g){const o=orgOf(w),r=g.res,pv=r?r.pv.t:g.poll||0,ps=w.history.filter(h=>h.pv&&!h.down&&!h.auto),prev=ps.length>1?ps[ps.length-2].pv.t:pv;
 o.treasury+=Math.max(0,g.money)*.5;
 o.members=Math.max(o.members,Math.round(15000+pv*1.6e6*(.6+g.N*.6)));o.donors=Math.max(o.donors,Math.round(4000+pv*4e5*(.5+g.N)));
 o.volunteers=Math.max(o.volunteers,Math.round(g.vol*.35*clamp(pv/.2,.25,1)));o.N=Math.max(o.N,o.N+(clamp(g.N*.85,.05,.9)-o.N)*clamp(pv/.25,.3,1));
 o.reputation=clamp(o.reputation+(pv-prev)*40,5,95);
 if(r)for(const s of STATES){const x=r.ent[s.ab].t;o.chapters[s.ab]=Math.max(o.chapters[s.ab]||0,Math.round(clamp(x*110+(g.st[s.ab].fo?8:0),2,80)))}
 /* The nominee: remembered as a past nominee, or off the bench if now in the White House. */
 const P=w.parties.P,c=g.nom&&g.nom.startsWith('b:')?P.bench.find(b=>b.id===g.nom.slice(2)):null;
 const stats={cha:g.cand.cha,exp:g.cand.exp,med:g.cand.med,fund:g.cand.fund,N:g.N};
 if(c){Object.assign(c,{prev:true,prevYear:g.cycle.year,bg:g.cand.bg,stats,aim:'president'});if(w.offices.pres.holder.party==='P'&&w.offices.pres.holder.name===c.name){P.bench=P.bench.filter(b=>b!==c);P.president={...c}}}}

/* Back from a campaign played under direct control (or the 2028 campaign): resume headquarters. */
function hqReturn(g=G){const w=W;if(!w)return;const h=w.hq;if(!h){hqStart(g);save();showHQ();return}
 const pp=h.pres;
 if(pp&&!pp.back&&g.cycle&&g.cycle.year===pp.y&&g.res){pp.back=1;pp.running=false;pp.done=true;orgFromCampaign(w,g);
  h.y=pp.y;h.m=ELECTION_MONTH;h.queue=[];h.apSpent=0;const p=planFor(w);if(p&&!p.locked)lockPlan(w,[]);
  const rec=resolveElections(h.y,w);h.nightPending=h.y;hqNews(`Election Day ${h.y}: ${nightHeadline(rec)}.`,'info',w);
  h.m=11;h.hist.push(hqSnap(w))}
 w.stage='hq';save();showHQ()}
/* Saves from before R3: remember the 2028 nominee as a past nominee. */
function ensureR3(w=W){if(w.r3)return;w.r3=1;const lp=lastPres(w);
 for(const c of w.parties.P.bench)if(c.aim==='president'&&!c.bg&&G&&G.cand&&c.name===G.cand.name)
  Object.assign(c,{prev:true,prevYear:lp?lp.year:2028,bg:G.cand.bg,stats:{cha:G.cand.cha,exp:G.cand.exp,med:G.cand.med,fund:G.cand.fund,N:G.N}})}
