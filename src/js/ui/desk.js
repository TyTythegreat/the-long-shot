/* ===== Game screen ===== */
let gmapBuilt=false,chartRO=null;
/* ===== Top story: one issue dominates the news each turn ===== */
function pickHot(g){const pool=ISSUES.filter(is=>is.id!==g.hot);let t=pool.reduce((a,is)=>a+is.w,0),r=Math.random()*t;for(const is of pool){if((r-=is.w)<0)return is.id}return pool[0].id}
/* ===== Advisor: one useful suggestion a turn ===== */
function advice(){const g=G,t=g.turn,su=slotUsed('c'),sm=slotMax('c');
 const due=STATES.filter(s=>g.st[s.ab].status==='pending'&&dlTurn(s)<=t+1&&!qualified(g.st[s.ab],s)&&!g.queue.some(q=>(q.a==='pet'||q.a==='fee')&&q.s===s.ab));
 const team=assistOf(g).ballot,need=team?sum(petitionPlan(g,1).map(o=>o.q.cost)):0;
 if(due.length&&!team)return{t:`${due.length} ballot deadline${due.length>1?'s close':' closes'} within two weeks (${due.slice(0,4).map(s=>s.ab).join(', ')}${due.length>4?'…':''}). Queue petitions in the Ballot tab, or turn on the ballot team there to have it done for you.`,tab:'ballot'};
 if(due.length&&need>g.money-.5)return{t:`Your ballot team needs about ${money(need)} for ${due.slice(0,4).map(s=>s.ab).join(', ')} this turn and you have ${money(g.money)}. Hold a fundraiser or cut spending, or you lose those states.`,tab:'state'};
 if(g.money<2.5)return{t:'Money is running low. Book a fundraiser in a wealthy state such as CA, NY or TX.',tab:'state'};
 if(t<=2&&!team&&onBallot(g)===0&&!g.queue.some(q=>q.a==='pet'))return{t:'Texas closes May 13 and California needs about 219,000 signatures. Start petitioning early; it is the slowest part of a third-party run.',tab:'ballot'};
 if(t>=6&&t<=13&&(g.poll||0)<.15)return{t:`The debates need 15% nationally, and you're at ${pct(g.poll||0)}. Media tours, national ads and rallies in big states raise your profile fastest.`,tab:'camp'};
 if(t>=6&&t<=13&&ballotEV(g)<270)return{t:`The debates also need ballot access worth 270 electoral votes. You can still reach ${ballotEV(g)}.`,tab:'ballot'};
 const hs=mySup(g,g.hot||'econ');
 if(g.hot&&hs>=56&&!g.queue.some(q=>q.a==='speech'&&q.i===g.hot)&&su<sm)return{t:`${IM[g.hot].n} is the top story, and your stance polls ${Math.round(hs)}%. A policy speech on it gets double coverage this turn.`,tab:'camp'};
 const adv=[...(g.core||[]),...(g.sigs||[]).map(x=>x.i)].find(id=>!(g.dodge&&g.dodge[id])&&mySup(g,id)<50&&shiftOf(g,id)<9);
 if(adv&&t>=1&&su<sm&&!g.queue.some(q=>q.a==='speech'))return{t:`Your core issue, ${IM[adv].n.toLowerCase()}, has ${Math.round(mySup(g,adv))}% support. Make the case: each speech wins people over and pulls nearby voter groups toward you.`,tab:'camp'};
 if(gapsOf(g).length&&!g.gapAd&&g.money>8&&t>=3)return{t:`You keep ${gapsOf(g).length} promise${gapsOf(g).length>1?'s':''} the major parties broke. Broken-promise ads (National tab) double that appeal for three turns.`,tab:'camp'};
 if(t>=8&&!STATES.some(s=>g.st[s.ab].fo))return{t:'Field offices build support every turn and turn out your voters on Election Day. Open some in your best states.',tab:'state'};
 if(su<sm)return{t:`Your candidate has ${sm-su} open slot${sm-su>1?'s':''} this turn. Click a state on the map to hold a rally or town hall there, or press Fill my schedule.`,tab:'state'};
 return{t:'Ready when you are. End the turn to see how your plan plays out.',tab:null}}
/* ===== Platform tab and mid-campaign revisions ===== */
function deskPlat(){const g=G,ax=axesOf(g),gp=gapsOf(g),can=g.revTurn!==g.turn;
 return`<h3>Your platform</h3>
 <div class="sidecmp" style="margin-bottom:8px">${compassSVG('cmpg',false,g)}<div><b>${esc(g.party.ideo||ideoName(ax))}</b><small class="mute" style="display:block">Economic ${ax.e<0?'left':'right'} ${Math.abs(ax.e*100).toFixed(0)} · social ${ax.s<0?'progressive':'traditional'} ${Math.abs(ax.s*100).toFixed(0)} · ${ax.n<0?'globalist':'nationalist'} ${Math.abs(ax.n*100).toFixed(0)}</small><small style="display:block;margin-top:4px">You draw ${pct(g.takeR||.5,0)} of your voters from Republicans.</small></div></div>
 <div class="dnab"><b>${archOf(g).n}${g.dna&&g.dna.arch==='cause'?`: ${IM[dnaCause(g)].n}`:g.dna&&g.dna.arch==='region'?`: ${REG[dnaRegion(g)]}`:''}</b> · ${styleOf(g).n}${(dnaOf(g).comm||[]).length?`<br><small>Fighting for ${dnaOf(g).comm.map(c=>`${CM[c].n.toLowerCase()} (${commFit(CM[c],g)>0?'good fit':'poor fit'})`).join(', ')}</small>`:''}<div class="goalb"><span>Goal: ${goalOf(g).n}</span>${goalNow(g)}</div></div>
 <h4>Your coalition</h4>${coalHTML(g,6)}<p style="font-size:13px;margin:4px 0">${pathText(g)}</p><p class="mute" style="font-size:13px;margin:4px 0 8px">Policy speeches and plans that land in debates pull voter groups toward you and raise support for your positions. Reform issues loosen party loyalty across the board.${g.lyd>0?` Party loyalty is down ${Math.round(g.lyd*100)} points from your reform message.`:''}</p>
 ${gp.length?`<div class="gaps"><b>Broken promises you keep${g.gapAd>0?` <span class="good">· ads running (${g.gapAd} turns)</span>`:''}</b><div class="gchips">${gp.map(x=>`<span class="gchip ${x.p==='R'?'r':x.p==='D'?'d':'b'}" title="${esc(x.t)}">${x.n}</span>`).join('')}</div></div>`:''}
 ${planksOf(g).length?`<h4>Your own policies</h4>${planksOf(g).map((p,k)=>`<div class="iss"><b>${esc(p.t)}</b><span class="nw">${PLV[p.lv].n}</span><small>Loved by ${p.fans.map(f=>BM[f].nm).join(' and ')}${p.foe?` · hated by ${BM[p.foe].nm}`:''}${(g.pk||{})[k]?` · speeches have won over more of them`:''}</small></div>`).join('')}`:''}
 ${g.sigs&&g.sigs.length?`<h4>Signature proposals</h4>${g.sigs.map(x=>`<div class="iss"><b>${esc(x.t)}</b><span class="nw">${IM[x.i].n}</span><small>${FLAV[x.f].n}</small></div>`).join('')}`:''}
 <h4>Positions</h4><p class="mute" style="font-size:13px;margin:0 0 6px">${can?'You can change one issue per turn. Every policy you change is a flip-flop: it costs credibility and enthusiasm.':'You already changed a position this turn. You can change another next turn.'}</p>
 ${[...ISSUES].sort((a,b)=>(b.id===g.hot)-(a.id===g.hot)||((g.core||[]).includes(b.id)-(g.core||[]).includes(a.id))).map(is=>{const o=optOf(g,is.id),v=mySup(g,is.id),sh=shiftOf(g,is.id);return`<div class="iss prow"><b>${is.id===g.hot?'<span class="hotb">Top story</span> ':''}${(g.core||[]).includes(is.id)?'★ ':''}${is.n}</b><span class="nw"><span class="pill ${g.dodge&&g.dodge[is.id]?'':supCls(v)}">${g.dodge&&g.dodge[is.id]?'—':Math.round(v)+'%'}</span>${sh>=.5&&!(g.dodge&&g.dodge[is.id])?` <small class="good">+${Math.round(sh)} won</small>`:''}${g.coopt[is.id]?' <small>co-opted</small>':''} <button class="btn sm" data-rev="${is.id}" ${can?'':'disabled'}>Change</button></span><small>${esc(o[0])}</small></div>`}).join('')}`}
function openRevise(id){const is=IM[id],T={};for(const l of is.lv)T[l.id]=lvVal(G,l);let duck=!!(G.dodge&&G.dodge[id]);
 const tmp={plat:T},orig={...T},origDuck=duck;
 const changed=()=>is.lv.filter(l=>T[l.id]!==orig[l.id]).length+(duck!==origDuck?1:0);
 const sumUp=()=>{const o=duck?NOPOS:optRawCalc({plat:{...G.plat,...T}},id),n=changed();$('#rvS').innerHTML=`New stance: <b>${Math.round(natSup(o))}%</b> national support (now ${Math.round(natSup(optOf(G,id)))}%)`;
  $('#rvN').textContent=n?`${n} change${n>1?'s':''} · costs about ${(n*.4).toFixed(1)} pts of credibility`:'No changes yet';$('#rvOK').disabled=!n};
 openModal(`<p class="kick">Change a position</p><h2 id="mtitle">${is.n}</h2><p class="mute">Voters notice flip-flops, and opponents will run the clips. Any ground you've won on this issue with speeches is lost. Change only what you must.</p>
  <div id="rvL">${is.lv.map(l=>lvCtl(l,T[l.id],'m')).join('')}</div>
  <label class="row" style="gap:8px;margin-top:10px;font-size:14px"><input type="checkbox" id="rvD" ${duck?'checked':''}> Take no position on this issue</label>
  <p id="rvS" style="margin:12px 0 2px"></p><p id="rvN" class="mute" style="margin:0 0 12px;font-size:13px"></p>
  <div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" id="rvX">Cancel</button><button class="btn me" id="rvOK">Announce the change</button></div>`);
 const mb=$('#mbody');
 mb.onclick=e=>{const b=e.target.closest('[data-mlv]');if(b){T[b.dataset.mlv]=+b.dataset.o;$$(`[data-mlv="${b.dataset.mlv}"]`).forEach(x=>x.classList.toggle('on',x===b));sumUp()}};
 mb.oninput=e=>{const t=e.target;if(t.dataset.mlvs){const l=LV[t.dataset.mlvs],v=+t.value;T[l.id]=v;const s=stopAt(l,v);$(`[data-mlvo="${l.id}"]`).textContent=fmtV(l,v);$(`[data-mlvq="${l.id}"]`).textContent=Math.round(natSup(['',...s]))+'% support';t.style.setProperty('--dot',leanCol(s[0]));sumUp()}else if(t.id==='rvD'){duck=t.checked;sumUp()}};
 $('#rvX').onclick=()=>{mb.onclick=mb.oninput=null;closeModal()};
 $('#rvOK').onclick=()=>{const n=changed();if(!n)return;for(const l of is.lv)G.plat[l.id]=T[l.id];if(G.shift)delete G.shift[id];G.dodge=G.dodge||{};if(duck)G.dodge[id]=1;else delete G.dodge[id];bump();
  const sg=sigOf(G,id)?2:1;G.mods.cons-=.004*n*sg;G.eth=clamp(G.eth-.012*n*sg,.05,1);G.revTurn=G.turn;
  news(`${G.cand.name} shifts position on ${is.n.toLowerCase()}. Opponents call it a flip-flop.`,'bad');mb.onclick=mb.oninput=null;closeModal();toast('Position changed');save();renderGame()};
 sumUp()}
