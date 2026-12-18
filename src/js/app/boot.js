/* ===== Boot ===== */
function show(id){for(const s of $$('.screen'))s.classList.toggle('on',s.id===id);$('#tip').hidden=true;SCR=id}
let SCR='title';
function resume(g,w){G=g;W=w||null;useLeans(G);if(W&&!W.diff)W.diff=G.diff||'normal';if(G.cycle&&G.cycle.year!==SEASON.year)setSeason(makeSeason(G.cycle.year,G.cycle.kind));if(G.pv!==2){G.plat={...DEFPLAT};G.dodge={};G.pv=2;G.party.ideo=G.party.ideo||ideoName(axesOf(G));setTimeout(()=>toast('This save predates the policy builder, so its platform was reset to the center'),400)}ensureWorld(G);syncParty(W&&W.rivals?W:null);syncEra(W);bump();setColor(G.party.color);gmapBuilt=false;Hooks.emit('game:resumed',G,W);
 if(W.stage==='hq'&&W.hq){showHQ();return}
 if(G.phase==='campaign'){show('game');renderGame()}else if(G.phase==='eday'||G.phase==='night')startNight();else if(G.phase==='done')showResults()}
function howTo(){openModal(`<p class="kick">How it works</p><h2 id="mtitle">Running as a third party</h2>
 <ul class="rep"><li><b>Get on the ballot.</b> Every state has its own petition rules and deadline, from 275 signatures in Tennessee to about 219,000 in California. Texas closes in mid-May. Miss a deadline and you are write-in only, or off the ballot entirely.</li>
 <li><b>Get known.</b> Voters can't back someone they've never heard of. Rallies, ads, media tours and field offices raise name recognition.</li>
 <li><b>Fight the wasted-vote effect.</b> Voters drift away from candidates who look like they can't win. Rising polls bring more voters, money and coverage. Ranked-choice voting in Maine and Alaska softens the effect.</li>
 <li><b>Make the debates.</b> You need 15% in the average of five national polls and ballot access worth 270 electoral votes. A good night can change everything.</li>
 <li><b>Watch who you hurt.</b> Your platform decides whether you pull voters from Democrats or Republicans. The party you hurt most will attack you.</li>
 <li><b>Win 270.</b> If no one gets there, the House picks the president, one vote per state delegation.</li></ul>
 <div class="row" style="justify-content:flex-end"><button class="btn me" id="mNext">Got it</button></div>`);$('#mNext').onclick=closeModal}

$('#bNew').onclick=()=>{D=newDraft();show('setup');renderSetup();scrollTo(0,0)};
$('#bCont').onclick=()=>{try{const d=loadSave();if(d&&d.G&&d.G.v===1){resume(d.G,d.W);save()}}catch(e){toast('Could not load the saved campaign')}};
$('#bHow').onclick=howTo;
$('#sform').addEventListener('click',setupClick);$('#steps').addEventListener('click',setupClick);
$('#sform').addEventListener('input',setupInput);$('#sform').addEventListener('change',e=>{if(e.target.id==='fHome'){D.cand.home=e.target.value;renderSide()}});
const skipStep=d=>{if(D.start==='found'&&D.step===2)D.step+=d};
$('#sBack').onclick=()=>{if(D.step>0){D.step--;skipStep(-1);renderSetup();scrollTo(0,0)}};
$('#sNext').onclick=()=>{if(D.step<5){D.step++;skipStep(1);renderSetup();scrollTo(0,0)}else launch()};
$('#hqbody').addEventListener('click',hqClick);$('#hqtabs').addEventListener('click',hqClick);$('#hqmtabs').addEventListener('click',hqClick);
$('#hqbody').addEventListener('change',e=>{if(!W||!W.hq)return;if(e.target.id==='hqAim'){W.hq.aim=e.target.value;return}planChange(e)});
$('#hqbody').addEventListener('input',planInput);
addEventListener('resize',()=>{if(SCR==='hq')drawHQChart()});
$('#dbody').addEventListener('click',deskClick);$('#dbody').addEventListener('change',e=>{if(e.target.id==='jump'){G.sel=e.target.value;renderGame()}});$('#dtabs').addEventListener('click',deskClick);
$('#mtabs').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b){G.mode=b.dataset.mode;renderMap()}});
$('#dchips').addEventListener('click',e=>{const b=e.target.closest('[data-s2]');if(b){G.sel=b.dataset.s2;G.tab='state';renderGame()}});
$('#nSpeed').onclick=()=>{if(HN){hnSpeed();return}if(!NIGHT)return;NIGHT.speed=NIGHT.speed>=4?1:NIGHT.speed*2;$('#nSpeed').textContent=NIGHT.speed>=4?'Normal speed':'Faster'};
$('#nSkip').onclick=()=>{if(HN){hnSkip();return}if(!NIGHT)return;while(NIGHT.i<NIGHT.calls.length)callOne(NIGHT.calls[NIGHT.i++]);NIGHT.done=true;clearInterval(nightT);$('#clock').textContent=clockTxt(NIGHT.calls[NIGHT.calls.length-1].at);renderNight()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden&&$('#mNext')&&$('#mbody .choice')===null)$('#mNext').click()});

window.claude?.hot?.snapshot?.(()=>({G,W,D,SCR}));
const start=data=>{
 renderTitle();
 if(data&&data.G){resume(data.G,data.W);return}
 if(data&&data.D&&data.SCR==='setup'){D=data.D;show('setup');renderSetup()}};
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
window.__LS={rlBump,natPoll,realignOf,squeezeThird,rlTake,rlProx,realignEvent,rlSwitchers,fillFrom,partyFR,standingParts,axesOf,fillSchedule,petitionPlan,petitionReserve,assistOf,autoPetitions,setDifficulty,openSettings,diffKey,diffHQ,ensureRivals,rivalEvent,threatOf,rivalMood,rivalSqueeze,rivalBoost,targetedBy,countered,syncParty,fromOf,holdsPower,PARTY,PARTY0,partyPlat,cooptCands,optOf,syncEra,censusEvent,censusCount,projectedCensus,currentCensus,seatChanges,seatsBefore,apportion,BLOCS,SEATS20,POP20,EM,houseSeats,districts,checkLegacy,legacyScore,legacyRank,openLegacy,LEGACY_ACH,ensureLegacy,powerCount,chamber,get G(){return G},set G(v){G=v},get W(){return W},get SEASON(){return SEASON},Hooks,ACTIONS,CYCLES,TURN_PHASES,RACE_SYSTEMS,RACE_MODS,ORG_ACTIONS,makeSeason,setSeason,electionDay,racesFor,resolveRace,simulateDownballot,nextCycle,advanceWorld,recordElection,seedOffices,hqStart,hqEndMonth,hqEnqueue,hqStanding,orgOf,showHQ,ORG_PHASES,HQ_EVENTS,openConvention,hqConvention,foundParty,foundOpening,myHolders,houseP,hasOffice,caucusOf,apOf,chamber,billFor,officeEvent,OFFICE_EVENTS,ensureFactions,facDemand,demMet,grantDemand,concede,splitFaction,splinterHit,partyEvent,PARTY_EVENTS,FTYPES,pactSides,proposePact,applyPact,pactOdds,fuseShares,canFuse,defectPick,unityAvg,vacateSenate,loseHouseSeat,controlOf,lcIssue,petYear,petN,petCost,petQualified,petHave,nextPresYear,presPlanFor,presOptions,setNominee,presAuto,launchPres,goDirect,campaignFromWorld,majorNominees,hqReturn,finalOutcome,fedFunds,useLeans,botTurn,nomineeOf,get SEASONY(){return SEASON.year},planFor,autoPlan,lockPlan,estRace,resolveElections,forecastFor,moodFor,powerCount,seedHouse,catchUp,districts,setContest,setCand,lastDown,openNight,MESSAGES,SENATE_CLASS,GOV_CYCLE,loadSave,migrateSave,hasSave,get D(){return D},set AUTO(v){AUTO=v},newDraft:()=>{D=newDraft();return D},newGame:()=>{newGame();return G},showGame:()=>{closeModal();show('game');renderGame()},endTurn,enqueue,computeFinal,showResults,startNight,consid,shares,platStats,STATES,ENT,ISSUES,SM,cps,adCost,foCost,qualified,dlTurn,slotMax,slotUsed,ballotEV,COMM,BLOCS,ARCH,STYLE,GOALS,commFit,natPool};
