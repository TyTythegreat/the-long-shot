/* ===== Elections tab (the plan) and election night ===== */
const leanTxt=m=>Math.abs(m)<.5?'Even':m>0?`D+${m.toFixed(0)}`:`R+${(-m).toFixed(0)}`;
const lastDown=(w=W)=>{for(let i=w.history.length-1;i>=0;i--){const x=w.history[i];if(x.down&&x.hq)return x}return null};
const RK={senate:'Senate',governor:'Governor',house:'House'};
const KIND_NAME={midterm:'Midterm elections',offyear:'Off-year elections',presidential:'Presidential-year elections'};
const raceLabel=r=>r.kind==='house'?`House · ${r.seats} seat${r.seats>1?'s':''}`:RK[r.kind]+(r.special?' (special)':'');
function holderTxt(r,w,p){const o=w.offices[r.office];
 if(r.kind==='house'){const s=o.split;return s?`Delegation ${s.D} D · ${s.R} R${s.P?` · ${s.P} yours`:''}`:''}
 const h=o.holder;if(!h)return'Open seat';
 if(p&&p.open[r.office])return`Open seat: ${h.name} (${h.party}) ${h.termLimited?'is term-limited':h.status==='pending appointment'?'(appointment pending)':'is retiring'}`;
 return`${h.status==='appointed'?'Appointed incumbent':'Incumbent'} ${h.name} (${h.party})`}
const shCls=(t,lead)=>lead>=0?'good':lead>-.05?'':'bad';

function hqDeskElections(){const w=W,h=w.hq,p=planFor(w),ld=lastDown(w),pp=presPlanFor(w);let out='';
 if(pp)out+=presHTML(pp,w);
 if(p)out+=planHTML(p,w);
 else{const ne=nextElection(w);out+=`<h3>Next election</h3><p class="mute" style="font-size:14px">${ne?`November ${ne.y}: ${esc(raceTally(ne.rs))}. Planning opens in January ${ne.y}; filing closes at the end of June.`:'Nothing scheduled.'} Build chapters and a bench of candidates so you're ready.</p>`}
 if(ld&&!(p&&p.y===ld.year))out+=`<div class="lastel"><div><small>Last election · November ${ld.year}</small><b>${esc(nightHeadline(ld))}</b></div><button class="btn sm" data-night="${ld.year}">See results</button></div>`;
 return out+hqCalPower()+eraCard(w)}

function planHTML(p,w){const h=w.hq,o=orgOf(w),rs=planRaces(p,w),fc=forecastFor(p.y,w),cost=planCost(p,w),left=FILING_MONTH-h.m;
 const est=rs.map(r=>({r,e:estRace(r,w,p),on:!!p.races[r.id]})).sort((a,b)=>(b.on-a.on)||((b.e.house?b.e.t-.1+b.e.seats*.02:b.e.lead)-(a.e.house?a.e.t-.1+a.e.seats*.02:a.e.lead)));
 const list=p.locked?est.filter(x=>x.on):h.showAll?est:est.slice(0,Math.max(15,est.filter(x=>x.on).length));
 const n=est.filter(x=>x.on).length,over=!p.locked&&cost.total>o.treasury+1e-9;
 const reach=sum(est.filter(x=>x.on).map(x=>x.e.house?x.e.seats:x.e.fuse?0:x.e.lead>=0?1:0));
 return`<h3>Election plan · November ${p.y}</h3>
  <p class="mute" style="font-size:14px;margin:2px 0 8px">${KIND_NAME[electionKind(p.y)]}. National mood: <b>${leanTxt(fc.mood)}</b>. ${p.locked?`Filed and locked. Election Day is ${ELECTION_MONTH-h.m<=0?'this month':`in ${ELECTION_MONTH-h.m} month${ELECTION_MONTH-h.m>1?'s':''}`}.`:`Filing closes at the end of June ${p.y}${left>0?` (${left+1} months left)`:' (this month)'}; then the plan locks and the money is spent.`}</p>
  <div class="slots plsum"><span>Races <b>${n}</b></span><span>Seats in reach <b>${reach}</b></span><span>Budget <b>${money(cost.budget)}</b></span><span>Petitions <b>${money(cost.pet)}</b></span><span class="${over?'bad':''}">Total <b>${money(cost.total)}</b>${p.locked?'':` of ${money(o.treasury)}`}</span></div>
  ${p.locked?`<p style="font-size:14px">Message: <b>${esc(MSG[p.msg].n)}</b></p>`:`
  <h4>National message</h4><div class="msgs">${MESSAGES.map(m=>`<button class="msg ${p.msg===m.id?'on':''}" data-msg="${m.id}"><b>${m.n}</b><small>${m.d}</small></button>`).join('')}</div>
  <h4 style="margin-top:12px">Election budget <b id="plBv">${money(p.budget)}</b></h4>
  <input type="range" id="plB" min="0" max="${Math.max(0,Math.floor(o.treasury*10)/10)}" step="0.1" value="${Math.min(p.budget,Math.max(0,o.treasury))}" aria-label="Election budget">
  <p class="mute" style="font-size:13px;margin:2px 0 0">Split across your races by priority; bigger states need more to make a difference. Petitions are extra, for states where you don't have a ballot line.</p>
  <div class="row" style="gap:8px;margin:12px 0 4px"><button class="btn me" id="plAuto">Suggest a plan</button><button class="btn" id="plClear" ${n?'':'disabled'}>Clear</button></div>`}
  ${allianceHTML(p,w)}
  <h4 style="margin-top:12px">${p.locked?'Your races':'Races on the ballot'}</h4>
  <div class="praces">${list.map(x=>raceRow(x,p,w,fc)).join('')||'<p class="mute">You filed no candidates.</p>'}</div>
  ${!p.locked&&est.length>list.length?`<button class="btn sm" id="plAll">Show all ${est.length} races</button>`:!p.locked&&h.showAll&&est.length>15?`<button class="btn sm" id="plAll">Show fewer</button>`:''}`}

function raceRow({r,e,on},p,w,fc){const bench=w.parties.P.bench.filter(c=>c.st===r.st&&c.aim!=='president'),en=p.races[r.id],line=hasLine(r.st,p.y,w),side=pactSide(p,r.id),fz=on&&en.fuse;
 const res=side==='theirs'?`<b class="mute">—</b><small>You stand down</small>`:fz?`<b>${pct(e.t,0)}</b><small>your line · ${PNAME[fz]} ${e.ally>=0?'leads':'trails'} by ${Math.round(Math.abs(e.ally)*100)}</small>`:e.house?`<b class="${e.seats?'good':e.t>.28?'':'bad'}">${e.seats} seat${e.seats===1?'':'s'}</b><small>best district ${pct(e.t,0)}</small>`
  :`<b class="${shCls(e.t,e.lead)}">${pct(e.t,0)}</b><small>${e.lead>=0?'Leading':`${Math.round(-e.lead*100)} pts behind`}</small>`;
 const ctl=on&&!p.locked?`<div class="rctl"><select data-pp="${r.id}" aria-label="Priority">${Object.entries(PRI).map(([k,v])=>`<option value="${k}" ${+(en.pri||2)===+k?'selected':''}>${v.n} priority</option>`).join('')}</select>
  ${canFuse(r)&&side!=='mine'?`<select data-pfuse="${r.id}" aria-label="Fusion"><option value="">Run your own candidate</option>${['D','R'].map(k=>`<option value="${k}" ${fz===k?'selected':''}>Cross-endorse the ${PNAME[k]} (fusion)</option>`).join('')}</select>`:''}
  ${fz?'':incP(r,w)?`<small>${esc(incP(r,w).name)} runs again · quality ${incP(r,w).q||5}</small>`:`<select data-pcand="${r.id}" aria-label="Candidate"><option value="">${r.kind==='house'?'Local candidates (quality 3)':'A local volunteer (quality 2)'}</option>${bench.map(c=>`<option value="${c.id}" ${en.cid===c.id?'selected':''}>${esc(c.name)} · quality ${c.q}${c.aim!==r.kind?' (−1, recruited for '+AIMS[c.aim]+')':''}</option>`).join('')}</select>`}</div>`
  :fz?`<div class="rctl"><small>Cross-endorsing the ${PNAME[fz]} candidate on your line</small></div>`:on&&en.cid?`<div class="rctl"><small>${esc((benchById(en.cid,w)||{}).name||'')} · ${PRI[en.pri||2].n} priority</small></div>`:'';
 return`<div class="prace ${on?'on':''}">${p.locked?'':`<input type="checkbox" data-pc="${r.id}" ${on?'checked':''} ${side?'disabled':''} aria-label="Contest ${SM[r.st].name} ${raceLabel(r)}">`}
  <div class="rn"><b>${SM[r.st].name} · ${raceLabel(r)}${side==='mine'?` <span class="dtag">${RNAME[p.pact.with]} stand down</span>`:side==='theirs'?' <span class="dtag">Pact: you stand down</span>':fz?' <span class="dtag">Fusion</span>':''}</b><small>${esc(holderTxt(r,w,p))} · Lean ${leanTxt(fc.lean[r.st]||0)}${line||side==='theirs'?'':` · Petition ${money(petitionCost(r.st))}`}</small></div>
  <div class="rs">${res}</div>${ctl}</div>`}

function allianceHTML(p,w){if(!planRaces(p,w).some(r=>r.kind!=='house'))return'';const pa=p.pact;
 if(pa)return`<h4 style="margin-top:12px">Alliances</h4><div class="ally"><b>Stand-down pact with the ${RNAME[pa.with]}</b><small>They stand down for you in ${esc(pa.mine.map(raceName).join(', '))}.${pa.theirs.length?` You stand down for them in ${esc(pa.theirs.map(raceName).join(', '))}.`:''} Where they stand down, most of their voters back your candidate.</small></div>`;
 if(p.locked)return'';const fz=planRaces(p,w).some(canFuse);
 return`<h4 style="margin-top:12px">Alliances</h4><p class="mute" style="font-size:13px;margin:2px 0 6px">Ask a major party to stand down where it can't win and you can; in return you stand down where it's in a close race. One try per party each election.${fz?' In New York and Connecticut you can also cross-endorse a major-party candidate on your own line (fusion voting): pick it in the race below. Your line keeps its ballot spot at 2%.':''}</p>
  <div class="row" style="gap:8px;flex-wrap:wrap">${['D','R'].map(pt=>`<button class="btn sm" data-pact="${pt}" ${p.pactTried&&p.pactTried[pt]?'disabled':''}>Propose a pact with the ${RNAME[pt]} · ${Math.round(pactOdds(w,pt)*100)}% chance</button>`).join('')}</div>`}
function openPact(pt){const w=W,p=planFor(w);if(!p||p.locked||p.pact)return;const s=pactSides(w,pt,p);
 if(!s.mine.length){toast(`No statewide race where the ${RNAME[pt]} would stand down for you`);return}
 ask({k:'Alliances',ic:'speech',title:`Propose a pact with the ${RNAME[pt]}?`,
  body:`You'd ask them to stand down in <b>${esc(s.mine.map(raceName).join(', '))}</b>${s.theirs.length?`, and you'd stand down for them in <b>${esc(s.theirs.map(raceName).join(', '))}</b>`:''}. Chance they agree: about ${Math.round(pactOdds(w,pt)*100)}%. If they refuse, word gets out.`,choices:[
  {t:'Make the offer',h:'One try this election',fx:()=>{const r=proposePact(w,pt);save();return r.ok?`Deal. ${PNAME[pt]} candidates withdraw in ${s.mine.length} race${s.mine.length>1?'s':''}.`:`The ${RNAME[pt]} say no.`}},
  {t:'Not now',fx:()=>'No offer made.'}]},()=>renderHQ())}

function hqCalPower(){const w=W,h=w.hq,rows=[];
 for(let y=h.y;y<h.y+4;y++){const rs=racesFor(y);if(!rs.length||(y===h.y&&h.m>ELECTION_MONTH))continue;
  const sp=rs.filter(r=>r.special),gov=rs.filter(r=>r.kind==='governor').map(r=>r.st);
  rows.push(`<li><span><b>November ${y}</b> · ${esc(KIND_NAME[electionKind(y)])}<br><small>${esc(raceTally(rs))}${gov.length&&gov.length<12?` · Governor: ${gov.join(', ')}`:''}${sp.length?` · Specials: ${sp.map(r=>r.st+' Senate').join(', ')}`:''}</small></span></li>`)}
 const c=powerCount(w),ln=k=>`${c[k].D} D · ${c[k].R} R${c[k].P?` · <span class="me-t">${c[k].P} yours</span>`:''}`,pr=w.offices.pres.holder;
 return`<h3 style="margin-top:14px">Election calendar</h3><ul class="qlist">${rows.join('')}</ul>
  <h3 style="margin-top:14px">Who holds power</h3><ul class="qlist">
  <li><span>Senate</span><b>${ln('senate')}</b></li><li><span>House</span><b>${ln('house')}</b></li><li><span>Governors</span><b>${ln('governor')}</b></li>
  <li><span>President</span><b>${esc(pr?pr.name+' ('+pr.party+')':'—')}</b></li></ul>`}

/* ===== Plan controls ===== */
function planClick(b){if(presClick(b))return true;const p=planFor();const ds=b.dataset;
 if(ds.night){const rec=W.history.find(x=>x.down&&x.hq&&x.year===+ds.night);if(rec)openNight(rec,()=>{});return true}
 if(!p)return false;
 if(ds.pact){openPact(ds.pact);return true}
 if(ds.msg){if(p.locked)return true;p.msg=ds.msg;p.touched=true;renderHQ();return true}
 if(b.id==='plAuto'){autoPlan();renderHQ();toast(Object.keys(p.races).length?'Suggested plan ready: adjust it as you like':'No race is close enough to be worth it yet. Build chapters and name recognition first.');return true}
 if(b.id==='plClear'){p.races={};p.touched=true;renderHQ();return true}
 if(b.id==='plAll'){W.hq.showAll=!W.hq.showAll;renderHQ();return true}
 return false}
function planChange(e){if(presChange(e))return;const t=e.target,ds=t.dataset,p=planFor();if(!p||p.locked)return;
 if(ds.pc){setContest(ds.pc,t.checked);renderHQ();return}
 if(ds.pp){p.races[ds.pp].pri=+t.value;p.touched=true;renderHQ();return}
 if(ds.pfuse){const en=p.races[ds.pfuse];if(en){if(t.value){en.fuse=t.value;en.cid=null}else delete en.fuse;p.touched=true}renderHQ();return}
 if(ds.pcand){setCand(ds.pcand,t.value);renderHQ();return}
 if(t.id==='plB'){p.budget=+t.value;p.touched=true;renderHQ()}}
function planInput(e){if(presInput(e))return;if(e.target.id==='plB'){const v=$('#plBv');if(v)v.textContent=money(+e.target.value)}}

/* ===== Election night ===== */
function nightHeadline(rec){const w=rec.won,parts=[],pc=rec.pres&&rec.pres.campaign?rec.pres:null;
 if(pc&&pc.win==='P')return`${pc.cand} wins the White House`;
 if(w.senate)parts.push(`${w.senate} Senate seat${w.senate>1?'s':''}`);if(w.governor)parts.push(`${w.governor} governorship${w.governor>1?'s':''}`);if(w.house)parts.push(`${w.house} House seat${w.house>1?'s':''}`);
 if(w.ally)parts.push(`${w.ally} cross-endorsed win${w.ally>1?'s':''}`);
 if(pc&&!parts.length)return pc.ev.P?`${pc.cand} carries ${pc.ev.P} electoral vote${pc.ev.P===1?'':'s'}`:`${pc.cand} takes ${pct(pc.pv)} nationally`;
 return parts.length?`You won ${parts.join(', ')}`:rec.ours.length?'No wins tonight':'Your party sat this one out'}
function nightVote(rec){let V=0,t=0;for(const x of rec.ours){const v=SM[x.st].votes;V+=v;t+=x.t*v}return V?t/V:0}
function openNight(rec,next){if(AUTO){next();return}
 const a=rec.after,b=rec.before,d=(k,p)=>{const x=a[k][p]-b[k][p];return x?` <small class="${x>0?'good':'bad'}">(${x>0?'+':'−'}${Math.abs(x)})</small>`:''};
 const rk=x=>x.win==='P'||x.seats>0?2:x.fuse?1:0,ours=[...rec.ours].sort((x,y)=>(rk(y)-rk(x))||(y.t-x.t));
 const best={};for(const x of rec.ours){best[x.st]=Math.max(best[x.st]||0,x.best||x.t);if(x.win==='P'||x.seats)best[x.st+'w']=1}
 const row=x=>x.k==='house'?`<li><span>${x.seats?'✓':'·'} ${SM[x.st].name} House${x.c?` · ${esc(x.c)}`:''}<br><small class="mute">${x.seats} of ${x.of} seat${x.of>1?'s':''} · average ${pct(x.t)}${x.close?` · ${x.close} lost by under 4 pts`:''}</small></span><b class="${x.seats?'good':''}">${x.seats?'Won '+x.seats:'—'}</b></li>`
  :x.fuse?`<li><span>${x.win===x.fuse?'✓':'·'} ${SM[x.st].name} ${RK[x.k]} · ${esc(x.c||'')} (${x.fuse}, also on your line)<br><small class="mute">Your line ${pct(x.t)} · D ${pct(x.d)} · R ${pct(x.r)}${x.decisive?' · your line was the margin':''}</small></span><b class="${x.win===x.fuse?'good':''}">${x.win===x.fuse?'Ally won':'Ally lost'}</b></li>`
  :`<li><span>${x.win==='P'?'✓':'·'} ${SM[x.st].name} ${RK[x.k]}${x.special?' (special)':''} · ${esc(x.c||'')}<br><small class="mute">You ${pct(x.t)} · D ${pct(x.d)} · R ${pct(x.r)}${x.runoff?' · went to a runoff':''}</small></span><b class="${x.win==='P'?'good':''}">${x.win==='P'?'Won':'Lost'}</b></li>`;
 openModal(`<p class="kick">Election night · November ${rec.year}</p><h2 id="mtitle">${esc(nightHeadline(rec))}</h2>
  <div class="big3">${rec.pres&&rec.pres.campaign&&!rec.ours.length?`<div><span>Your presidential vote</span><b>${pct(rec.pres.pv)}</b><span>${rec.pres.ev.P} electoral vote${rec.pres.ev.P===1?'':'s'}</span></div>`:`<div><span>Your vote where you ran</span><b>${rec.ours.length?pct(nightVote(rec)):'—'}</b><span>${rec.ours.length} race${rec.ours.length===1?'':'s'}</span></div>`}
  <div><span>Senate</span><b>${a.senate.D}–${a.senate.R}${a.senate.P?`–${a.senate.P}`:''}</b><span>D–R${a.senate.P?'–yours':''}${d('senate','D')}</span></div>
  <div><span>House</span><b>${a.house.D}–${a.house.R}${a.house.P?`–${a.house.P}`:''}</b><span>D–R${a.house.P?'–yours':''}${d('house','D')}</span></div></div>
  ${rec.ours.length?`<div class="elmap">${mapSVG('elm')}</div><p class="mute" style="font-size:13px;margin:0">Darker: your best share in the state. Full color: you won there.</p>`:''}
  ${rec.pres?rec.pres.campaign?`<p style="margin:10px 0"><b>President:</b> ${esc(rec.pres.name)}${rec.pres.win==='P'?' of your party':` (${rec.pres.win})`} wins with ${rec.pres.ev[rec.pres.win]} electoral votes. ${esc(rec.pres.cand)} took ${pct(rec.pres.pv)} and ${rec.pres.ev.P} electoral vote${rec.pres.ev.P===1?'':'s'}. The full results are in the Elections tab.</p>`
   :`<p style="margin:10px 0"><b>President:</b> ${esc(rec.pres.name)} (${rec.pres.win}) wins, ${rec.pres.ev[rec.pres.win]} electoral votes. Your party had no nominee.</p>`:''}
  ${ours.length?`<h4>Your races</h4><ul class="qlist">${ours.slice(0,12).map(row).join('')}</ul>${ours.length>12?`<p class="mute" style="font-size:13px">…and ${ours.length-12} more.</p>`:''}`:''}
  <h4>Governors</h4><p style="margin:0 0 6px">${a.governor.D} D · ${a.governor.R} R${a.governor.P?` · ${a.governor.P} yours`:''}${d('governor','R')?` (Republicans${d('governor','R')})`:''}</p>
  ${rec.flips.length?`<h4>Seats that changed hands</h4><p class="mute" style="font-size:13px;margin:0">${rec.flips.slice(0,10).map(f=>`${f.st} ${RK[f.k]}: ${f.from} → ${f.to==='P'?'yours':f.to}`).join(' · ')}</p>`:''}
  <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn me big" id="nContinue">Continue</button></div>`);
 if(rec.ours.length)paint($('#elm'),ab=>{const k=clamp((best[ab]||0)/.5,0,1)*85;return best[ab+'w']?[mixc('var(--me)',100),darkMe()]:[k?mixc('var(--me)',k):'var(--land)',k>60&&darkMe()]});
 $('#nContinue').onclick=()=>{closeModal();renderHQ();next()}}
