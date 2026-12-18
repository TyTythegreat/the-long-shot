/* ===== Forecasts for any year: the national mood and each state's lean =====
 Margins here are Democratic minus Republican, in points of the two-party vote (positive = Democratic).
 A state's lean comes from the last presidential result on record (or the 2028 forecast before one exists);
 the national mood for a year is drawn once and stored in W.mood, so a forecast and the result agree. */
/* The 2028 forecast leans as loaded. A campaign in a later year writes its own leans into ENT (useLeans), so
 everything in the world layer reads these originals instead. */
const ENT0=Object.fromEntries(ENT.map(e=>[e.id,{d:e.d,r:e.r}]));
const lean0=id=>ENT0[id].d-ENT0[id].r;
function useLeans(g){const L=g&&g.lean;for(const e of ENT){const o=ENT0[e.id];
  if(L&&L[e.id]!=null){const tot=o.d+o.r,d=+(tot*clamp(.5+L[e.id]/200,.03,.97)).toFixed(1);e.d=d;e.r=+(tot-d).toFixed(1)}else{e.d=o.d;e.r=o.r}delete e._bw}
 NBW=null}
const MOOD_PENALTY={midterm:4,offyear:3,presidential:1.5};   // points the president's party usually loses
const MOOD_SD={midterm:3,offyear:3.5,presidential:3.5};

/* Base lean of each state, before the year's mood. */
function baseLean(w=W){const rec=w&&w.history.filter(h=>h.dr).slice(-1)[0];
 if(!rec)return Object.fromEntries(ENT.map(e=>[e.id,lean0(e.id)]));
 /* The last result already contains that year's national swing: keep half of it. */
 /* A three-way race bends the two-party margin, so blend the result with the pre-race forecast. */
 const nat=rec.natDR||0,out={};
 for(const e of ENT)out[e.id]=rec.dr[e.id]!=null?.5*(rec.dr[e.id]-nat*.5)+.5*lean0(e.id):lean0(e.id);return out}

/* National mood for a year, in points toward Democrats. Drawn once per year and kept in W.mood. */
function moodFor(y,w=W){w.mood=w.mood||{};if(w.mood[y]!=null)return w.mood[y];
 const kind=electionKind(y),h=w.offices.pres&&w.offices.pres.holder,pp=h&&h.party;
 /* Time for a change: after two terms in the White House a party usually pays for it at the next presidential election. */
 let terms=1;if(kind==='presidential'&&pp){const ps=w.history.filter(x=>x.kind==='presidential'&&!x.down&&x.year<y&&x.winner).sort((a,b)=>b.year-a.year);terms=0;for(const x of ps){if(x.winner===pp)terms++;else break}terms=Math.max(1,terms)}
 const pen=MOOD_PENALTY[kind]*(kind==='presidential'?.5:1)+(kind==='presidential'?Math.min(7,3.5*(terms-1)):0);
 const m=(pp==='D'?-pen:pp==='R'?pen:0)+gauss()*MOOD_SD[kind];
 return w.mood[y]=+m.toFixed(2)}

/* Each entity's expected margin in year y (no race-level noise). */
function forecastFor(y,w=W){const b=baseLean(w),m=moodFor(y,w),out={};for(const id in b)out[id]=b[id]+m;
 return{year:y,mood:m,lean:out}}

/* ===== House districts =====
 A state's districts are spread around its statewide lean (deterministic, so the same districts stay
 friendly from one cycle to the next). Each district also has a fixed affinity for a third party,
 from a hash of its name: some places simply take to you more than others. */
const DIST_SPREAD=19;
const hashU=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return((h>>>0)%10000)/10000};
function districtsOf(ab){const n=houseSeats(ab);if(!n)return[];const out=[];
 for(let i=0;i<n;i++){const p=(i+.5)/n,z=n===1?0:Math.log(p/(1-p))*.55;
  out.push({i,off:z*DIST_SPREAD*(n<4?.6:1),aff:hashU(ab+'#'+i+DSALT)*2-1})}
 /* Shuffle the order of leans against affinity so a state's friendliest district is not always its most partisan. */
 const sh=[...out].sort((a,b)=>hashU(ab+'s'+a.i+DSALT)-hashU(ab+'s'+b.i+DSALT));return out.map((d,k)=>({...d,off:sh[k].off}))}
const DCACHE={};let DSALT='';   // DSALT changes with each census's new maps (world/era.js)
const districts=ab=>DCACHE[ab]||(DCACHE[ab]=districtsOf(ab));

/* Seats by party in each state's delegation for a given national margin, with no third party. */
function houseSplitAt(mood,lean){const out={};
 for(const s of STATES){if(s.ab==='DC')continue;const L=lean[s.ab];const c={D:0,R:0,P:0};
  for(const d of districts(s.ab))c[L+d.off>=0?'D':'R']++;out[s.ab]=c}return out}
/* The House elected in November 2026: find the mood that gives Democrats about 259 seats on the 2028 forecast leans. */
const HOUSE_2026_D=259;
function seedHouse(w=W){let best=null;const b=Object.fromEntries(STATES.map(s=>[s.ab,s.d-s.r]));
 for(let m=-6;m<=14;m+=.25){const lean=Object.fromEntries(Object.entries(b).map(([k,v])=>[k,v+m])),sp=houseSplitAt(m,lean);
  const d=sum(Object.values(sp).map(c=>c.D));if(!best||Math.abs(d-HOUSE_2026_D)<Math.abs(best.d-HOUSE_2026_D))best={d,sp}}
 for(const ab in best.sp){const o=w.offices['house-'+ab];if(o){o.split=best.sp[ab];o.control=controlOf(o.split)}}
 return best.d}
const controlOf=c=>c.D>c.R&&c.D>c.P?'D':c.R>c.D&&c.R>c.P?'R':c.P>c.D&&c.P>c.R?'P':'T';
