/* ===== Presidential race in the Elections tab (roadmap R3) ===== */
const prCampaign=(pp)=>G&&G.cycle&&G.cycle.year===pp.y&&pp.launched?G:null;
function presHTML(pp,w){const h=w.hq,o=orgOf(w),g=prCampaign(pp);
 const head=`<h3>Presidential race · ${pp.y}</h3>`;
 if(pp.sit)return`<div class="pres">${head}<p class="mute" style="font-size:14px">Your party is sitting this one out. Democrats and Republicans will decide it between them.</p>${!pp.launched&&h.m<=PRES_DEADLINE?'<button class="btn sm" id="prUnsit">Field a candidate after all</button>':''}</div>`;
 if(pp.done||pp.back){const rec=presRecord(w,pp.y);if(!rec)return'';const ev=rec.ev,won=rec.winner==='P';
  return`<div class="pres">${head}<p style="font-size:15px;margin:4px 0"><b>${esc(won?rec.cand:rec.opp[rec.winner])}</b> won the presidency.</p>
   <div class="slots"><span>${esc(rec.cand)} <b>${pct(rec.pv.t)}</b> · ${ev.t} EV</span><span>D <b>${pct(rec.pv.d)}</b> · ${ev.d} EV</span><span>R <b>${pct(rec.pv.r)}</b> · ${ev.r} EV</span></div>
   ${g&&g.res?'<button class="btn sm" id="prRes">See the full results</button>':''}</div>`}
 if(pp.launched&&pp.mode==='direct')return`<div class="pres">${head}<p style="font-size:14px">You're running ${esc(g?g.cand.name:'the')} campaign yourself.</p><button class="btn me" id="prGo">Back to the campaign</button></div>`;
 if(pp.launched&&g){const q=qualifies(),t=Math.min(g.turn,TURNS-1);
  return`<div class="pres">${head}<p class="mute" style="font-size:14px;margin:2px 0 8px">${esc(g.cand.name)} and ${esc(g.vp.name)} · the party is running the campaign${g.turn?` · turn ${g.turn} of ${TURNS}`:' · it starts in March'}</p>
   <div class="prpoll">${[['You',g.poll,'var(--me)'],[g.opp.D.name,g.pollD,'var(--dem)'],[g.opp.R.name,g.pollR,'var(--rep)']].map(([n,v,c])=>`<div class="pb" style="--c:${c}"><span>${esc(n)}</span><i><s style="width:${(v||0)*100}%"></s></i><b>${pct(v||0)}</b></div>`).join('')}</div>
   <div class="slots"><span>On the ballot <b>${onBallot(g)}/51</b> · <b>${ballotEV(g)} EV</b> on or still possible</span><span>Campaign funds <b>${money(g.money)}</b></span><span>Debates <b>${g.debated.length?`on stage ${g.debated.length}×`:q.ok?'qualifying':'not qualifying'}</b></span></div>
   ${presStrategyHTML(pp,w)}
   <div class="row" style="gap:8px;margin-top:12px"><button class="btn me" id="prTake">Take over the campaign</button></div></div>`}
 const opts=presOptions(w),n=nomineeOf(pp,w),fed=fedFunds(w),lines=STATES.filter(s=>hasLine(s.ab,pp.y,w)).length,left=PRES_DEADLINE-h.m;
 if(!opts.length)return`<div class="pres">${head}<p class="mute">You have no one to nominate. Recruit candidates from the State tab.</p></div>`;
 return`<div class="pres">${head}<p class="mute" style="font-size:14px;margin:2px 0 8px">The campaign runs from March to November. Choose your ticket and strategy ${left>0?`by the end of February (${left+1} months left)`:'this month'}, then let the party run it or run it yourself.</p>
  <h4>Nominee</h4><select id="prN" aria-label="Nominee">${opts.map(x=>`<option value="${x.id}" ${pp.nom===x.id?'selected':''}>${esc(x.name)} · ${esc(x.role)} · quality ${x.q}</option>`).join('')}</select>
  ${n?`<p class="mute" style="font-size:13px;margin:4px 0 0">Charisma ${n.cha} · Experience ${n.exp} · Media ${n.med} · Fundraising ${n.fund} · Known by ${pct(n.N,0)} of voters</p>`:''}
  <h4 style="margin-top:12px">Running mate</h4><div class="msgs">${pp.vpOpts.map((v,i)=>`<button class="msg ${pp.vp===i?'on':''}" data-pvp="${i}"><b>${esc(v.name)}</b><small>${esc(v.title)}. ${esc(v.d)}</small></button>`).join('')}</div>
  ${presStrategyHTML(pp,w)}
  <h4 style="margin-top:12px">Campaign budget <b id="prBv">${money(pp.budget)}</b></h4>
  <input type="range" id="prB" min="0" max="${Math.max(0,Math.floor(o.treasury*10)/10)}" step="0.1" value="${Math.min(pp.budget,Math.max(0,o.treasury))}" aria-label="Campaign budget">
  <p class="mute" style="font-size:13px;margin:2px 0 0">Moves from the party treasury to the campaign. ${fed?`Plus <b>${money(fed)}</b> in federal funding.`:'No federal funding: the party won under 5% last time.'} The party already holds ballot lines in ${lines} state${lines===1?'':'s'}.${(()=>{const q=petQualified(w,pp.y);return q.length?` Banked petitions already qualify it in ${q.length} more (${sum(q.map(s=>fullEV(s.ab)))} electoral votes).`:''})()}</p>
  <div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button class="btn me" id="prParty">Let the party run it</button><button class="btn" id="prDirect">Run the campaign yourself</button><button class="btn" id="prSit">Sit it out</button></div></div>`}

function presStrategyHTML(pp,w){const lp=lastPres(w),o=orgOf(w),sh=ab=>lp?lp.share[ab]||0:(o.chapters[ab]||0)/400;
 const pool=[...new Set([...pp.targets,...STATES.filter(s=>s.ab!=='DC').sort((a,b)=>sh(b.ab)*(1+b.ev/25)-sh(a.ab)*(1+a.ev/25)).slice(0,16).map(s=>s.ab)])];
 const pf=w.parties.P.platform,iss=ISSUES.filter(is=>!(pf.dodge&&pf.dodge[is.id])).sort((a,b)=>natSup(optOf(pf,b.id))-natSup(optOf(pf,a.id))).slice(0,8);
 const pk=planksOf({dna:w.parties.P.dna});
 return`<h4 style="margin-top:12px">Target states <small class="mute">${pp.targets.length} of 6</small> <button class="btn sm" id="prSug" style="margin-left:6px">Suggest</button></h4>
  <div class="tchips">${pool.map(ab=>`<button class="tchip ${pp.targets.includes(ab)?'on':''}" data-ptg="${ab}" title="${SM[ab].name}">${ab}${lp?`<small>${pct(sh(ab),0)}</small>`:''}</button>`).join('')}</div>
  <h4 style="margin-top:12px">Message</h4><select id="prI" aria-label="Campaign message"><option value="hot" ${pp.issue==='hot'?'selected':''}>Whatever is in the news each week</option>
   ${iss.map(is=>`<option value="${is.id}" ${pp.issue===is.id?'selected':''}>${esc(is.n)} · ${Math.round(natSup(optOf(pf,is.id)))}% back you</option>`).join('')}
   ${pk.map((p,i)=>`<option value="pk:${i}" ${pp.issue==='pk:'+i?'selected':''}>Your policy: ${esc(p.t)}</option>`).join('')}</select>
  <h4 style="margin-top:12px">Debate approach</h4><div class="msgs">${DEB_APPROACH.map(d=>`<button class="msg ${pp.deb===d.id?'on':''}" data-pdb="${d.id}"><b>${d.n}</b><small>${d.d}</small></button>`).join('')}</div>`}

/* ===== Controls ===== */
function presClick(b){const w=W,pp=presPlanFor(w);if(!pp)return false;const ds=b.dataset;
 if(b.id==='prRes'){showResults();return true}
 if(b.id==='prGo'){gmapBuilt=false;w.stage='campaign';show('game');renderGame();return true}
 if(b.id==='prTake'){goDirect(w);toast('You\'re running the campaign now');return true}
 if(b.id==='prUnsit'){pp.sit=false;renderHQ();return true}
 if(pp.done||pp.back)return false;
 if(ds.ptg){const i=pp.targets.indexOf(ds.ptg);if(i>=0)pp.targets.splice(i,1);else if(pp.targets.length<6)pp.targets.push(ds.ptg);else toast('Up to six target states');pp.touched=true;renderHQ();return true}
 if(ds.pdb){pp.deb=ds.pdb;pp.touched=true;renderHQ();return true}
 if(b.id==='prSug'){presAuto(w);pp.touched=true;renderHQ();return true}
 if(pp.launched)return false;
 if(ds.pvp!=null){pp.vp=+ds.pvp;pp.touched=true;renderHQ();return true}
 if(b.id==='prSit'){pp.sit=true;renderHQ();hqNews('The party decides not to run a presidential candidate this year.','info',w);return true}
 if(b.id==='prParty'){pp.touched=true;const g=launchPres('party',w);if(g){toast(`${g.cand.name} is your nominee`);renderHQ()}return true}
 if(b.id==='prDirect'){pp.touched=true;launchPres('direct',w);return true}
 return false}
function presChange(e){const t=e.target,pp=presPlanFor();if(!pp||pp.done)return false;
 if(t.id==='prN'&&!pp.launched){setNominee(t.value);pp.touched=true;renderHQ();return true}
 if(t.id==='prI'){pp.issue=t.value;pp.touched=true;renderHQ();return true}
 if(t.id==='prB'&&!pp.launched){pp.budget=+t.value;pp.touched=true;renderHQ();return true}
 return false}
function presInput(e){if(e.target.id==='prB'){const v=$('#prBv');if(v)v.textContent=money(+e.target.value);return true}return false}
