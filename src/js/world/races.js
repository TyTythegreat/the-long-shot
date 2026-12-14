/* ===== Races: deciding any office =====
 The presidency is decided by computeFinal (Electoral College) and, if needed, the House (contingent).
 Every other office will go through resolveRace: the state's shares from the same vote model, adjusted by
 race-level modifiers, then decided by that state's voting system. Not called by the current game;
 tests/world.test.js exercises it so it stays working. */
const RACE_SYSTEMS=makeRegistry('voting system');
const top2=sh=>Object.keys(sh).sort((a,b)=>sh[b]-sh[a]);
RACE_SYSTEMS.add({id:'plurality',n:'First past the post',decide:sh=>({win:top2(sh)[0]})});
/* Instant runoff among the three slates. transfer[from][to]: where an eliminated slate's voters go. */
RACE_SYSTEMS.add({id:'rcv',n:'Ranked-choice voting',decide:(sh,o={})=>{
 const tr=o.transfer||{t:{d:.5,r:.5},d:{t:.65,r:.35},r:{t:.65,d:.35}};const[a,b,c]=top2(sh);
 if(sh[a]>=.5)return{win:a,rounds:1};
 const fin={[a]:sh[a]+sh[c]*(tr[c][a]||0),[b]:sh[b]+sh[c]*(tr[c][b]||0)};return{win:fin[a]>=fin[b]?a:b,rounds:2,final:fin}}});
/* Majority required, else a top-two runoff (Georgia; Louisiana's system is approximated the same way). */
RACE_SYSTEMS.add({id:'runoff',n:'Majority or runoff',decide:(sh,o={})=>{const[a,b]=top2(sh);
 if(sh[a]>=.5)return{win:a};const swing=o.runoffSwing||0;return{win:sh[a]+swing>=sh[b]?a:b,runoff:[a,b]}}});
const RACE_SYSTEM_BY_STATE={ME:'rcv',AK:'rcv',GA:'runoff',LA:'runoff'};
const systemFor=race=>RACE_SYSTEM_BY_STATE[race.st]||'plurality';
/* Modifiers applied to a race's shares, in order. Each returns new shares (or nothing to keep them). */
const RACE_MODS=makeRegistry('race modifier');
RACE_MODS.add({id:'incumbency',pts:.03,apply(sh,race,{w,world,ctx,contest}){const o=w&&w.offices[race.office],h=o&&o.holder;if(!h||(ctx&&ctx.open))return;
 const k={P:'t',D:'d',R:'r'}[h.party==='I'?h.caucus:h.party];if(!k||(world&&k==='t'&&!contest))return;const out={...sh};out[k]+=this.pts;
 for(const j of['t','d','r'])if(j!==k)out[j]-=this.pts*sh[j]/(1-sh[k]);return out}});
function raceShares(race,g=G,mode='proj'){
 const e=ENT.find(x=>x.id===race.st&&!x.dist);const v=shares(e,g,mode);let sh={t:v.t,d:v.d,r:v.r};
 for(const m of RACE_MODS.all()){if(!m.apply)continue;const o=m.apply(sh,race,{g,w:W});if(o)sh=o}
 Hooks.emit('race:shares',sh,race,g);
 const tot=sh.t+sh.d+sh.r;for(const k in sh)sh[k]=Math.max(0,sh[k])/tot;return sh}
function resolveRace(race,g=G,mode='proj'){const sh=raceShares(race,g,mode);
 return{race,sh,system:systemFor(race),...RACE_SYSTEMS.get(systemFor(race)).decide(sh)}}
/* Every non-presidential race in a year, decided from the current campaign state. */
function simulateDownballot(y,g=G){return racesFor(y).filter(r=>r.kind!=='president').map(r=>resolveRace(r,g))}

