/* Last name for short labels, skipping suffixes: "Donald Trump Jr." is "Trump". */
const surname=n=>{const p=String(n).split(/\s+/).filter(Boolean);while(p.length>1&&/^(jr|sr|ii|iii|iv)\.?$/i.test(p[p.length-1]))p.pop();return p[p.length-1]||n};
/* ===== Animated numbers and bars ===== */
const PREV={};
function animNums(root){for(const el of root.querySelectorAll('[data-cu]')){const k=el.dataset.cu,to=+el.dataset.v,f=el.dataset.f,fmt=v=>f==='money'?money(v):f==='comma'?comma(Math.round(v)):f==='p0'?pct(v,0):f==='p'?pct(v):Math.round(v);
  const from=PREV[k];PREV[k]=to;if(from==null||from===to||matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=fmt(to);continue}
  const t0=performance.now(),D=650;el.classList.add(to>from?'up':'down');const step=n=>{const q=Math.min(1,(n-t0)/D),e=1-Math.pow(1-q,3);el.textContent=fmt(from+(to-from)*e);if(q<1)requestAnimationFrame(step);else setTimeout(()=>el.classList.remove('up','down'),400)};requestAnimationFrame(step)}
 for(const s of root.querySelectorAll('[data-bw]')){const k='w'+s.dataset.bk,to=+s.dataset.bw,from=PREV[k];PREV[k]=to;if(from!=null&&from!==to){s.style.width=from+'%';requestAnimationFrame(()=>requestAnimationFrame(()=>{s.style.width=to+'%'}))}else s.style.width=to+'%'}}

function renderGame(){
 if(!G)return;setColor(G.party.color);
 if(!gmapBuilt){$('#gmap').innerHTML=mapSVG('gm');bindMap($('#gm'),ab=>{G.sel=ab;G.tab='state';renderGame()});gmapBuilt=true;
  chartRO=new ResizeObserver(()=>drawChart());chartRO.observe($('#chart'))}
 renderHUD();renderMap();renderDesk();drawChart();renderNews()}
function raceBars(){return`<div class="race" aria-label="National polls">
 <div class="rb" style="--c:var(--me)"><span>${esc(G.party.abbr)}</span><i class="thr"><s data-bk="t" data-bw="${Math.min(100,G.poll/.6*100)}"></s></i><b data-cu="pt" data-v="${G.poll}" data-f="p">${pct(G.poll)}</b></div>
 <div class="rb" style="--c:var(--dem)"><span>Democrat</span><i><s data-bk="d" data-bw="${Math.min(100,G.pollD/.6*100)}"></s></i><b data-cu="pd" data-v="${G.pollD}" data-f="p">${pct(G.pollD)}</b></div>
 <div class="rb" style="--c:var(--rep)"><span>Republican</span><i><s data-bk="r" data-bw="${Math.min(100,G.pollR/.6*100)}"></s></i><b data-cu="pr" data-v="${G.pollR}" data-f="p">${pct(G.pollR)}</b></div></div>`}
const schedFull=()=>slotUsed('c')>=slotMax('c')&&slotUsed('v')>=slotMax('v');
const pips=k=>`<span class="pips" aria-label="${slotUsed(k)} of ${slotMax(k)} used">${Array.from({length:slotMax(k)},(_,i)=>`<i class="${i<slotUsed(k)?'on':''}"></i>`).join('')}</span>`;
function renderHUD(){
 const t=G.turn,MILES=milestones(),dts=debateTurns(),dueNow=STATES.filter(s=>G.st[s.ab].status==='pending'&&dlTurn(s)===t&&!qualified(G.st[s.ab],s));
 $('#hud').innerHTML=`<div class="htop"><div class="pchip"><span class="badge">${icon(G.party.icon)}</span><div><b>${esc(G.party.name)}</b><small>${esc(G.cand.name)} / ${esc(G.vp.name)}</small></div><button class="hgear" id="bSet" title="Settings: difficulty and help" aria-label="Settings">${ico('gear')}</button></div>
  <div class="date"><b>${fd(tStart(t))} – ${fd(tEnd(t))}, ${CY()}</b><small>Turn ${t+1} of ${TURNS}</small></div>
  <div class="count"><b>${daysLeft(t)}</b><small>days to go</small></div>
  <div class="hstats"><div><small>Funds</small><b class="${G.money<0?'bad':''}" data-cu="money" data-v="${G.money}" data-f="money">${money(G.money)}</b></div><div><small>Volunteers</small><b data-cu="vol" data-v="${G.vol}" data-f="comma">${comma(G.vol)}</b></div><div><small>Know your name</small><b data-cu="N" data-v="${G.N}" data-f="p0">${pct(G.N,0)}</b></div><div><small>On the ballot</small><b>${onBallot(G)}/51</b></div>${dueNow.length?`<div class="alert">${dueNow.length} ballot deadline${dueNow.length>1?'s':''} this turn</div>`:''}</div>
  ${raceBars()}
  <button class="btn me big${schedFull()?' ready':''}" id="bEnd">End turn</button></div>
  <div class="tl" aria-label="Campaign calendar">${Array.from({length:TURNS},(_,i)=>`<span class="tls ${i<t?'past':i===t?'now':''}" title="${fd(tStart(i))}${MILES[i]?' · '+MILES[i]:''}">${i===t?`<em>Now${MILES[i]?' · '+MILES[i]:''}</em>`:MILES[i]&&!(dts.includes(i)&&i!==dts[0])?`<em>${MILES[i]}${i===dts[0]&&dts.length>1?'s':''}</em>`:''}</span>`).join('')}</div>`;
 $('#endbar').innerHTML=`<span><b>${money(G.money)}</b> · You ${pips('c')} Mate ${pips('v')}</span><button class="btn me${schedFull()?' ready':''}" id="bEnd2">End turn</button>`;
 $('#bEnd').onclick=endTurn;$('#bEnd2').onclick=endTurn;$('#bSet').onclick=()=>openSettings();animNums($('#hud'))}
const MODES=[['proj','Polls'],['fc',CY()+' forecast'],['you','Your support'],['ballot','Ballot access'],['aware','Name recognition']];
function renderMap(){
 $('#mtabs').innerHTML=MODES.map(([k,n])=>`<button data-mode="${k}" class="${G.mode===k?'on':''}">${k==='fc'?CY()+' forecast':n}</button>`).join('');
 const svg=$('#gm'),m=G.mode;
 paint(svg,ab=>{const x=G.st[ab],s=SM[ab];
  if(m==='proj')return leadFill(x.poll);
  if(m==='fc'){const mg=EM[ab].r-EM[ab].d,k=Math.abs(mg)<3?40:Math.abs(mg)<8?65:Math.abs(mg)<15?82:100;return[mixc(mg>0?'var(--rep)':'var(--dem)',k),k>=65]}
  if(m==='you'){const k=clamp(x.poll.t/.45,0,1)*100;return[mixc('var(--me)',k),k>60&&darkMe()]}
  if(m==='ballot'){if(x.status==='on')return[mixc('var(--me)',100),darkMe()];if(x.status==='off')return['var(--panel)',0];if(x.status==='writein')return[mixc('var(--ink)',30),0];
   const pr=FEE[s.ab]?(x.feePaid?1:0):Math.min(1,x.sig/s.sig);return[mixc('var(--me)',pr>=1?65:10+pr*35),0]}
  const a=1-(1-G.N)*(1-x.lc);return[mixc('var(--ink)',a*85),a>.55]});
 const sel=svg.querySelector(`path[data-s="${G.sel}"]`);$('.selo',svg).setAttribute('d',sel?sel.getAttribute('d'):'');
 const L={fc:`<span><i style="background:var(--dem)"></i>Leans Democratic</span><span><i style="background:var(--rep)"></i>Leans Republican</span><span>Paler = toss-up. The baseline race before your party entered</span>`,proj:`<span><i style="background:var(--me)"></i>You lead</span><span><i style="background:var(--dem)"></i>Democrat leads</span><span><i style="background:var(--rep)"></i>Republican leads</span><span>Paler = closer race</span>`,
  you:`<span><i style="background:${mixc('var(--me)',20)}"></i>Under 10%</span><span><i style="background:${mixc('var(--me)',55)}"></i>About 25%</span><span><i style="background:var(--me)"></i>45% or more</span>`,
  ballot:`<span><i style="background:var(--me)"></i>On the ballot</span><span><i style="background:${mixc('var(--me)',65)}"></i>Qualified, awaiting deadline</span><span><i style="background:${mixc('var(--me)',22)}"></i>Petitioning</span><span><i style="background:${mixc('var(--ink)',30)}"></i>Write-in only</span><span><i style="background:var(--panel);border:1px solid var(--line)"></i>Off the ballot</span>`,
  aware:`<span><i style="background:${mixc('var(--ink)',15)}"></i>Few know you</span><span><i style="background:${mixc('var(--ink)',80)}"></i>Most know you</span>`}[m];
 $('#legend').innerHTML=L+`<span>Click a state to campaign there</span>`;
 $('#dchips').innerHTML=`<small>Split electoral votes:</small>`+DISTS.map(([id])=>{const p=G.dp[id],f=leadFill(p);return`<button class="dchip" data-s2="${id.slice(0,2)}" style="background:${f[0]};color:${f[1]?'#fff':'var(--ink)'}" title="${EM[id].name}: You ${pct(p.t)}, D ${pct(p.d)}, R ${pct(p.r)}">${EM[id].short}</button>`}).join('')}
function renderDesk(){
 $('#dtabs').innerHTML=[['state','State'],['camp','National'],['plat','Platform'],['ballot','Ballot'],['plan',`This turn (${G.queue.length})`]].map(([k,n])=>`<button data-tab="${k}" class="${G.tab===k?'on':''}">${n}</button>`).join('');
 const open=slotUsed('c')<slotMax('c')||slotUsed('v')<slotMax('v');
 const slots=`<div class="slots"><span>Candidate <b>${slotUsed('c')}/${slotMax('c')}</b></span><span>Running mate <b>${slotUsed('v')}/1</b></span><span>Funds <b>${money(G.money)}</b></span>${open?`<button class="btn sm fillb" data-fill="1" title="Book every open slot with a sensible plan. You can remove anything in the This turn tab.">${ico('fill')}Fill my schedule</button>`:''}</div>`;
 const adv=advice(),hv=G.hot&&natSup(optOf(G,G.hot));
 const top=`<div class="topline">${G.hot?`<div class="hotl"><span class="hotb">Top story</span> <b>${IM[G.hot].n}</b> <span class="mute">· your stance ${G.dodge&&G.dodge[G.hot]?'none':Math.round(hv)+'%'}</span></div>`:''}<div class="advt"><b>Advisor</b> <span>${esc(adv.t)}</span>${adv.tab&&adv.tab!==G.tab?` <button class="lnk" data-tab="${adv.tab}">Go</button>`:''}</div></div>`;
 const b=$('#dbody');b.innerHTML=slots+top+({state:deskState,camp:deskCamp,plat:deskPlat,ballot:deskBallot,plan:deskPlan}[G.tab])();
 if(lastTab!==G.tab){b.classList.remove('tabin');void b.offsetWidth;b.classList.add('tabin');lastTab=G.tab}}
let lastTab=null;
function pbar(n,v,c){return`<div class="pb" style="--c:${c}"><span>${n}</span><i><s style="width:${Math.min(100,v*100/.7)}%"></s></i><b>${pct(v)}</b></div>`}
function abtn(a,slot,label,sub=''){const full=slotUsed(slot)>=slotMax(slot);const n=G.queue.filter(q=>q.a===a&&q.slot===slot&&(!q.s||q.s===G.sel||G.tab==='camp')).length;return`<button class="tile" data-act="${a}" data-slot="${slot}" ${full?'disabled':''}>${ico(a)}<b>${label}</b>${sub?`<small>${sub}</small>`:''}${n?`<i class="cnt">${n}</i>`:''}</button>`}
function deskState(){
 const s=SM[G.sel],x=G.st[s.ab],p=x.poll,aw=1-(1-G.N)*(1-x.lc),moe=G.staff.poll?1.5:3;
 const adQ=G.queue.find(q=>q.a==='ads'&&q.s===s.ab),adL=adQ?adQ.l:0,ac=adCost(s);
 const top=[...ISSUES].sort((a,b)=>salw(b,s,G)-salw(a,s,G)).slice(0,3),fEst=(.5+.3*s.w)*(G.cand.fund/6)*donorMult(G)*(.5+G.N);
 const tags=[s.region&&REGION[s.region],RCV.has(s.ab)&&'Ranked-choice voting',!s.wi&&'No write-ins',s.ab===G.cand.home&&'Your home state',s.ab===G.vp.home&&'Running mate\'s home',(s.ab==='ME'||s.ab==='NE')&&'Splits electoral votes',Math.abs(EM[s.ab].r-EM[s.ab].d)<5&&`${CY()} battleground`,s.perot>=25&&'Backed Perot strongly'].filter(Boolean);
 let ballot='';
 if(x.status==='pending'){const dt=dlTurn(s)-G.turn,when=dt===0?'this turn':dt===1?'next turn':`in ${dt} turns`;
  if(FEE[s.ab])ballot=`<p>${x.feePaid?'Filing fee paid. You will be certified at the deadline.':`Colorado-style shortcut: pay a ${money(FEE[s.ab])} filing fee instead of petitioning.`} Deadline ${fd(dlDate(s))} (${when}).</p>${x.feePaid||G.queue.some(q=>q.a==='fee'&&q.s===s.ab)?'':`<button class="btn" data-act="fee">Pay the filing fee</button>`}`;
  else{const need=s.sig,have=x.sig,queued=sum(G.queue.filter(q=>q.a==='pet'&&q.s===s.ab).map(q=>q.n)),half=Math.ceil(need*.25),fin=Math.max(0,Math.ceil(need*1.25-have-queued));
   ballot=`<p><b>${comma(have)}</b> of ${comma(need)} valid signatures${queued?` (+${comma(queued)} coming)`:''}. Deadline ${fd(dlDate(s))}, ${when}.</p><div class="prog" style="--goal:80%"><s style="width:${Math.min(100,(have+queued)/(need*1.25)*100)}%"></s></div><small>The line marks the requirement; a 25% cushion protects against court challenges.</small>
   <div class="row" style="margin-top:6px"><button class="btn sm" data-act="pet" data-n="${half}">+${comma(half)} signatures · ${money(half*cps(s))}</button>${fin>0?`<button class="btn sm" data-act="pet" data-n="${fin}">Finish with cushion · ${money(fin*cps(s))}</button>`:''}</div>`}}
 else ballot=`<p>${statusText(s,x)}.${x.status==='writein'?' Write-in votes count, but only a sliver of supporters will bother.':''}</p>`;
 return`<label class="f" style="margin-bottom:8px"><span style="font-weight:500;font-size:13px;color:var(--mute)">Jump to a state</span><select id="jump">${STATES.map(o=>`<option value="${o.ab}" ${o.ab===s.ab?'selected':''}>${o.name}</option>`).join('')}</select></label><div class="sh"><div><h3>${s.name}</h3><small>${fcTxt(s)}</small></div><span class="evb"><b>${fullEV(s.ab)}</b>electoral votes</span></div>
  <div class="tags">${tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>
  ${pbar(esc(G.party.abbr),p.t,'var(--me)')}${pbar(esc(surname(G.opp.D.name))+' (D)',p.d,'var(--dem)')}${pbar(esc(surname(G.opp.R.name))+' (R)',p.r,'var(--rep)')}
  <small>Latest poll with you in the race, ±${moe} pts. Perot won ${s.perot}% here in 1992.</small>
  <dl class="kv"><div><dt>Know you</dt><dd>${pct(aw,0)}</dd></div><div><dt>Persuaded</dt><dd>+${(x.pers*100).toFixed(1)}</dd></div><div><dt>Attack ads</dt><dd class="${x.att>.003?'bad':''}">${x.att>.003?'−'+(x.att*100).toFixed(1):'None'}</dd></div><div><dt>Visits</dt><dd>${x.visits}</dd></div></dl>
  <h4>${esc(G.cand.name)}${pips('c')}</h4><div class="acts">${abtn('rally','c','Rally','Name recognition, volunteers')}${abtn('town','c','Town hall','Persuade voters here')}${abtn('fund','c','Fundraiser','About '+money(fEst))}</div>
  <h4>${esc(G.vp.name)} <span class="mute" style="font:500 14px Barlow">running mate</span>${pips('v')}</h4><div class="acts">${abtn('rally','v','Rally','Smaller crowds')}${abtn('town','v','Town hall','Local press')}${abtn('fund','v','Fundraiser','About '+money(fEst/2))}</div>
  <small>Rallies build name recognition and volunteers; town halls persuade; fundraisers pay best in wealthy states (${s.w>=6?'this is one':'donor index '+s.w+'/10'}).</small>
  <h4>Ads this turn</h4><div class="seg">${[0,1,2,3].map(l=>`<button class="btn ${adL===l?'on':''}" data-ads="${l}">${['None','Light','Medium','Heavy'][l]}${l?`<span class="c">${money(ac*l)}</span>`:''}</button>`).join('')}</div>
  <h4>Field office</h4>${x.fo?'<p>Open. Builds support every turn and turns out your voters on Election Day.</p>':G.queue.some(q=>q.a==='fo'&&q.s===s.ab)?'<p>Opening at the end of this turn.</p>':`<button class="btn" data-act="fo">Open a field office · ${money(foCost(s))}<span class="c">then ${money(foUp(s))} a turn</span></button>`}
  <h4>Ballot access</h4>${ballot}
  <h4>What voters here care about</h4>${top.map(is=>{const o=optOf(G,is.id),v=sup(o,EM[s.ab]);return`<div class="iss"><b>${is.n}</b><span class="${v>=55?'good':v<45?'bad':''} nw">${Math.round(v)}% agree</span><small>Your stance: ${esc(o[0])}</small></div>`}).join('')}`}
function deskCamp(){
 const natQ=G.queue.filter(q=>q.a==='natads').length,ch=Math.min(.85,.3+.9*(G.poll||0));
 return`<h3>National campaign</h3>
  <h4>Candidate actions${pips('c')}</h4><div class="acts" style="grid-template-columns:repeat(2,minmax(0,1fr))">${abtn('media','c','Media tour','National name recognition')}${abtn('prep','c','Debate prep',`${G.prep}/3 prepared`)}${abtn('endorse','c','Court endorsements',`${Math.round(ch*100)}% chance`)}${abtn('speech','c','Make the case','Speech: win voters over on the topic below')}</div>
  <label class="f" style="margin-top:8px"><span style="font-weight:500;font-size:14px">Speech topic</span><select id="speechIss">${ISSUES.map(is=>`<option value="${is.id}" ${is.id===G.hot?'selected':''}>${is.id===G.hot?'Top story: ':''}${is.n}: ${G.dodge&&G.dodge[is.id]?'no position':Math.round(mySup(G,is.id))+'% agree'}${shiftOf(G,is.id)>=.5?` (+${Math.round(shiftOf(G,is.id))} won)`:''}</option>`).join('')}${planksOf(G).length?`<optgroup label="Your own policies">${planksOf(G).map((p,k)=>`<option value="pk:${k}">${esc(p.t)}</option>`).join('')}</optgroup>`:''}</select></label>
  <h4>Spending</h4><div class="row"><button class="btn" data-act="natads" ${natQ>=2||G.money<12?'disabled':''}>National ad buy · $12M<span class="c">${natQ}/2 this turn</span></button><button class="btn" data-act="gapads" ${!gapsOf(G).length||G.gapAd>0||G.queue.some(q=>q.a==='gapads')||G.money<4?'disabled':''} title="Doubles the pull of the promises you keep for three turns">Broken-promise ads · $4M<span class="c">${G.gapAd>0?`running, ${G.gapAd} turns left`:gapsOf(G).length?`${gapsOf(G).length} promise${gapsOf(G).length>1?'s':''} to hit`:'no broken promises in your platform'}</span></button>
  ${G.self>0?`<button class="btn" data-self="10" ${G.self<10?'disabled':''}>Write a $10M personal check</button><button class="btn" data-self="25" ${G.self<25?'disabled':''}>Write a $25M check</button><small>${money(G.self)} of your fortune left to spend</small>`:''}</div>
  <h4>Staff</h4>${STAFF.map(s=>`<div class="iss"><b>${s.n}</b><button class="btn sm ${G.staff[s.id]?'ink':''}" data-staff="${s.id}">${G.staff[s.id]?'Hired · let go':'Hire · '+money(s.c)+'/turn'}</button><small>${s.d}</small></div>`).join('')}
  <h4>Opponents</h4><p>${esc(G.opp.D.name)} (D${G.opp.D.home?'-'+G.opp.D.home:''}), ${LANE[G.opp.D.lane].n.toLowerCase()} · ${esc(G.opp.R.name)} (R${G.opp.R.home?'-'+G.opp.R.home:''}), ${LANE[G.opp.R.lane].n.toLowerCase()}. Right now you hurt the <b>${pname(G.hurt)}</b> more: ${pct(G.takeR,0)} of your voters would otherwise vote Republican.</p>
  <h4>Endorsements</h4><p>${G.endorse.length?G.endorse.map(id=>esc(ENDS.find(e=>e[0]===id)[1])).join(' · '):'None yet.'}</p>
  <p class="mute" style="font-size:13px">Your positions, ideology and signature proposals are in the Platform tab.</p>`}
function deskBallot(){
 const rows=[...STATES].sort((a,b)=>dlDate(a)-dlDate(b)),pend=rows.filter(s=>G.st[s.ab].status==='pending'&&!FEE[s.ab]);
 const queued=ab=>sum(G.queue.filter(q=>q.a==='pet'&&q.s===ab).map(q=>q.n));
 const allCost=sum(pend.map(s=>Math.max(0,s.sig*1.25-G.st[s.ab].sig-queued(s.ab))*cps(s)));
 return`<h3>Ballot access</h3><p>On the ballot in <b>${onBallot(G)}</b> of 51. States on or still possible: <b>${ballotEV(G)}</b> electoral votes. The debates require ballot access worth at least 270.</p>
  <div class="bteam ${assistOf(G).ballot?'on':''}"><div><b>Ballot team ${assistOf(G).ballot?'on':'off'}</b><small>${assistOf(G).ballot?`Files petitions for each state about a month before its deadline, when you end the turn.${(()=>{const c=sum(petitionPlan(G,1).map(o=>o.q.cost));return c>.001?` Due now: about ${money(c)}.`:''})()}`:'Turn it on and your team files petitions before each deadline, so no state is lost to paperwork.'}</small></div><button class="btn sm ${assistOf(G).ballot?'':'me'}" data-bteam="1">${assistOf(G).ballot?'Turn off':'Turn on'}</button></div>
  <p class="mute">Petitioners cost about $11 per valid signature ($14 in the largest states). Volunteers also gather signatures every turn. Signatures arrive at the end of the turn.</p>
  ${allCost>.001?`<button class="btn" data-allpet="1">Hire petitioners everywhere still short · ${money(allCost)}</button>`:''}
  <div class="scroll" style="margin-top:8px"><table><thead><tr><th>State</th><th class="n">EV</th><th>Deadline</th><th class="n">Progress</th><th>Status</th></tr></thead><tbody>
  ${rows.map(s=>{const x=G.st[s.ab],pr=FEE[s.ab]?(x.feePaid?1:0):(x.sig+queued(s.ab))/s.sig;const st=x.status==='pending'?(pr>=1?'<span class="good">Qualified</span>':dlTurn(s)<=G.turn+1?'<span class="bad">Due soon</span>':FEE[s.ab]?'Pay fee':'Petitioning'):x.status==='on'?'<span class="good">On ballot</span>':x.status==='writein'?'Write-in':'<span class="bad">Off</span>';
   return`<tr><td><button class="btn sm" data-goto="${s.ab}" style="min-height:30px">${s.ab}</button></td><td class="n">${fullEV(s.ab)}</td><td class="nw">${fd(dlDate(s))}</td><td class="n">${FEE[s.ab]?(x.feePaid?'Paid':'Fee due'):Math.min(999,Math.round(pr*100))+'%'}</td><td>${st}</td></tr>`}).join('')}</tbody></table></div>`}
function deskPlan(){
 const tot=sum(G.queue.map(q=>q.cost||0));
 return`<h3>This turn's plan</h3>${G.queue.length?`<ul class="qlist">${G.queue.map((q,i)=>`<li><span>${esc(qLabel(q))}</span><span class="row" style="gap:8px;flex-wrap:nowrap"><b class="nw">${q.cost?money(q.cost):''}</b><button class="btn sm" data-deq="${i}" aria-label="Remove">Remove</button></span></li>`).join('')}</ul><p style="margin-top:8px">Committed this turn: <b>${money(tot)}</b>. Money is refunded if you remove an item.</p>`:'<p>Nothing scheduled yet. Pick a state on the map, or use the National tab.</p>'}
  <p class="mute">Unused candidate time is wasted. Payroll, field offices and overhead are charged when the turn ends.</p>
  <button class="btn me big" id="bEnd3" style="width:100%">End turn</button>`}
function deskClick(e){
 const b=e.target.closest('button');if(!b||b.disabled)return;const ds=b.dataset,s=SM[G.sel];
 if(ds.tab){G.tab=ds.tab;renderDesk();return}
 if(ds.goto){G.sel=ds.goto;G.tab='state';renderGame();return}
 if(ds.deq!=null){dequeue(+ds.deq);return}
 if(ds.rev){openRevise(ds.rev);return}
 if(b.id==='bEnd3'){endTurn();return}
 if(ds.ads!=null){setAds(s.ab,+ds.ads);return}
 if(ds.staff){G.staff[ds.staff]=!G.staff[ds.staff];if(!G.staff.mgr){while(slotUsed('c')>slotMax('c')){const i=G.queue.map(q=>q.slot).lastIndexOf('c');dequeue(i)}}renderGame();return}
 if(ds.self){const a=+ds.self;if(G.self>=a){G.self-=a;G.money+=a;G.mods.cons-=.0005*a/10;news(`${G.cand.name} puts another ${money(a)} of personal money into the campaign.`);renderGame()}return}
 if(ds.fill){const b=fillSchedule();renderGame();fillToast(b);return}
 if(ds.bteam){assistOf(G).ballot=!assistOf(G).ballot;save();renderDesk();toast(G.assist.ballot?'Your ballot team will file petitions before each deadline':'Ballot team off. Petitions are up to you');return}
 if(ds.allpet){for(const x of STATES){const y=G.st[x.ab];if(y.status!=='pending'||FEE[x.ab])continue;const q=sum(G.queue.filter(q=>q.a==='pet'&&q.s===x.ab).map(q=>q.n));const n=Math.ceil(x.sig*1.25-y.sig-q);if(n>0){const c=n*cps(x);if(c>G.money){toast('Ran out of money partway through');break}G.money-=c;G.queue.push({a:'pet',s:x.ab,n,cost:c})}}renderGame();return}
 const a=ds.act;if(!a)return;
 if(a==='rally'||a==='town'||a==='fund')enqueue({a,s:s.ab,slot:ds.slot});
 else if(a==='media'||a==='prep'||a==='endorse')enqueue({a,slot:'c'});
 else if(a==='speech')enqueue({a,slot:'c',i:$('#speechIss').value});
 else if(a==='natads')enqueue({a,cost:12});
 else if(a==='gapads')enqueue({a,cost:4});
 else if(a==='fo')enqueue({a,s:s.ab,cost:foCost(s)});
 else if(a==='fee')enqueue({a,s:s.ab,cost:FEE[s.ab]});
 else if(a==='pet'){const n=+ds.n;enqueue({a,s:s.ab,n,cost:n*cps(s)})}}
function drawChart(){
 const box=$('#chart');if(!box||!G)return;const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
 const m={l:36,r:W<520?44:96,t:12,b:24},iw=W-m.l-m.r,ih=H-m.t-m.b,ymax=.6;
 const xs=i=>m.l+iw*i/TURNS,ys=v=>m.t+ih*(1-Math.min(v,ymax)/ymax);
 const h=G.hist,line=k=>h.map((p,i)=>`${i?'L':'M'}${xs(i).toFixed(1)},${ys(p[k]).toFixed(1)}`).join('');
 let g='';
 for(const v of[0,.15,.3,.45,.6])g+=`<line x1="${m.l}" x2="${m.l+iw}" y1="${ys(v)}" y2="${ys(v)}" stroke="var(--line)" ${v===.15?'stroke-dasharray="5 4" stroke="var(--mute)"':''}/><text x="${m.l-6}" y="${ys(v)+4}" text-anchor="end">${v*100}%</text>`;
 g+=`<text x="${m.l+iw-4}" y="${ys(.15)+15}" text-anchor="end">Debate threshold</text>`;
 [[0,'Mar'],[4,'May'],[8,'Jul'],[12,'Aug'],[16,'Oct'],[18,'Nov 7']].forEach(([i,n])=>{if(W<520&&(i===4||i===12))return;g+=`<text x="${xs(i)}" y="${H-6}" text-anchor="middle">${n}</text>`});
 const labs=[];
 [['d','var(--dem)','D'],['r','var(--rep)','R'],['t','var(--me)',G.party.abbr]].forEach(([k,c,n])=>{const last=h[h.length-1];g+=`<path d="${line(k)}" fill="none" stroke="${c}" stroke-width="${k==='t'?3.5:2.5}" stroke-linejoin="round"/><circle cx="${xs(h.length-1)}" cy="${ys(last[k])}" r="4" fill="${c}"/>`;
  labs.push({y:ys(last[k])+4,t:`${n} ${pct(last[k],0)}`})});
 labs.sort((p,q)=>p.y-q.y);for(let i=1;i<labs.length;i++)if(labs[i].y-labs[i-1].y<15)labs[i].y=labs[i-1].y+15;
 const over=labs[labs.length-1].y-(H-m.b+4);if(over>0)labs.forEach(l=>l.y-=over);
 for(const l of labs)g+=`<text x="${xs(h.length-1)+9}" y="${l.y}" style="fill:var(--ink);font-weight:700">${esc(l.t)}</text>`;
 box.innerHTML=`<svg role="img" aria-label="National poll trend">${g}</svg>`}
function renderNews(){$('#news').innerHTML=G.news.slice(0,40).map(n=>`<li class="${n.k}"><small>${fd(tStart(Math.min(n.t,TURNS-1)))}</small>${esc(n.x)}</li>`).join('')}

