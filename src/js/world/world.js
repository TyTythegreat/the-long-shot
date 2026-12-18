/* ===== World: what outlives one campaign =====
 G is one campaign. W is the persistent world: the parties (yours and the two majors), every office and
 who holds it, where we are in the calendar, and the record of past elections. A campaign is spawned from
 W, and its result is written back to W through hooks, so a 2030 midterm or a 2032 run can continue from
 the same W. Today W is created at launch, saved with G, and updated on the results screen; nothing in
 the current game reads it back yet. */
let W=null;
const WORLD_SCHEMA=1;
/* Party organisation: what party management will act on between elections. */
const ORG_DEFAULTS={treasury:0,members:0,donors:0,volunteers:0,chapters:{},staff:{},unity:1,reputation:0,factions:[],fedFunding:false};
/* Rules of thumb used when a result is recorded. Approximate; check state law before relying on them. */
const PARTY_RULES={
 fedFundingShare:.05,      // 5% of the national vote: public funding for the party's next presidential nominee
 ballotRetainShare:.05,    // many states keep a new party's ballot line if it wins 2–5% statewide (approximation)
 ballotRetainYears:4};
/* Party-management actions (recruit candidates, open chapters, raise money for the party…) go here,
 the way campaign actions go in ACTIONS. Empty until that feature is built. Entry shape:
 {id,label,cost,scope:['between'],run(w,party,args)} */
const ORG_ACTIONS=makeRegistry('party action');
const clone=o=>JSON.parse(JSON.stringify(o));
function partyFromCampaign(g){return{id:'P',kind:'player',name:g.party.name,abbr:g.party.abbr,color:g.party.color,icon:g.party.icon,slogan:g.party.slogan,ideo:g.party.ideo,
 platform:clone({plat:g.plat,dodge:g.dodge,core:g.core,sigs:g.sigs}),dna:clone(g.dna),
 org:clone(ORG_DEFAULTS),ballot:{},officeholders:[],bench:[],history:[]}}
function majorParty(id){return{id,kind:'major',name:id==='D'?'Democratic Party':'Republican Party',abbr:id==='D'?'DEM':'GOP',
 org:clone(ORG_DEFAULTS),officeholders:[],bench:[],history:[]}}
function newWorld(g){return{schema:WORLD_SCHEMA,id:'w'+Date.now().toString(36),year:CY(),stage:'campaign',
 cycle:{year:CY(),kind:SEASON.kind},
 parties:{P:partyFromCampaign(g),D:majorParty('D'),R:majorParty('R')},
 offices:seedOffices(),history:[]}}
/* Saves made before the world layer have no W: build one from the campaign. */
function ensureWorld(g){if(!W||W.id!==g.wid){W=newWorld(g);if(g.wid)W.id=g.wid;else g.wid=W.id;g.cycle=g.cycle||{...W.cycle}}return W}
Hooks.on('game:new',g=>{if(g.wid&&W&&W.id===g.wid)return;W=newWorld(g);g.wid=W.id;g.cycle={...W.cycle}},{id:'world'});

/* Called once per campaign from the results screen. */
const PKEY={t:'P',d:'D',r:'R'};
function recordElection(g,o){const w=ensureWorld(g),r=g.res;
 if(w.history.some(h=>!h.down&&!h.auto&&h.year===g.cycle.year&&h.kind===g.cycle.kind))return null;
 const rec={year:g.cycle.year,kind:g.cycle.kind,cand:g.cand.name,vp:g.vp.name,opp:{D:g.opp.D.name,R:g.opp.R.name},
  pv:{...r.pv},ev:{...r.ev},winner:PKEY[o.winner],house:!!g.cg,goal:{id:goalOf(g).id,met:!!o.goalMet},
  won:ENT.filter(e=>r.ent[e.id].win==='t').map(e=>e.id),
  share:Object.fromEntries(STATES.map(s=>[s.ab,+r.ent[s.ab].t.toFixed(4)]))};
 /* The two parties' margin as if your voters went back where they came from (fd, fr: the votes you took from each).
  Otherwise the party you drew from would look permanently weaker, and the other would win every election after. */
 const two=x=>({d:x.d+(x.fd||0),r:x.r+(x.fr||0)});
 rec.dr={};for(const e of ENT){const x=r.ent[e.id];if(!x)continue;const t=two(x);if(t.d+t.r>0)rec.dr[e.id]=+((t.d-t.r)/(t.d+t.r)*100).toFixed(2)}
 {let nd=0,nr=0;for(const s of STATES){const x=r.ent[s.ab];if(!x)continue;const t=two(x);nd+=t.d*s.votes;nr+=t.r*s.votes}rec.natDR=+((nd-nr)/(nd+nr||1)*100).toFixed(2)}
 w.history.push(rec);
 const P=w.parties.P;P.history.push(rec.year);
 P.org.fedFunding=r.pv.t>=PARTY_RULES.fedFundingShare;
 for(const s of STATES)if(rec.share[s.ab]>=PARTY_RULES.ballotRetainShare)P.ballot[s.ab]={line:true,until:rec.year+PARTY_RULES.ballotRetainYears,approx:true};
 if(rec.kind==='presidential'){const prev=w.offices.pres.holder,re=!!(prev&&prev.name===o.winnerName&&prev.party===rec.winner),op=g.opp[rec.winner]||{};
  w.offices.pres.holder={party:rec.winner,name:o.winnerName,since:re?prev.since:rec.year+1,termLimited:re,home:rec.winner==='P'?g.cand.home:op.home,lane:op.lane}}
 w.stage='between';
 Hooks.emit('world:recorded',w,rec);return rec}
Hooks.on('election:decided',(g,o)=>recordElection(g,o),{id:'world'});

/* The next election after the current one, and what is on the ballot. Not reachable from the UI yet. */
function nextCycle(w=W){const y=w.cycle.year+(w.cycle.year%2?1:2),kind=electionKind(y);
 return{year:y,kind,playable:!!(CYCLES.get(kind)||{}).playable,races:racesFor(y)}}
function advanceWorld(w=W){const n=nextCycle(w);w.year=n.year;w.cycle={year:n.year,kind:n.kind};w.stage='between';
 Hooks.emit('world:advanced',w,n);return n}

