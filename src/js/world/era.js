/* ===== The long game (roadmap R8): the census and a changing electorate =====
 Census. Every ten years (2030, 2040, ...) the states are counted and the 435 House seats are reapportioned by the
 method Congress uses (Huntington-Hill). The results arrive at the end of the census year and take effect for the
 next elections: electoral votes and House seats from 2032, 2042, ... Every state then draws new districts.
 - POP20 (2020 apportionment populations) reproduces today's seats exactly.
 - GROW (yearly growth, 2020-2025, from the Census Bureau's Vintage 2025 estimates of January 2026) reproduces the
   median 2030 projection of the American Redistricting Project, the Brennan Center and Jonathan Cervas (as compiled
   by Decision Desk HQ, February 2026): TX +4, FL +3, GA, NC, AZ, ID and UT +1; CA -4, NY -2; IL, MN, OR, PA, RI
   and WI -1.
 - Each count carries a little uncertainty, drawn once and saved, so a close call can go either way. Later decades
   drift toward the national rate with more uncertainty.
 - Maine and Nebraska keep their seat counts, so their district electoral votes stay as they are.
 Electorate. After 2028 the voter groups (BLOCS) grow or shrink a little every year: younger and more secular groups
 grow, older ones shrink. That changes which kinds of third party have room to grow.
 State: W.census = {hist:[{y, pop:{ab:n}, g:{ab:%}, seats:{ab:n}}], show}. Nothing here changes before 2029, so the
 2028 campaign is untouched. */
const POP20={AL:5030053,AK:736081,AZ:7158923,AR:3013756,CA:39576757,CO:5782171,CT:3608298,DE:990837,FL:21570527,GA:10725274,HI:1460137,ID:1841377,IL:12822739,IN:6790280,IA:3192406,KS:2940865,KY:4505836,LA:4661468,ME:1363582,MD:6185278,MA:7033469,MI:10084442,MN:5709752,MS:2963914,MO:6160281,MT:1085407,NE:1963333,NV:3108462,NH:1379089,NJ:9294493,NM:2120220,NY:20215751,NC:10453948,ND:779702,OH:11808848,OK:3963516,OR:4241500,PA:13011844,RI:1098163,SC:5124712,SD:887770,TN:6916897,TX:29183290,UT:3275252,VT:643503,VA:8654542,WA:7715946,WV:1795045,WI:5897473,WY:577719};
const GROW={AL:.55,AK:.1,AZ:1.2,AR:.55,CA:-.1,CO:.7,CT:.4,DE:1.2,FL:1.6,GA:1,HI:-.1,ID:1.9,IL:-.15,IN:.45,IA:.3,KS:.25,KY:.4,LA:-.25,ME:.6,MD:.25,MA:.2,MI:.12,MN:.35,MS:-.15,MO:.3,MT:1,NE:.4,NV:1.2,NH:.45,NJ:.5,NM:.1,NY:-.2,NC:1.3,ND:.5,OH:.15,OK:.65,OR:.1,PA:.15,RI:.2,SC:1.4,SD:.9,TN:1,TX:1.6,UT:1.6,VT:.15,VA:.55,WA:.7,WV:-.3,WI:.25,WY:.4};
const FIXED_SEATS={ME:2,NE:3},CENSUS_SD={first:.05,later:.2};
const STATE0=Object.fromEntries(STATES.map(s=>[s.ab,{ev:s.ev,votes:s.votes}]));
const SEATS20=Object.fromEntries(STATES.filter(s=>s.ab!=='DC').map(s=>[s.ab,STATE0[s.ab].ev-2+DISTS.filter(d=>d[1]===s.ab).length]));

/* Huntington-Hill: every state gets one seat, then each next seat goes to the highest pop/sqrt(n(n+1)). */
function apportion(pop,n=435){const s={};let left=n;
 for(const ab in FIXED_SEATS){s[ab]=FIXED_SEATS[ab];left-=FIXED_SEATS[ab]}
 const free=Object.keys(pop).filter(ab=>!(ab in FIXED_SEATS));for(const ab of free){s[ab]=1;left--}
 while(left-->0){let b=null,bv=-1;for(const ab of free){const v=pop[ab]/Math.sqrt(s[ab]*(s[ab]+1));if(v>bv){bv=v;b=ab}}s[b]++}
 return s}
/* Populations and growth for the census of year y. Without a world (or with exact=1) there is no uncertainty:
 that is the published projection. */
function censusCount(y,w,exact){const prev=w&&w.census&&w.census.hist.filter(c=>c.y<y).slice(-1)[0];
 const base=prev?prev.pop:POP20,g0=prev?prev.g:GROW,yrs=prev?y-prev.y:y-2020;
 const nat=sum(Object.keys(base).map(ab=>base[ab]*g0[ab]))/sum(Object.values(base));
 const sd=exact?0:prev?CENSUS_SD.later:CENSUS_SD.first,g={},pop={};
 for(const ab in base){g[ab]=+((prev?.6*g0[ab]+.4*nat:g0[ab])+gauss()*sd).toFixed(3);pop[ab]=Math.round(base[ab]*Math.pow(1+g[ab]/100,yrs))}
 return{y,pop,g,seats:apportion(pop)}}
const projectedCensus=y=>censusCount(y,null,1);
const ensureCensus=w=>w.census||(w.census={hist:[],show:0});
const currentCensus=w=>w&&w.census&&w.census.hist.length?w.census.hist[w.census.hist.length-1]:null;
/* Seats before a census: the previous count (2020 for the first). */
const seatsBefore=(w,y)=>{const p=w&&w.census&&w.census.hist.filter(c=>c.y<y).slice(-1)[0];return p?p.seats:SEATS20};
const seatChanges=(c,before)=>Object.keys(c.seats).map(ab=>[ab,c.seats[ab]-before[ab]]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]||SM[a[0]].name.localeCompare(SM[b[0]].name));

/* Districts are redrawn after every census: a new salt moves each state's friendly districts. */
function applySeats(c){
 for(const s of STATES){if(s.ab==='DC')continue;const o=STATE0[s.ab],e=EM[s.ab];
  if(!(s.ab in FIXED_SEATS))s.ev=c?c.seats[s.ab]+2:o.ev;
  s.votes=c?+(o.votes*c.pop[s.ab]/POP20[s.ab]).toFixed(3):o.votes;e.ev=s.ev;e.votes=s.votes}
 DSALT=c?'@'+c.y:'';for(const k in DCACHE)delete DCACHE[k]}

/* Voter groups: change in size per decade (log scale), applied from 2029 on. */
const BLOC_DRIFT={prog:.06,lib:.04,dmain:-.04,oleft:.06,mod:.03,blue:-.1,libr:.03,pop:.02,est:-.12,faith:-.08};
for(const b of BLOCS)b.sh0=b.sh;
function applyDrift(y){const t=Math.max(0,y-2028)/10;if(!t){for(const b of BLOCS)b.sh=b.sh0;return}
 const raw=BLOCS.map(b=>b.sh0*Math.exp((BLOC_DRIFT[b.id]||0)*t)),k=sum(BLOCS.map(b=>b.sh0))/sum(raw);BLOCS.forEach((b,i)=>b.sh=+(raw[i]*k).toFixed(4))}

/* Bring the globals (electoral votes, House seats, district maps, voter groups) in step with the world being played. */
let ERA='';
const eraYear=w=>w&&w.hq?w.hq.y:2028;
function syncEra(w){const c=currentCensus(w),y=eraYear(w),key=y+'|'+(c?c.y:'');if(key===ERA)return false;ERA=key;
 applySeats(c);applyDrift(y);for(const e of ENT)delete e._bw;NBW=null;bump();return true}
Hooks.on('game:new',()=>syncEra(W),{id:'era'});
