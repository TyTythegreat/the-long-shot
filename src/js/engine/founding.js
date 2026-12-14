/* ===== Start options (roadmap R4) =====
 Two ways to start:
 - Run for president: the 2028 campaign, as it has always been (launch() in ui/setup.js).
 - Found a party: start at headquarters in January 2027. The setup screens fill in the party and its leader,
   and newGame() builds the 2028 campaign as usual, but it is kept only as a template: G.phase is 'founding',
   so nothing plays it. The template carries the difficulty, the 2028 field of opponents (majorNominees) and
   the leader's own money (campaignFromWorld). The world then opens with a young party: a small treasury,
   a home-state chapter and a leader on the bench. 2027 is an off-year election from the Elections tab (R2),
   ballot petitions for 2028 can be banked from July 2027 (below), and 2028 is a presidential year from the
   world (R3) with the founder as the first choice of nominee. */
const FOUND_Y=2027;
const foundFunds=(bg,diff)=>+((1.5+bg.money*.08)*((DIFF[diff]||DIFF.normal).money)).toFixed(2);
function foundParty(){newGame();const g=G,w=W,P=w.parties.P,o=P.org,bg=BG[g.cand.bg];
 g.phase='founding';
 Object.assign(o,{treasury:foundFunds(bg,g.diff),members:Math.round(3000+g.N*20000),donors:Math.round(800+bg.fund*120),
  volunteers:Math.round(500*(bg.volM||1)),N:clamp(g.N*.6,.02,.4),reputation:45,unity:88,chapters:{},seed:+(.3+bg.money*.05).toFixed(2)});
 for(const s of STATES)o.chapters[s.ab]=s.ab==='DC'?0:2+Math.round(rnd(0,3));
 o.chapters[g.cand.home]=22;
 if(g.dna.arch==='region')for(const s of STATES)if(s.region===g.dna.region&&s.ab!==g.cand.home&&s.ab!=='DC')o.chapters[s.ab]+=6;
 P.bench=[Object.assign(newCandidate(g.cand.home,{aim:'president',q:(g.cand.cha+g.cand.exp)/2,name:g.cand.name}),
   {lead:true,bg:g.cand.bg,stats:{cha:g.cand.cha,exp:g.cand.exp,med:g.cand.med,fund:g.cand.fund,N:g.N}}),
  newCandidate(g.cand.home,{aim:'house',q:4})];
 seedHouse(w);w.r2=1;w.r3=1;w.found=FOUND_Y;w.diff=g.diff;w.year=FOUND_Y;w.stage='hq';
 w.hq={y:FOUND_Y,m:0,apSpent:0,queue:[],news:[],hist:[],lastConv:-99,evUsed:{},tab:'act',sel:g.cand.home,mode:'ch'};
 hqNews(`${g.cand.name} founds the ${P.name} and opens a national headquarters. ${comma(o.members)} people sign up in the first week.`,'good',w);
 w.hq.hist.push(hqSnap(w));Hooks.emit('hq:found',w);return w}
/* Founding day: one choice that shapes the party's first year. */
function foundOpening(next){const w=W,P=w.parties.P,o=orgOf(w),L=P.bench.find(c=>c.lead)||P.bench[0],home=SM[L.st].name,big=+(2.5*((DIFF[w.diff]||DIFF.normal).money)).toFixed(2);
 ask({k:'January 2027',ic:'speech',title:'Founding day',body:`${esc(L.name)} is about to announce the ${esc(P.name)}. How do you introduce it?`,choices:[
  {t:`Founding convention in ${home}`,h:'A strong home base and a confident start',fx:()=>{o.chapters[L.st]=clamp(o.chapters[L.st]+15,0,100);o.members+=2500;o.reputation+=3;
   return`Four thousand delegates fill an arena in ${home}. The ${home} chapter is now the strongest in the party.`}},
  {t:'A big-donor launch',h:'Money in the bank, and some grumbling',fx:()=>{o.treasury+=big;o.donors+=600;o.reputation-=3;
   return`Founding donors put up ${money(big)}. Critics call it a party for the wealthy.`}},
  {t:'An online launch and livestream',h:'Members, volunteers and attention',fx:()=>{o.members+=6000;o.volunteers+=1500;o.N=clamp(o.N+.03,0,.9);o.treasury+=.4;
   return'The livestream trends for a day: 6,000 members, 1,500 volunteers and $400K in small donations.'}}]},()=>{w.hq.hist[0]=hqSnap(w);save();next&&next()})}

/* ===== Banking ballot signatures before a presidential year =====
 From July of the year before until the nominee is chosen (end of February), the party can petition for the
 next presidential ballot one state at a time. The signatures are stored in P.pet and carried into the
 campaign by campaignFromWorld(), so a party that organises early starts the year with states nearly
 qualified. Fee-only states (Colorado, Louisiana) and states where the party keeps a ballot line don't need it. */
const PET_OPEN=6;                                         // July of the year before
const nextPresYear=(y)=>y+(4-y%4)%4;
function petYear(w=W){const h=w.hq;if(!h)return 0;const y=nextPresYear(h.y);
 if(y===h.y){const pp=h.pres;return h.m<=PRES_DEADLINE&&!(pp&&pp.y===y&&(pp.launched||pp.sit))?y:0}
 return y===h.y+1&&h.m>=PET_OPEN?y:0}
const petNeed=s=>Math.ceil(s.sig*1.25);
const petHave=(w,ab,y)=>{const p=w.parties.P.pet;return p&&p.y===y?p.sig[ab]||0:0};
function petN(w,ab){const y=petYear(w),s=SM[ab],o=orgOf(w);if(!y||FEE[ab]||ab==='DC')return 0;
 const base=(s.sig*.3+2500)*(.6+(o.chapters[ab]||0)/100)*(1+Math.min(.5,o.volunteers/40000));
 return Math.max(0,Math.round(Math.min(petNeed(s)-petHave(w,ab,y),base)))}
const petCost=(w,ab)=>+(petN(w,ab)*cps(SM[ab])*.8).toFixed(3);
function petSub(w,ab){const h=w.hq,py=petYear(w),s=SM[ab];let y=py||nextPresYear(h.y);if(!py&&y===h.y)y+=4;
 if(FEE[ab])return'Fee only: paid during the campaign';
 if(hasLine(ab,y,w))return'Your party keeps its ballot line here';
 if(!py)return`Opens July ${y-1}`;
 const have=petHave(w,ab,y),need=petNeed(s);if(have>=need)return`Qualified for ${y}: ${comma(have)} signatures`;
 return`${comma(have)} of ${comma(need)} signatures · +${comma(petN(w,ab))} for ${money(petCost(w,ab))}`}
ORG_ACTIONS.add({id:'petition',ico:'pet',label:'Ballot petition drive',state:true,ap:1,cost:q=>petCost(W,q.s),
 avail:(w,ab)=>!!petYear(w)&&!hasLine(ab,petYear(w),w)&&petN(w,ab)>0&&!w.hq.queue.some(q=>q.a==='petition'&&q.s===ab),
 sub:(w,ab)=>petSub(w,ab),
 qlabel:q=>`Petition for the ${SM[q.s].name} ballot`,
 run(w,q,rep){const y=petYear(w);if(!y)return;const s=SM[q.s],n=petN(w,q.s),P=w.parties.P;
  if(!P.pet||P.pet.y!==y)P.pet={y,sig:{}};P.pet.sig[q.s]=(P.pet.sig[q.s]||0)+n;const have=P.pet.sig[q.s];
  rep.push(`Petitioners gathered ${comma(n)} signatures in ${s.name}${have>=petNeed(s)?`: enough to qualify for the ${y} ballot`:` (${comma(have)} of ${comma(petNeed(s))})`}.`)}});
/* States whose banked signatures already meet the requirement. */
function petQualified(w,y){return STATES.filter(s=>!FEE[s.ab]&&petHave(w,s.ab,y)>=s.sig)}
