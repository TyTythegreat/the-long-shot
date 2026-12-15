/* ===== Persistence =====
 One save slot holding {schema, W, G}. Older saves are upgraded by MIGRATIONS, one schema step at a time.
 Schema 1 is the v1 game's save (just G, under 'longshot2028.save.v1'). It is read once, if there is no
 newer save, and never written or deleted, so the archived v1 game keeps its own save. */
const SAVE_KEY='longshot.save.v3',SAVE_SCHEMA=11,LEGACY_KEY='longshot2028.save.v1',IMPORTED_KEY='longshot.save.v1-imported';
const MIGRATIONS=[
 {from:1,run:d=>({schema:3,W:null,G:d.G})},   // W is rebuilt from G by ensureWorld() on resume
 {from:3,run:d=>({...d,schema:4})},             // schema 4 adds W.hq (party headquarters); older saves simply have none
 {from:4,run:d=>({...d,schema:5})},
 {from:5,run:d=>({...d,schema:6})},
 {from:6,run:d=>({...d,schema:7})},
 {from:7,run:d=>({...d,schema:8})},
 {from:8,run:d=>({...d,schema:9})},   // factions (org.factions), P.splinter, P.favor, plan.pact, fusion (plan.races[id].fuse); all optional
 {from:9,run:d=>({...d,schema:10})},   // W.rivals (engine/rivals.js); created on first use
 {from:10,run:d=>{const w=d.W,h=w&&w.hq;   // W.census and W.legacy (R8). A save already past a census takes it now.
   if(h)for(let cy=2030;h.y>cy+1||h.y===cy+1&&h.m>0;cy+=10){const C=ensureCensus(w);if(!C.hist.some(c=>c.y===cy))C.hist.push(censusCount(cy,w))}
   return{...d,schema:11}}}];
/* Earlier steps: 6 adds W.hq.pres and campaigns in later years (G.lean, G.house); 7 founded parties (G.phase 'founding',
 W.found, P.pet); 8 officeholders' approval (holder.ap, P.caucus), P.record, P.wins, P.partner. Nothing to convert. */
function migrateSave(d){let guard=0;while(d&&d.schema<SAVE_SCHEMA&&guard++<20){const m=MIGRATIONS.find(m=>m.from===d.schema);if(!m)return null;d=m.run(d)}return d}
function save(){try{if(G){const d={schema:SAVE_SCHEMA,W,G};Hooks.emit('save:before',d);localStorage.setItem(SAVE_KEY,JSON.stringify(d));localStorage.setItem(IMPORTED_KEY,'1')}}catch(e){}}
function loadSave(){try{
 const raw=localStorage.getItem(SAVE_KEY);if(raw)return migrateSave(JSON.parse(raw));
 if(!localStorage.getItem(IMPORTED_KEY)){const old=localStorage.getItem(LEGACY_KEY);if(old){const g=JSON.parse(old);if(g&&g.v===1)return migrateSave({schema:1,G:g})}}
}catch(e){}return null}
const hasSave=()=>!!loadSave();
function clearSave(){try{localStorage.removeItem(SAVE_KEY);localStorage.setItem(IMPORTED_KEY,'1')}catch(e){}}

