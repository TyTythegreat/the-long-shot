/* ===== Officeholders (roadmap R5) =====
 Once the party holds office, its officeholders give it things to decide between elections:
 - key votes in the Senate and the House on bills the majority party writes (billFor). Members can back the
   bill, oppose it or vote as they see fit; when the party's seats decide the outcome, they can trade their
   votes for changes, which wins policy for the party (P.wins);
 - a Speaker election when no party holds the House without yours (once per Congress, in January);
 - governors' budgets, executive orders on the platform and disasters;
 - bills and crises for a president of yours;
 - scandals, for anyone in office.
 Each officeholder has an approval rating (holder.ap; the House members share one, P.caucus.ap). It drifts
 toward a level set by the party's reputation, moves with these choices, feeds the reputation each month,
 and helps or hurts incumbents running again (RACE_MODS 'approval'). Choices are written to P.record. */
const OFFICE_P=.4;                                        // chance of an officeholder event in a month with offices held
const AP0=55;                                             // approval when taking office
const apOf=h=>h.ap??AP0;
const myHolders=(w=W)=>Object.values(w.offices).filter(o=>(o.kind==='senate'||o.kind==='governor'||o.kind==='president')&&o.holder&&o.holder.party==='P');
const houseP=(w=W)=>powerCount(w).house.P;
const hasOffice=(w=W)=>myHolders(w).length>0||houseP(w)>0;
const caucusOf=(w=W)=>{const P=w.parties.P;return P.caucus||(P.caucus={ap:52})};
const officeTitle=o=>o.kind==='president'?'President':o.kind==='governor'?`Governor of ${SM[o.st].name}`:`Senator from ${SM[o.st].name}`;
const honor=o=>o.kind==='president'?'President':o.kind==='governor'?'Governor':'Senator';
function recordAct(w,x){const P=w.parties.P;P.record=P.record||[];P.record.unshift({i:hqIndex(w.hq),x});P.record.length=Math.min(P.record.length,40)}
function winPolicy(w,is,how){const P=w.parties.P;P.wins=P.wins||[];P.wins.unshift({i:hqIndex(w.hq),is:is.id,how});P.wins.length=Math.min(P.wins.length,30)}
const apMove=(h,d)=>{h.ap=clamp(apOf(h)+d,5,95)};

/* ===== Congress: who has a majority, and the bills ===== */
const PNAME={D:'Democratic',R:'Republican'};
/* Issue names inside a sentence: lower case, except proper nouns ("Social Security & Medicare"). */
const PROPER=new Set(['Social','Security','Medicare','AI','Constitution','America']);
const lcIssue=is=>is.n.split(' ').map(x=>PROPER.has(x)?x:x.toLowerCase()).join(' ');
function chamber(w,ch){const c=powerCount(w)[ch],maj=ch==='senate'?51:218,pres=w.offices.pres.holder,vp=pres&&pres.party;
 const has=p=>c[p]>=maj||(ch==='senate'&&c[p]===50&&vp===p);
 const ctl=has('P')?'P':has('D')?'D':has('R')?'R':null;
 return{...c,maj,ctl,pivotal:!ctl&&c.P>0&&(c.D+c.P>=maj||c.R+c.P>=maj),lead:c.D>=c.R?'D':'R'}}
/* The major parties' positions as they govern (PARTY), turned into a platform once (rebuilt when they move). */
const PPLAT={};
function partyPlat(p,w){if(p==='P')return w.parties.P.platform;if(!PPLAT[p]){const g={plat:{}};fillFrom(g,PARTY[p]);const r=w&&w.rivals&&w.rivals[p];   // plus what they copied from you (engine/rivals.js)
  if(r)for(const id in r.adopted)Object.assign(g.plat,r.adopted[id].lv);PPLAT[p]=g}return PPLAT[p]}
function pickIssue(){const t=sum(ISSUES.map(i=>i.w));let r=Math.random()*t;for(const i of ISSUES)if((r-=i.w)<0)return i;return ISSUES[0]}
/* A bill moves policy from the status quo (0) toward its sponsor's position. It is "for" you if it moves policy
 toward your position, "against" if away from it, "mixed" otherwise (or if you take no position). */
function billFor(w,ch,sp){const k=chamber(w,ch),pf=w.parties.P.platform,is=pickIssue();sp=sp||(k.ctl&&k.ctl!=='P'?k.ctl:k.lead);
 const b=optRaw(partyPlat(sp,w),is.id),pb=b[1],dodged=!!(pf.dodge&&pf.dodge[is.id]),py=dodged?0:optRaw(pf,is.id)[1];
 const fit=dodged?'mixed':Math.abs(py-pb)+.3<Math.abs(py)?'for':Math.abs(py)+.3<Math.abs(py-pb)?'against':'mixed';
 return{ch,is,sp,text:b[0],fit,k,name:`the ${PNAME[sp]} ${lcIssue(is)} bill`}}
const FIT_TXT={for:'It moves policy toward your platform.',against:'It moves policy away from your platform.',mixed:'Your platform doesn\'t settle it either way.'};
const FIT_SHORT={for:'toward your platform',against:'against your platform',mixed:'a judgment call'};
/* Effects of a vote: [reputation, unity, approval] by how the bill fits the platform. */
const VOTE_FX={yes:{for:[2,2,2],mixed:[1,-2,0],against:[-3,-6,-2]},no:{for:[-2,-3,-1],mixed:[1,1,0],against:[2,3,1]}};
const dealOdds=(w,sp)=>clamp(.5+orgOf(w).reputation/300+(w.parties.P.partner===sp?.15:0)+favorOf(w,sp)*.02,.2,.9);
function voteEvent(w,ch){const b=billFor(w,ch),k=b.k,o=orgOf(w),sen=myHolders(w).filter(x=>x.kind==='senate');
 const who=ch==='senate'?(sen.length===1?`Senator ${sen[0].holder.name}`:`Your ${sen.length} senators`):`Your ${k.P} House member${k.P>1?'s':''}`;
 const room=ch==='senate'?'Senate':'House';
 const ap=d=>{if(ch==='senate')sen.forEach(x=>apMove(x.holder,d));else apMove(caucusOf(w),d)};
 const m=k.pivotal?1.5:1,cast=(v,txt)=>()=>{const [r,u,a]=VOTE_FX[v][b.fit];o.reputation+=r*m;o.unity+=u*m;ap(a*m);
   recordAct(w,`${room}: voted ${v==='yes'?'for':'against'} ${b.name} (${FIT_SHORT[b.fit]})`);return txt+(k.pivotal?` With your votes deciding it, the bill ${v==='yes'?'passes':'fails'}.`:'')};
 const ch1=[
  {t:'Vote yes',h:b.fit==='for'?'Keeps faith with the platform':b.fit==='against'?'Breaks with the platform':'A judgment call',
   fx:cast('yes',b.fit==='against'?'Members are furious: the vote cuts against everything the party ran on.':b.fit==='for'?'Members cheer a vote for what the platform says.':'The vote draws mixed reviews.')},
  {t:'Vote no',h:b.fit==='for'?'Blocks something you stand for':b.fit==='against'?'Holds the line':'A judgment call',
   fx:cast('no',b.fit==='for'?'Supporters ask why the party opposed a bill that moves toward its own platform.':b.fit==='against'?'The party holds the line, and members notice.':'Most voters barely notice.')}];
 if(k.pivotal)ch1.push({t:'Trade your votes for changes',h:`Push the bill toward your platform: about ${Math.round(dealOdds(w,b.sp)*100)}% to land`,fx:()=>{
   if(Math.random()<dealOdds(w,b.sp)){o.reputation+=3;o.N=clamp(o.N+.01,0,.97);ap(3);winPolicy(w,b.is,'deal');recordAct(w,`${room}: traded its votes for changes to ${b.name}`);
    return`The ${PNAME[b.sp]} leaders take your amendments. The bill passes, closer to your platform, and the party gets the credit.`}
   o.reputation-=2;o.unity-=1;recordAct(w,`${room}: talks on ${b.name} collapsed`);return'Talks collapse. The bill dies, and both parties blame you.'}});
 ch1.push({t:'Let each member decide',h:'Avoids a fight; looks disorganized',fx:()=>{o.unity-=2;recordAct(w,`${room}: split its votes on ${b.name}`);return'Your members split. Commentators wonder what the party stands for.'}});
 return{k:`Key vote · ${room}`,ic:'speech',title:`${room} vote: ${b.name.replace(/^the /,'The ')}`,
  body:`${esc(b.text)}. ${FIT_TXT[b.fit]} The ${room} is ${k.D} D, ${k.R} R and ${k.P} yours.${k.pivotal?' <b>Neither party has a majority without you: your votes decide it.</b>':' The majority can pass it without you, but how your members vote is on the record.'} How do ${who.charAt(0).toLowerCase()+who.slice(1)} vote?`,choices:ch1}}

/* ===== Governors ===== */
const myGovs=w=>myHolders(w).filter(x=>x.kind==='governor');
const DISASTER=['Flooding swamps river towns across','A wildfire burns through the hills of','A hurricane makes landfall in','An ice storm knocks out power across','Tornadoes tear through'];
function popularIssue(w){const pf=w.parties.P.platform,core=(pf.core||[]).filter(id=>!(pf.dodge&&pf.dodge[id]));
 const pool=core.length&&Math.random()<.6?core.map(id=>IM[id]):ISSUES.filter(is=>!(pf.dodge&&pf.dodge[is.id]));
 return pool.sort((a,b)=>natSup(optOf(pf,b.id))-natSup(optOf(pf,a.id)))[Math.floor(Math.random()*Math.min(3,pool.length))]}

/* ===== The events ===== */
const OFFICE_EVENTS=[
 {id:'speaker',pri:true,cool:10,when:w=>{const h=w.hq,k=chamber(w,'house');return h.m<=1&&h.y%2===1&&k.pivotal&&w.parties.P.speakerY!==h.y},
  make:w=>{const k=chamber(w,'house'),o=orgOf(w),P=w.parties.P,ax=axesOf(P.platform),near=dist(ax,PARTY.D)<dist(ax,PARTY.R)?'D':'R';P.speakerY=w.hq.y;
   const back=p=>()=>{P.partner=p;P.partnerUntil=w.hq.y+2;o.reputation+=1;o.unity+=p===near?1:-5;recordAct(w,`House: elected the ${PNAME[p]} Speaker`);
    return`Your votes elect the ${PNAME[p]} leader Speaker. ${p===near?'Members accept the choice.':'Many members are unhappy to prop up the party furthest from your platform.'} ${PNAME[p]} leaders will deal with you more readily for two years.`};
   return{k:'The House',ic:'speech',title:'Who will be Speaker?',
    body:`The new House is ${k.D} D, ${k.R} R and ${k.P} yours. Nobody reaches 218 without your members, and the House can't open until it elects a Speaker.`,choices:[
    {t:'Back the Democrat',h:'A working partner for two years',fx:back('D')},
    {t:'Back the Republican',h:'A working partner for two years',fx:back('R')},
    {t:'Demand rules changes first',h:'Reform the House; a gamble',fx:()=>{if(Math.random()<.6){o.reputation+=4;o.N=clamp(o.N+.015,0,.97);winPolicy(w,IM.reform||ISSUES[0],"rules");recordAct(w,'House: won rules changes before electing a Speaker');
      return'After nine ballots both parties agree to open votes on bipartisan bills and a ban on members trading stocks. Your party gets the credit.'}
     o.reputation-=3;P.partner=null;recordAct(w,'House: weeks of Speaker deadlock');return'Fourteen ballots and three weeks of chaos. The public blames your party for the deadlock.'}},
    {t:'Nominate your own leader',h:'Rally your members; no partner',fx:()=>{o.unity+=4;o.N=clamp(o.N+.02,0,.97);P.partner=null;recordAct(w,'House: nominated its own Speaker candidate');
     return'Your nominee loses, but gets wall-to-wall coverage. The larger party scrapes together a majority on the fifth ballot.'}}]}}},
 {id:'senvote',cool:3,wt:w=>myHolders(w).filter(x=>x.kind==='senate').length?1+(chamber(w,'senate').pivotal?1.5:0):0,make:w=>voteEvent(w,'senate')},
 {id:'housevote',cool:3,wt:w=>houseP(w)?.8+Math.min(1.2,houseP(w)/30)+(chamber(w,'house').pivotal?1.5:0):0,make:w=>voteEvent(w,'house')},
 {id:'budget',cool:2,wt:w=>myGovs(w).some(x=>(x.holder.budY||0)<w.hq.y)&&w.hq.m<=4?2.5:0,make:w=>{
   const x=pick(myGovs(w).filter(x=>(x.holder.budY||0)<w.hq.y)),h=x.holder,o=orgOf(w),ax=axesOf(w.parties.P.platform),s=SM[x.st],gap=(s.ev*.22+rnd(.3,1)).toFixed(1);h.budY=w.hq.y;
   return{k:`Governor · ${s.name}`,ic:'fund',title:`A $${gap} billion budget gap in ${s.name}`,
    body:`Governor ${esc(h.name)} has to send the legislature a budget, and the state is $${gap} billion short. Approval stands at ${Math.round(apOf(h))}%.`,choices:[
    {t:'Raise taxes to close it',h:'Unpopular now; responsible',fx:()=>{apMove(h,-6);o.reputation+=1;o.unity-=ax.e>.2?5:1;recordAct(w,`Gov. ${h.name} (${x.st}): raised taxes to balance the budget`);return`The budget balances. Approval dips${ax.e>.2?', and members who ran against taxes are angry':''}.`}},
    {t:'Cut spending',h:'Unpopular now; donors approve',fx:()=>{apMove(h,-4);o.donors+=500;o.unity-=ax.e<-.2?5:1;recordAct(w,`Gov. ${h.name} (${x.st}): cut spending to balance the budget`);return`Schools and roads take the hit. Business groups applaud${ax.e<-.2?'; members who ran on public investment do not':''}.`}},
    {t:'Use reserves and accounting moves',h:'Painless now; editorial boards object',fx:()=>{apMove(h,2);o.reputation-=3;recordAct(w,`Gov. ${h.name} (${x.st}): papered over the budget gap`);return'Nobody feels it this year. Editorial boards call it a gimmick.'}},
    {t:'Bring both parties to the table',h:`A bipartisan deal: about ${Math.round((.4+apOf(h)/200)*100)}% to land`,fx:()=>{if(Math.random()<.4+apOf(h)/200){apMove(h,5);o.reputation+=3;recordAct(w,`Gov. ${h.name} (${x.st}): passed a bipartisan budget`);return'A bipartisan budget passes on time. It is the kind of governing your party promised.'}
     apMove(h,-5);o.reputation-=1;recordAct(w,`Gov. ${h.name} (${x.st}): budget talks collapsed`);return'Talks collapse, the budget is a month late, and state offices close for a week.'}}]}}},
 {id:'order',cool:4,wt:w=>myGovs(w).length?1.2:0,make:w=>{const x=pick(myGovs(w)),h=x.holder,o=orgOf(w),pf=w.parties.P.platform,is=popularIssue(w),sup=natSup(optOf(pf,is.id)),s=SM[x.st];
   return{k:`Governor · ${s.name}`,ic:'prep',title:`Governor ${h.name} can act on ${lcIssue(is)}`,
    body:`Your platform on ${lcIssue(is)}: ${esc(optOf(pf,is.id)[0])}. About ${Math.round(sup)}% of voters back it. Some of it can be done by executive order in ${s.name}.`,choices:[
    {t:'Sign an executive order',h:sup>=50?'Popular; delivers on the platform':'Delivers, but it isn\'t popular',fx:()=>{apMove(h,(sup-50)/6);o.reputation+=2;o.N=clamp(o.N+.005,0,.97);winPolicy(w,is,'order');recordAct(w,`Gov. ${h.name} (${x.st}): executive order on ${lcIssue(is)}`);
     return`The order takes effect. ${sup>=50?'Voters like it, and':'It is controversial, but'} the party can point to a promise kept.`}},
    {t:'Send a bill to the legislature',h:'Lasting if it passes; about 45%',fx:()=>{if(Math.random()<.45){apMove(h,2);o.reputation+=3;winPolicy(w,is,'law');recordAct(w,`Gov. ${h.name} (${x.st}): signed a law on ${lcIssue(is)}`);return'The bill passes with votes from both parties. A promise kept, in law.'}
     apMove(h,-1);recordAct(w,`Gov. ${h.name} (${x.st}): bill on ${lcIssue(is)} stalled`);return'The bill stalls in committee.'}},
    {t:'Wait for a better moment',fx:()=>'Nothing changes for now.'}]}}},
 {id:'disaster',cool:8,wt:w=>myGovs(w).length?.6:0,make:w=>{const x=pick(myGovs(w)),h=x.holder,s=SM[x.st],o=orgOf(w);
   return{k:`Governor · ${s.name}`,ic:'news',title:`Disaster in ${s.name}`,body:`${pick(DISASTER)} ${s.name}. Governor ${esc(h.name)} has to respond.`,choices:[
    {t:'Take charge on the ground',h:'Usually pays off; can backfire',fx:()=>{if(Math.random()<.75){apMove(h,7);o.N=clamp(o.N+.01,0,.97);recordAct(w,`Gov. ${h.name} (${x.st}): led the disaster response`);return'The governor is everywhere, and the response is praised in both parties.'}
     apMove(h,-6);recordAct(w,`Gov. ${h.name} (${x.st}): criticized over disaster response`);return'A photo op goes wrong, and the coverage turns on the governor.'}},
    {t:'Ask Washington for help',fx:()=>{apMove(h,2);return'Federal aid arrives within days.'}},
    {t:'Let the agencies handle it',fx:()=>{apMove(h,-3);return'The cleanup goes fine, but people notice the governor was absent.'}}]}}},
 {id:'presbill',cool:3,wt:w=>w.offices.pres.holder.party==='P'?2:0,make:w=>{const x=w.offices.pres,h=x.holder,o=orgOf(w),b=billFor(w,'house',chamber(w,'house').ctl&&chamber(w,'house').ctl!=='P'?chamber(w,'house').ctl:chamber(w,'house').lead);
   return{k:'The White House',ic:'speech',title:`Congress sends ${b.name}`,body:`${esc(b.text)}. ${FIT_TXT[b.fit]} President ${esc(h.name)} has ten days to act. Approval: ${Math.round(apOf(h))}%.`,choices:[
    {t:'Sign it',h:b.fit==='against'?'Bipartisan, but against the platform':'Delivers',fx:()=>{if(b.fit==='against'){apMove(h,1);o.unity-=6;o.reputation-=2}else{apMove(h,2);o.reputation+=2;if(b.fit==='for')winPolicy(w,b.is,'signed')}recordAct(w,`President: signed ${b.name}`);return b.fit==='against'?'The president signs, and the party\'s members are livid.':'The president signs it at a Rose Garden ceremony.'}},
    {t:'Veto it',h:b.fit==='for'?'Blocks something you stand for':'Holds the line',fx:()=>{if(b.fit==='for'){apMove(h,-2);o.reputation-=3}else{apMove(h,-1);o.unity+=3}recordAct(w,`President: vetoed ${b.name}`);return'Congress can\'t override. The fight dominates the news for a week.'}},
    {t:'Demand changes before signing',h:`About ${Math.round(dealOdds(w,b.sp)*100)}% to land`,fx:()=>{if(Math.random()<dealOdds(w,b.sp)){apMove(h,3);o.reputation+=2;winPolicy(w,b.is,'signed');recordAct(w,`President: won changes to ${b.name}`);return'Congress makes the changes, and the president signs a better bill.'}
     apMove(h,-3);recordAct(w,`President: standoff over ${b.name}`);return'Congress refuses, and the bill dies in a standoff.'}}]}}},
 {id:'crisis',cool:6,wt:w=>w.offices.pres.holder.party==='P'?1:0,make:w=>{const h=w.offices.pres.holder,o=orgOf(w);
   return{k:'The White House',ic:'shield',title:'A crisis abroad',body:`A standoff overseas threatens American troops and allies. President ${esc(h.name)} has to decide how to respond.`,choices:[
    {t:'A firm response',h:'High risk, high reward',fx:()=>{if(Math.random()<.6){apMove(h,6);recordAct(w,'President: faced down a crisis abroad');return'The other side backs down. The country rallies behind the president.'}apMove(h,-8);recordAct(w,'President: a crisis abroad escalated');return'The crisis escalates, and the public turns sour.'}},
    {t:'Diplomacy with allies',fx:()=>{apMove(h,2);o.reputation+=1;recordAct(w,'President: settled a crisis through diplomacy');return'A slow, careful settlement. Few cheer, but it holds.'}},
    {t:'Stay out of it',fx:()=>{apMove(h,-3);o.unity+=2;return'Allies complain. Your members, wary of foreign wars, approve.'}}]}}},
 {id:'scandal',cool:9,wt:w=>(myHolders(w).filter(x=>x.kind!=='president').length+Math.min(3,houseP(w)/10))*.35,make:w=>{const o=orgOf(w),P=w.parties.P;
   const ind=myHolders(w).filter(x=>x.kind!=='president'),hs=Object.values(w.offices).filter(x=>x.kind==='house'&&x.split&&x.split.P>0);
   const useH=!ind.length||(hs.length&&Math.random()<Math.min(.7,houseP(w)/(houseP(w)+ind.length*6)));
   const x=useH?pick(hs):pick(ind),name=useH?randName():x.holder.name,title=useH?`Representative ${name} (${x.st})`:`${honor(x)} ${name}`;
   const what=pick(['traded stocks in companies before a hearing on their industry','spent campaign money on family vacations','covered up a harassment complaint against a top aide','was arrested for drunk driving','took expensive gifts from a lobbyist']);
   const hurt=d=>{if(useH)apMove(caucusOf(w),d/3);else apMove(x.holder,d)};
   return{k:'Scandal',ic:'news',title:`${title} in trouble`,body:`Reporters say ${title} ${what}. Everyone wants to know what your party will do.`,choices:[
    {t:'Demand their resignation',h:useH?'Clean hands; you lose the seat':x.kind==='senate'?'Clean hands; the governor names a replacement':'Clean hands; the lieutenant governor takes over',fx:()=>{o.reputation+=4;o.unity-=3;let out;
     if(useH){const to=loseHouseSeat(w,x.st);out=`${name} resigns. A special election hands the seat to the ${PNAME[to]}s.`}
     else if(x.kind==='senate'){const v=vacateSenate(w,x,'resigns amid a scandal');out=`${name} resigns. Governor ${v.gov?v.gov.name:''} appoints ${x.holder.name} (${v.gp==='P'?'yours':v.gp})${v.y?`, and a special election is set for ${v.y}`:''}.`}
     else{x.holder={...x.holder,name:randName(),ap:48,since:w.hq.y,status:'succeeded'};out=`${name} resigns. Lieutenant Governor ${x.holder.name} takes over.`}
     recordAct(w,`${title}: resigned at the party's demand`);return out+' The party gets credit for acting fast.'}},
    {t:'Stand by them',h:'Loyalty; a coin flip',fx:()=>{if(Math.random()<.5){o.unity+=3;hurt(-2);recordAct(w,`${title}: cleared after the party stood by them`);return'The story falls apart under scrutiny. Members admire the loyalty.'}
     o.reputation-=8;hurt(-12);recordAct(w,`${title}: scandal grew while the party stood by them`);return'More documents surface. The scandal now hangs over the whole party.'}},
    {t:'Call for an independent investigation',h:'The safe middle',fx:()=>{o.reputation+=1;o.unity-=1;hurt(-5);recordAct(w,`${title}: under independent investigation`);return'The investigation will take months. The story fades for now.'}}]}}}];

/* A senator leaves office: the governor appoints a successor and a special election follows (as for vacancies). */
function vacateSenate(w,x,why){const h=w.hq,gov=w.offices['gov-'+x.st].holder,gp=gov?gov.party:x.holder.party,old=x.holder,y=specialYear(h,x.cls);w.specials=w.specials||[];
 x.holder={name:randName(),party:gp,caucus:gp,next:y||nextSenateYear(x.cls,h.y-1),since:h.y,status:'appointed',q:gp==='P'?5:undefined,ap:gp==='P'?48:undefined};
 if(y)w.specials.push({office:x.id,year:y,reason:`${old.name} ${why}`});return{gov,gp,y,old}}
/* A House member of yours leaves: the seat goes to the state's usual party at a special election. */
function loseHouseSeat(w,ab){const o=w.offices['house-'+ab];if(!o||!o.split||!o.split.P)return'D';const to=lean0(ab)>=0?'D':'R';
 o.split.P--;o.split[to]=(o.split[to]||0)+1;o.control=controlOf(o.split);return to}

function officeEvent(next,only){const w=W,h=w.hq,used=e=>h.evUsed['o:'+e.id];   // only: an event id (tests)
 const pool=OFFICE_EVENTS.filter(e=>only?e.id===only:(!e.when||e.when(w))&&(e.when||(e.wt&&e.wt(w)>0))&&!(used(e)!=null&&hqIndex(h)-used(e)<(e.cool||4)));
 if(!pool.length){next();return}
 let e=pool.find(e=>e.pri);if(!e){const ws=pool.map(e=>e.wt?e.wt(w):1),t=sum(ws);let r=Math.random()*t;e=pool[pool.length-1];for(let i=0;i<pool.length;i++)if((r-=ws[i])<0){e=pool[i];break}}
 h.evUsed['o:'+e.id]=hqIndex(h);const spec=e.make(w);
 ask({...spec,choices:spec.choices.map(c=>({...c,fx:()=>{const out=c.fx(orgOf(w),w);hqNews(`${spec.title}: ${out}`,'info',w);save();return out}}))},()=>{if(!AUTO)renderHQ();next()})}
const officePri=w=>OFFICE_EVENTS.some(e=>e.pri&&e.when(w)&&!(w.hq.evUsed['o:'+e.id]!=null&&hqIndex(w.hq)-w.hq.evUsed['o:'+e.id]<(e.cool||4)));

/* ===== Each month: approval drifts, and feeds the party's reputation ===== */
addOrgPhase({id:'office',run(w,rep){const hs=myHolders(w),hp=houseP(w);if(!hs.length&&!hp)return;const o=orgOf(w),P=w.parties.P;
 if(P.partner&&P.partnerUntil&&w.hq.y>=P.partnerUntil&&w.hq.m===0)P.partner=null;
 const tgt=46+(o.reputation-50)*.3;
 for(const x of hs){const h=x.holder;h.ap=clamp(apOf(h)+(tgt+(x.kind==='governor'?3:0)-apOf(h))*.06+gauss()*1.2,5,95)}
 if(hp){const c=caucusOf(w);c.ap=clamp(c.ap+(tgt-c.ap)*.06+gauss()*.8,5,95)}
 const aps=[...hs.map(x=>apOf(x.holder)),...(hp?[caucusOf(w).ap]:[])],avg=sum(aps)/aps.length;o.reputation+=(avg-50)*.02;
 if(w.hq.m===0)rep.push(`Your officeholders start the year with ${Math.round(avg)}% average approval.`)}},{before:'calendar'});

/* Incumbents of yours running again: approval helps or hurts. */
RACE_MODS.add({id:'approval',t:(r,c)=>c.ap==null?1:.8+c.ap/250});
/* Policy wins make the party's next presidential campaign a little more credible. */
const winsBonus=w=>{const P=w.parties.P;return Math.min(.012,((P.wins||[]).length)*.0015)};
