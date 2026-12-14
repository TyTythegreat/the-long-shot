/* ===== Persistence =====
 One save slot holding {schema, W, G}. Older saves are upgraded by MIGRATIONS, one schema step at a time.
 Schema 1 is the v1 game's save (just G, under 'longshot2028.save.v1'). It is read once, if there is no
 newer save, and never written or deleted, so the archived v1 game keeps its own save. */
const SAVE_KEY='longshot.save.v3',SAVE_SCHEMA=9,LEGACY_KEY='longshot2028.save.v1',IMPORTED_KEY='longshot.save.v1-imported';
const MIGRATIONS=[
 {from:1,run:d=>({schema:3,W:null,G:d.G})},   // W is rebuilt from G by ensureWorld() on resume
 {from:3,run:d=>({...d,schema:4})},             // schema 4 adds W.hq (party headquarters); older saves simply have none
 {from:4,run:d=>({...d,schema:5})},
 {from:5,run:d=>({...d,schema:6})},
 {from:6,run:d=>({...d,schema:7})},
 {from:7,run:d=>({...d,schema:8})},
 {from:8,run:d=>({...d,schema:9})}];            // schema 9 adds factions (org.factions entries), P.splinter, P.favor, plan.pact and fusion (plan.races[id].fuse); all optional            // schema 8 adds officeholders' approval (holder.ap, P.caucus), P.record, P.wins, P.partner; all optional            // schema 7 adds founded parties (G.phase 'founding', W.found, P.pet); nothing to convert            // schema 5 adds plans, House splits and W.mood; catchUp() fills them in on load
                                                // schema 6 adds W.hq.pres and campaigns in later years (G.lean, G.house)
function migrateSave(d){let guard=0;while(d&&d.schema<SAVE_SCHEMA&&guard++<20){const m=MIGRATIONS.find(m=>m.from===d.schema);if(!m)return null;d=m.run(d)}return d}
function save(){try{if(G){const d={schema:SAVE_SCHEMA,W,G};Hooks.emit('save:before',d);localStorage.setItem(SAVE_KEY,JSON.stringify(d));localStorage.setItem(IMPORTED_KEY,'1')}}catch(e){}}
function loadSave(){try{
 const raw=localStorage.getItem(SAVE_KEY);if(raw)return migrateSave(JSON.parse(raw));
 if(!localStorage.getItem(IMPORTED_KEY)){const old=localStorage.getItem(LEGACY_KEY);if(old){const g=JSON.parse(old);if(g&&g.v===1)return migrateSave({schema:1,G:g})}}
}catch(e){}return null}
const hasSave=()=>!!loadSave();
function clearSave(){try{localStorage.removeItem(SAVE_KEY);localStorage.setItem(IMPORTED_KEY,'1')}catch(e){}}

