/* ===== Results ===== */
function contingent(){
 const r=G.res,top=['t','d','r'];const votes={t:0,d:0,r:0};const log=[];
 const H=G.house||HOUSE;
 for(const s of STATES){if(s.ab==='DC')continue;const res=r.ent[s.ab],del=H[s.ab]||'T';let v=del==='T'?null:del==='P'?'t':del.toLowerCase();
  if(res.win==='t'){const m=res.t-Math.max(res.d,res.r);if(Math.random()<(m>.1?.75:.5)){v='t';log.push(s.ab)}}
  if(v)votes[v]++}
 const w=top.find(k=>votes[k]>=26)||null;return{votes,w,log}}
/* Who won: 270 electoral votes, or the House if no one has them. Records the result in the world once. */
function finalOutcome(g=G){const r=g.res,ev=r.ev;let cg=g.cg;if(!cg&&ev.t<270&&ev.d<270&&ev.r<270){cg=g.cg=contingent()}
 const nm={t:g.cand.name,d:g.opp.D.name,r:g.opp.R.name};
 const winner=ev.t>=270?'t':ev.d>=270?'d':ev.r>=270?'r':(cg&&cg.w)||'r';
 if(!g.recorded){g.recorded=1;Hooks.emit('election:decided',g,{winner,winnerName:nm[winner],goalMet:goalOf(g).chk(g,r,winner)[0]})}
 return{cg,nm,winner}}
function showResults(){
 clearInterval(nightT);G.phase='done';const r=G.res,ev=r.ev,pv=r.pv;
 const {cg,nm,winner}=finalOutcome(G);save();
 const stW=STATES.filter(s=>r.ent[s.ab].win==='t'),distW=DISTS.filter(d=>r.ent[d[0]].win==='t');
 const spoilEV=sum(ENT.filter(e=>{const x=r.ent[e.id];if(x.win==='t')return false;return Math.abs(x.d-x.r)<x.t}).map(e=>e.ev));
 const ACH=[['pres','President-elect','Win the White House',winner==='t'],['king','Kingmaker','Deny both parties 270 electoral votes',ev.d<270&&ev.r<270],['state','Wallace mark','Win a state, which no third party has done since 1968',stW.length>0||distW.length>0],['ten','Map breaker','Win 10 or more states',stW.length>=10],['tr','Bull Moose','Top Theodore Roosevelt\'s 27.4%, the best third-party vote ever',pv.t>.274],['perot','Perot beater','Top Ross Perot\'s 18.9% from 1992',pv.t>.189],['five','The 5% club',`5% or more qualifies your party for federal funding in ${CY()+4}`,pv.t>=.05],['debate','On the stage','Qualify for a presidential debate',G.debated.length>0],['ballot','Fifty-state party','Get on the ballot in all 50 states and DC',onBallot(G)===51],['spoil','Spoiler','Your vote exceeded the winning margin in states worth 50+ electoral votes',spoilEV>=50]];
 const hist=[...HISTORY.map(h=>({n:`${h[0]} (${h[1]})`,v:h[2],ev:h[3]})),{n:`${G.cand.name} (${CY()})`,v:pv.t,ev:ev.t,you:1}].sort((a,b)=>b.v-a.v);
 const rank=hist.findIndex(h=>h.you)+1;
 let head,sub;
 if(winner==='t'&&ev.t>=270){head=`${esc(G.cand.name)} is president-elect`;sub=`The ${esc(G.party.name)} has done what no third party ever has. ${ev.t} electoral votes and ${pct(pv.t)} of the popular vote.`}
 else if(cg){head=cg.w==='t'?`The House makes ${esc(G.cand.name)} president`:cg.w?`The House picks ${esc(nm[cg.w])}`:'The House deadlocks';
  sub=`No candidate reached 270, so under the 12th Amendment each state's House delegation cast one vote. ${esc(nm.t)}: ${cg.votes.t}, ${esc(nm.d)}: ${cg.votes.d}, ${esc(nm.r)}: ${cg.votes.r}. Twenty-six are needed.${cg.log.length?` Delegations from ${cg.log.join(', ')} broke ranks to follow their voters.`:''}${!cg.w?' With no winner by Inauguration Day, the Senate-chosen vice president acts as president.':''}`}
 else{head=`${esc(nm[winner])} wins the presidency`;sub=`You finished with ${pct(pv.t)} of the popular vote and ${ev.t} electoral vote${ev.t===1?'':'s'}, ${rank<=3?'one of the strongest third-party showings in American history':rank<=6?'a historic third-party showing':pv.t>=.05?'a respectable run for a brand-new party':pv.t>=.02?'short of the 5% that earns federal funding next time':'a long way from a breakthrough'}.`}
 const rows=[...ENT].sort((a,b)=>r.ent[b.id].t-r.ent[a.id].t);
 $('#rbody').innerHTML=`<div class="res-top"><p class="kick">${longDate(SEASON.eday)}, ${CY()} · Final results</p><h1>${head}</h1><p class="lede">${sub}</p>
  ${(()=>{const go=goalOf(G),[ok,tx]=go.chk(G,r,winner);return`<div class="goalr ${ok?'ok':'no'}"><span>${ok?'Goal achieved':'Goal missed'}</span><b>${go.n}</b> ${tx}</div>`})()}
  <div class="big3" style="max-width:760px"><div><span>${esc(nm.d)} (D)</span><b style="color:var(--dem)" data-count="${ev.d}">${ev.d}</b><span>${pct(pv.d)} of the vote</span></div><div style="border:3px solid var(--me)"><span>${esc(nm.t)} (${esc(G.party.abbr)})</span><b data-count="${ev.t}">${ev.t}</b><span>${pct(pv.t)} of the vote</span></div><div><span>${esc(nm.r)} (R)</span><b style="color:var(--rep)" data-count="${ev.r}">${ev.r}</b><span>${pct(pv.r)} of the vote</span></div></div>
  <p class="mute">${comma(r.V*1e6*pv.t)} votes for the ${esc(G.party.name)} · ${stW.length} state${stW.length===1?'':'s'} won${distW.length?` plus ${distW.map(d=>EM[d[0]].short).join(', ')}`:''}${stW.length?`: ${stW.map(s=>s.name).join(', ')}`:''}.</p>${builtHTML()}</div>
  <div class="rgrid"><div><div id="rmap"></div><div class="dchips" id="rdchips"></div>
   <h3 style="margin-top:16px">State by state</h3><small>Sorted by your share of the vote</small><div class="scroll" style="max-height:560px;overflow-y:auto;border-top:1px solid var(--line);margin-top:6px"><table class="stack"><thead><tr><th>State</th><th class="n">EV</th><th class="n">You</th><th class="n">Dem</th><th class="n">Rep</th><th>Winner</th></tr></thead><tbody>${rows.map(e=>{const x=r.ent[e.id];return`<tr><td>${esc(e.name)}</td><td class="n">${e.ev}</td><td class="n" style="font-weight:${x.win==='t'?700:400}">${pct(x.t)}</td><td class="n">${pct(x.d)}</td><td class="n">${pct(x.r)}</td><td>${x.win==='t'?esc(G.party.abbr):x.win==='d'?'Dem':'Rep'}</td></tr>`}).join('')}</tbody></table></div></div>
  <div><h3>Achievements</h3><div class="ach" style="margin-top:8px">${ACH.map(a=>`<div class="${a[3]?'got':'no'}"><b>${a[3]?'<i class="tick" aria-label="Earned">✓</i>':''}${a[1]}</b>${a[2]}</div>`).join('')}</div>
   <h3 style="margin-top:20px">Best third-party runs in history</h3><small>Share of the national popular vote; electoral votes in brackets</small>
   <div style="margin-top:6px">${hist.map(h=>`<div class="hrow ${h.you?'you':''}"><span>${esc(h.n)}</span><i><s style="width:${h.v/.45*100}%"></s></i><b class="nw">${pct(h.v)} [${h.ev}]</b></div>`).join('')}</div>
   <div class="row" style="margin-top:20px"><button class="btn" id="rNew">Found a new party</button><button class="btn" id="rNight">Replay election night</button></div></div></div>`;
 show('results');scrollTo(0,0);countUp($('#rbody .big3'));
 $('#rmap').innerHTML=mapSVG('rm');const col={t:'var(--me)',d:'var(--dem)',r:'var(--rep)'};
 paint($('#rm'),ab=>{const w=r.ent[ab].win;return[mixc(col[w],100),w!=='t'||darkMe()]});bindMap($('#rm'),()=>{});
 $('#rdchips').innerHTML=`<small>Split electoral votes:</small>`+DISTS.map(([id])=>{const w=r.ent[id].win;return`<span class="dchip" style="background:${mixc(col[w],100)};color:${w!=='t'||darkMe()?'#fff':'var(--ink)'}">${EM[id].short}</span>`}).join('');
 $('#rNew').onclick=()=>{clearSave();G=null;W=null;D=newDraft();show('setup');renderSetup()};
 $('#rNight').onclick=()=>{G.phase='night';startNight()};
 $('#rHQ').onclick=()=>hqReturn(G)}
/* What the campaign leaves the party with, and the way into party headquarters. */
function builtHTML(){const w=W,rec=w&&[...w.history].reverse().find(h=>h.pv&&!h.down&&!h.auto);if(!rec)return'';const P=w.parties.P,lines=Object.keys(P.ballot).length;
 return`<div class="rbuilt"><h3>What you built</h3><ul class="rep" style="margin:0">
  <li>${pct(rec.pv.t)} of the national vote${rec.won.length?` and ${rec.won.length} electoral prize${rec.won.length>1?'s':''} won`:''}.</li>
  <li>${P.org.fedFunding?`Over 5%: your next presidential nominee qualifies for federal funding.`:`Under 5%: no federal funding next time.`}</li>
  <li>${lines?`A ballot line kept in ${lines} state${lines>1?'s':''} (at least 5% there), so no petitions needed next time.`:'No ballot lines kept: you will petition again everywhere.'}</li></ul>
  <p style="margin:10px 0">The campaign is over, but the party isn't. Run it month by month: build state chapters, recruit candidates and get ready for the next elections.</p>
  <button class="btn me big" id="rHQ">${w.hq?'Back to party headquarters':`Run the party into ${rec.year+1}`}</button></div>`}

