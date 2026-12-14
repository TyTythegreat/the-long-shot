/* ===== Turn engine ===== */
function enqueue(q){
 if((q.cost||0)>0&&q.cost>G.money+1e-9){toast('Not enough money for that');return false}
 if(q.slot&&slotUsed(q.slot)>=slotMax(q.slot)){toast(q.slot==='c'?'Your candidate\'s schedule is full this turn':'Your running mate\'s schedule is full');return false}
 G.money-=q.cost||0;G.queue.push(q);renderGame();toast('Scheduled: '+qLabel(q));return true}
function dequeue(i){const q=G.queue.splice(i,1)[0];if(q)G.money+=q.cost||0;renderGame()}
function setAds(ab,l){const i=G.queue.findIndex(q=>q.a==='ads'&&q.s===ab);if(i>=0){G.money+=G.queue[i].cost;G.queue.splice(i,1)}
 if(l>0){const c=adCost(SM[ab])*l;if(c>G.money+1e-9){toast('Not enough money for that');renderGame();return}G.money-=c;G.queue.push({a:'ads',s:ab,l,cost:c})}renderGame()}
function qLabel(q){const s=q.s?SM[q.s].name:'';const who=q.slot==='v'?'Running mate':'Candidate';const A=ACTIONS.get(q.a);
 return A&&A.label?A.label(q,{who,s}):q.a}

function resolveQueue(rep){
 const g=G,bg=BG[g.cand.bg];
 for(const q of g.queue){const x=q.s?g.st[q.s]:null,s=q.s?SM[q.s]:null,vp=q.slot==='v';
  const A=ACTIONS.get(q.a);if(A&&A.resolve)A.resolve(g,q,{x,s,vp,bg,rep});Hooks.emit('action:resolved',q,g,rep)}
 g.queue=[]}
function passive(rep){
 const g=G,fm=g.staff.field?1.4:1;
 const canv=Math.min(.006,g.vol/1500000)*fm;g.N+=Math.min(.006,g.vol/3000000)*(1-g.N);
 for(const s of STATES){const x=g.st[s.ab];if(x.fo){x.lc+=.025*fm*(1-x.lc);x.pers=Math.min(PCAP,x.pers+.002*fm+canv);g.vol+=50}}
 if(g.vol>4000)rep.push(`${comma(g.vol)} volunteers knocked doors${STATES.some(s=>g.st[s.ab].fo)?' around your field offices':''}.`);
 const pool=g.vol*4.5*fm;
 const need=STATES.filter(s=>{const x=g.st[s.ab];return x.status==='pending'&&!FEE[s.ab]&&dlTurn(s)>=g.turn&&x.sig<s.sig*1.25});
 if(need.length){const w=need.map(s=>(s.sig*1.25-g.st[s.ab].sig)/(dlTurn(s)-g.turn+1)*(g.st[s.ab].fo?2:1)),W=sum(w);let tot=0;
  need.forEach((s,i)=>{const add=Math.min(pool*w[i]/W,s.sig*1.25-g.st[s.ab].sig);g.st[s.ab].sig+=add;tot+=add});
  if(tot>500)rep.push(`Volunteers gathered ${comma(tot)} valid petition signatures.`)}}
function opponents(rep){
 const g=G,df=DIFF[g.diff],p=g.poll||0;
 g.env=clamp(g.env+gauss()*.35,-6,6);g.bounce.D*=.5;g.bounce.R*=.5;
 if(p>.1){const top=STATES.filter(s=>g.st[s.ab].status!=='off').sort((a,b)=>(g.st[b.ab].poll?.t||0)-(g.st[a.ab].poll?.t||0)).slice(0,14);
  const amt=.007*df.atk*(styleOf(g).atk||1)*Math.min(2.2,p/.15);top.forEach(s=>g.st[s.ab].att+=amt);
  if(p>.2)g.mods.cons-=.002*df.atk;
  const spent=Math.round(15+p*180);
  rep.push(`The ${pname(g.hurt)} spent about $${spent}M on ads attacking you in ${top.slice(0,3).map(s=>s.name).join(', ')} and elsewhere.`);
  if(!g.flags.firstAtk){g.flags.firstAtk=1;news(`${pname(g.hurt)} launch their first ad campaign against ${G.cand.name}: "A vote for them is a wasted vote."`,'bad')}}
 if(p>.17&&Math.random()<.3){const cands=ISSUES.filter(is=>!g.coopt[is.id]&&natSup(optOf(g,is.id))>58);
  if(cands.length){const is=pick(cands);g.coopt[is.id]=.5;const who=g.takeR>.5?'R':'D';news(`${oppN(who)} adopts a near copy of your ${is.n.toLowerCase()} plan, blunting one of your best issues.`,'bad');rep.push(`${oppN(who)} co-opted your position on ${is.n.toLowerCase()}.`)}}}
function deadlines(rep){
 for(const s of STATES){const x=G.st[s.ab];if(x.status!=='pending'||dlTurn(s)!==G.turn)continue;
  if(qualified(x,s)){x.status='on';rep.push(`On the ballot in ${s.name} (${fullEV(s.ab)} EV).`)}
  else{x.status=s.wi?'writein':'off';rep.push(`Missed the ${s.name} deadline: ${s.wi?'write-in campaign only':'you are off the ballot there'}.`);news(`${G.party.abbr} fails to qualify for the ballot in ${s.name}.`,'bad')}}}
function finances(rep){
 const g=G,ps=platStats(g);
 const small=3.2*Math.pow(g.N,1.3)*(.35+g.eth)*(1+Math.max(0,momentum(g))*5)*(g.staff.dig?1.35:1)*(g.cand.fund/6)*(archOf(g).small||1);
 const big=Math.max(0,ps.Dn)*.12*g.N*(archOf(g).big||1);
 const staff=sum(STAFF.map(s=>g.staff[s.id]?s.c:0)),fo=sum(STATES.map(s=>g.st[s.ab].fo?foUp(s):0));
 const up=.12+g.vol*.00002+staff+fo;
 g.money+=small+big-up;
 rep.push(`Small donors gave ${money(small)}${big>.05?`, PACs and bundlers ${money(big)}`:''}. Payroll and offices cost ${money(up)}.`);
 if(g.money<0)rep.push('The campaign is in debt. Raise money before spending more.')}
function decay(){
 const g=G,bg=BG[g.cand.bg];
 for(const s of STATES){const x=g.st[s.ab];x.lc*=.93;x.att*=.88;x.pers*=.975}
 g.N=clamp(g.N+.006*(1-g.N)+.05*Math.max(0,(g.poll||0)-.08)*(1-g.N),0,.97);
 g.eth=clamp(g.eth+(ethBase(g)-g.eth)*.2,.05,1);
 g.vol=Math.round(g.vol*.98+(250+5000*g.N*g.eth)*(bg.volM||1)*(g.staff.dig?1.2:1)*.5)}

/* End-of-turn pipeline. Phases run in order; each gets the turn report (an array of lines).
 Add one with addTurnPhase({id,run,scope},{after:'finances'}). */
const TURN_PHASES=[
 {id:'actions',run:rep=>resolveQueue(rep)},
 {id:'passive',run:rep=>passive(rep)},
 {id:'opponents',run:rep=>opponents(rep)},
 {id:'deadlines',run:rep=>deadlines(rep),scope:['presidential']},
 {id:'finances',run:rep=>finances(rep)}];
function addTurnPhase(ph,{before,after}={}){const i=TURN_PHASES.findIndex(p=>p.id===(before||after));
 if(i<0)TURN_PHASES.push(ph);else TURN_PHASES.splice(after?i+1:i,0,ph);return ph}
/* Calendar beats (see world/calendar.js). now: runs at once; seq: runs as a modal step before the turn report. */
const BEAT_TYPES={
 convention:{seq:(b,t,n)=>convention(b.p,n)},
 earlyvote:{now:b=>news(b.text)},
 debate:{seq:(b,t,n)=>debate(t,n)}};

let busy=false;
function endTurn(){
 if(busy||!G||G.phase!=='campaign')return;busy=true;
 const rep=[],m0=G.money+sum(G.queue.map(q=>q.cost||0)),p0=G.poll;G.rallied=null;
 Hooks.emit('turn:start',G,rep);
 for(const ph of TURN_PHASES)if(inScope(ph,SEASON.kind))ph.run(rep);
 const seq=[];const t=G.turn;
 for(const b of SEASON.beatsAt(t)){const B=BEAT_TYPES[b.type];if(!B)continue;if(B.now)B.now(b,t);if(B.seq)seq.push(n=>B.seq(b,t,n))}
 if(t>=1){const k=(Math.random()<.8?1:0)+(Math.random()<.25?1:0);for(let i=0;i<k;i++)seq.push(n=>randomEvent(n))}
 seq.push(n=>finalize(rep,m0,p0,n));
 runSeq(seq)}
function runSeq(list){const f=list.shift();if(!f){busy=false;return}f(()=>runSeq(list))}
function finalize(rep,m0,p0,next){
 decay();computePolls(G);
 G.hist.push({t:G.poll,d:G.pollD,r:G.pollR});
 if(G.turn>=earlyVoteTurn()){for(const e of ENT)G.bank[e.id]=(G.bank[e.id]||0)+G.raw[e.id];G.bankN++}
 const done=G.turn;G.turn++;if(G.gapAd>0)G.gapAd--;
 if(G.turn<TURNS){G.hot=pickHot(G);rep.push(`Next up: ${IM[G.hot].n} becomes the top story. Voters will weigh it more heavily this turn.`);news(`Top story: ${IM[G.hot].n.toLowerCase()} dominates the news cycle.`)}
 if(G.turn>=TURNS)G.phase='eday';
 Hooks.emit('turn:end',G,rep);
 save();
 if(AUTO){renderGame();next();return}
 const dp=G.poll-(p0||0);
 const up=STATES.filter(s=>G.st[s.ab].status==='pending'&&dlTurn(s)===G.turn&&!qualified(G.st[s.ab],s));
 openModal(`<p class="kick">${fd(tStart(done))} – ${fd(tEnd(done))}, ${CY()}</p><h2 id="mtitle">${G.phase==='eday'?'The campaign is over':'Turn report'}</h2>
  <div class="big3"><div><span>You</span><b>${pct(G.poll)}</b><span class="${dp>=0?'good':'bad'}">${dp>=0?'+':'−'}${Math.abs(dp*100).toFixed(1)} pts</span></div><div><span>${esc(oppN('D'))}</span><b style="color:var(--dem)">${pct(G.pollD)}</b></div><div><span>${esc(oppN('R'))}</span><b style="color:var(--rep)">${pct(G.pollR)}</b></div></div>
  <p>Funds: ${money(m0)} → <b>${money(G.money)}</b> · Volunteers ${comma(G.vol)} · Name recognition ${pct(G.N,0)}</p>
  <ul class="rep">${rep.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
  ${up.length?`<p class="warn">Ballot deadlines next turn: ${up.map(s=>`${esc(s.name)} (${fd(dlDate(s))})`).join(', ')}</p>`:''}
  <div class="row" style="justify-content:flex-end"><button class="btn me big" id="mNext">${G.phase==='eday'?'Go to election night':'Next turn'}</button></div>`);
 $('#mNext').onclick=()=>{closeModal();if(G.phase==='eday')startNight();else{renderGame();scrollTo({top:0,behavior:'smooth'})}next()}}

