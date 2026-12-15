/* ===== Living rivals (roadmap R7) =====
 The Democrats and Republicans react to your party every month between elections. How hard depends on the threat
 you pose to each: your national support times the share of your voters you take from that party.
 - Co-opting (an event): a party copies one of your popular positions. You take the credit or call it a copy.
   While they hold it, the issue is worth less to you (rivalSqueeze, and G.coopt in a presidential campaign). If the
   party holds the White House or both chambers when COOPT_MONTHS are up, it becomes law: a policy win for you.
 - Triangulating: each January a threatened party moves its platform toward your positions, in proportion to the
   voters it is losing to you (W.rivals[p].drift; syncParty copies it into PARTY, which the vote model and the
   major parties' bills read). The closer it moves, the more of your support it wins back.
 - Targeting: in an election year a hostile party spends against you in your strongest states. Chapters there
   erode and your candidates do worse (RACE_MODS 'rivals'). A counter-campaign (ORG_ACTIONS 'counter') stops it in
   that state for the year and rallies the chapter.
 - Turmoil (an event): a party's own infighting gives you six months to court its voters.
 Moods: quiet (you are too small to notice), wary, hostile, or courting (a party whose candidates you have helped
 through fusion; R6 favour). Hostile parties don't offer pacts.
 State: W.rivals = {D,R}, each {drift:{e,s,n}, adopted:{issue:{i,lv,fight}}, done:{issue:month}, targets, tgY,
 counter:{st:year}, turmoil, court, log}. Saves: schema 10. */
const PARTY0=JSON.parse(JSON.stringify(PARTY));             // where the parties stand before they react to you
const RIV=['D','R'],AXES=['e','s','n'];
const COOPT_MONTHS=48,COOPT_MAX=3,DRIFT_MAX=.18,RIV_TARGETS=3,TURMOIL_MONTHS=6,SQUEEZE_MAX=.06,REDO_MONTHS=24;
const RNAME={D:'Democrats',R:'Republicans'};
const newRival=()=>({drift:{e:0,s:0,n:0},adopted:{},targets:[],tgY:0,counter:{},turmoil:0,court:0,log:[]});
function ensureRivals(w=W){if(!w)return null;if(!w.rivals)w.rivals={D:newRival(),R:newRival()};return w.rivals}
/* PARTY is read all over the vote model; keep it in step with the world being played (or the defaults). */
function syncParty(w){for(const p of RIV){const d=w&&w.rivals?w.rivals[p].drift:null;for(const a of AXES)PARTY[p][a]=+(PARTY0[p][a]+(d?d[a]:0)).toFixed(4);delete PPLAT[p]}bump()}
Hooks.on('game:new',()=>syncParty(W&&W.rivals?W:null),{id:'rivals'});
function rivalLog(w,p,x,k='info'){const r=w.rivals[p];r.log.unshift({i:hqIndex(w.hq),x});r.log.length=Math.min(r.log.length,8);hqNews(x,k,w)}

/* ===== Threat and mood ===== */
/* Share of your voters who would otherwise vote for party p (from the parties' original positions, so a party
 moving toward you doesn't feed on itself). */
function fromOf(w,p){const ax=axesOf(w.parties.P.platform),dD=dist(ax,PARTY0.D),dR=dist(ax,PARTY0.R),fR=clamp(dD/(dD+dR+.01),.15,.85);return p==='R'?fR:1-fR}
const threatOf=(w,p)=>clamp(clamp((hqStanding(w)-.06)/.24,0,1)*(.35+1.3*fromOf(w,p))*diffHQ(w).threat,0,1);
function rivalMood(w,p){const t=threatOf(w,p);if(favorOf(w,p)>=3&&t<.8)return'court';return t>=.45?'hostile':t>=.15?'wary':'quiet'}
const MOOD_TXT={hostile:'Hostile',wary:'Wary',quiet:'Ignoring you',court:'Courting you'};
const holdsPower=(w,p)=>{const pr=w.offices.pres&&w.offices.pres.holder,h=chamber(w,'house').ctl,s=chamber(w,'senate').ctl;return pr&&pr.party===p?h===p||s===p:h===p&&s===p};
const cooptActive=w=>{const o={};if(w&&w.rivals)for(const p of RIV)for(const id in w.rivals[p].adopted)o[id]=p;return o};

/* ===== What the rivals cost you ===== */
/* A fraction of national support: the ground a party won back by moving toward you, plus your issues it now holds.
 Read by hqStanding (engine/org.js), so it reaches every race too. */
function rivalSqueeze(w){if(!w||!w.rivals)return 0;const pf=w.parties.P.platform,ax=axesOf(pf);let s=0;
 for(const p of RIV){const r=w.rivals[p],d=r.drift;if(d.e||d.s||d.n){const now={e:PARTY0[p].e+d.e,s:PARTY0[p].s+d.s,n:PARTY0[p].n+d.n};s+=fromOf(w,p)*Math.max(0,dist(ax,PARTY0[p])-dist(ax,now))*.3}
  for(const id in r.adopted){if(pf.dodge&&pf.dodge[id])continue;s+=IM[id].w*clamp((natSup(optOf(pf,id))-50)/50,0,1)*.025*(r.adopted[id].fight?.6:1)}}
 return Math.min(SQUEEZE_MAX,s)}
/* While a party is in turmoil and you court its voters, some of them look your way. */
const rivalBoost=w=>{if(!w||!w.rivals)return 0;let b=0;for(const p of RIV){const r=w.rivals[p];if(r.turmoil>0&&r.court)b+=.05}return b};
/* Your candidates in a targeted state. */
function targetedBy(w,ab,y=w.hq&&w.hq.y){return!w||!w.rivals?[]:RIV.filter(p=>{const r=w.rivals[p];return r.tgY===y&&r.targets.includes(ab)})}
const countered=(w,ab,y=w.hq.y)=>targetedBy(w,ab,y).every(p=>w.rivals[p].counter[ab]===y);
RACE_MODS.add({id:'rivals',t:(r,c,w)=>{if(!w||!w.rivals)return 1;let m=1;for(const p of targetedBy(w,r.st,r.year))if(w.rivals[p].counter[r.st]!==r.year)m*=.94;return m}});
/* A presidential campaign starts with the rivals' copies of your issues already blunted (G.coopt). */
const rivalCoopt=w=>{const o={};if(w&&w.rivals)for(const p of RIV)for(const id in w.rivals[p].adopted)o[id]=w.rivals[p].adopted[id].fight?.75:.5;return o};

/* ===== The monthly step ===== */
function lastShareMap(w){for(let i=w.history.length-1;i>=0;i--)if(w.history[i].share)return w.history[i].share;return null}
function pickTargets(w,p){const o=orgOf(w),sh=lastShareMap(w),fc=forecastFor(w.hq.y,w).lean||{};
 return STATES.filter(s=>s.ab!=='DC').map(s=>{const lean=(fc[s.ab]||0)*(p==='D'?1:-1);   // a party defends its own turf first
  return{ab:s.ab,v:(o.chapters[s.ab]||0)/100+(sh?(sh[s.ab]||0)*2:0)+clamp(lean/40,-.3,.3)}}).filter(x=>(o.chapters[x.ab]||0)>=15||(sh&&(sh[x.ab]||0)>=.2))
  .sort((a,b)=>b.v-a.v).slice(0,RIV_TARGETS).map(x=>x.ab)}
function triangulate(w,p){const r=w.rivals[p],ax=axesOf(w.parties.P.platform),k=.5*threatOf(w,p)*fromOf(w,p),base=PARTY0[p],tgt={};
 for(const a of AXES)tgt[a]=(ax[a]-base[a])*k;const L=Math.hypot(...AXES.map(a=>tgt[a]));if(L>DRIFT_MAX)for(const a of AXES)tgt[a]*=DRIFT_MAX/L;
 const before={...r.drift};for(const a of AXES)r.drift[a]=+(r.drift[a]+(tgt[a]-r.drift[a])*.4).toFixed(4);
 const mv=AXES.map(a=>[a,Math.abs(r.drift[a])-Math.abs(before[a])]).sort((x,y)=>y[1]-x[1])[0];
 if(mv[1]>.025)rivalLog(w,p,`The ${RNAME[p]} move closer to your party on ${AXN[mv[0]]}, to win back voters they lost to you.`,'bad');
 else if(mv[1]<-.025)rivalLog(w,p,`The ${RNAME[p]} drift back toward their base on ${AXN[mv[0]]}.`,'info')}
addOrgPhase({id:'rivals',run(w,rep){const R=ensureRivals(w),h=w.hq,o=orgOf(w),idx=hqIndex(h);let moved=false;
 for(const p of RIV){const r=R[p];
  for(const id in r.adopted){if(idx-r.adopted[id].i<COOPT_MONTHS)continue;delete r.adopted[id];delete PPLAT[p];const is=IM[id];(r.done=r.done||{})[id]=idx;
   if(holdsPower(w,p)){winPolicy(w,is,'adopted');o.reputation+=2;recordAct(w,`Saw its ${lcIssue(is)} position become law under the ${RNAME[p]}`);
    rivalLog(w,p,`Your idea becomes law: the ${RNAME[p]} pass the ${lcIssue(is)} position they copied from your party.`,'good')}
   else rivalLog(w,p,`The ${RNAME[p]} quietly drop the ${lcIssue(is)} position they copied from you. The issue is yours again.`,'info')}
  if(r.turmoil>0&&!--r.turmoil)r.court=0;
  if(h.m===0){triangulate(w,p);moved=true;
   const contest=racesFor(h.y).some(contestable);r.targets=[];r.counter={};
   if(contest&&rivalMood(w,p)==='hostile'){r.targets=pickTargets(w,p);r.tgY=h.y;
    if(r.targets.length)rivalLog(w,p,`The ${RNAME[p]} open a campaign against your party in ${r.targets.map(s=>SM[s].name).join(', ')}.`,'bad')}}
  if(r.tgY===h.y&&h.m<=ELECTION_MONTH)for(const ab of r.targets)if(r.counter[ab]!==h.y)o.chapters[ab]=clamp(o.chapters[ab]-.6,0,100)}
 if(moved)syncParty(w);
 const tg=RIV.filter(p=>R[p].tgY===h.y&&R[p].targets.length&&h.m<=ELECTION_MONTH);
 if(tg.length)rep.push(`Rival campaigns are wearing down your chapters in ${[...new Set(tg.flatMap(p=>R[p].targets))].length} states.`)}},{after:'factions'});

/* ===== Your answer: a counter-campaign in a targeted state ===== */
const counterCost=ab=>+(.3+SM[ab].ev*.03).toFixed(2);
ORG_ACTIONS.add({id:'counter',ico:'ads',label:'Counter-campaign',state:true,ap:1,cost:q=>counterCost(q.s),
 sub:(w,ab)=>`Stops the ${targetedBy(w,ab).map(p=>RNAME[p]).join(' and ')||'rival'} campaign here and rallies the chapter · ${money(counterCost(ab))}`,
 qlabel:q=>`Counter-campaign in ${SM[q.s].name}`,
 avail:(w,ab)=>targetedBy(w,ab).length>0&&!countered(w,ab),
 run(w,q,rep){const o=orgOf(w);for(const p of targetedBy(w,q.s))w.rivals[p].counter[q.s]=w.hq.y;o.chapters[q.s]=clamp(o.chapters[q.s]+4,0,100);
  rep.push(`Your counter-campaign in ${SM[q.s].name} answers the attacks, and volunteers rally to the chapter.`)}});

/* ===== Rival events ===== */
function cooptCands(w,p){const pf=w.parties.P.platform,act=cooptActive(w),pp=partyPlat(p,w),idx=hqIndex(w.hq),recent=id=>RIV.some(q=>{const d=w.rivals[q].done;return d&&d[id]!=null&&idx-d[id]<REDO_MONTHS});
 return ISSUES.filter(is=>!(pf.dodge&&pf.dodge[is.id])&&!act[is.id]&&!recent(is.id)).map(is=>{const o=optOf(pf,is.id);return{is,s:natSup(o),gap:Math.abs(o[1]-optRaw(pp,is.id)[1])}})
  .filter(x=>x.s>=56&&x.gap>=.25&&x.gap<=1.3)}
const cooptOK=(w,p)=>{const r=w.rivals[p],n=Object.keys(r.adopted).length,last=Math.max(-99,...Object.values(r.adopted).map(a=>a.i));
 return threatOf(w,p)>=.15&&n<COOPT_MAX&&hqIndex(w.hq)-last>=8&&cooptCands(w,p).length>0};
const RIVAL_EVENTS=[
 {id:'coopt',cool:4,wt:w=>sum(RIV.map(p=>cooptOK(w,p)?.3+1.2*threatOf(w,p):0)),make:w=>{
  const ps=RIV.filter(p=>cooptOK(w,p));if(!ps.length)return null;const p=ps.length>1&&threatOf(w,ps[1])>threatOf(w,ps[0])?ps[1]:ps[0];
  const c=cooptCands(w,p),x=c.sort((a,b)=>b.is.w*b.s-a.is.w*a.s)[Math.floor(Math.random()*Math.min(3,c.length))],is=x.is,pf=w.parties.P.platform;
  const a=w.rivals[p].adopted[is.id]={i:hqIndex(w.hq),lv:Object.fromEntries(is.lv.map(l=>[l.id,lvVal(pf,l)]))};delete PPLAT[p];
  rivalLog(w,p,`The ${RNAME[p]} adopt your party's position on ${lcIssue(is)} (${Math.round(x.s)}% support).`,'bad');
  return{k:'Rivals',ic:'news',title:`The ${RNAME[p]} copy your ${lcIssue(is)} plan`,
   body:`${PNAME[p]} leaders roll out a plan on ${lcIssue(is)} that looks a lot like yours (${optOf(pf,is.id)[0]}). It takes some of the shine off one of your best issues. If they hold power four years from now, it could become law.`,
   choices:[{t:'Take the credit',h:'Reputation and name recognition; the issue stays theirs',fx:o=>{o.reputation+=3;o.N=clamp(o.N+.01,0,.97);return'Commentators say your party is setting the agenda.'}},
    {t:'Call it a pale copy',h:'Voters keep seeing the issue as yours; rallies members',fx:o=>{a.fight=1;o.unity+=3;o.reputation-=1;return'Your members love it, and the issue still reads as yours.'}}]}}},
 {id:'turmoil',cool:18,wt:w=>RIV.some(p=>!w.rivals[p].turmoil)?.35:0,make:w=>{
  const p=pick(RIV.filter(p=>!w.rivals[p].turmoil)),r=w.rivals[p],o=orgOf(w);
  const T={D:['Democrats tear into each other','A fight between the party\'s progressive and moderate wings spills into public: primary threats, leaked memos and a rough week of headlines.'],
   R:['The Republican leadership fight turns ugly','Party leaders and the base are at war over the party\'s direction. Donors are threatening to sit out the next cycle.']}[p];
  return{k:'Rivals',ic:'news',title:T[0],body:T[1],choices:[
   {t:'Court their voters',h:o.treasury>=1?'$1M · more support for six months':'Needs $1M',fx:o=>{if(o.treasury<1){r.turmoil=TURMOIL_MONTHS;return'There\'s no money for outreach, so the moment passes.'}o.treasury-=1;r.turmoil=TURMOIL_MONTHS;r.court=1;
     return`Disaffected ${PNAME[p]} voters take a fresh look at your party.`}},
   {t:'Stay above the fray',h:'Reputation',fx:o=>{o.reputation+=2;r.turmoil=TURMOIL_MONTHS;return'Your restraint plays well with voters tired of the fighting.'}}]}}}];
function rivalEvent(next,only){const w=W,h=w.hq;ensureRivals(w);const used=e=>h.evUsed['r:'+e.id];
 const pool=RIVAL_EVENTS.filter(e=>only?e.id===only:e.wt(w)>0&&!(used(e)!=null&&hqIndex(h)-used(e)<e.cool));
 while(pool.length){const ws=pool.map(e=>only?1:e.wt(w));let r=Math.random()*sum(ws),e=pool[pool.length-1];for(let i=0;i<pool.length;i++)if((r-=ws[i])<0){e=pool[i];break}
  pool.splice(pool.indexOf(e),1);const spec=e.make(w);if(!spec)continue;h.evUsed['r:'+e.id]=hqIndex(h);
  ask({...spec,choices:spec.choices.map(c=>({...c,fx:()=>{const out=c.fx(orgOf(w),w);hqNews(`${spec.title}: ${out}`,'info',w);save();return out}}))},()=>{if(!AUTO)renderHQ();next()});return}
 next()}
/* How likely a rival event is in a month's draw (engine/org.js monthEvents). */
const rivalWeight=w=>{ensureRivals(w);return RIVAL_EVENTS.some(e=>e.wt(w)>0)?.12+.3*Math.max(...RIV.map(p=>threatOf(w,p))):0};
