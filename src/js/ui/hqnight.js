/* ===== Election night at headquarters =====
 Results come in state by state, in poll-closing order, the way the 2028 night does. A year with your
 party's presidential nominee plays the presidential night; every other year plays the night for the
 Senate, the governors and the House. Afterwards, the summary opens at headquarters. */
let HN=null,hnT=0;
const HN_COL={D:'var(--dem)',R:'var(--rep)',P:'var(--me)'},HN_RANK={senate:3,governor:2,house:1};

function hqLiveNight(rec,next){if(AUTO){next();return}
 const back=()=>{clearInterval(hnT);clearInterval(nightT);HN=null;NIGHT=null;showHQ();openNight(rec,next)};
 if(rec.pres&&rec.pres.campaign&&G&&G.res&&G.cycle&&G.cycle.year===rec.year){closeModal();startNight({onDone:back});return}
 if(!rec.calls||!rec.calls.length){openNight(rec,next);return}
 closeModal();downNight(rec,back)}

function downNight(rec,done){
 const margin=c=>{const a=[c.t,c.d,c.r].sort((x,y)=>y-x);return(a[0]-a[1])*100};
 const calls=rec.calls.map((c,i)=>{const m=c.k==='house'?6:margin(c);
  return{...c,at:(CLOSE[c.st]||21)+(m>15?0:m>8?.4:m>4?1.2:m>2?2.4:4)+(c.k==='house'?.5:c.k==='governor'?.15:0)+((i*37)%10)/50}}).sort((a,b)=>a.at-b.at);
 /* Start from the seats not on the ballot: today's totals minus every race about to be called. */
 const tally={senate:{...rec.after.senate},governor:{...rec.after.governor},house:{...rec.after.house}};
 for(const c of calls){if(c.k==='house'){for(const p in c.s)tally.house[p]-=c.s[p]}else if(tally[c.k])tally[c.k][c.w]--}
 const has={senate:0,governor:0,house:0};for(const c of calls)has[c.k]=(has[c.k]||0)+1;
 /* The headline count: the Senate when several seats are up, otherwise the governors (odd years). */
 const main=has.senate>=3||!has.governor?'senate':'governor';
 HN={rec,calls,i:0,clock:18.9,speed:1,tally,has,main,left:{...has},col:{},rank:{},mine:{},won:0,done:false,onDone:done};NIGHT=null;
 show('night');scrollTo(0,0);$('#nSpeed').textContent='Faster';$('#clock').textContent=clockTxt(18.9);
 $('#nmap').innerHTML=mapSVG('nm');bindMap($('#nm'),()=>{});$('#ndchips').innerHTML='';$('#calls').innerHTML='';$('#evbar').innerHTML='';
 hnRender();clearInterval(hnT);hnT=setInterval(hnTick,90)}

function hnCall(c){const H=HN,s=c.s||{};
 if(c.k==='house'){for(const p in s)H.tally.house[p]+=s[p]}else if(H.tally[c.k])H.tally[c.k][c.w]++;H.left[c.k]--;
 const win=c.k==='house'?(s.P&&s.P>=s.D&&s.P>=s.R?'P':(s.D||0)>=(s.R||0)?'D':'R'):c.w;
 const mineWon=c.k==='house'?(s.P||0)>0:c.w==='P';if(mineWon){H.mine[c.st]=1;H.won+=c.k==='house'?s.P:1}
 if((HN_RANK[c.k]||0)>=(H.rank[c.st]||0)){H.rank[c.st]=HN_RANK[c.k];H.col[c.st]=HN_COL[win]}
 if(H.mine[c.st])H.col[c.st]=HN_COL.P;
 const lbl=`${SM[c.st].name} ${c.k==='house'?'House':c.k==='governor'?'governor':'Senate'}${c.sp?' (special)':''}`;
 const who=c.k==='house'?['D','R','P'].filter(p=>s[p]).map(p=>`${p==='P'?'Yours':p} ${s[p]}`).join(' · ')
  :`${c.w==='P'?'Yours: ':''}${esc(c.n||'')}${c.w==='P'?'':` (${c.w})`}${c.fl?' · flip':''}`;
 const li=document.createElement('li');if(c.ours||mineWon)li.style.fontWeight='700';
 li.innerHTML=`<span class="num">${clockTxt(c.at).replace(' ET','').replace(' (Wed)','')}</span><i style="background:${HN_COL[win]}"></i><span>${esc(lbl)}</span><span>${who}</span>`;
 $('#calls').prepend(li)}

function hnTick(){const H=HN;if(!H||H.done)return;H.clock+=.04*H.speed;const fresh=[];
 while(H.i<H.calls.length&&H.calls[H.i].at<=H.clock){const c=H.calls[H.i++];hnCall(c);fresh.push(c.st)}
 if(H.i>=H.calls.length){H.done=true;clearInterval(hnT)}
 $('#clock').textContent=clockTxt(Math.min(H.clock,H.calls[H.calls.length-1].at));
 if(fresh.length||H.done){hnRender();flashCalled($('#nm'),fresh)}}
function hnSkip(){const H=HN;if(!H||H.done)return;while(H.i<H.calls.length)hnCall(H.calls[H.i++]);H.done=true;clearInterval(hnT);
 $('#clock').textContent=clockTxt(H.calls[H.calls.length-1].at);hnRender()}
function hnSpeed(){const H=HN;if(!H)return;H.speed=H.speed>=4?1:H.speed*2;$('#nSpeed').textContent=H.speed>=4?'Normal speed':'Faster'}

function hnRender(){const H=HN,t=H.tally,eb=$('#evbar'),rec=H.rec,P=W.parties.P;
 const M=H.main,tot=M==='senate'?100:50;
 if(!eb.querySelector('.evnums'))eb.innerHTML=`<p class="hnk">${M==='senate'?'The Senate':'Governors'} · ${rec.year}</p><div class="evnums"><div><span style="color:var(--dem)">Democrats</span><b data-k="D">0</b></div><div><span>${esc(P.name)}</span><b data-k="P">0</b></div><div><span style="color:var(--rep)">Republicans</span><b data-k="R">0</b></div></div>
  <div class="evtrack"><s data-k="D" style="left:0;width:0;background:var(--dem)"></s><s data-k="P" style="left:0;width:0;background:var(--me)"></s><s data-k="R" style="right:0;left:auto;width:0;background:var(--rep)"></s>${M==='senate'?'<span class="mid" style="left:50%"></span>':''}</div>
  <small class="evleft"></small><div class="evban"></div>`;
 const C=t[M],n=k=>Math.max(0,C[k]||0),w=k=>n(k)/tot*100+'%';
 for(const k of['D','P','R'])rollNum(eb.querySelector(`b[data-k="${k}"]`),n(k));
 eb.querySelector('s[data-k="D"]').style.width=w('D');const sp=eb.querySelector('s[data-k="P"]');sp.style.left=w('D');sp.style.width=w('P');eb.querySelector('s[data-k="R"]').style.width=w('R');
 const hs=t.house,hn=k=>Math.max(0,hs[k]||0),L=H.left,bits=[];
 const gb=H.has.governor?`${L.governor} governor race${L.governor===1?'':'s'} still to call`:'',sb=H.has.senate?`${M==='senate'?'51 for a Senate majority · ':''}${L.senate} Senate race${L.senate===1?'':'s'} still to call`:'';
 if(M==='senate'){if(sb)bits.push(sb);if(gb)bits.push(gb)}else{if(gb)bits.push(gb);if(sb)bits.push(sb)}
 if(H.has.house)bits.push(`House so far: D ${hn('D')}, R ${hn('R')}${hn('P')?`, yours ${hn('P')}`:''} (218 for control)`);
 eb.querySelector('.evleft').textContent=bits.join(' · ');
 let ban='';
 if(H.done){const nm={D:'Democrats',R:'Republicans',P:'Your party'},ctl=(o,need)=>['D','R','P'].find(k=>(o[k]||0)>=need)||null,parts=[];
  const S=t.senate,line=(x,p,ch)=>x?`${nm[x]} ${x===p?'keep':'win'} the ${ch}`:ch==='Senate'&&S.D===50&&S.R===50?'The Senate is tied 50–50':`No one controls the ${ch}`;
  const gov=()=>{const g={D:0,R:0,P:0};for(const c of H.calls)if(c.k==='governor')g[c.w]++;
   return['D','R','P'].filter(k=>g[k]).map(k=>`${k==='P'?'Your party wins':nm[k]+' win'} ${g[k]} of ${H.has.governor} governor race${H.has.governor>1?'s':''}`).join(', ')};
  if(M==='governor'&&H.has.governor)parts.push(gov());
  if(H.has.senate)parts.push(line(ctl(S,51),ctl(rec.before.senate,51),'Senate'));
  if(H.has.house)parts.push(line(ctl(hs,218),ctl(rec.before.house,218),'House'));
  if(H.won)parts.push(`Your party wins ${H.won} seat${H.won>1?'s':''}`);
  if(rec.pres&&!rec.pres.campaign)parts.push(`${rec.pres.name} (${rec.pres.win}) wins the presidency`);
  ban=`<div class="banner">${parts.map(esc).join('. ')}.</div>`}
 const bx=eb.querySelector('.evban');if(bx.dataset.h!==ban){bx.dataset.h=ban;bx.innerHTML=ban}
 const ours=rec.ours.length;
 $('#nside').innerHTML=`<h3>Your party tonight</h3><p class="mute" style="margin:2px 0 8px;font-size:14px">${ours?`${ours} race${ours>1?'s':''} on the ballot`:'The party ran no candidates this year.'}</p>
  <div class="hnwon"><b>${H.won}</b><span>${H.won===1?'seat':'seats'} won${H.done?'':' so far'}</span></div>
  ${H.done?`<button class="btn me big" id="nRes" style="width:100%;margin:10px 0">Back to headquarters</button>`:''}<h3 style="margin-top:12px">Race calls</h3>`;
 if(H.done)$('#nRes').onclick=()=>H.onDone();
 paint($('#nm'),ab=>{const c=H.col[ab];return c?[mixc(c,100),c!==HN_COL.P||darkMe()]:['var(--land)',0]})}
