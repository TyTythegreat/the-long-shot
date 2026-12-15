/* ===== The long game in the interface (roadmap R8) =====
 - eraCard: the census (projected, then actual) and how the voter groups have changed, in the Elections tab.
 - The census map mode (HQ map, 'cen').
 - The Legacy view: score, rank, timeline, comparison with real third parties, achievements, and retiring. */
const chgTxt=xs=>xs.map(x=>`${SM[x[0]].name} ${x[1]>0?'+':'−'}${Math.abs(x[1])}`).join(', ')||'none';
function eraCard(w){const h=w.hq,c=currentCensus(w);let out='<h3 style="margin-top:14px">The changing country</h3>';
 if(!c){const pr=projectedCensus(2030),ch=seatChanges(pr,SEATS20);
  out+=`<p class="mute" style="font-size:13.5px;margin:2px 0 6px">The 2030 census is projected to move these House seats and electoral votes from 2032 (Census Bureau estimates, January 2026). The real count can differ in close states.</p>
   <ul class="qlist"><li><span><b>Projected to gain</b><br><small>${chgTxt(ch.filter(x=>x[1]>0))}</small></span></li><li><span><b>Projected to lose</b><br><small>${chgTxt(ch.filter(x=>x[1]<0).reverse())}</small></span></li></ul>`}
 else{const ch=seatChanges(c,seatsBefore(w,c.y));
  out+=`<p class="mute" style="font-size:13.5px;margin:2px 0 6px">The ${c.y} census set House seats and electoral votes from ${c.y+2}, and every state drew new districts. Next count: ${c.y+10}.</p>
   <ul class="qlist"><li><span><b>Gained</b><br><small>${chgTxt(ch.filter(x=>x[1]>0))}</small></span></li><li><span><b>Lost</b><br><small>${chgTxt(ch.filter(x=>x[1]<0).reverse())}</small></span></li></ul>`}
 if(h.y>2028){const rows=BLOCS.map(b=>({b,d:b.sh-b.sh0})).filter(x=>Math.abs(x.d)>=.0005).sort((a,b)=>b.d-a.d);
  const top=[...rows.filter(x=>x.d>0).slice(0,3),...rows.filter(x=>x.d<0).slice(-3)];
  if(top.length)out+=`<p class="mute" style="font-size:13.5px;margin:10px 0 4px">Voter groups since 2028, fastest growing and shrinking. Younger and more secular voters are a growing share of the electorate.</p>
   <ul class="qlist">${top.map(x=>`<li><span>${esc(x.b.nm)}</span><span class="${x.d>0?'good-t':'bad-t'}">${(x.b.sh0*100).toFixed(1)}% → ${(x.b.sh*100).toFixed(1)}%</span></li>`).join('')}</ul>`}
 return out}

/* Map mode: seats gained and lost in the latest census. */
function censusFill(w,ab){const c=currentCensus(w);if(!c||ab==='DC')return['var(--land)',0];const d=c.seats[ab]-seatsBefore(w,c.y)[ab];
 if(!d)return['var(--land)',0];return[mixc(d>0?'var(--good)':'var(--bad)',Math.min(100,45+Math.abs(d)*14)),Math.abs(d)>=2]}

/* ===== Legacy ===== */
const achCard=L=>a=>`<div class="${L.ach[a.id]!=null?'got':''}"><b>${a.n}</b>${a.d}<small class="tier">${L.ach[a.id]!=null?`Earned ${monTxt(L.ach[a.id])} · `:''}${TIER_PTS[a.t]} points</small></div>`;
const LTILE=(k,v,s)=>`<div><small>${k}</small><b>${v}</b>${s?`<span>${s}</span>`:''}</div>`;
function legacyTimeline(w){const rows=[];
 for(const h of w.history){if(h.kind==='presidential'&&!h.down&&!h.auto&&h.pv)rows.push([h.year,`President: ${esc(h.cand||'your nominee')} wins ${pct(h.pv.t)} and ${h.ev.t} electoral vote${h.ev.t===1?'':'s'}${h.winner==='P'?' and the White House':h.house?'; the House decides':''}`,h.winner==='P']);
  else if(h.down&&h.hq){const pc=h.pres&&h.pres.campaign;if(pc&&rows.some(r=>r[0]===h.year))continue;rows.push([h.year,esc(nightHeadline(h)),h.won&&(h.won.senate||h.won.governor||h.won.house)])}}
 return rows.length?`<ul class="qlist ltime">${rows.map(r=>`<li class="${r[2]?'win':''}"><b>${r[0]}</b><span>${r[1]}</span></li>`).join('')}</ul>`:'<p class="mute">No elections yet.</p>'}
function legacyHTML(w,final){const P=w.parties.P,L=ensureLegacy(w),s=legacyScore(w),rk=legacyRank(s.total),nx=LEGACY_RANKS.find(r=>r[0]>s.total);
 const best=bestPres(w),hist=[...HISTORY.map(h=>({n:`${h[0]} (${h[1]})`,v:h[2]})),...(best?[{n:`${P.name} (best)`,v:best,you:1}]:[])].sort((a,b)=>b.v-a.v).slice(0,8);
 const got=LEGACY_ACH.filter(a=>L.ach[a.id]!=null).sort((a,b)=>L.ach[a.id]-L.ach[b.id]),left=LEGACY_ACH.filter(a=>L.ach[a.id]==null);
 const yrs=w.hq?Math.floor(w.hq.hist.length/12):0;
 return`<div class="mhead"><span class="evico">${ico('trophy')}</span><p class="kick">${final?'How history remembers you':'Legacy'}</p></div>
  <h2 id="mtitle">${final?`${esc(P.name)}: ${rk[1]}`:rk[1]}</h2>
  <p>${rk[2]} ${final?`The party ran for ${yrs} year${yrs===1?'':'s'} at headquarters${w.hq?`, from ${w.hq.y-yrs} to ${w.hq.y}`:''}.`:''}</p>
  <div class="ltiles">${LTILE('Legacy score',`<span data-count="${s.total}">${s.total}</span>`,nx?`${nx[0]-s.total} to “${nx[1]}”`:'The top rank')}${LTILE('From achievements','+'+s.ach,`${got.length} of ${LEGACY_ACH.length} earned`)}${LTILE('From time in office','+'+s.office,'Seats held, month by month')}${LTILE('From laws','+'+s.laws,`${(P.wins||[]).length} of your policies passed`)}${LTILE('From your best run','+'+s.best,best?`${pct(best)} for president`:'No presidential run yet')}</div>
  <h3 style="margin-top:16px">Timeline</h3>${legacyTimeline(w)}
  ${best?`<h3 style="margin-top:16px">Against the great third-party runs</h3><div style="margin-top:6px">${hist.map(h=>`<div class="hrow ${h.you?'you':''}"><span>${esc(h.n)}</span><i><s style="width:${Math.min(100,h.v/.5*100)}%"></s></i><b>${pct(h.v)}</b></div>`).join('')}</div>`:''}
  <h3 style="margin-top:16px">Achievements · ${got.length} of ${LEGACY_ACH.length}</h3>${got.length?`<div class="ach" style="margin-top:8px">${got.map(achCard(L)).join('')}</div>`:'<p class="mute">None yet. Your first House seat, governor or senator would be a start.</p>'}
  ${left.length?`<details class="lmore"><summary>${left.length} still to earn</summary><div class="ach" style="margin-top:8px">${left.map(achCard(L)).join('')}</div></details>`:''}
  <div class="row" style="justify-content:flex-end;gap:8px;margin-top:18px">${final?'<button class="btn" id="lgNew">Start a new party</button><button class="btn me" id="lgClose">Keep playing</button>'
   :`${w.hq?'<button class="btn" id="lgRetire">Retire and see your legacy</button>':''}<button class="btn me" id="lgClose">Close</button>`}</div>`}
function openLegacy(final){const w=W;if(!w)return;checkLegacy(w,true);openModal(legacyHTML(w,final));const mb=$('#modal .mbox');mb.classList.add('wide');mb.scrollTop=0;countUp(mb.querySelector('.ltiles'));
 $('#lgClose').onclick=()=>{closeModal();if(SCR==='hq')renderHQ()};
 const n=$('#lgNew');if(n)n.onclick=()=>{closeModal();show('title');renderTitle()};
 const r=$('#lgRetire');if(r)r.onclick=()=>{$('#mbody .row:last-child').outerHTML=`<div class="hqadv" style="margin-top:16px"><b>End your story here?</b> You'll see how history remembers the party. Your save stays, so you can keep playing afterward.
   <div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn" id="lgNo">Not yet</button><button class="btn me" id="lgYes">Retire</button></div></div>`;
  $('#lgNo').onclick=()=>openLegacy();$('#lgYes').onclick=()=>{ensureLegacy(w).retired=hqIndex(w.hq);hqNews('The party\'s founders step back. History will judge what they built.','info',w);save();openLegacy(true)}}}
