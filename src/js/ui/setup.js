/* ===== Setup ===== */
const STEPS=['Party','Candidate','Running mate','Ideology & platform','Party DNA','Launch'];
function dnaHTML(){const d=D.dna,rg=dnaRegion(D),cz=dnaCause(D);
 const card=(k,o,on,extra='')=>`<button class="card-pick dpick ${on?'on':''}" data-${k}="${o.id}" aria-pressed="${on}"><b>${o.n}</b><p>${o.d}</p>${o.fx?`<small>${o.fx}</small>`:''}${extra}</button>`;
 const fitT=f=>f>.25?['good','Strong fit']:f>0?['','Decent fit']:f>-.25?['warn','Weak fit']:['bad','Poor fit: may backfire'];
 const blocOpts=(sel,none)=>`${none?`<option value="">${none}</option>`:''}${BLOCS.map(b=>`<option value="${b.id}" ${sel===b.id?'selected':''}>${b.nm}</option>`).join('')}`;
 const needCause=d.arch==='cause'||d.goal==='cause',needReg=d.arch==='region'||d.goal==='region';
 return`<h3 style="font-size:30px;margin-bottom:6px">Party DNA</h3><p class="mute" style="margin-top:0">Your ideology says what you believe. This says what kind of party you are: how it's organized, who it fights for, how it sounds, what it counts as winning, and the policies only your party would propose.</p>
 <h4 class="dh">1 · What kind of party is it?</h4><div class="dgrid">${ARCH.map(a=>card('arch',a,d.arch===a.id)).join('')}</div>
 ${needCause||needReg?`<div class="row" style="gap:14px;margin-top:10px">${needCause?`<label class="f" style="flex:1 1 220px"><span>Your cause</span><select id="dCause">${ISSUES.map(is=>`<option value="${is.id}" ${is.id===cz?'selected':''}>${is.n}</option>`).join('')}</select></label>`:''}${needReg?`<label class="f" style="flex:1 1 220px"><span>Your region</span><select id="dRegion">${Object.entries(REG).map(([k,v])=>`<option value="${k}" ${k===rg?'selected':''}>${v[4].toUpperCase()+v.slice(5)}</option>`).join('')}</select></label>`:''}</div>`:''}
 <h4 class="dh">2 · Who are you fighting for? <small class="mute">Pick up to ${COMMAX}</small></h4><p class="mute" style="margin:0 0 8px;font-size:13px">Courting a community makes its issues matter more and opens its voter groups to you, mostly in the states where it lives. Fit is how well your platform matches what it cares about; courting a poor fit backfires.</p>
 <div class="dgrid sm">${COMM.map(c=>{const on=(d.comm||[]).includes(c.id),f=commFit(c,D),[cl,t]=fitT(f);return`<button class="card-pick dpick ${on?'on':''}" data-comm="${c.id}" aria-pressed="${on}" ${!on&&d.comm.length>=COMMAX?'disabled':''}><b>${c.n}</b><p>${c.d}</p><small class="${cl}">${t}</small></button>`}).join('')}</div>
 <h4 class="dh">3 · How do you sound?</h4><div class="dgrid">${STYLE.map(a=>card('style',a,d.style===a.id)).join('')}</div>
 <h4 class="dh">4 · What counts as winning?</h4><p class="mute" style="margin:0 0 8px;font-size:13px">Most third parties never expect the White House. Your goal is judged on election night alongside the result.</p>
 <div class="dgrid">${GOALS.map(a=>card('goal',a,d.goal===a.id)).join('')}</div>
 ${d.goal==='punish'?`<div class="row" style="gap:8px;margin-top:10px"><span style="font-weight:500">Party to punish:</span><button class="btn sm ${d.punish==='D'?'ink':''}" data-punish="D">Democrats</button><button class="btn sm ${d.punish!=='D'?'ink':''}" data-punish="R">Republicans</button></div>`:''}
 <h4 class="dh">5 · Policies only your party would propose <small class="mute">Up to ${PKMAX}</small></h4><p class="mute" style="margin:0 0 8px;font-size:13px">Write anything: abolish daylight saving time, a moon base, a national service year. Pick who loves it and who hates it. Bolder policies excite fans more and anger opponents more. During the campaign you can give speeches for them.</p>
 ${(d.planks||[]).map((p,k)=>`<div class="plank"><label class="f" style="flex:2 1 260px;margin:0"><span>Policy</span><input type="text" data-pkt="${k}" maxlength="70" value="${esc(p.t)}" placeholder="e.g. Abolish daylight saving time"></label>
  <label class="f" style="flex:1 1 150px;margin:0"><span>Loved by</span><select data-pkf="${k}" data-j="0">${blocOpts(p.fans[0])}</select></label>
  <label class="f" style="flex:1 1 150px;margin:0"><span>Also loved by</span><select data-pkf="${k}" data-j="1">${blocOpts(p.fans[1],'Nobody else')}</select></label>
  <label class="f" style="flex:1 1 150px;margin:0"><span>Hated by</span><select data-pko="${k}">${blocOpts(p.foe,'Nobody')}</select></label>
  <label class="f" style="flex:1 1 120px;margin:0"><span>How far out?</span><select data-pkl="${k}">${Object.entries(PLV).map(([id,v])=>`<option value="${id}" ${p.lv===id?'selected':''}>${v.n}</option>`).join('')}</select></label>
  <button class="btn sm" data-pkdel="${k}" style="align-self:end">Remove</button></div>`).join('')}
 ${(d.planks||[]).length<PKMAX?`<button class="btn" data-pkadd="1">+ Write a policy</button>`:''}`}

function renderSetup(){
 setColor(D.party.color);
 const fd0=D.start==='found';
 $('#steps').innerHTML=STEPS.map((s,i)=>fd0&&i===2?`<button data-step="2" class="skip" disabled title="Chosen when you nominate in 2028">${i+1}. ${s}</button>`:`<button data-step="${i}" class="${i===D.step?'on':i<D.step?'done':''}">${i+1}. ${fd0&&i===1?'Party leader':s}</button>`).join('');
 const f=$('#sform');
 if(D.step===0)f.innerHTML=`<h3 style="font-size:30px;margin-bottom:10px">How do you start?</h3>
  <div class="picks starts"><button class="card-pick ${fd0?'':'on'}" data-start="run"><b>Run for president in 2028</b><p>Jump straight into the campaign: ${TURNS} two-week turns from February to Election Day. Ballot access, money, the debates and the map.</p></button>
   <button class="card-pick ${fd0?'on':''}" data-start="found"><b>Found a party in 2027</b><p>Start at party headquarters in January 2027. Build chapters, recruit candidates, contest the 2027 races and bank ballot signatures, then run for president in 2028.</p></button></div>
  <h3 style="font-size:30px;margin:18px 0 14px">Name your party</h3>
  <label class="f"><span>Party name</span><input type="text" id="fName" maxlength="34" value="${esc(D.party.name)}"></label>
  <div class="row" style="gap:14px;align-items:start"><label class="f" style="flex:1 1 140px"><span>Short name</span><input type="text" id="fAbbr" maxlength="5" placeholder="${esc(abbrOf({name:D.party.name}))}" value="${esc(D.party.abbr)}"></label><label class="f" style="flex:3 1 260px"><span>Slogan</span><input type="text" id="fSlogan" maxlength="60" value="${esc(D.party.slogan)}"></label></div>
  <fieldset><legend>Party colour</legend><div class="swatches">${COLORS.map((c,i)=>`<button class="sw ${i===D.party.color?'on':''}" data-col="${i}" style="background:${c[1]}" aria-label="${c[0]}" title="${c[0]}"></button>`).join('')}</div><small>Red and blue are taken.</small></fieldset>
  <fieldset><legend>Emblem</legend><div class="icons">${Object.keys(ICONS).map(k=>`<button class="ic ${k===D.party.icon?'on':''}" data-icon="${k}" aria-label="${k}">${icon(k)}</button>`).join('')}</div></fieldset>
  <div class="panel"><b>The reality check</b><p class="mute" style="margin:4px 0 0">No third party has won the presidency. Ross Perot reached 39% in a June 1992 poll and finished with 18.9% and zero electoral votes. You'll need ballot access, money, the debate stage and luck.</p></div>`;
 if(D.step===1)f.innerHTML=`<h3 style="font-size:30px;margin-bottom:14px">${fd0?'Choose your party\'s leader':'Choose your nominee'}</h3>
  ${fd0?'<p class="mute" style="margin-top:-6px">Your leader founds the party and is its first choice for president in 2028. You can still nominate someone else when the time comes.</p>':''}
  <div class="row" style="gap:14px;align-items:start"><label class="f" style="flex:2 1 220px"><span>${fd0?'Leader\'s name':'Candidate name'}</span><input type="text" id="fCand" maxlength="34" value="${esc(D.cand.name)}"></label>
  <label class="f" style="flex:1 1 180px"><span>Home state</span><select id="fHome">${STATES.filter(s=>s.ab!=='DC').map(s=>`<option value="${s.ab}" ${s.ab===D.cand.home?'selected':''}>${s.name}</option>`).join('')}</select></label></div>
  <p class="mute">Home-state voters give you a big boost. A swing state, or one with a history of backing independents (Maine, Alaska, Utah, Idaho, Kansas), is a smart pick.</p>
  <div class="picks">${BGS.map(b=>`<button class="card-pick ${b.id===D.cand.bg?'on':''}" data-bg="${b.id}"><b>${b.n}</b><p>${b.d}</p>
   ${[['Charisma',b.cha],['Experience',b.exp],['Media',b.med],['Fundraising',b.fund]].map(([n,v])=>`<div class="stat"><span>${n}</span><i style="--v:${v*10}%"></i></div>`).join('')}
   <small style="display:block;margin-top:6px">${fd0?`The party starts with ${money(foundFunds(b,D.diff))}`:`Starts with ${money(b.money)}`} · ${pct(b.N,0)} know your name${b.self?` · can self-fund ${money(b.self)}`:''}</small></button>`).join('')}</div>`;
 if(D.step===2)f.innerHTML=`<h3 style="font-size:30px;margin-bottom:6px">Pick a running mate</h3><p class="mute">Running mates campaign on their own each turn and help in their home state.</p>
  <div class="picks">${D.vpOpts.map((v,i)=>`<button class="card-pick ${i===D.vpSel?'on':''}" data-vp="${i}"><b>${esc(i===D.vpSel&&D.vpName.trim()?D.vpName:v.name)}</b><p>${esc(v.title)}</p><small>+${Math.round(v.b.homeB*100)} pts in ${SM[v.home].name} · ${esc(v.d)}</small></button>`).join('')}</div>
  <div class="row" style="margin-top:12px;align-items:end"><label class="f" style="flex:1 1 240px;margin:0"><span>Rename your pick (optional)</span><input type="text" id="fVP" maxlength="34" value="${esc(D.vpName)}" placeholder="${esc(D.vpOpts[D.vpSel].name)}"></label><button class="btn" id="fReroll">New shortlist</button></div>`;
 if(D.step===3)f.innerHTML=platformHTML();
 if(D.step===4)f.innerHTML=dnaHTML();
 if(D.step===5)f.innerHTML=`<h3 style="font-size:30px;margin-bottom:14px">Set the odds</h3>
  <div class="picks">${Object.entries(DIFF).map(([k,v])=>`<button class="card-pick ${k===D.diff?'on':''}" data-diff="${k}"><b>${v.n}</b><p>${v.d}</p></button>`).join('')}</div>
  <h4>Help</h4><div class="picks"><button class="card-pick ${!D.assist||D.assist.ballot?'on':''}" data-bteam="1"><b>Ballot team ${!D.assist||D.assist.ballot?'on':'off'}</b><p>Files ballot petitions before each state's deadline so you never lose a state to paperwork. Turn it off to manage petitions yourself. You can change this, and the difficulty, any time from the gear button.</p></button></div>
  <h4>Your opponents</h4><div class="picks"><button class="card-pick ${D.opp==='real'?'on':''}" data-opp="real"><b>Likely 2028 field</b><p>Nominees drawn at random from leading contenders in each party, such as JD Vance or Marco Rubio and Gavin Newsom or Josh Shapiro.</p></button><button class="card-pick ${D.opp==='generic'?'on':''}" data-opp="generic"><b>Generic nominees</b><p>"The Democratic nominee" versus "the Republican nominee."</p></button></div>
  ${fd0?`<div class="panel" style="margin-top:14px"><b>Ground rules</b><p class="mute" style="margin:4px 0 0">Headquarters runs month by month from January 2027, three actions a month. Filing for the November 2027 races (Kentucky, Louisiana and Mississippi governors and a Minnesota Senate special) closes at the end of June. Petitions for the 2028 ballot open in July 2027, and the party picks its presidential ticket by the end of February 2028. The 2028 campaign then runs from March, from a December 2026 forecast that moves with the national mood.</p></div>
  <div class="row" style="margin-top:16px"><button class="btn me big" id="fLaunch">Found the party</button></div>`:`<div class="panel" style="margin-top:14px"><b>Ground rules</b><p class="mute" style="margin:4px 0 0">The campaign runs in ${TURNS} two-week turns from ${longDate(tStart(0))} to Election Day, ${longDate(SEASON.eday)}, ${CY()}. The map starts from a December 2026 forecast (2024 results shifted about 4.5 points toward Democrats after their 2026 midterm wave, with extra movement where 2026 swung hardest), state ballot-access rules and deadlines are approximated from 2024 law, and Maine and Nebraska split their electoral votes by district.</p></div>
  <div class="row" style="margin-top:16px"><button class="btn me big" id="fLaunch">Launch the campaign</button></div>`}`;
 $('#sBack').disabled=D.step===0;$('#sNext').textContent=D.step===5?(fd0?'Found the party':'Launch'):'Next';
 renderSide();if(D.step===3)requestAnimationFrame(()=>requestAnimationFrame(moveYou));else LASTAX=null}
function supTxt(v){return`<span class="${v>=55?'good':v<45?'bad':''}">${Math.round(v)}%</span>`}
const leanCol=L=>Math.abs(L)<.15?'var(--mute)':L<0?mixc('var(--dem)',Math.min(100,Math.abs(L)*50)):mixc('var(--rep)',Math.min(100,L*50));
function lvCtl(l,v,P=''){
 if(l.k==='s'){const s=stopAt(l,v);return`<div class="lv"><div class="lvh"><span>${l.n}</span><b data-${P}lvo="${l.id}">${fmtV(l,v)}</b></div>
  <input type="range" class="rng" data-${P}lvs="${l.id}" min="${l.min}" max="${l.max}" step="${l.step}" value="${v}" aria-label="${esc(l.n)}" style="--dot:${leanCol(s[0])}">
  <div class="lvf"><span>${fmtV(l,l.min)}</span><small data-${P}lvq="${l.id}">${Math.round(natSup(['',...s]))}% support</small><span>${fmtV(l,l.max)}</span></div></div>`}
 return`<div class="lv"><div class="lvh"><span>${l.n}</span></div><div class="opts">${l.c.map((o,j)=>`<button class="opt sm ${v===j?'on':''}" data-${P}lv="${l.id}" data-o="${j}" style="--dot:${leanCol(o[1])}">${esc(o[0])}<small>${Math.round(natSup(o))}%${o[5]>=3?' · energizing':''}</small></button>`).join('')}</div></div>`}
const lvHTML=l=>lvCtl(l,lvVal(D,l));
const supCls=v=>v>=55?'good':v<45?'bad':'';
function issueHTML(is){const core=D.core.includes(is.id),sg=sigOf(D,is.id),dg=D.dodge[is.id],o=optOf(D,is.id),open=D.open===is.id,v=Math.round(natSup(o));
 return`<div class="issue acc ${open?'open':''} ${dg?'dodged':''}" id="iss-${is.id}">
 <button class="acch" data-open="${is.id}" aria-expanded="${open}"><span class="accn"><b>${is.n}${core?' <i class="corei" title="Core issue">★</i>':''}${sg?' <i class="sigi" title="Signature proposal">✎</i>':''}</b><small class="accs">${dg?'No position':esc(o[0])}</small></span>
 <span class="pill ${dg?'':supCls(v)}" data-iq="${is.id}">${dg?'—':v+'%'}</span><span class="chev" aria-hidden="true">›</span></button>
 ${open?`<div class="accb ${D.justOpen===is.id?'anim':''}"><div class="acct"><small class="mute">${is.w>=1.2?'Top-tier issue':is.w>=.8?'Major issue':'Secondary issue'} for voters${sg?` · signature proposal: “${esc(sg.t)}”`:''}</small>
  <span class="row" style="gap:6px"><button class="star ${dg?'on':''}" data-dodge="${is.id}" aria-pressed="${!!dg}" title="Duck the issue: safe in ads, evasive in debates">${dg?'Ducking it':'Duck it'}</button><button class="star ${core?'on':''}" data-core="${is.id}" aria-pressed="${core}" title="Core issues get extra weight with voters from day one" ${!core&&D.core.length>=COREMAX?'disabled':''}>${core?'★ Core issue':'☆ Make core'}</button></span></div>
  ${dg?`<p class="mute" style="margin:6px 0 0">You won't take a position. It costs nothing in ads, but moderators will press you in debates.</p>`:is.lv.map(lvHTML).join('')}</div>`:''}</div>`}
let LASTAX=null;
function compassSVG(id,big,g=D){const W=big?300:200,p=big?26:16,sc=v=>p+(v+1)/2*(W-2*p),y=v=>W-sc(v);const ax=axesOf(g),st=(big&&LASTAX)||ax;
 const dot=(a,c,l,r,cls='')=>`<g><circle class="${cls}" cx="${sc(a.e)}" cy="${y(a.s)}" r="${r}" fill="${c}" stroke="var(--panel,#fff)" stroke-width="2"/>${big?`<text class="${cls}" x="${sc(a.e)}" y="${y(a.s)-r-4}" text-anchor="middle" fill="${c}" style="font-size:11px;font-weight:700">${l}</text>`:''}</g>`;
 return`<svg id="${id}" viewBox="0 0 ${W} ${W}" class="compass ${big?'big':''}" role="img" aria-label="Political compass: economic left to right, social progressive to traditional">
 <rect x="${p}" y="${p}" width="${W-2*p}" height="${W-2*p}" rx="8" class="cbg"/>
 <rect x="${p}" y="${p}" width="${(W-2*p)/2}" height="${(W-2*p)/2}" class="cq q1"/><rect x="${W/2}" y="${p}" width="${(W-2*p)/2}" height="${(W-2*p)/2}" class="cq q2"/>
 <rect x="${p}" y="${W/2}" width="${(W-2*p)/2}" height="${(W-2*p)/2}" class="cq q3"/><rect x="${W/2}" y="${W/2}" width="${(W-2*p)/2}" height="${(W-2*p)/2}" class="cq q4"/>
 <line x1="${W/2}" y1="${p}" x2="${W/2}" y2="${W-p}" class="cax"/><line x1="${p}" y1="${W/2}" x2="${W-p}" y2="${W/2}" class="cax"/>
 ${big?`<text x="${W/2}" y="${p-8}" text-anchor="middle" class="ct">Traditional</text><text x="${W/2}" y="${W-p+16}" text-anchor="middle" class="ct">Progressive</text><text x="${p-6}" y="${W/2}" text-anchor="middle" class="ct" transform="rotate(-90 ${p-8} ${W/2})">Economic left</text><text x="${W-p+8}" y="${W/2}" text-anchor="middle" class="ct" transform="rotate(90 ${W-p+10} ${W/2})">Economic right</text>`:''}
 ${dot(PARTY.D,'var(--dem)','Democrats',big?7:5)}${dot(PARTY.R,'var(--rep)','Republicans',big?7:5)}${dot(st,'var(--me)','You',big?9:6,'you')}
 ${big?`<circle class="tgt" cx="${sc(D.tgt.e)}" cy="${y(D.tgt.s)}" r="4" fill="none" stroke="var(--ink)" stroke-dasharray="2 2"/><rect x="${p}" y="${p}" width="${W-2*p}" height="${W-2*p}" fill="transparent" class="chit" data-compass="1"/>`:''}</svg>`}
function moveYou(){const svg=$('#cmp');if(!svg)return;const ax=axesOf(D),W=300,p=26,sc=v=>p+(v+1)/2*(W-2*p);
 const c=svg.querySelector('circle.you'),t=svg.querySelector('text.you');if(c){c.setAttribute('cx',sc(ax.e));c.setAttribute('cy',W-sc(ax.s))}if(t){t.setAttribute('x',sc(ax.e));t.setAttribute('y',W-sc(ax.s)-13)}
 const tg=svg.querySelector('.tgt');if(tg){tg.setAttribute('cx',sc(D.tgt.e));tg.setAttribute('cy',W-sc(D.tgt.s))}LASTAX=ax}
const natPos=v=>clamp((v+1)/2,0,1)*100;
function natBar(ax){return`<div class="natm"><i class="d" style="left:${natPos(PARTY.D.n)}%">D</i><i class="r" style="left:${natPos(PARTY.R.n)}%">R</i><i class="me" data-natme style="left:${clamp(natPos(ax.n),3,97)}%">You</i></div>`}
function platformHTML(){const tab=D.ptab||'econ',ax=axesOf(D),nm=ideoName(ax);
 return`<h3 style="font-size:30px;margin-bottom:6px">Build your ideology</h3><p class="mute" style="margin-top:0">Click the compass to build a platform from that point, then open any issue below to fine-tune it. There's no single winning platform: every ideology has its own voters and its own best states, and during the campaign you can win people over to your views.</p>
 <div class="ideo"><div>${compassSVG('cmp',true)}</div><div class="ideor">
  <label class="f"><span>Start from a tradition</span><span class="row" style="gap:6px;flex-wrap:nowrap"><select id="fPreset" style="flex:1"><option value="">Choose one…</option>${PRESETS.map((pr,k)=>`<option value="${k}">${pr.n}</option>`).join('')}</select><button class="btn" data-preset="rnd" title="Random ideology">Surprise me</button></span></label>
  <div class="f"><span class="flab">Nationalism</span><div class="natw"><input type="range" class="rng" id="fNat" min="-1" max="1" step=".05" value="${D.tgt.n}" aria-label="Nationalism when building from the compass">${natBar(ax)}</div><div class="lvf"><span>Globalist</span><span>Nationalist</span></div></div>
  <label class="f"><span>Name your ideology</span><input type="text" id="fIdeo" maxlength="40" value="${esc(D.party.ideo||'')}" placeholder="${esc(nm)}"></label>
  <p class="mute" style="margin:-4px 0 0;font-size:13px">Your policies read as <b data-ideo>${esc(nm)}</b>.</p>
  <details class="pinfo"><summary>Where the parties really stand</summary><p><b style="color:var(--rep)">Republicans</b> are right on social issues and strongly nationalist, but govern closer to the center on economics than their rhetoric suggests: tariffs, protecting Social Security and Medicare, farm bailouts and deficit spending.</p><p><b style="color:var(--dem)">Democrats</b> are center-left to left on most issues, though more moderate on economics in office than in their platform.</p><p>Both parties make promises they don't keep. Keep one and you win over that party's frustrated voters.</p></details>
 </div></div>
 <div class="mtabs ptabs" role="tablist">${CATS.map(([c,n])=>`<button role="tab" data-ptab="${c}" class="${c===tab?'on':''}">${n}<small>${c==='sig'?`${D.sigs.length}/${SIGMAX}`:ISSUES.filter(is=>is.cat===c).length}</small></button>`).join('')}</div>
 <p class="mute" style="margin:8px 0 4px;font-size:13px">${tab==='sig'?'Up to three bills you campaign on, in your own words.':`Click an issue to open it. ★ marks a core issue (${D.core.length}/${COREMAX}); the percentage is national support for your overall stance.`}</p>
 ${tab==='sig'?`<div class="sigs">${D.sigs.map(sigHTML).join('')}${D.sigs.length<SIGMAX?`<button class="btn me" data-sigadd="1">+ Add a signature proposal</button>`:''}</div>`:`<div class="accs-list">${ISSUES.filter(is=>is.cat===tab).map(issueHTML).join('')}</div>`}`}
function sigHTML(x,k){const is=IM[x.i],base=D.dodge[x.i]?NOPOS:optRaw(D,x.i),eff=optOf(D,x.i);
 return`<div class="sigc"><div class="row" style="gap:8px;align-items:end">
  <label class="f" style="flex:2 1 260px;margin:0"><span>Proposal name</span><input type="text" data-sigt="${k}" maxlength="60" value="${esc(x.t)}" placeholder="e.g. The ${esc(abbrOf(D.party))} ${esc(is.n.split(' ')[0])} Act"></label>
  <label class="f" style="flex:1 1 180px;margin:0"><span>Issue</span><select data-sigi="${k}">${ISSUES.map(o=>`<option value="${o.id}" ${o.id===x.i?'selected':''} ${o.id!==x.i&&D.sigs.some(y=>y.i===o.id)?'disabled':''}>${o.n}</option>`).join('')}</select></label>
  <button class="btn" data-sigdel="${k}" aria-label="Remove proposal">Remove</button></div>
  <p class="mute" style="margin:8px 0 6px;font-size:14px">Builds on your policies: <b>${esc(base[0])}</b>${D.dodge[x.i]?' <span class="warn">(you are ducking this issue; take a position first)</span>':''}</p>
  <div class="opts">${Object.entries(FLAV).map(([f,v])=>`<button class="opt ${x.f===f?'on':''}" data-sigf="${k}" data-f="${f}" style="--dot:var(--me)">${v.n}<small>${v.d}</small></button>`).join('')}</div>
  <p style="margin:8px 0 0;font-size:14px">Result: <b>${Math.round(natSup(eff))}%</b> national support (was ${Math.round(natSup(base))}%), donor appeal ${eff[5]>0?'+':''}${eff[5].toFixed(1)}. Voters hear about this issue more from day one.</p></div>`}
function sideIdeo(){const ax=axesOf(D),dD=dist(ax,PARTY.D),dR=dist(ax,PARTY.R),gp=gapsOf(D);
 return`<div class="sidecmp">${compassSVG('cmps',false)}<div><b>${esc(D.party.ideo||ideoName(ax))}</b><small class="mute" style="display:block">Economic ${ax.e<0?'left':'right'} ${Math.abs(ax.e*100).toFixed(0)} · social ${ax.s<0?'progressive':'traditional'} ${Math.abs(ax.s*100).toFixed(0)} · ${ax.n<0?'globalist':'nationalist'} ${Math.abs(ax.n*100).toFixed(0)}</small>
 ${Math.min(dD,dR)<.28?`<p class="mute" style="margin:6px 0 0;font-size:13px">Close to the ${dD<dR?'Democrats':'Republicans'}: you'll mostly split their voters, which can hand close states to the ${dD<dR?'Republicans':'Democrats'}.</p>`:''}</div></div>
 ${gp.length?`<div class="gaps"><b>Broken promises you'd keep (${gp.length})</b><div class="gchips">${gp.map(x=>`<span class="gchip ${x.p==='R'?'r':x.p==='D'?'d':'b'}" title="${esc(x.t)}">${x.n}</span>`).join('')}</div><small class="mute">Each wins over frustrated ${gp.some(x=>x.p==='R')&&gp.some(x=>x.p==='D')?'Democratic and Republican':gp.some(x=>x.p==='R')?'Republican':'Democratic'} voters. Hover for details.</small></div>`:''}`}
function renderSide(){
 const vp=D.vpOpts[D.vpSel],g=draftG(),ps=platStats(D);
 const cs=ENT.filter(e=>!e.dist).map(e=>({e,c:consid(e,g,true)}));const V=sum(cs.map(o=>o.e.votes));const ceil=sum(cs.map(o=>o.c*o.e.votes))/V;
 const best=[...cs].sort((a,b)=>b.c-a.c).slice(0,5),worst=[...cs].sort((a,b)=>a.c-b.c).slice(0,3);
 let fw=0,fs=0;for(const o of cs){const pl=poolOf(o.e,g);fw+=pl.p*o.e.votes;fs+=pl.fr*pl.p*o.e.votes}const fR=fw?fs/fw:.5,base=coalBase(g);
 $('#sside').innerHTML=`<div class="poster">${icon(D.party.icon)}<div class="pn">${esc(D.party.name||'Your party')}</div><div class="tk">${D.start==='found'?`Founded by ${esc(D.cand.name)} · ${esc(SM[D.cand.home].name)}, 2027`:`${esc(D.cand.name)} for President · ${esc(D.vpName.trim()||vp.name)} for Vice President`}</div><div class="sl">${esc(D.party.slogan)}</div><div class="pdna">${archOf(D).n}${D.dna.arch==='cause'?`: ${IM[dnaCause(D)].n}`:D.dna.arch==='region'?`: ${REG[dnaRegion(D)]}`:''} · ${styleOf(D).n} · Goal: ${goalOf(D).n}${D.dna.comm.length?`<br>For ${D.dna.comm.map(c=>CM[c].n.toLowerCase()).join(', ')}`:''}</div>${planksOf(D).length?`<ul class="psigs">${planksOf(D).map(x=>`<li>${esc(x.t)}</li>`).join('')}</ul>`:''}${D.sigs.filter(x=>x.t.trim()).length?`<ul class="psigs">${D.sigs.filter(x=>x.t.trim()).map(x=>`<li>${esc(x.t)}</li>`).join('')}</ul>`:''}</div>
${D.step<3?`<p class="mute" style="font-size:13px;margin:10px 2px">You'll build your ideology and platform in step 4. Your coalition and the map of where it plays show up here then.</p>`:`
  <div class="panel">${sideIdeo()}</div>
  <div class="panel"><b>Your coalition</b><small style="display:block;margin-bottom:4px">Share of each voter group you could win once they know you. Hover a group for details.</small>${coalHTML(g,6)}<p style="margin:8px 0 0;font-size:14px">${base.length?`Your natural base: <b>${base.join('</b> and <b>')}</b>.`:'No voter group is close to you yet.'} You don't need every issue to poll well. You need enough voters who share your views, and you can win more over during the campaign.</p><p style="margin:8px 0 0;font-size:14px">${pathText(g)}</p></div>
  <div class="panel"><b>Where your platform plays</b><small style="display:block">Share of voters who could back you once they know you, before any campaigning.</small><div id="pmap"></div>
   <div class="kpis" style="margin-top:8px"><div><b>${pct(ceil,0)}</b><span>National ceiling</span></div><div><b>${pct(ps.E,0)}</b><span>Base enthusiasm</span></div><div><b>${ps.Dn>0?'+':''}${ps.Dn.toFixed(1)}</b><span>Big-donor appeal</span></div><div><b>${ps.S.toFixed(0)}%</b><span>Avg. stance support</span></div></div>
   <p style="margin:10px 0 0;font-size:14px">You'd pull about <b>${pct(fR,0)}</b> of your voters from Republicans and <b>${pct(1-fR,0)}</b> from Democrats.</p>
   <p style="margin:6px 0 0;font-size:14px">Strongest: ${best.map(o=>`${o.e.st.ab} ${pct(o.c,0)}`).join(', ')}. Weakest: ${worst.map(o=>`${o.e.st.ab} ${pct(o.c,0)}`).join(', ')}.</p></div>`}`;
 if(!$('#pmap'))return;$('#pmap').innerHTML=mapSVG('pm');const svg=$('#pm');
 paint(svg,ab=>{const c=consid(EM[ab],g,true),k=clamp((c-.08)/.32,.06,1)*100;return[mixc('var(--me)',k),k>60&&darkMe()]});
 bindMap(svg,()=>{})}
function setupClick(e){
 if(e.target.dataset&&e.target.dataset.compass){const r=e.target.getBoundingClientRect();const x=clamp((e.clientX-r.left)/r.width*2-1,-1,1),y=clamp(1-(e.clientY-r.top)/r.height*2,-1,1);
  D.tgt={e:+x.toFixed(2),s:+y.toFixed(2),n:D.tgt.n};fillFrom(D,D.tgt);renderSetup();toast('Platform rebuilt: '+ideoName(axesOf(D)));return}
 const b=e.target.closest('button');if(!b)return;const ds=b.dataset;
 if(ds.step!=null){if(D.start==='found'&&+ds.step===2)return;D.step=+ds.step;renderSetup();scrollTo(0,0)}
 else if(ds.start){D.start=ds.start;renderSetup()}
 else if(ds.col!=null){D.party.color=+ds.col;renderSetup()}
 else if(ds.icon){D.party.icon=ds.icon;renderSetup()}
 else if(ds.bg){D.cand.bg=ds.bg;renderSetup()}
 else if(ds.vp!=null){D.vpSel=+ds.vp;D.vpName='';renderSetup()}
 else if(ds.lv){D.plat[ds.lv]=+ds.o;bump();$$(`.opt[data-lv="${ds.lv}"]`).forEach(o=>o.classList.toggle('on',o===b));refreshIss(LV[ds.lv].is)}
 else if(ds.dodge){if(D.dodge[ds.dodge])delete D.dodge[ds.dodge];else D.dodge[ds.dodge]=1;bump();renderSetup()}
 else if(ds.ptab){D.ptab=ds.ptab;renderSetup()}
 else if(ds.open){D.open=D.open===ds.open?null:ds.open;D.justOpen=D.open;renderSetup();D.justOpen=null;const el=$('#iss-'+ds.open);if(el&&D.open)el.scrollIntoView({block:'nearest',behavior:'smooth'})}
 else if(ds.core){const k=D.core.indexOf(ds.core);if(k>=0)D.core.splice(k,1);else if(D.core.length<COREMAX)D.core.push(ds.core);renderSetup()}
 else if(ds.preset!=null){if(ds.preset==='rnd'){D.tgt={e:+rnd(-.9,.9).toFixed(2),s:+rnd(-.9,.9).toFixed(2),n:+rnd(-.8,.8).toFixed(2),bold:Math.random()<.5?1:0}}else D.tgt={...PRESETS[+ds.preset].t};fillFrom(D,D.tgt);renderSetup();toast('Platform built: '+(ds.preset==='rnd'?ideoName(axesOf(D)):PRESETS[+ds.preset].n))}
 else if(ds.sigadd){const used=new Set(D.sigs.map(x=>x.i));const is=(D.core.find(i=>!used.has(i))&&IM[D.core.find(i=>!used.has(i))])||ISSUES.find(i=>!used.has(i));D.sigs.push({t:'',i:is.id,f:'pop'});D.ptab='sig';bump();renderSetup()}
 else if(ds.sigdel!=null){D.sigs.splice(+ds.sigdel,1);bump();renderSetup()}
 else if(ds.sigf!=null){D.sigs[+ds.sigf].f=ds.f;bump();renderSetup()}
 else if(ds.arch){D.dna.arch=ds.arch;bump();renderSetup()}
 else if(ds.style){D.dna.style=ds.style;bump();renderSetup()}
 else if(ds.goal){D.dna.goal=ds.goal;renderSetup()}
 else if(ds.punish){D.dna.punish=ds.punish;renderSetup()}
 else if(ds.comm){const c=D.dna.comm,k=c.indexOf(ds.comm);if(k>=0)c.splice(k,1);else if(c.length<COMMAX)c.push(ds.comm);bump();renderSetup()}
 else if(ds.pkadd){const ax=axesOf(D),near=[...BLOCS].sort((a,b)=>dist(ax,a)-dist(ax,b));D.dna.planks.push({t:'',fans:[near[0].id],foe:'',lv:'bold'});bump();renderSetup();const ins=$$('[data-pkt]');if(ins.length)ins[ins.length-1].focus()}
 else if(ds.pkdel!=null){D.dna.planks.splice(+ds.pkdel,1);bump();renderSetup()}
 else if(ds.diff){D.diff=ds.diff;renderSetup()}
 else if(ds.bteam){D.assist={ballot:!(!D.assist||D.assist.ballot)};renderSetup()}
 else if(ds.opp){D.opp=ds.opp;renderSetup()}
 else if(b.id==='fReroll'){D.vpOpts=genVPs(D.cand.home);D.vpSel=0;D.vpName='';renderSetup()}
 else if(b.id==='fLaunch')launch()}
let natT=0,sideT=0;
function refreshIss(id){const o=optOf(D,id),q=$(`[data-iq="${id}"]`),dg=D.dodge[id];if(q){const v=Math.round(natSup(o));q.textContent=dg?'—':v+'%';q.className='pill '+(dg?'':supCls(v));q.classList.remove('pulse');void q.offsetWidth;q.classList.add('pulse')}
 const sm=$(`#iss-${id} .accs`);if(sm)sm.textContent=dg?'No position':o[0];
 const nm=$('[data-ideo]');if(nm)nm.textContent=ideoName(axesOf(D));const nb=$('[data-natme]');if(nb)nb.style.left=clamp(natPos(axesOf(D).n),3,97)+'%';
 moveYou();cancelAnimationFrame(sideT);sideT=requestAnimationFrame(renderSide)}
function setupInput(e){const t=e.target;
 if(t.id==='fName'){D.party.name=t.value;const a=$('#fAbbr');if(a)a.placeholder=abbrOf({name:t.value})}
 else if(t.id==='fAbbr')D.party.abbr=t.value.replace(/[^A-Za-z0-9]/g,'');
 else if(t.id==='fSlogan')D.party.slogan=t.value;
 else if(t.id==='fCand')D.cand.name=t.value;
 else if(t.id==='fVP')D.vpName=t.value;
 else if(t.id==='fHome'){D.cand.home=t.value}
 else if(t.dataset.sigt!=null){D.sigs[+t.dataset.sigt].t=t.value;bump()}
 else if(t.dataset.sigi!=null){D.sigs[+t.dataset.sigi].i=t.value;bump();renderSetup();return}
 else if(t.dataset.lvs){const l=LV[t.dataset.lvs],v=+t.value;D.plat[l.id]=v;bump();const s=stopAt(l,v);$(`[data-lvo="${l.id}"]`).textContent=fmtV(l,v);$(`[data-lvq="${l.id}"]`).textContent=Math.round(natSup(['',...s]))+'% support';t.style.setProperty('--dot',leanCol(s[0]));refreshIss(l.is);return}
 else if(t.id==='fIdeo'){D.party.ideo=t.value}
 else if(t.id==='dCause'){D.dna.cause=t.value;bump();renderSetup();return}
 else if(t.id==='dRegion'){D.dna.region=t.value;bump();renderSetup();return}
 else if(t.dataset.pkt!=null){D.dna.planks[+t.dataset.pkt].t=t.value;bump()}
 else if(t.dataset.pkf!=null){const p=D.dna.planks[+t.dataset.pkf],j=+t.dataset.j;if(t.value)p.fans[j]=t.value;else p.fans.splice(j,1);p.fans=[...new Set(p.fans.filter(Boolean))];bump();renderSetup();return}
 else if(t.dataset.pko!=null){D.dna.planks[+t.dataset.pko].foe=t.value;bump()}
 else if(t.dataset.pkl!=null){D.dna.planks[+t.dataset.pkl].lv=t.value;bump()}
 else if(t.id==='fPreset'){if(t.value==='')return;const k=+t.value;D.tgt={...PRESETS[k].t};fillFrom(D,D.tgt);renderSetup();toast('Platform built: '+PRESETS[k].n);return}
 else if(t.id==='fNat'){D.tgt.n=+t.value;clearTimeout(natT);natT=setTimeout(()=>{fillFrom(D,D.tgt);renderSetup();toast('Platform rebuilt: '+ideoName(axesOf(D)))},350);return}
 renderSide()}
function launch(){if(D.start==='found'){foundParty();showHQ();foundOpening(()=>renderHQ());return}
 newGame();show('game');renderGame();
 ask({k:`${fd(tStart(0))}, ${CY()}`,title:'Launch day',body:`${esc(G.cand.name)} is about to announce. How do you introduce the ${esc(G.party.name)} to America?`,choices:[
  {t:`Hometown rally in ${SM[G.cand.home].name}`,h:'Lock down your base at home',fx:g=>{const x=g.st[g.cand.home];x.lc+=.15*(1-x.lc);x.pers+=.03;g.eth+=.05;return`Twelve thousand people pack the rally. ${SM[g.cand.home].name} is buzzing.`}},
  {t:'Prime-time national TV address ($3M)',h:'Reach the whole country',fx:g=>{g.money-=3;g.N+=.06*(1-g.N);return'Eighteen million viewers tune in. Your name recognition jumps.'}},
  {t:'Online launch and livestream',h:'Build the volunteer army',fx:g=>{g.vol+=2000;g.money+=.8;return'2,000 volunteers and $800K in small donations on day one.'}}]},()=>{computePolls(G);G.hist[0]={t:G.poll,d:G.pollD,r:G.pollR};save();renderGame()})}

