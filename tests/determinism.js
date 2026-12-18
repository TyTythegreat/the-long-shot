// Proves a refactor changed no gameplay: plays the same seeded campaigns on the archived v1 build
// and on the current build, and compares the full campaign state after every turn and the final result.
// Usage: node tests/determinism.js [runs]
const {open}=require('./lib');
const RUNS=+process.argv[2]||4;
const ARCHIVE='archive/v1-2028-campaign/index.html';
const NEW_KEYS=['cycle','wid','recorded','assist'];   // fields the current build adds to G; ignored in the comparison
function play(cfg){
  const L=window.__LS;L.AUTO=true;
  const D=L.newDraft();Object.assign(D,{diff:cfg.diff,assist:{ballot:false}});D.cand.bg=cfg.bg;D.cand.home=cfg.home;
  const G=L.newGame(),S=L.STATES,snaps=[];
  const strip=g=>JSON.stringify(g,(k,v)=>NEW.includes(k)?undefined:v);
  const NEW=cfg.NEW;
  const target=()=>S.filter(s=>G.st[s.ab].status!=='off').map(s=>({s,v:G.st[s.ab].poll.t*(1+s.ev/20)})).sort((a,b)=>b.v-a.v).map(o=>o.s);
  for(let t=0;t<18;t++){
    if(t===0)G.staff.mgr=true;if(t===1)G.staff.dig=true;
    const due=S.filter(s=>G.st[s.ab].status==='pending'&&L.dlTurn(s)<=t+2&&!L.qualified(G.st[s.ab],s));
    for(const s of due){if(s.ab==='CO'||s.ab==='LA'){if(!G.st[s.ab].feePaid)L.enqueue({a:'fee',s:s.ab,cost:.001});continue}
      const n=Math.ceil(s.sig*1.25-G.st[s.ab].sig);if(n<=0)continue;const c=n*L.cps(s);if(c<G.money-.5)L.enqueue({a:'pet',s:s.ab,n,cost:c})}
    const tg=target(),acts=['rally','town','speech','media','endorse','prep','fund'];
    for(let i=0;i<L.slotMax('c');i++){const a=acts[(t+i)%acts.length];
      L.enqueue(a==='speech'?{a,i:G.hot,slot:'c'}:['media','endorse','prep'].includes(a)?{a,slot:'c'}:{a,s:tg[i%6].ab,slot:'c'})}
    L.enqueue({a:'rally',s:tg[1].ab,slot:'v'});
    if(G.money>12)for(const s of tg.slice(0,4)){const c=L.adCost(s);if(c*2<G.money*.15)L.enqueue({a:'ads',s:s.ab,l:2,cost:c*2})}
    if(G.money>8&&t<12)for(const s of tg.slice(0,6))if(!G.st[s.ab].fo){const c=L.foCost(s);if(c<G.money*.1)L.enqueue({a:'fo',s:s.ab,cost:c})}
    if(t===6&&G.money>4)L.enqueue({a:'gapads',cost:4});
    if(G.money>40)L.enqueue({a:'natads',cost:12});
    L.endTurn();snaps.push(strip(G));
  }
  L.computeFinal();snaps.push(JSON.stringify(G.res,(k,v)=>k==='fd'||k==='fr'?undefined:v));   // fd/fr: votes taken from each party, recorded since the realignment update
  return snaps;
}
(async()=>{
  const cfgs=[{diff:'normal',bg:'gov',home:'OH'},{diff:'easy',bg:'celeb',home:'CA'},{diff:'hard',bg:'ceo',home:'TX'},{diff:'normal',bg:'act',home:'ME'}];
  let bad=0,errsAll=[];
  for(let r=0;r<RUNS;r++){const cfg={...cfgs[r%cfgs.length],NEW:NEW_KEYS},seed=1000+r;const out=[];
    for(const file of [ARCHIVE,'index.html']){const {b,p,errs}=await open({seed,file});
      out.push(await p.evaluate(play,cfg));errsAll.push(...errs);await b.close()}
    const [a,n]=out;let diff=-1;for(let i=0;i<Math.max(a.length,n.length);i++)if(a[i]!==n[i]){diff=i;break}
    if(diff<0)console.log(`run ${r} (${cfg.diff}/${cfg.bg}/${cfg.home}, seed ${seed}): identical over ${a.length} snapshots`);
    else{bad++;console.log(`run ${r}: DIFFERS at snapshot ${diff}`);const x=JSON.parse(a[diff]),y=JSON.parse(n[diff]);
      for(const k of new Set([...Object.keys(x),...Object.keys(y)]))if(JSON.stringify(x[k])!==JSON.stringify(y[k]))console.log('  key',k,JSON.stringify(x[k]).slice(0,200),'\n   vs',JSON.stringify(y[k]).slice(0,200))}}
  console.log(errsAll.length?errsAll:'no page errors');console.log(bad?`FAIL: ${bad} run(s) differ`:'PASS: gameplay identical to the archived v1 build');
  process.exit(bad||errsAll.length?1:0)})();
