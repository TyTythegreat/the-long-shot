/* ===== Party headquarters screen ===== */
let hqMapBuilt=false;
const HQ_MODES=[['ch','Chapter strength'],['res','2028 result'],['el','Last election'],['gov','Governors']];
const hqParty=()=>W.parties.P;
function showHQ(){if(!W||!W.hq)return;catchUp(W);ensureR3(W);
 if(W.hq.nightPending&&!AUTO){const y=W.hq.nightPending,rec=W.history.find(x=>x.down&&x.hq&&x.year===y);W.hq.nightPending=0;if(rec)setTimeout(()=>openNight(rec,()=>{}),350)}setColor(hqParty().color);hqMapBuilt=false;show('hq');renderHQ();scrollTo(0,0)}
function renderHQ(){if(!W||!W.hq||SCR!=='hq')return;
 if(!hqMapBuilt){$('#hqmap').innerHTML=mapSVG('hqm');bindMap($('#hqm'),ab=>{W.hq.sel=ab;W.hq.tab='state';renderHQ()});hqMapBuilt=true}
 renderHQHud();renderHQMap();renderHQDesk();drawHQChart();
 $('#hqnews').innerHTML=W.hq.news.slice(0,40).map(n=>`<li class="${n.k}"><small>${MON[n.i%12]} ${Math.floor(n.i/12)}</small>${esc(n.x)}</li>`).join('');
 animNums($('#hq'))}
const hqPips=()=>{const u=apUsed();return`<span class="pips" aria-label="${u} of ${HQ_AP} used">${Array.from({length:HQ_AP},(_,i)=>`<i class="${i<u?'on':''}"></i>`).join('')}</span>`};
function nextElection(w=W){const h=w.hq;for(let y=h.y;y<h.y+4;y++){if(y===h.y&&h.m>10)continue;const rs=racesFor(y);if(rs.length)return{y,rs}}return null}
function renderHQHud(){const w=W,h=w.hq,o=orgOf(w),P=hqParty(),s=hqStanding(w),ne=nextElection(w);
 $('#hqhud').innerHTML=`<div class="htop"><div class="pchip"><span class="badge">${icon(P.icon)}</span><div><b>${esc(P.name)}</b><small>Party headquarters</small></div></div>
  <div class="date"><b>${hqMonthName(h)}</b><small>Month ${h.hist.length} at headquarters</small></div>
  <div class="count"><b data-cu="hqs" data-v="${s}" data-f="p0">${pct(s,0)}</b><small>national support</small></div>
  <div class="hstats"><div><small>Treasury</small><b class="${o.treasury<0?'bad':''}" data-cu="hqt" data-v="${o.treasury}" data-f="money">${money(o.treasury)}</b></div><div><small>Know your name</small><b data-cu="hqn" data-v="${o.N}" data-f="p0">${pct(o.N,0)}</b></div><div><small>Reputation</small><b>${Math.round(o.reputation)}</b></div><button class="hlegacy" id="hqLeg" title="Your party's legacy and achievements"><small>Legacy</small><b>${ico('trophy')}${legacyScore(w).total}</b></button><button class="hgear" id="hqSet" title="Settings: difficulty" aria-label="Settings">${ico('gear')}</button></div>
  <div class="nextel">${ne?`<small>Next election</small><b>Nov ${ne.y}</b><small>${esc(raceTallyShort(ne.rs))}</small>`:''}</div>
  <button class="btn me big${apUsed()>=HQ_AP?' ready':''}" id="hqEnd">End month</button></div>`;
 $('#hqend').innerHTML=`<span><b>${money(o.treasury)}</b> · HQ actions ${hqPips()}</span><button class="btn me${apUsed()>=HQ_AP?' ready':''}" id="hqEnd2">End month</button>`;
 for(const id of['#hqEnd','#hqEnd2'])$(id).onclick=()=>hqEndMonth();$('#hqLeg').onclick=()=>openLegacy();$('#hqSet').onclick=()=>openSettings()}
function lastResult(w=W){for(let i=w.history.length-1;i>=0;i--)if(w.history[i].share)return w.history[i];return null}
function renderHQMap(){const w=W,h=w.hq,o=orgOf(w),lr=lastResult(w);
 const pp=presPlanFor(w),pg=pp&&prCampaign(pp)&&pp.running?G:null,base=HQ_MODES.filter(m=>m[0]!=='res'||lr).map(m=>m[0]==='res'?['res',lr.year+' result']:m),cen=currentCensus(w),riv=w.rivals&&h.m<=ELECTION_MONTH&&RIV.some(p=>w.rivals[p].tgY===h.y&&w.rivals[p].targets.length),modes=[...base,...(pg?[['pres','Presidential polls']]:[]),...(riv?[['riv','Rival campaigns']]:[]),...(cen?[['cen',`${cen.y} census`]]:[])];
 if(h.mode==='pres'&&!pg||h.mode==='res'&&!lr||h.mode==='riv'&&!riv||h.mode==='cen'&&!cen)h.mode='ch';
 $('#hqmtabs').innerHTML=modes.map(([k,n])=>`<button data-hqmode="${k}" class="${h.mode===k?'on':''}">${n}</button>`).join('');
 paint($('#hqm'),ab=>{if(ab==='DC'&&h.mode!=='res')return['var(--land)',0];
  if(h.mode==='pres')return leadFill(pg.st[ab].poll);
  if(h.mode==='cen')return censusFill(w,ab);
  if(h.mode==='riv'){const t=targetedBy(w,ab);if(!t.length)return['var(--land)',0];const c=t.length>1?'color-mix(in srgb,var(--dem) 50%,var(--rep))':t[0]==='D'?'var(--dem)':'var(--rep)';return[countered(w,ab)?`color-mix(in srgb,${c} 40%,var(--land))`:c,!countered(w,ab)]}
  if(h.mode==='ch'){const k=o.chapters[ab];return[mixc('var(--me)',k),k>60&&darkMe()]}
  if(h.mode==='res'){const k=lr?clamp(lr.share[ab]/.45,0,1)*100:0;return[mixc('var(--me)',k),k>60&&darkMe()]}
  if(h.mode==='el'){const ld=lastDown(w),xs=ld?ld.ours.filter(x=>x.st===ab):[];if(!xs.length)return['var(--land)',0];
   if(xs.some(x=>x.win==='P'||x.seats))return[mixc('var(--me)',100),darkMe()];const k=clamp(Math.max(...xs.map(x=>x.best||x.t))/.5,0,1)*80;return[mixc('var(--me)',k),k>60&&darkMe()]}
  const g=w.offices['gov-'+ab],p=g&&g.holder&&g.holder.party;return[p==='D'?mixc('var(--dem)',85):p==='R'?mixc('var(--rep)',85):p==='P'?mixc('var(--me)',100):'var(--land)',!!p]});
 const sel=$('#hqm .selo'),cur=$(`#hqm path[data-s="${h.sel}"]`);if(sel&&cur)sel.setAttribute('d',cur.getAttribute('d'));
 $('#hqlegend').innerHTML=h.mode==='ch'?'<span><i style="background:'+mixc('var(--me)',15)+'"></i>Weak chapter</span><span><i style="background:'+mixc('var(--me)',90)+'"></i>Strong chapter</span><span>Click a state to build there or recruit candidates</span>'
  :h.mode==='pres'?`<span>Who leads each state in the ${pg.cycle.year} presidential race</span>`
  :h.mode==='riv'?'<span><i style="background:var(--dem)"></i>Democratic campaign</span><span><i style="background:var(--rep)"></i>Republican campaign</span><span>Faded: stopped. Click a state to answer.</span>'
  :h.mode==='cen'?`<span><i style="background:${mixc('var(--good)',70)}"></i>Gained House seats</span><span><i style="background:${mixc('var(--bad)',70)}"></i>Lost House seats</span><span>Darker: more seats. Takes effect for ${cen.y+2}.</span>`
  :h.mode==='res'?`<span>Your share of the vote in ${lr?lr.year:'the last election'}</span>`
  :h.mode==='el'?(()=>{const ld=lastDown(w);return ld?`<span>Your best share in November ${ld.year}</span><span><i style="background:${mixc('var(--me)',100)}"></i>Won a seat</span>`:'<span>Your party hasn\'t contested an election yet</span>'})()
  :'<span><i style="background:var(--dem)"></i>Democratic governor</span><span><i style="background:var(--rep)"></i>Republican governor</span>'}
function hqTip(ab){const s=SM[ab],o=orgOf(),lr=lastResult(),sen=Object.values(W.offices).filter(x=>x.kind==='senate'&&x.st===ab&&x.holder);
 const ld=lastDown(),xs=ld?ld.ours.filter(x=>x.st===ab):[];
 return`<b>${s.name}</b><br>Chapter strength ${Math.round(o.chapters[ab])}/100${lr?`<br>You won ${pct(lr.share[ab])} in ${lr.year}`:''}${xs.map(x=>`<br>${ld.year} ${RK[x.k]}: ${x.k==='house'?`${x.seats} of ${x.of} seats`:`${pct(x.t)}, ${x.win==='P'?'won':'lost'}`}`).join('')}${sen.length?`<br>Senators: ${sen.map(x=>x.holder.party).join(', ')}`:''}`}

function hqTile(a,extra={},sub){const A=ORG_ACTIONS.get(a),w=W,full=apUsed()+(A.ap||1)>HQ_AP;
 const n=w.hq.queue.filter(q=>q.a===a&&(!extra.s||q.s===extra.s)).length,dis=full||(a==='convention'&&!convReady(w))||(!n&&A.avail&&!A.avail(w,extra.s));
 return`<button class="tile" data-hqa="${a}" ${extra.s?`data-s2="${extra.s}"`:''} ${dis?'disabled':''}>${ico(A.ico)}<b>${A.label}</b><small>${sub||A.sub(w,extra.s)}</small>${n?`<i class="cnt">${n}</i>`:''}</button>`}
function renderHQDesk(){const w=W,h=w.hq,tabs=[['act',`This month${h.queue.length?` (${h.queue.length})`:''}`],['state','State'],['bench','People'],['cal','Elections'],['plat','Platform'],['riv','Rivals']];
 $('#hqtabs').innerHTML=tabs.map(([k,n])=>`<button data-hqtab="${k}" class="${h.tab===k?'on':''}">${n}</button>`).join('');
 const slots=`<div class="slots"><span>HQ actions ${hqPips()}</span><span>Treasury <b>${money(orgOf(w).treasury)}</b></span></div>`;
 $('#hqbody').innerHTML=reviewHTML(h)+slots+({act:hqDeskAct,state:hqDeskState,bench:hqDeskBench,cal:hqDeskElections,plat:hqDeskPlat,riv:hqDeskRivals}[h.tab]||hqDeskAct)()}
const signed=(v,f)=>`${v>0?'+':v<0?'−':'±'}${f(Math.abs(v))}`;
function reviewHTML(h){const r=h.review;if(!r)return'';const pts=Math.abs(r.ds)<.0005?0:r.ds;
 return`<details class="review"><summary><b>${esc(r.label)}</b><span class="${pts>0?'good':pts<0?'bad':''}">Support ${signed(pts,x=>(x*100).toFixed(1)+' pts')}</span><span>Members ${signed(r.dm,comma)}</span><span>Treasury ${signed(r.dt,money)}</span></summary>
  <ul class="rep">${repList(r.rep)}</ul></details>`}
/* What national support is made of, what it would mean in a presidential race today, and the next goal. */
const ST_SEG=[['name','Name recognition','var(--me)'],['ground','Chapters','#2f9e8f'],['office','Officeholders','var(--good)'],['realign','Switchers from a major party','#8f6bd6'],['base','Loyal core','var(--mute)']];
/* The race against the weaker major party: the one realistic road to the top for a new party. */
function rlLineHTML(w=W){const q=natPoll(w),rl=realignOf(w);if(q.P<.08)return'';
 const gone=RIV.filter(p=>rl[p].gone);if(gone.length)return`<p class="stnote">The ${gone.map(p=>RNAME[p]).join(' and ')} broke apart in ${rl[gone[0]].gone}. National poll: you ${pct(q.P,0)}, Democrats ${pct(q.D,0)}, Republicans ${pct(q.R,0)}.</p>`;
 const p=rl.D.e>rl.R.e?'D':rl.R.e>rl.D.e?'R':q.D<q.R?'D':'R',r=rl[p],nm=RNAME[p];
 return`<p class="stnote">National poll: you ${pct(q.P,0)}, Democrats ${pct(q.D,0)}, Republicans ${pct(q.R,0)}. ${q.P>q[p]?`You are ahead of the ${nm}: their coalition is <b>${Math.round(r.e*100)}%</b> of the way to breaking apart. Stay ahead, and beat them in November.`:`You trail the ${nm} by ${Math.max(1,Math.round((q[p]-q.P)*100))} point${Math.round((q[p]-q.P)*100)>1?'s':''}. Pass them and their own voters start to give up on them${r.e>.02?` (their coalition is already ${Math.round(r.e*100)}% of the way to breaking apart)`:''}.`}</p>`}
function strengthHTML(w=W){const sp=standingParts(w),pc=presCeiling(w),g=nextGoal(w),tot=sp.total,o=orgOf(w);
 const seg=ST_SEG.filter(([k])=>sp[k]>.0005);
 return`<div class="strength"><div class="sth"><h3>Party strength</h3><b>${pct(tot)}</b><small>national support</small></div>
  <div class="stbar">${seg.map(([k,n,c])=>`<s style="width:${sp[k]/tot*100}%;background:${c}" title="${n}: ${(sp[k]*100).toFixed(1)} points"></s>`).join('')}</div>
  <div class="stleg">${seg.map(([k,n,c])=>`<span><i style="background:${c}"></i>${n} ${(sp[k]*100).toFixed(1)}</span>`).join('')}</div>
  <p class="stnote">A presidential run today could reach about <b>${pct(pc.nat,0)}</b>, and more where your chapters are strong: ${pc.top.map(([ab,k])=>`${SM[ab].name} ${pct(k,0)}`).join(', ')}. Members ${comma(o.members)} · unity ${Math.round(o.unity)}.</p>${rlLineHTML(w)}
  ${g?`<div class="goal"><div class="gtx"><small>Next goal</small><b>${esc(g.n)}</b><span>${esc(g.d)}. Reward: ${esc(g.r)}.</span></div><div class="gbar"><s style="width:${Math.round(clamp(g.p(w),0,1)*100)}%"></s></div></div>`:''}</div>`}
/* One suggestion for what to do next, in the order a new player needs them. */
function hqAdvice(w=W){const h=w.hq,o=orgOf(w),p=h.plan&&h.plan.y===h.y&&!h.plan.done?h.plan:null,pp=presPlanFor(w);
 if(o.treasury<.5)return['Money is short. A party fundraiser costs nothing and refills the treasury.','act'];
 if(pp&&!pp.launched&&!pp.sit&&h.m<=PRES_DEADLINE)return[`Choose your ${h.y} presidential nominee in the Elections tab before the end of ${MONTHS[PRES_DEADLINE]}.`,'cal'];
 const fs=(o.factions||[]).filter(f=>f.mood<35);if(fs.length)return[`The ${FTYPES[fs[0].type].s} are unhappy with the party. See the Platform tab before they walk out.`,'plat'];
 if(h.m<=ELECTION_MONTH){const tg=STATES.filter(s=>targetedBy(w,s.ab).length&&!countered(w,s.ab));if(tg.length){const p=targetedBy(w,tg[0].ab)[0];
  return[`The ${RNAME[p]} are campaigning against you in ${tg.slice(0,3).map(s=>s.name).join(', ')}${tg.length>3?' and more':''}. A counter-campaign from the State tab stops it.`,'state',tg[0].ab]}}
 const small=hqStanding(w)<.12&&Math.max(...Object.values(o.chapters))<40;   // too small to win anything yet
 if(small)return['Your party is still small. Build chapters (click a state on the map) and run media pushes before contesting races.','state'];
 if(p&&!p.locked&&!Object.keys(p.races).length&&h.m<FILING_MONTH)return[`Filing closes at the end of ${MONTHS[FILING_MONTH]}. Pick your races in the Elections tab, or press "Suggest a plan".`,'cal'];
 if(chapterAvg(o)<15)return['Chapters are what win local races. Click a state on the map and build one there.','state'];
 if(!w.parties.P.bench.length)return['You have no candidates yet. Click a state and recruit one.','state'];
 return null}
function hqDeskAct(){const h=W.hq,adv=hqAdvice();
 return`${strengthHTML()}${adv?`<div class="hqadv"><span>${esc(adv[0])}</span>${adv[1]!=='act'?`<button class="btn sm" data-hqtab="${adv[1]}" ${adv[2]?`data-hqsel="${adv[2]}"`:''}>Go</button>`:''}</div>`:''}<h3>National actions</h3><div class="acts" style="grid-template-columns:repeat(2,minmax(0,1fr))">${hqTile('drive')}${hqTile('fund')}${hqTile('media')}${hqTile('convention')}</div>
  <p class="mute" style="font-size:13px">Build chapters and recruit candidates from the State tab: click a state on the map.</p>
  <h3 style="margin-top:14px">Scheduled this month</h3>${h.queue.length?`<ul class="qlist">${h.queue.map((q,i)=>`<li><span>${esc(ORG_ACTIONS.get(q.a).qlabel(q))}</span><span class="row" style="gap:8px;flex-wrap:nowrap"><b class="nw">${q.cost?money(q.cost):''}</b><button class="btn sm" data-hqdeq="${i}">Remove</button></span></li>`).join('')}</ul>`:'<p>Nothing scheduled yet.</p>'}
  <button class="btn me big" id="hqEnd3" style="width:100%;margin-top:10px">End month</button>`}
function hqDeskState(){const w=W,h=w.hq,o=orgOf(w),ab=h.sel,s=SM[ab],lr=lastResult(w),ch=o.chapters[ab],tgBy=h.m<=ELECTION_MONTH?targetedBy(w,ab):[];
 const offs=Object.values(w.offices).filter(x=>x.st===ab&&(x.kind==='senate'||x.kind==='governor')&&x.holder);
 const up=[];for(let y=h.y;y<h.y+4;y++)for(const r of racesFor(y))if(r.st===ab)up.push(`${y}: ${r.kind==='house'?`${r.seats} House seat${r.seats>1?'s':''}`:AIMS[r.kind]+(r.special?' (special)':'')}`);
 const bench=w.parties.P.bench.filter(c=>c.st===ab);
 return`<h3>${s.name}</h3><div class="chbar"><span>Chapter strength</span><i><s style="width:${ch}%"></s></i><b>${Math.round(ch)}/100</b></div>
  ${lr?`<p class="mute" style="margin:6px 0">You won ${pct(lr.share[ab])} here in ${lr.year}.</p>`:''}
  ${tgBy.length?`<div class="hqadv warn"><span>The ${tgBy.map(p=>RNAME[p]).join(' and ')} are campaigning against you here: your chapter erodes each month and your candidates do worse${countered(w,ab)?'. Your counter-campaign has stopped it.':'. A counter-campaign stops it.'}</span></div>`:''}
  <div class="acts" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:8px">${tgBy.length&&!countered(w,ab)?hqTile('counter',{s:ab}):''}${ab==='DC'?'':hqTile('chapter',{s:ab})}${ab==='DC'?'':hqTile('recruit',{s:ab})}${ab==='DC'||nextPresYear(h.y)-h.y>1||(nextPresYear(h.y)===h.y&&!petYear(w))?'':hqTile('petition',{s:ab})}</div>
  ${ab==='DC'?'':`<label class="f" style="margin-top:8px"><span style="font-weight:500;font-size:14px">Recruit for</span><select id="hqAim">${['house','senate','governor'].map(k=>`<option value="${k}" ${h.aim===k?'selected':''}>${AIMS[k]}</option>`).join('')}</select></label>`}
  <h4 style="margin-top:14px">Officeholders</h4>${offs.length?`<ul class="qlist">${offs.map(x=>`<li><span>${x.kind==='senate'?'Senator':'Governor'} ${esc(x.holder.name)} (${x.holder.party==='P'?'yours':x.holder.party})${x.holder.party==='P'?` · approval ${Math.round(apOf(x.holder))}%`:''}</span><small class="mute">${x.holder.next>=h.y?'up '+x.holder.next:''}${x.holder.status==='confirmed'?'':' · '+x.holder.status}</small></li>`).join('')}</ul>`:'<p class="mute">None on record.</p>'}
  <h4 style="margin-top:14px">Coming elections</h4><p class="mute" style="font-size:13px">${up.length?up.map(esc).join('<br>'):'None in the next four years.'}</p>
  <h4 style="margin-top:14px">Your candidates here</h4>${bench.length?bench.map(benchRow).join(''):'<p class="mute">None yet.</p>'}`}
const qPips=q=>`<span class="qp" aria-label="Quality ${q} of 10">${Array.from({length:10},(_,i)=>`<i class="${i<q?'on':''}"></i>`).join('')}</span>`;
const benchRow=c=>`<div class="bench"><div><b>${esc(c.name)}</b><small>${SM[c.st].name} · ${AIMS[c.aim]}</small>${qPips(c.q)}</div><button class="btn sm" data-train="${c.id}" ${c.q>=10||apUsed()+1>HQ_AP?'disabled':''}>Train</button></div>`;
const OH_ORDER={president:0,governor:1,senate:2};
const apBar=a=>`<div class="chbar ap"><span>Approval</span><i><s style="width:${a}%" class="${a>=55?'hi':a<40?'lo':''}"></s></i><b>${Math.round(a)}%</b></div>`;
function hqDeskOffice(w){const P=w.parties.P,hs=myHolders(w).sort((a,c)=>OH_ORDER[a.kind]-OH_ORDER[c.kind]),hp=houseP(w);
 const card=x=>{const h=x.holder;return`<div class="oh"><div><b>${esc(h.name)}</b><small>${officeTitle(x)}${h.next&&x.kind!=='president'?` · up in ${h.next}`:''}${h.termLimited?' · term-limited':''}${h.status&&h.status!=='confirmed'?` · ${h.status}`:''}${h.defected?` · switched from the ${RNAME[h.defected]}`:''}</small></div>${apBar(apOf(h))}</div>`};
 const hst=Object.values(w.offices).filter(x=>x.kind==='house'&&x.split&&x.split.P>0).sort((a,c)=>c.split.P-a.split.P).map(x=>`${x.st} ${x.split.P}`).join(' · ');
 if(!hs.length&&!hp)return`<h3>In office</h3><p class="mute" style="font-size:14px">Nobody yet. Win a seat from the Elections tab. Your officeholders will then face key votes, budgets and scandals, and how they handle them moves the party's reputation.</p>`;
 const k=chamber(w,'house'),ks=chamber(w,'senate'),pw=(n,c)=>`${n} <b>${c.D}–${c.R}${c.P?'–'+c.P:''}</b>${c.pivotal?' <span class="dtag">you decide the majority</span>':''}`;
 const rec=(P.record||[]).slice(0,8),wins=(P.wins||[]).length;
 return`<h3>In office</h3><p class="mute" style="font-size:13px;margin:2px 0 6px">${pw('House',k)} · ${pw('Senate',ks)}${P.partner?` · working with ${PNAME[P.partner]} leaders`:''}</p>
  ${hs.map(card).join('')}${hp?`<div class="oh"><div><b>${hp} House member${hp>1?'s':''}</b><small>${hst}</small></div>${apBar(caucusOf(w).ap)}</div>`:''}
  ${rec.length?`<h4 style="margin-top:14px">The record${wins?` <small class="mute">· ${wins} policy win${wins>1?'s':''}</small>`:''}</h4><ul class="qlist rec">${rec.map(r=>`<li><span>${esc(r.x)}</span><small class="mute nw">${MON[r.i%12]} ${Math.floor(r.i/12)}</small></li>`).join('')}</ul>`:''}`}
function hqDeskBench(){const b=[...W.parties.P.bench].sort((a,c)=>c.q-a.q);
 return`${hqDeskOffice(W)}${hqDeskAllies(W)}<h3 style="margin-top:18px">Your bench</h3><p class="mute" style="font-size:13px">People ready to run under your banner. Recruit more from the State tab; training raises quality by one point.</p>${b.length?b.map(benchRow).join(''):'<p>No candidates yet.</p>'}`}
function hqDeskPlat(){const w=W,pf=w.parties.P.platform,ax=axesOf(pf);
 return`<h3>${esc(ideoName(ax))}</h3><p class="mute" style="font-size:13px">Your platform carries into the next campaign. A policy convention lets you change up to three positions at once, without the flip-flop penalty a mid-campaign change brings.</p>
  <div class="acts" style="grid-template-columns:1fr;margin:8px 0">${hqTile('convention')}</div>
  ${hqDeskFactions(w)}
  <h3 style="margin-top:16px">Positions</h3><ul class="qlist">${ISSUES.map(is=>{const d=pf.dodge&&pf.dodge[is.id],v=d?null:Math.round(natSup(optOf(pf,is.id)));return`<li><span>${is.n}<br><small class="mute">${d?'No position':esc(optOf(pf,is.id)[0])}</small></span><b class="${v==null?'':supCls(v)}">${v==null?'—':v+'%'}</b></li>`}).join('')}</ul>`}

const moodBar=m=>`<div class="chbar ap"><span>Mood</span><i><s style="width:${Math.round(m)}%" class="${m>=60?'hi':m<35?'lo':''}"></s></i><b>${Math.round(m)}</b></div>`;
function hqDeskFactions(w){const o=orgOf(w),fs=ensureFactions(w),sp=w.parties.P.splinter,i=hqIndex(w.hq),full=apUsed()+1>HQ_AP;
 const card=f=>{const T=FTYPES[f.type],d=f.dem||facDemand(f,w),lab=d?demLabel(d,w):null;
  return`<div class="fac"><div class="fh"><div><b>${T.n}</b><small>${f.size}% of members · led by ${esc(f.leader)}</small></div>${moodBar(f.mood)}</div>
   <small class="mute">${T.d}</small>
   ${d?`<div class="fd"><span>${f.dem&&f.dem.due?`Promised by ${MON[f.dem.due%12]} ${Math.floor(f.dem.due/12)}`:'Wants next'}: <b>${esc((ISSUES.find(i=>i.id===d.is)||{n:''}).n)}: ${esc(lab)}</b> <small class="mute nw">${Math.round(natSup(demOpt(d,w)))}% support</small></span><button class="btn sm" data-fgrant="${f.id}" ${full?'disabled':''}>Adopt · 1 action</button></div>`:'<small class="good">Happy with the platform</small>'}</div>`};
 return`<h3 style="margin-top:16px">Factions <small class="mute">· unity ${Math.round(o.unity)}/100</small></h3>
  <p class="mute" style="font-size:13px;margin:2px 0 8px">Each wing's mood pulls party unity up or down. Moving the platform toward one wing moves it away from the others. A wing that sours for long enough walks out and splits your vote.</p>
  ${sp&&i<sp.until?`<p class="splinter">The <b>${esc(sp.n)}</b>, led by ${esc(sp.leader)}, is splitting your vote: about ${pct(splinterHit(w),0)} of your support for now, fading by ${MON[sp.until%12]} ${Math.floor(sp.until/12)}.</p>`:''}
  ${fs.map(card).join('')}<div class="acts" style="grid-template-columns:1fr;margin:8px 0">${hqTile('summit')}</div>`}
function hqDeskAllies(w){const xs=Object.values(w.offices).filter(x=>(x.kind==='senate'||x.kind==='governor')&&x.holder&&((x.holder.party==='I'&&x.holder.caucus==='P')||(x.holder.ally==='P'&&x.holder.party!=='P'))),fv=w.parties.P.favor||{};
 if(!xs.length&&!fv.D&&!fv.R)return'';
 return`<h3 style="margin-top:18px">Allies</h3>${xs.length?`<ul class="qlist">${xs.map(x=>`<li><span>${esc(x.holder.name)}<br><small class="mute">${officeTitle(x)}</small></span><b>${x.holder.party==='I'?'Independent, caucuses with you':`${x.holder.party}, elected on your line too`}</b></li>`).join('')}</ul>`:''}
  ${fv.D||fv.R?`<p class="mute" style="font-size:13px">Goodwill from fusion wins: Democrats ${fv.D||0} · Republicans ${fv.R||0}. It makes deals and pacts with that party easier.</p>`:''}`}
function hqClick(e){const b=e.target.closest('button');if(!b||b.disabled||!W||!W.hq)return;const h=W.hq,ds=b.dataset;
 if(ds.hqtab){h.tab=ds.hqtab;if(ds.hqsel)h.sel=ds.hqsel;renderHQ();return}
 if(ds.hqmode){h.mode=ds.hqmode;renderHQ();return}
 if(ds.hqdeq!=null){hqDequeue(+ds.hqdeq);return}
 if(ds.train){hqEnqueue({a:'train',cid:ds.train});return}
 if(ds.fgrant){if(concede(ds.fgrant)){renderHQ();toast('New position adopted')}else toast('No HQ actions left this month');return}
 if(b.id==='hqEnd3'){hqEndMonth();return}
 if(planClick(b))return;
 if(ds.hqa==='convention'){openConvention();return}
 if(ds.hqa){const q={a:ds.hqa};if(ds.s2)q.s=ds.s2;if(ds.hqa==='recruit')q.aim=h.aim||'house';hqEnqueue(q)}}

/* Small line chart of national support by month. */
function drawHQChart(){const box=$('#hqchart');if(!box)return;const Wd=box.clientWidth,H=box.clientHeight;if(!Wd||!H)return;
 const hist=W.hq.hist,m={l:36,r:16,t:12,b:24},iw=Wd-m.l-m.r,ih=H-m.t-m.b,ymax=Math.max(.3,Math.ceil(Math.max(...hist.map(x=>x.s))*10)/10);
 const n=Math.max(12,hist.length-1),xs=i=>m.l+iw*i/n,ys=v=>m.t+ih*(1-v/ymax);
 let g='';for(let v=0;v<=ymax+1e-9;v+=.1)g+=`<line x1="${m.l}" x2="${Wd-m.r}" y1="${ys(v)}" y2="${ys(v)}" stroke="var(--line)"/><text x="${m.l-6}" y="${ys(v)+4}" text-anchor="end">${Math.round(v*100)}%</text>`;
 for(let i=0;i<hist.length;i+=Math.max(1,Math.ceil(hist.length/8))){const k=hist[i].i;g+=`<text x="${xs(i)}" y="${H-6}" text-anchor="middle">${MON[k%12]} ${String(Math.floor(k/12)).slice(2)}</text>`}
 const pts=hist.map((x,i)=>`${xs(i)},${ys(x.s)}`).join(' ');
 box.innerHTML=`<svg viewBox="0 0 ${Wd} ${H}" role="img" aria-label="National support by month">${g}<polyline points="${pts}" fill="none" stroke="var(--me)" stroke-width="3"/>${hist.length?`<circle cx="${xs(hist.length-1)}" cy="${ys(hist[hist.length-1].s)}" r="5" fill="var(--me)"/>`:''}</svg>`}

/* ===== Policy convention ===== */
function openConvention(){const w=W,pf=w.parties.P.platform;
 if(!convReady(w)){toast('The party held a convention in the last 12 months');return}
 if(apUsed()+2>HQ_AP){toast('A convention needs 2 HQ actions this month');return}
 if(orgOf(w).treasury<1){toast('The party can\'t afford a convention');return}
 const changes=[];let cur=null,T={},duck=false;
 const opts=()=>ISSUES.filter(is=>!changes.some(c=>c.id===is.id)).map(is=>`<option value="${is.id}">${is.n}</option>`).join('');
 const draw=()=>{$('#cvBody').innerHTML=cur?`<div id="cvL">${IM[cur].lv.map(l=>lvCtl(l,T[l.id],'c')).join('')}</div>
   <label class="row" style="gap:8px;margin-top:10px;font-size:14px"><input type="checkbox" id="cvD" ${duck?'checked':''}> Take no position on this issue</label>
   <p id="cvS" style="margin:10px 0"></p><div class="row" style="justify-content:flex-end"><button class="btn me" id="cvAdopt">Adopt this plank</button></div>`:'';
  $('#cvDone').textContent=changes.length?`Close the convention (${changes.length} change${changes.length>1?'s':''})`:'Close the convention';sumUp()};
 const sumUp=()=>{const s=$('#cvS');if(!s||!cur)return;const o=duck?NOPOS:optRawCalc({plat:{...pf.plat,...T}},cur);s.innerHTML=`New stance: <b>${Math.round(natSup(o))}%</b> national support (now ${pf.dodge&&pf.dodge[cur]?'no position':Math.round(natSup(optOf(pf,cur)))+'%'})`};
 const pickIss=id=>{cur=id||null;T={};if(cur)for(const l of IM[cur].lv)T[l.id]=lvVal(pf,l);duck=!!(pf.dodge&&pf.dodge[cur]);draw()};
 openModal(`<p class="kick">Policy convention · ${hqMonthName()}</p><h2 id="mtitle">Rewrite the platform</h2>
  <p class="mute">Delegates will adopt up to three new planks. Members expect some debate, but rewriting too much at once strains party unity.</p>
  <label class="f"><span style="font-weight:500;font-size:14px">Issue</span><select id="cvI"><option value="">Choose an issue…</option>${opts()}</select></label>
  <div id="cvBody"></div><p id="cvList" class="mute" style="font-size:13px"></p>
  <div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn me" id="cvDone">Close the convention</button></div>`);
 const mb=$('#mbody');
 $('#cvI').onchange=e=>pickIss(e.target.value);
 mb.onclick=e=>{const b=e.target.closest('[data-clv]');if(b){T[b.dataset.clv]=+b.dataset.o;$$(`[data-clv="${b.dataset.clv}"]`).forEach(x=>x.classList.toggle('on',x===b));sumUp();return}
  if(e.target.id==='cvAdopt'){changes.push({id:cur,plat:{...T},duck});$('#cvList').textContent='Adopted: '+changes.map(c=>IM[c.id].n).join(', ');
   $('#cvI').innerHTML=`<option value="">Choose an issue…</option>${opts()}`;$('#cvI').disabled=changes.length>=3;pickIss(null)}
  if(e.target.id==='cvDone'){mb.onclick=mb.oninput=null;closeModal();hqConvention(changes);renderHQ();toast(changes.length?'New platform adopted':'Convention held')}};
 mb.oninput=e=>{const t=e.target;if(t.dataset.clvs){const l=LV[t.dataset.clvs],v=+t.value;T[l.id]=v;const s=stopAt(l,v);$(`[data-clvo="${l.id}"]`).textContent=fmtV(l,v);$(`[data-clvq="${l.id}"]`).textContent=Math.round(natSup(['',...s]))+'% support';t.style.setProperty('--dot',leanCol(s[0]));sumUp()}else if(t.id==='cvD'){duck=t.checked;sumUp()}};
 draw()}

