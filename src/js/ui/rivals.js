/* ===== Headquarters: the Rivals tab (roadmap R7, engine/rivals.js) ===== */
const MOOD_WHY={quiet:'Your party is too small for them to worry about yet.',
 wary:'They\'re watching you, and they\'ll copy your popular ideas.',
 hostile:'They see you as a real threat: expect copied positions, and campaigns against you in election years.',
 court:'You\'ve helped elect their candidates, so they would rather work with you than fight you.'};
const monTxt=i=>`${MON[i%12]} ${Math.floor(i/12)}`;
/* Both parties on one compass: where they started (dashed) and where they stand now, with you. */
function rivalCompass(w){const S=200,p=14,sc=v=>p+(v+1)/2*(S-2*p),y=v=>S-sc(v),me=axesOf(w.parties.P.platform),h=(S-2*p)/2;
 const dot=(a,c,r,cls='')=>`<circle class="${cls}" cx="${sc(a.e)}" cy="${y(a.s)}" r="${r}" fill="${cls==='was'?'none':c}" stroke="${cls==='was'?c:'var(--panel,#fff)'}" stroke-width="${cls==='was'?1.5:2}" ${cls==='was'?'stroke-dasharray="2 2"':''}/>`;
 const party=pt=>{const b=PARTY0[pt],n=PARTY[pt],c=pt==='D'?'var(--dem)':'var(--rep)',mv=Math.hypot(n.e-b.e,n.s-b.s)>.012;
  return(mv?`${dot(b,c,5,'was')}<line x1="${sc(b.e)}" y1="${y(b.s)}" x2="${sc(n.e)}" y2="${y(n.s)}" stroke="${c}" stroke-width="1.5"/>`:'')+dot(n,c,6)};
 return`<svg viewBox="0 0 ${S} ${S}" class="compass rcmp" role="img" aria-label="Where the parties stand: economic left to right, social progressive to traditional">
  <rect x="${p}" y="${p}" width="${S-2*p}" height="${S-2*p}" rx="8" class="cbg"/>
  <rect x="${p}" y="${p}" width="${h}" height="${h}" class="cq q1"/><rect x="${S/2}" y="${p}" width="${h}" height="${h}" class="cq q2"/>
  <rect x="${p}" y="${S/2}" width="${h}" height="${h}" class="cq q3"/><rect x="${S/2}" y="${S/2}" width="${h}" height="${h}" class="cq q4"/>
  <line x1="${S/2}" y1="${p}" x2="${S/2}" y2="${S-p}" class="cax"/><line x1="${p}" y1="${S/2}" x2="${S-p}" y2="${S/2}" class="cax"/>
  ${party('D')}${party('R')}${dot(me,'var(--me)',7)}</svg>`}
function driftTxt(pt){const d=W.rivals[pt].drift,a=AXES.map(a=>[a,Math.abs(d[a])]).sort((x,y)=>y[1]-x[1])[0];
 return a[1]<.012?'Where they have always stood.':`Moved toward you, mostly on ${AXN[a[0]]}.`}
function rivalCard(pt){const w=W,h=w.hq,r=w.rivals[pt],m=rivalMood(w,pt),t=threatOf(w,pt),ad=Object.entries(r.adopted),tg=r.tgY===h.y&&h.m<=ELECTION_MONTH?r.targets:[],pw=holdsPower(w,pt);
 return`<div class="rival rv-${pt}"><div class="rh"><b>${RNAME[pt]}</b><span class="mood m-${m}">${MOOD_TXT[m]}</span></div>
  <p class="mute" style="font-size:13px;margin:2px 0 6px">About ${pct(fromOf(w,pt),0)} of your voters would otherwise vote for them. ${MOOD_WHY[m]}</p>
  <div class="chbar"><span>Threat you pose</span><i><s style="width:${Math.round(t*100)}%"></s></i><b>${Math.round(t*100)}/100</b></div>
  ${rlBarHTML(w,pt)}
  <p style="font-size:14px;margin:8px 0 2px"><b>Platform:</b> ${driftTxt(pt)}</p>
  <p style="font-size:14px;margin:6px 0 2px"><b>Copied from you:</b> ${ad.length?'':'nothing yet.'}</p>
  ${ad.length?`<ul class="qlist">${ad.map(([id,a])=>`<li><span>${esc(IM[id].n)}<small class="mute" style="display:block">${a.fight?'You called it a copy':'You took the credit'} · law by ${monTxt(a.i+COOPT_MONTHS)} if they hold power${pw?' (they do now)':''}</small></span><small class="mute nw">${monTxt(a.i)}</small></li>`).join('')}</ul>`:''}
  ${tg.length?`<p style="font-size:14px;margin:8px 0 2px"><b>Campaigning against you in:</b> ${tg.map(ab=>`<button class="lnk" data-hqtab="state" data-hqsel="${ab}">${SM[ab].name}</button>${r.counter[ab]===h.y?' <small class="good">stopped</small>':''}`).join(', ')}</p><small class="mute">Click a state to stop it with a counter-campaign.</small>`:''}
  ${r.turmoil>0?`<p class="good" style="font-size:14px;margin:8px 0 2px">In turmoil for ${r.turmoil} more month${r.turmoil>1?'s':''}${r.court?', and you are courting their voters':''}.</p>`:''}
  ${r.log.length?`<h4 style="margin-top:10px">Recent moves</h4><ul class="rlog">${r.log.slice(0,3).map(l=>`<li><small>${monTxt(l.i)}</small>${esc(l.x)}</li>`).join('')}</ul>`:''}</div>`}
/* How far a party's coalition has come apart, and whether you are ahead of it. */
function rlBarHTML(w,pt){const r=realignOf(w)[pt],q=natPoll(w),e=r.e;
 if(r.gone)return`<p class="good" style="font-size:14px;margin:8px 0 2px"><b>Broken apart in ${r.gone}.</b> Most of their old voters are up for grabs.</p>`;
 const og=realignOf(w)[pt==='D'?'R':'D'].gone;if(og)return`<p style="font-size:14px;margin:8px 0 2px">With the ${RNAME[pt==='D'?'R':'D']} gone, you and the ${RNAME[pt]} are the two main parties. National poll: you ${pct(q.P,0)}, ${RNAME[pt]} ${pct(q[pt],0)}.</p>`;
 return`<div class="chbar rl"><span>Coalition coming apart</span><i><s style="width:${Math.round(e*100)}%"></s></i><b>${Math.round(e*100)}%</b></div>
  <small class="mute" style="display:block;margin-top:2px">National poll: you ${pct(q.P,0)}, ${RNAME[pt]} ${pct(q[pt],0)}. ${q.P>q[pt]?'You are ahead, so their voters are drifting away. Beat them in November to speed it up.':'Pass them and their own voters start to see them as the wasted vote.'}</small>`}
function hqDeskRivals(){const w=W;ensureRivals(w);
 return`<h3>The major parties</h3><p class="mute" style="font-size:13px;margin-bottom:8px">How the Democrats and Republicans are reacting to your party. The bigger the threat you pose to a party, the harder it pushes back. Outpoll one of them for long enough and its coalition comes apart, the way the Whigs collapsed in the 1850s.</p>
  <div class="rtop">${rivalCompass(w)}<div class="rleg"><span><i style="background:var(--dem)"></i>Democrats</span><span><i style="background:var(--rep)"></i>Republicans</span><span><i style="background:var(--me)"></i>You</span><span><i class="was"></i>Where a party started</span>
   <small class="mute">Left to right: economics. Bottom to top: progressive to traditional.</small></div></div>
  ${rivalCard('D')}${rivalCard('R')}`}
