/* ===== Calendar: dates for any election year =====
 Nothing here is tied to 2028. A "season" is one campaign's calendar (turns, beats such as conventions
 and debates), built from a cycle type and a year. The current game plays one presidential season;
 a 2030 midterm or a 2032 season comes from makeSeason(2030) / makeSeason(2032). */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const fd=d=>MON[d.getMonth()]+' '+d.getDate();
const longDate=d=>MONTHS[d.getMonth()]+' '+d.getDate();
const addDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
/* Federal Election Day: the Tuesday after the first Monday in November. */
function electionDay(y){const d=new Date(y,10,1);while(d.getDay()!==1)d.setDate(d.getDate()+1);return addDays(d,1)}
const electionKind=y=>y%4===0?'presidential':y%2===0?'midterm':'offyear';

/* Cycle types. Beats are placed by days before Election Day, so they land on the right turn in any year.
 Only 'presidential' is playable today; the others are data stubs for future updates (see ROADMAP.md). */
const CYCLES=makeRegistry('cycle type');
CYCLES.add({id:'presidential',label:'Presidential election',playable:true,turns:18,turnDays:14,leadDays:245,
 beats:[
  {id:'rnc',type:'convention',p:'R',label:'RNC',before:113},
  {id:'dnc',type:'convention',p:'D',label:'DNC',before:84},
  {id:'early',type:'earlyvote',label:'Early voting',before:49,text:'Early voting begins in several states. Ballots cast now are locked in.'},
  {id:'deb1',type:'debate',label:'Debate',n:'First presidential debate',before:40},
  {id:'deb2',type:'debate',label:'Debate',n:'Second presidential debate',before:30},
  {id:'deb3',type:'debate',label:'Debate',n:'Final presidential debate',before:19}]});
CYCLES.add({id:'midterm',label:'Midterm elections',playable:false,turns:12,turnDays:14,leadDays:168,
 beats:[{id:'early',type:'earlyvote',label:'Early voting',before:42,text:'Early voting begins in several states.'}]});
CYCLES.add({id:'offyear',label:'Off-year elections',playable:false,turns:8,turnDays:14,leadDays:112,beats:[]});

function makeSeason(year,kind=electionKind(year)){
 const C=CYCLES.get(kind),eday=electionDay(year),start=addDays(eday,-C.leadDays),T=C.turns,L=C.turnDays;
 const S={year,kind,turns:T,turnDays:L,eday,start};
 S.tStart=t=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+L*t);
 S.tEnd=t=>t>=T-1?addDays(eday,-1):new Date(start.getFullYear(),start.getMonth(),start.getDate()+L*t+L-1);
 S.turnOf=d=>{for(let t=0;t<T;t++)if(d<=S.tEnd(t))return t;return T-1};
 S.beats=C.beats.map(b=>{const date=addDays(eday,-b.before);return{...b,date,turn:S.turnOf(date)}});
 S.beatsAt=t=>S.beats.filter(b=>b.turn===t);
 S.beat=id=>S.beats.find(b=>b.id===id);
 return S}

/* The active season. Everything below reads it, so switching seasons is one call to setSeason(). */
let SEASON,TURNS,DEBATES;
function setSeason(S){SEASON=S;TURNS=S.turns;DEBATES={};
 for(const b of S.beats)if(b.type==='debate')DEBATES[b.turn]={n:b.n,date:longDate(b.date)};
 Hooks.emit('season:set',S);return S}
setSeason(makeSeason(2028));
const CY=()=>SEASON.year;
const tStart=t=>SEASON.tStart(t);
const tEnd=t=>SEASON.tEnd(t);
const dlDate=s=>{const[m,d]=s.dl.split('-').map(Number);return new Date(CY(),m-1,d)};
const dlTurn=s=>SEASON.turnOf(dlDate(s));
const daysLeft=t=>Math.round((SEASON.eday-tStart(t))/864e5);
const debateTurns=()=>Object.keys(DEBATES).map(Number).sort((a,b)=>a-b);
const earlyVoteTurn=()=>{const b=SEASON.beat('early');return b?b.turn:TURNS-4};
/* Labels for the calendar strip in the campaign header. */
function milestones(){const m={};if(SM.TX)m[dlTurn(SM.TX)]='TX deadline';
 for(const b of SEASON.beats)if(b.type!=='earlyvote')m[b.turn]=b.label;
 m[TURNS-1]=fd(SEASON.eday);return m}

