/* ===== Party politics (R6): factions, primaries, defections and alliances =====
 Factions: three wings inside the party. Each has a point on the compass, a share of the members, a mood (0–100)
 and sometimes a demand. Their moods pull party unity up or down; sour a wing for long enough and it walks out,
 taking members with it and splitting your vote for a few years.
 Primaries: unhappy wings challenge the party's picks for statewide and presidential nominations.
 Defections: once the party looks like a winner, Democrats and Republicans in office may switch to it.
 Alliances: fusion (endorsing a major-party candidate on your own ballot line) in New York and Connecticut,
 and pacts in which you and a major party stand down for each other in statewide races.
 State: W.parties.P.org.factions, P.splinter, P.favor, plan.pact, plan.races[id].fuse. */

const PARTY_P=.22;                                         // chance of a party-politics event in an ordinary month
const FTYPES={
 left:{n:'Progressive wing',s:'Progressives',d:'Bolder action on the economy, climate and social change',dir:{e:-.45,s:-.35,n:-.15},split:'Progressive Alliance'},
 right:{n:'Free-market wing',s:'Free-marketeers',d:'Lower taxes, less spending, lighter regulation',dir:{e:.45,s:.1,n:-.05},split:'Free Enterprise Party'},
 pop:{n:'Populist wing',s:'Populists',d:'Trade protection, less immigration and a fight with the elites',dir:{e:-.15,s:.25,n:.45},split:'American Workers Party'},
 lib:{n:'Libertarian wing',s:'Libertarians',d:'Government out of the economy and out of private life',dir:{e:.4,s:-.35,n:-.3},split:'Liberty Party'},
 trad:{n:'Traditionalist wing',s:'Traditionalists',d:'Faith, family and public order',dir:{e:.05,s:.45,n:.2},split:'Heritage Party'},
 prag:{n:'Pragmatists',s:'Pragmatists',d:'A party that wins: moderate stands and electable candidates',center:true,split:'Common Ground Party'},
 ref:{n:'Reformers',s:'Reformers',d:'Fix the system: term limits, clean money, fair elections',reform:true,split:'Clean Government Party'}};
/* What reformers want: a lever and the setting they want it at. */
const REF_DEM=[['tlim',0],['stock',0],['lobby',0],['money',0],['rcv',0],['ethics',0],['emerg',0]].filter(([id])=>LV[id]);

/* ===== Factions ===== */
function facPoint(type,ax){const T=FTYPES[type];if(T.center)return{e:ax.e*.35,s:ax.s*.35,n:ax.n*.35};if(T.reform)return{...ax};
 return{e:clamp(ax.e+T.dir.e,-1,1),s:clamp(ax.s+T.dir.s,-1,1),n:clamp(ax.n+T.dir.n,-1,1)}}
/* A centrist party is a coalition of ex-Democrats, ex-Republicans and reformers. An ideological party has purists
 (the wing it leans toward), pragmatists, and a second wing that shares some of its views. */
function facTypes(ax){if(Math.abs(ax.e)<.2&&Math.abs(ax.s)<.2)return['left','right','ref'];
 const m=Math.hypot(ax.e,ax.s,ax.n)||1,cos=k=>{const d=FTYPES[k].dir;return(d.e*ax.e+d.s*ax.s+d.n*ax.n)/(Math.hypot(d.e,d.s,d.n)*m)};
 const r=['left','right','pop','lib','trad'].sort((a,b)=>cos(b)-cos(a));return[r[0],'prag',cos(r[1])>.3?r[1]:'ref']}
const normSizes=fs=>{const t=sum(fs.map(f=>f.size))||1;for(const f of fs)f.size=Math.max(1,Math.round(f.size/t*100))};
function newFaction(type,ax,size){const t=facPoint(type,ax);return{id:uid(),type,t,d0:+dist(ax,t).toFixed(3),size,mood:Math.round(rnd(58,68)),leader:randName(),dem:null}}
function ensureFactions(w=W){const o=orgOf(w);if(o.factions&&o.factions.length&&o.factions[0].type)return o.factions;
 const ax=axesOf(w.parties.P.platform),sz=[38,32,30].map(x=>x+rnd(-5,5));
 o.factions=facTypes(ax).map((t,i)=>newFaction(t,ax,sz[i]));normSizes(o.factions);return o.factions}
const facById=(id,w=W)=>orgOf(w).factions.find(f=>f.id===id);

/* The platform each wing would write for itself (cached: a wing's point never moves). */
const FIDEAL=new Map();
function facIdeal(f){let g=FIDEAL.get(f.id);if(!g){g={plat:{}};fillFrom(g,f.t);FIDEAL.set(f.id,g)}return g}
const lvPos=(g,l)=>stopAt(l,lvVal(g,l))[0];
function issueGap(f,pf,id){const is=IM[id],fi=facIdeal(f),dg=pf.dodge&&pf.dodge[id];
 return sum(is.lv.map(l=>Math.abs(lvPos(fi,l)-(dg?0:lvPos(pf,l)))*l.w))/(sum(is.lv.map(l=>l.w))||1)}
/* What a wing asks for next: its biggest disagreement with the platform, weighted by how much the issue matters. */
function facDemand(f,w=W){const pf=w.parties.P.platform;
 if(FTYPES[f.type].reform){const open=REF_DEM.filter(([id,v])=>lvVal(pf,LV[id])!==v||(pf.dodge&&pf.dodge[LV[id].is]));
  if(!open.length)return null;const[id,v]=open[0];return{is:LV[id].is,plat:{[id]:v}}}
 let best=null,bg=.3;for(const is of ISSUES){const g=issueGap(f,pf,is.id)*is.w;if(g>bg){bg=g;best=is}}
 if(!best)return null;const fi=facIdeal(f);return{is:best.id,plat:Object.fromEntries(best.lv.map(l=>[l.id,lvVal(fi,l)]))}}
const demOpt=(d,w=W)=>{const pf=w.parties.P.platform;return optRawCalc({plat:{...pf.plat,...d.plat}},d.is)};
const demLabel=(d,w=W)=>demOpt(d,w)[0];
function demMet(d,w=W){const pf=w.parties.P.platform;if(pf.dodge&&pf.dodge[d.is])return false;
 return Object.entries(d.plat).every(([id,v])=>{const l=LV[id];return Math.abs(stopAt(l,lvVal(pf,l))[0]-stopAt(l,v)[0])<=.3})}
/* Moving the platform toward one wing moves it away from others. */
function shiftMoods(w,before,except){const ax=axesOf(w.parties.P.platform);
 for(const g of orgOf(w).factions)if(g!==except&&!FTYPES[g.type].reform)g.mood=clamp(g.mood-(dist(ax,g.t)-dist(before,g.t))*70,0,100)}
function grantDemand(w,f,d=f.dem||facDemand(f,w)){if(!d)return false;const P=w.parties.P,pf=P.platform,before={...axesOf(pf)};
 Object.assign(pf.plat,d.plat);if(pf.dodge)delete pf.dodge[d.is];bump();P.ideo=ideoName(axesOf(pf));
 shiftMoods(w,before,f);f.mood=clamp(f.mood+18,0,100);f.dem=null;f.lastMet=hqIndex(w.hq);Hooks.emit('party:platform',w,d);return true}
/* Where each wing's mood settles: 64 when the platform sits where it did when the wing formed. */
function facTarget(f,w){const pf=w.parties.P.platform,T=FTYPES[f.type],i=hqIndex(w.hq);
 let t=T.reform?40+REF_DEM.filter(([id,v])=>lvVal(pf,LV[id])===v&&!(pf.dodge&&pf.dodge[LV[id].is])).length*6
  :64-70*(dist(axesOf(pf),f.t)-(f.d0||0));
 if(T.center)t+=clamp((hqStanding(w)-.12)*120,-8,12);
 if(f.lastMet!=null&&i-f.lastMet<12)t+=6;
 t-=6*(f.gr||0);
 return clamp(t,8,92)}
const unityAvg=w=>{const fs=orgOf(w).factions;return fs.length?sum(fs.map(f=>f.size*f.mood))/sum(fs.map(f=>f.size)):65};

/* ===== Splinter parties ===== */
function splitFaction(w,f){const o=orgOf(w),P=w.parties.P,T=FTYPES[f.type],h=w.hq,frac=f.size/100;
 const lost=Math.round(o.members*frac*.6);o.members-=lost;o.volunteers=Math.round(o.volunteers*(1-frac*.5));o.donors=Math.round(o.donors*(1-frac*.4));
 for(const ab in o.chapters)o.chapters[ab]=clamp(o.chapters[ab]*(1-frac*.25),0,100);
 o.reputation-=3;o.factions=o.factions.filter(x=>x!==f);normSizes(o.factions);for(const g of o.factions)g.mood=clamp(g.mood+8,0,100);o.unity=clamp(o.unity+12,0,100);
 P.splinter={n:T.split,leader:f.leader,type:f.type,frac:+frac.toFixed(3),lost,from:hqIndex(h),until:hqIndex(h)+48};
 recordAct(w,`The ${T.s.toLowerCase()} split off to form the ${T.split}`);Hooks.emit('party:split',w,f);
 return`${f.leader} leads the ${T.s.toLowerCase()} out of the party. ${comma(lost)} members go with them to form the ${T.split}, which will split your vote for a few years. The rest of the party closes ranks.`}
/* Share of the party's support the splinter takes, fading over four years. */
function splinterHit(w=W){const sp=w.parties.P.splinter;if(!sp||!w.hq)return 0;const i=hqIndex(w.hq);return i>=sp.until?0:sp.frac*.45*(sp.until-i)/48}

/* ===== Each month: moods settle, demands come due, unity follows the wings ===== */
addOrgPhase({id:'factions',run(w,rep){const o=orgOf(w),P=w.parties.P,h=w.hq,i=hqIndex(h),fs=ensureFactions(w);
 for(const f of fs){const T=FTYPES[f.type];f.mood=clamp(f.mood+(facTarget(f,w)-f.mood)*.08+gauss()*1.2,0,100);
  if(f.dem&&demMet(f.dem,w)){f.mood=clamp(f.mood+12,0,100);f.lastMet=i;rep.push(`The ${T.s.toLowerCase()} welcome the party's new position on ${lcIssue(IM[f.dem.is])}.`);f.dem=null}
  else if(f.dem&&f.dem.due&&i>=f.dem.due){f.mood=clamp(f.mood-15,0,100);o.unity-=5;rep.push(`Headquarters broke its promise to the ${T.s.toLowerCase()}: no vote on ${lcIssue(IM[f.dem.is])}.`);
   hqNews(`${f.leader} accuses headquarters of breaking its word to the ${T.s.toLowerCase()}.`,'bad',w);f.dem=null;f.gr=(f.gr||0)+2}
  if(h.m===0&&f.gr)f.gr--}
 o.unity+=(unityAvg(w)+12-o.unity)*.06;
 if(o.unity<45){const k=(45-o.unity)*.0007;o.members=Math.round(o.members*(1-k));o.volunteers=Math.round(o.volunteers*(1-k));o.reputation-=(45-o.unity)*.03;
  if(h.m%3===0)rep.push('Infighting is costing the party members and volunteers.')}
 const sp=P.splinter;if(sp&&i>=sp.until){const back=Math.round(sp.lost*.3);o.members+=back;hqNews(`The ${sp.n} folds. About ${comma(back)} of its members come back.`,'good',w);P.splinter=null}
 /* A wing that walked out leaves a gap; after a while a new one forms. */
 if(h.m===0&&fs.length<3&&(!sp||i-sp.from>=24)){const ax=axesOf(P.platform),have=new Set(fs.map(f=>f.type));
  const t=[...facTypes(ax),'prag','ref','left','right'].find(t=>!have.has(t));if(t){const f=newFaction(t,ax,18);fs.push(f);normSizes(fs);hqNews(`A new ${FTYPES[t].n.toLowerCase()} forms inside the party, led by ${f.leader}.`,'info',w)}}}},{after:'drift'});

/* Winning lifts every wing; losing a lot sours the pragmatists most. */
Hooks.on('election:world',(w,rec)=>{if(!rec.hq||!w.hq)return;const fs=orgOf(w).factions||[],big=rec.won.senate+rec.won.governor+(rec.won.ally||0)*.5+rec.won.house*.2;
 for(const f of fs){const k=FTYPES[f.type].center?2:1;f.mood=clamp(f.mood+Math.min(8,big*2)*k-(rec.ours.length>=5&&!big?4*k:0),0,100)}
 /* Fusion: your line helped elect an ally. */
 const P=w.parties.P;P.favor=P.favor||{D:0,R:0};
 for(const x of rec.ours)if(x.fuse&&x.win===x.fuse){P.favor[x.fuse]=Math.min(6,(P.favor[x.fuse]||0)+(x.decisive?2:1));orgOf(w).reputation+=x.decisive?2:1}},{id:'party'});

/* ===== Alliances: fusion voting (New York and Connecticut) ===== */
const FUSION_STATES=['NY','CT'],FUSE_RETAIN=.02;
const canFuse=r=>FUSION_STATES.includes(r.st)&&r.kind!=='house';
/* Your voters back the endorsed candidate on your line; about one in ten won't vote for a major-party name at all. */
function fuseShares(sh,pt){const k=pt==='D'?'d':'r',line=sh.t*.9,d=sh.d+(k==='d'?line:0),r=sh.r+(k==='r'?line:0),tot=d+r;
 return{sh:{t:0,d:d/tot,r:r/tot},line:line/tot}}
const favorOf=(w,pt)=>(w.parties.P.favor||{})[pt]||0;

/* ===== Alliances: stand-down pacts with a major party (statewide races, one election) ===== */
const pactSide=(p,id)=>!p||!p.pact?null:p.pact.mine.includes(id)?'mine':p.pact.theirs.includes(id)?'theirs':null;
/* They stand down where they're hopeless and you're competitive; you stand down where they're in a close race. */
function pactSides(w,pt,p=planFor(w)){if(!p)return{mine:[],theirs:[]};const k=pt==='D'?'d':'r',base={...p,pact:null};
 const est=planRaces(p,w).filter(r=>r.kind!=='house').map(r=>({r,e:estRace(r,w,base)}));
 const mine=est.filter(x=>x.e[k]<Math.max(x.e.d,x.e.r)-.12&&x.e.t>.14).sort((a,b)=>(b.e.t-b.e[k]*.5)-(a.e.t-a.e[k]*.5)).slice(0,3);
 const theirs=est.filter(x=>!mine.includes(x)&&Math.abs(x.e.d-x.e.r)<.08&&x.e.lead<-.04).sort((a,b)=>Math.abs(a.e.d-a.e.r)-Math.abs(b.e.d-b.e.r)).slice(0,Math.max(1,mine.length));
 return{mine:mine.map(x=>x.r.id),theirs:theirs.map(x=>x.r.id)}}
const pactOdds=(w,pt)=>clamp(.15+hqStanding(w)*1.6+(orgOf(w).reputation-50)/250+(w.parties.P.partner===pt?.15:0)+favorOf(w,pt)*.04,.05,.85);
const raceName=id=>{const r=racesFor(+id.split('@')[1]).find(x=>x.id===id);return r?`${SM[r.st].name} ${raceLabel(r)}`:id};
function applyPact(w,pt,sides){const p=planFor(w),o=orgOf(w);p.pact={with:pt,...sides};
 for(const id of sides.mine){p.races[id]=p.races[id]||{pri:3,cid:null};p.races[id].pri=3;delete p.races[id].fuse}
 for(const id of sides.theirs)delete p.races[id];
 for(const f of o.factions)f.mood=clamp(f.mood+(FTYPES[f.type].center?6:FTYPES[f.type].reform?-2:4-12*dist(f.t,PARTY[pt])),0,100);
 recordAct(w,`Made a stand-down pact with the ${RNAME[pt]} for ${p.y}`);
 hqNews(`The ${w.parties.P.name} and the ${RNAME[pt]} agree to stand down for each other in ${sides.mine.length+sides.theirs.length} races.`,'good',w)}
function proposePact(w,pt){const p=planFor(w),o=orgOf(w);if(!p||p.locked||p.pact)return{ok:false,why:'closed'};
 p.pactTried=p.pactTried||{};if(p.pactTried[pt])return{ok:false,why:'tried'};
 const s=pactSides(w,pt,p);if(!s.mine.length)return{ok:false,why:'none'};p.pactTried[pt]=1;
 if(Math.random()<pactOdds(w,pt)){applyPact(w,pt,s);return{ok:true,sides:s}}
 o.reputation-=1;hqNews(`${PNAME[pt]} leaders turn down a stand-down pact with the ${w.parties.P.name}.`,'bad',w);return{ok:false,why:'refused'}}
/* Where the partner stands down, most of its voters come to you; where you stand down, your endorsement moves some of yours. */
RACE_MODS.add({id:'pact',apply(sh,r,x){const p=x.p,pa=p&&p.pact;if(!pa||r.kind==='house'||p.y!==r.year)return;const k=pa.with==='D'?'d':'r',ok=k==='d'?'r':'d';
 if(x.contest&&pa.mine.includes(r.id)){const v=sh[k];return{t:sh.t+v*.65,[ok]:sh[ok]+v*.25,[k]:v*.1}}
 if(!x.contest&&pa.theirs.includes(r.id)&&x.ctx){const v=Math.min(.07,.35*partyT(r,x.w,x.ctx));return{t:sh.t,[k]:sh[k]+v,[ok]:Math.max(0,sh[ok]-v)}}}});
/* A divided party campaigns badly. */
RACE_MODS.add({id:'unity',t:(r,c,w)=>w&&w.parties?.95+clamp(orgOf(w).unity,0,100)/1500:1});

/* ===== Events: demands, walkouts, primaries, defections, pact offers ===== */
const lowFac=(w,max=101)=>[...orgOf(w).factions].filter(f=>f.mood<max).sort((a,b)=>a.mood-b.mood)[0];
const facChoiceTxt=(f,w)=>{const T=FTYPES[f.type];return`${esc(f.leader)}, who speaks for the ${T.s.toLowerCase()} (${f.size}% of members)`};
function primaryTarget(w){const p=planFor(w),h=w.hq;if(!p||p.locked||h.m<1||h.m>FILING_MONTH-1||(p.prim||0)>=2)return null;
 const f=[...orgOf(w).factions].filter(f=>f.mood<56&&f.size>=20).sort((a,b)=>a.mood-b.mood)[0];if(!f)return null;
 const rs=Object.entries(p.races).filter(([id,e])=>e.cid&&!e.fuse&&!e.challenged&&!id.startsWith('house'));if(!rs.length)return null;
 const[id,en]=pick(rs),r=planRaces(p,w).find(x=>x.id===id);return r?{p,f,r,en}:null}
function defectPick(w){const out=[];
 for(const x of Object.values(w.offices)){if(x.kind!=='senate'&&x.kind!=='governor')continue;const h=x.holder;
  if(!h||(h.party!=='D'&&h.party!=='R')||h.status==='pending appointment')continue;out.push({x,pt:h.party,wt:Math.max(.05,1-Math.abs(lean0(x.st))/18)*(h.ally==='P'?3:1)})}
 for(const x of Object.values(w.offices)){if(x.kind!=='house'||!x.split)continue;for(const pt of['D','R'])if((x.split[pt]||0)>=2)out.push({x,pt,house:true,wt:.5*Math.max(.05,1-Math.abs(lean0(x.st))/25)})}
 if(!out.length)return null;let t=sum(out.map(c=>c.wt)),r=Math.random()*t;for(const c of out)if((r-=c.wt)<0)return c;return out[out.length-1]}
const defectReady=w=>hqStanding(w)>=.18&&orgOf(w).reputation>=55;

const PARTY_EVENTS=[
 {id:'walkout',pri:true,cool:8,when:w=>!!lowFac(w,22)&&orgOf(w).factions.length>1,make:w=>{const f=lowFac(w,22),T=FTYPES[f.type],o=orgOf(w),d=facDemand(f,w);
  return{k:'Party unity',ic:'news',title:`The ${T.s.toLowerCase()} threaten to walk out`,
   body:`${facChoiceTxt(f,w)}, says they will leave and start their own party unless headquarters listens.${d?` Their price: <b>${esc(demLabel(d,w))}</b> (${Math.round(natSup(demOpt(d,w)))}% national support).`:''}`,choices:[
   {t:'Give them what they want',h:d?'Adopt their position; looks weak':'Big concessions; looks weak',fx:()=>{if(d)grantDemand(w,f,d);f.mood=clamp(f.mood+25,0,100);f.gr=0;o.unity+=3;o.reputation-=2;
     recordAct(w,`Gave in to the ${T.s.toLowerCase()}`);return`${f.leader} declares victory and the walkout is off.${d?` The party now backs: ${demLabel(d,w)}.`:''}`}},
   {t:'Broker a compromise',h:'Costs $500K; may not hold',fx:()=>{o.treasury-=.5;if(Math.random()<.6){f.mood=clamp(f.mood+16,0,100);f.gr=Math.max(0,(f.gr||0)-1);o.unity+=2;return'After a weekend of talks both sides sign a joint statement. The walkout is off, for now.'}
     f.mood=clamp(f.mood-4,0,100);return'Talks collapse. The threat still hangs over headquarters.'}},
   {t:'Let them go',h:`Lose about ${Math.round(f.size*.6)}% of members; the rest unite`,fx:()=>splitFaction(w,f)}]}}},
 {id:'demand',cool:3,wt:w=>orgOf(w).factions.filter(f=>!f.dem&&f.mood<72).length*.6,make:w=>{
  const f=[...orgOf(w).factions].filter(f=>!f.dem&&f.mood<72).sort((a,b)=>a.mood-b.mood)[0],d=f&&facDemand(f,w);if(!d)return null;
  const T=FTYPES[f.type],o=orgOf(w),pf=w.parties.P.platform,lab=demLabel(d,w),sup=Math.round(natSup(demOpt(d,w)));
  const cur=pf.dodge&&pf.dodge[d.is]?null:optOf(pf,d.is),cs=cur?Math.round(natSup(cur)):null;
  return{k:'Party politics',ic:'speech',title:`The ${T.s.toLowerCase()} want a new position on ${lcIssue(IM[d.is])}`,
   body:`${facChoiceTxt(f,w)}, wants the party to adopt: <b>${esc(lab)}</b>. That has ${sup}% national support. ${cur?`Your current position, "${esc(cur[0])}", has ${cs}%.`:'The party takes no position on it today.'}`,choices:[
   {t:'Adopt it',h:cs==null||sup>=cs?'Platform change; more popular':'Platform change; less popular',fx:()=>{grantDemand(w,f,d);o.unity+=2;recordAct(w,`Adopted the ${T.s.toLowerCase()}' position on ${lcIssue(IM[d.is])}`);return`The party now backs: ${lab}. ${f.leader} declares victory.`}},
   {t:'Promise a vote at the next convention',h:'Buys a year; they will remember',fx:()=>{f.dem={...d,due:hqIndex(w.hq)+12};f.mood=clamp(f.mood+5,0,100);return`${f.leader} accepts, for now. The ${T.s.toLowerCase()} expect the platform to change within a year.`}},
   {t:'Refuse',h:'They will hold a grudge',fx:()=>{f.mood=clamp(f.mood-12,0,100);f.gr=(f.gr||0)+1;o.unity-=3;if(sup<45)o.reputation+=1;return`Headquarters says no. ${f.leader} warns that the ${T.s.toLowerCase()} won't forget.`}}]}}},
 {id:'primary',cool:2,wt:w=>primaryTarget(w)?2.5:0,make:w=>{const x=primaryTarget(w);if(!x)return null;const{p,f,r,en}=x,T=FTYPES[f.type],o=orgOf(w),P=w.parties.P,c0=benchById(en.cid,w);if(!c0)return null;
  p.prim=(p.prim||0)+1;en.challenged=1;const ch=newCandidate(r.st,{aim:r.kind,q:rnd(3,7.5)});ch.fac=f.id;
  const pE=clamp(.55+(c0.q-ch.q)*.07+(o.unity-60)/250-(f.size-25)/200,.15,.9),rn=`${SM[r.st].name} ${raceLabel(r)}`;
  return{k:'Primary challenge',ic:'speech',title:`The ${T.s.toLowerCase()} back a challenger in ${rn}`,
   body:`${esc(ch.name)} (quality ${ch.q}) wants your party's nomination for ${rn}, against your pick ${esc(c0.name)} (quality ${c0.q}). The ${T.s.toLowerCase()} (${f.size}% of members) are behind the challenge. Your pick would win a primary about ${Math.round(pE*100)}% of the time.`,choices:[
   {t:'Let the members decide',h:'A primary: fair, and newsworthy',fx:()=>{o.treasury-=.2;o.N=clamp(o.N+.004,0,.97);
     if(Math.random()<pE){f.mood=clamp(f.mood-4,0,100);o.unity+=2;return`${c0.name} wins the primary ${Math.round(rnd(52,64))}%–${Math.round(rnd(36,46))}%. The ${T.s.toLowerCase()} grumble but accept the result.`}
     P.bench.push(ch);if(p.races[r.id])p.races[r.id].cid=ch.id;f.mood=clamp(f.mood+12,0,100);o.unity+=1;return`Upset: ${ch.name} beats ${c0.name} and is your nominee for ${rn}.`}},
   {t:'Offer the challenger a House race',h:'Keeps the peace; adds to your bench',fx:()=>{ch.aim='house';P.bench.push(ch);f.mood=clamp(f.mood+6,0,100);return`${ch.name} agrees to run for the House instead. ${c0.name} has a clear field.`}},
   {t:'Nominate by party committee',h:'Secures your pick; angers the wing',fx:()=>{f.mood=clamp(f.mood-12,0,100);o.unity-=4;o.reputation-=1;return`The state committee nominates ${c0.name}. ${ch.name} calls it a stitch-up.`}}]}}},
 {id:'pprimary',pri:true,cool:2,when:w=>{const pp=presPlanFor(w),h=w.hq;if(!pp||pp.launched||pp.sit||pp.primary||h.m>PRES_DEADLINE)return false;
   const n=presOptions(w).find(x=>x.id===pp.nom);return!!n&&!n.inc&&!!lowFac(w,66)},make:w=>{const pp=presPlanFor(w),o=orgOf(w),P=w.parties.P,f=lowFac(w,66),T=FTYPES[f.type];pp.primary=1;
  const nom=presOptions(w).find(x=>x.id===pp.nom),cq=Math.round(rnd(4,8));
  const home=pick(STATES.filter(s=>s.ab!=='DC').sort((a,b)=>(o.chapters[b.ab]||0)-(o.chapters[a.ab]||0)).slice(0,8)).ab;
  const pE=clamp(.62+(nom.q-cq)*.06+(nom.prev||nom.lead?.08:0)-(f.size-30)/150-(60-f.mood)/200+(o.unity-60)/300,.12,.9),cost=+Math.min(1,Math.max(0,o.treasury*.1)).toFixed(2);
  return{k:'The nomination',ic:'speech',title:`${f.leader} challenges ${nom.name} for the nomination`,
   body:`The ${T.s.toLowerCase()} (${f.size}% of members) want their own champion for president. ${esc(f.leader)} (quality ${cq}) is running against ${esc(nom.name)}. Polls of party members give ${esc(surname(nom.name))} about a ${Math.round(pE*100)}% chance in primaries.`,choices:[
   {t:'Hold open primaries',h:`Costs ${money(cost)}; national attention`,fx:()=>{o.treasury-=cost;o.N=clamp(o.N+.01,0,.97);
     if(Math.random()<pE){f.mood=clamp(f.mood+4,0,100);o.unity+=4;recordAct(w,`${nom.name} won the ${w.hq.y} primaries`);return`${nom.name} wins the primaries. ${f.leader} concedes and endorses the ticket.`}
     const c=newCandidate(home,{aim:'president',q:cq,name:f.leader});c.fac=f.id;P.bench.push(c);setNominee('b:'+c.id,w);f.mood=clamp(f.mood+18,0,100);
     for(const g of o.factions)if(g!==f)g.mood=clamp(g.mood-5,0,100);o.unity-=2;recordAct(w,`${f.leader} won the ${w.hq.y} primaries`);return`Upset: ${f.leader} wins the primaries and is your presidential nominee.`}},
   {t:`Offer ${surname(f.leader)} the vice-presidential slot`,h:'Unites the party behind the ticket',fx:()=>{pp.vpOpts.unshift({k:'fac',name:f.leader,title:`Leader of the party's ${T.s.toLowerCase()}`,home,b:{homeB:.04,eth:.06,vol:1500},d:`Unites the party: the ${T.s.toLowerCase()} campaign hard`});
     pp.vpOpts.length=Math.min(pp.vpOpts.length,5);pp.vp=0;f.mood=clamp(f.mood+14,0,100);o.unity+=4;return`${f.leader} accepts and will be ${surname(nom.name)}'s running mate.`}},
   {t:'Clear the field',h:'Party rules: no contest',fx:()=>{f.mood=clamp(f.mood-12,0,100);o.unity-=5;return`Party rules keep ${f.leader} off the ballot. The ${T.s.toLowerCase()} are furious.`}}]}}},
 {id:'defect',cool:12,wt:w=>defectReady(w)?clamp((hqStanding(w)-.15)*8,.2,1.2)*(1+1.5*rlMaxE(w)):0,make:w=>{const c=defectPick(w);if(!c)return null;const o=orgOf(w),P=w.parties.P,pt=c.pt,x=c.x,ab=x.st;
  const n=c.house?1+(Math.random()<.3?1:0):1,who=c.house?`${n===1?'A':'Two'} ${PNAME[pt]} House member${n>1?'s':''} from ${SM[ab].name}`:`${honor(x)} ${x.holder.name} (${pt}) of ${SM[ab].name}`;
  const moodFx=k=>{for(const f of o.factions)if(!FTYPES[f.type].reform)f.mood=clamp(f.mood+k*(5-10*dist(f.t,PARTY[pt])),0,100)};
  const join=()=>{if(c.house){x.split[pt]-=n;x.split.P=(x.split.P||0)+n;x.control=controlOf(x.split)}
   else{Object.assign(x.holder,{party:'P',caucus:'P',ap:50,q:x.holder.q||6,defected:pt})}};
  const ch=[{t:'Welcome them into the party',h:'A seat now; some members object',fx:()=>{join();moodFx(1);o.unity-=2;o.reputation+=c.house?0:1;o.N=clamp(o.N+(c.house?.003:.008),0,.97);
    recordAct(w,`${who} joined the party`);return`${who} ${n>1?'switch':'switches'} parties at a packed news conference. The ${RNAME[pt]} call it a betrayal.`}}];
  if(!c.house)ch.push({t:'Accept them as an independent',h:'They caucus with you, outside the party',fx:()=>{x.holder.party='I';x.holder.caucus='P';x.holder.defected=pt;moodFx(.4);o.N=clamp(o.N+.005,0,.97);
    recordAct(w,`${who} left the ${RNAME[pt]} to caucus with you`);return`${x.holder.name} becomes an independent and will caucus with your party.`}});
  ch.push({t:'Turn them away',h:'No career politicians',fx:()=>{o.unity+=3;o.reputation+=1;return'Your members cheer: this is a party of outsiders.'}});
  return{k:'Defection',ic:'news',title:`${who} want${n>1?'':'s'} to switch parties`,
   body:`Fed up with the ${RNAME[pt]}, ${c.house?who.charAt(0).toLowerCase()+who.slice(1):who} ${n>1?'are':'is'} ready to join your party. ${c.house?'':`${x.holder.name} is up for election in ${x.holder.next}.`}`,choices:ch}}},
 {id:'pactoffer',cool:6,wt:w=>{const p=planFor(w),h=w.hq;return p&&!p.locked&&!p.pact&&h.m>=1&&h.m<=4&&hqStanding(w)>=.16?1.2:0},make:w=>{
  const p=planFor(w),best=['D','R'].filter(pt=>!(p.pactTried&&p.pactTried[pt])).map(pt=>({pt,s:pactSides(w,pt,p),o:pactOdds(w,pt)})).filter(x=>x.s.mine.length&&rivalMood(w,x.pt)!=='hostile').sort((a,b)=>b.o-a.o)[0];
  if(!best)return null;const{pt,s}=best;p.pactTried={...(p.pactTried||{}),[pt]:1};
  return{k:'Alliances',ic:'speech',title:`The ${RNAME[pt]} offer a stand-down pact`,
   body:`${PNAME[pt]} leaders will stand down for your candidates in <b>${s.mine.map(raceName).join(', ')}</b>${s.theirs.length?`, if you stand down for theirs in <b>${s.theirs.map(raceName).join(', ')}</b>`:''}. Where they stand down, most of their voters would back you.`,choices:[
   {t:'Accept the pact',h:'Better odds where you are strong',fx:()=>{applyPact(w,pt,s);return`The pact is announced. ${PNAME[pt]} candidates withdraw in ${s.mine.length} race${s.mine.length>1?'s':''}.`}},
   {t:'Decline',h:'Stay independent',fx:()=>{orgOf(w).unity+=2;return'Your party will run its own race. Members approve.'}}]}}}];

function partyEvent(next,only){const w=W,h=w.hq,used=e=>h.evUsed['p:'+e.id];   // only: an event id (tests)
 const pool=PARTY_EVENTS.filter(e=>only?e.id===only:(!e.when||e.when(w))&&(e.when||(e.wt&&e.wt(w)>0))&&!(used(e)!=null&&hqIndex(h)-used(e)<(e.cool||4)));
 while(pool.length){let e=pool.find(e=>e.pri);if(!e){const ws=pool.map(e=>e.wt?e.wt(w):1),t=sum(ws);let r=Math.random()*t;e=pool[pool.length-1];for(let i=0;i<pool.length;i++)if((r-=ws[i])<0){e=pool[i];break}}
  pool.splice(pool.indexOf(e),1);const spec=e.make(w);if(!spec)continue;h.evUsed['p:'+e.id]=hqIndex(h);
  ask({...spec,choices:spec.choices.map(c=>({...c,fx:()=>{const out=c.fx(orgOf(w),w);hqNews(`${spec.title}: ${out}`,'info',w);save();return out}}))},()=>{if(!AUTO)renderHQ();next()});return}
 next()}
const partyPri=w=>PARTY_EVENTS.some(e=>e.pri&&e.when(w)&&!(w.hq.evUsed['p:'+e.id]!=null&&hqIndex(w.hq)-w.hq.evUsed['p:'+e.id]<(e.cool||4)));

/* ===== HQ actions ===== */
ORG_ACTIONS.add({id:'summit',ico:'speech',label:'Unity summit',ap:1,cost:()=>.4,sub:()=>'Every wing\'s mood up · $400K',avail:w=>orgOf(w).factions.length>0,
 qlabel:()=>'Unity summit with the party\'s wings',
 run(w,q,rep){const o=orgOf(w);for(const f of o.factions)f.mood=clamp(f.mood+7,0,100);o.unity+=3;rep.push('The unity summit cools tempers across the party.')}});
/* Meet a wing's demand outside a convention: one HQ action. */
function concede(fid,w=W){const f=facById(fid,w),h=w.hq;if(!f||apUsed(h)+1>HQ_AP)return false;const d=f.dem||facDemand(f,w);if(!d)return false;
 const lab=demLabel(d,w);grantDemand(w,f,d);f.gr=Math.max(0,(f.gr||0)-1);h.apSpent+=1;orgOf(w).unity+=1;recordAct(w,`Adopted the ${FTYPES[f.type].s.toLowerCase()}' position on ${lcIssue(IM[d.is])}`);
 hqNews(`The ${w.parties.P.name} adopts a new position: ${lab}.`,'info',w);save();return true}
