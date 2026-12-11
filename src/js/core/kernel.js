/* ===== Kernel: hooks and registries =====
 Extension points so new systems (midterms, down-ballot races, party management, later cycles) plug in
 without rewriting the engine. See ARCHITECTURE.md for the list of hooks and registries.
 Rule: hook handlers must not call Math.random unless they are meant to change gameplay
 (tests/determinism.js compares seeded runs move for move). */
const Hooks=(()=>{const h={};return{
 on(ev,fn,o={}){(h[ev]=h[ev]||[]).push({fn,pri:o.pri||0,id:o.id||null});h[ev].sort((a,b)=>a.pri-b.pri);return fn},
 off(ev,fnOrId){h[ev]=(h[ev]||[]).filter(x=>x.fn!==fnOrId&&x.id!==fnOrId)},
 emit(ev,...args){for(const x of(h[ev]||[]).slice())x.fn(...args)},
 count:ev=>(h[ev]||[]).length}})();
/* A registry is an ordered, keyed list of definitions: actions, cycle types, race systems, party-org actions… */
function makeRegistry(name,{key='id',defaults={}}={}){const m=new Map();return{
 name,
 add(def){if(!def||def[key]==null)throw new Error(`${name}: definition needs "${key}"`);m.set(def[key],{...defaults,...def});return m.get(def[key])},
 get:k=>m.get(k),has:k=>m.has(k),all:()=>[...m.values()],keys:()=>[...m.keys()],
 where:f=>[...m.values()].filter(f),
 remove:k=>m.delete(k)}}
const inScope=(def,kind)=>!def.scope||def.scope.includes(kind);

