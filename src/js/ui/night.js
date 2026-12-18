/* ===== Election night ===== */
let NIGHT=null,nightT=0;
function computeFinal(){
 const g=G,err={sw:gauss()*2.2,nat:gauss()*.03-.01,reg:{},st:{}};
 for(const r of Object.keys(REGION))err.reg[r]=gauss()*.025;for(const e of ENT)err.st[e.id]=gauss()*.02;
 g.fin={err};const ent={},ev={t:0,d:0,r:0};let V=0,pv={t:0,d:0,r:0,o:0};
 for(const e of ENT){const x=shares(e,g,'final');const win=x.t>x.d&&x.t>x.r?'t':x.d>x.r?'d':'r';ent[e.id]={t:x.t,d:x.d,r:x.r,o:x.o,fd:x.fd,fr:x.fr,win};ev[win]+=e.ev;
  if(!e.dist){V+=e.votes;pv.t+=x.t*e.votes;pv.d+=x.d*e.votes;pv.r+=x.r*e.votes;pv.o+=x.o*e.votes}}
 for(const k in pv)pv[k]/=V;g.res={ent,ev,pv,V};delete g.fin;Hooks.emit('election:computed',g)}
function startNight(opts={}){
 if(!G.res)computeFinal();if(!opts.onDone){G.phase='night';save()}show('night');
 $('#nmap').innerHTML=mapSVG('nm');bindMap($('#nm'),()=>{});
 const calls=ENT.map(e=>{const r=G.res.ent[e.id],a=[r.t,r.d,r.r].sort((x,y)=>y-x),m=(a[0]-a[1])*100,c=CLOSE[e.st.ab];
  return{id:e.id,at:c+(m>15?0:m>8?.5:m>4?1.5:m>2?3:5.5)+Math.random()*.3+(e.dist?.4:0),m,win:r.win}}).sort((a,b)=>a.at-b.at);
 NIGHT={clock:18.9,calls,i:0,called:{},speed:1,ev:{t:0,d:0,r:0},winner:null,done:false,onDone:opts.onDone||null};HN=null;$('#nSpeed').textContent='Faster';
 $('#calls').innerHTML='';$('#evbar').innerHTML='';renderNight();clearInterval(nightT);nightT=setInterval(nightTick,90)}
const clockTxt=h=>{const hh=Math.floor(h),mm=Math.floor((h-hh)*60),d=hh%24,ap=d>=12?'PM':'AM',h12=d%12||12;return`${h12}:${String(mm).padStart(2,'0')} ${ap} ET${hh>=24?' (Wed)':''}`};
function nightTick(){
 if(!NIGHT||NIGHT.done)return;NIGHT.clock+=.04*NIGHT.speed;let ch=false;const fresh=[];
 while(NIGHT.i<NIGHT.calls.length&&NIGHT.calls[NIGHT.i].at<=NIGHT.clock){fresh.push(NIGHT.calls[NIGHT.i].id);callOne(NIGHT.calls[NIGHT.i++]);ch=true}
 if(NIGHT.i>=NIGHT.calls.length){NIGHT.done=true;clearInterval(nightT);ch=true}
 $('#clock').textContent=clockTxt(Math.min(NIGHT.clock,NIGHT.calls[NIGHT.calls.length-1].at));
 if(ch){renderNight();flashCalled($('#nm'),fresh)}}
function callOne(c){
 NIGHT.called[c.id]=1;NIGHT.ev[c.win]+=EM[c.id].ev;
 const e=EM[c.id],who=c.win==='t'?G.party.abbr:c.win==='d'?'Democrat':'Republican',col=c.win==='t'?'var(--me)':c.win==='d'?'var(--dem)':'var(--rep)';
 const li=document.createElement('li');if(c.win==='t')li.style.fontWeight='700';
 li.innerHTML=`<span class="num">${clockTxt(c.at).replace(' ET','').replace(' (Wed)','')}</span><i style="background:${col}"></i><span>${esc(e.dist?e.name:e.name)} (${e.ev})${c.m<2?' · razor thin':''}</span><span>${esc(who)}</span>`;
 $('#calls').prepend(li);
 if(!NIGHT.winner)for(const k of['t','d','r'])if(NIGHT.ev[k]>=270)NIGHT.winner=k}
function renderNight(){
 const N=NIGHT,ev=N.ev,col={t:'var(--me)',d:'var(--dem)',r:'var(--rep)'};
 const nm={t:G.cand.name,d:G.opp.D.name,r:G.opp.R.name};
 const eb=$('#evbar');
 if(!eb.querySelector('.evnums'))eb.innerHTML=`<div class="evnums"><div><span style="color:var(--dem)">${esc(nm.d)} (D)</span><b data-k="d">0</b></div><div><span>${esc(nm.t)} (${esc(G.party.abbr)})</span><b data-k="t">0</b></div><div><span style="color:var(--rep)">${esc(nm.r)} (R)</span><b data-k="r">0</b></div></div>
  <div class="evtrack"><s data-k="d" style="left:0;width:0;background:var(--dem)"></s><s data-k="t" style="left:0;width:0;background:var(--me)"></s><s data-k="r" style="right:0;left:auto;width:0;background:var(--rep)"></s><span class="mid"></span></div>
  <small class="evleft"></small><div class="evban"></div>`;
 for(const k of['d','t','r'])rollNum(eb.querySelector(`b[data-k="${k}"]`),ev[k]);
 const w=k=>ev[k]/538*100+'%';eb.querySelector('s[data-k="d"]').style.width=w('d');
 const st=eb.querySelector('s[data-k="t"]');st.style.left=w('d');st.style.width=w('t');eb.querySelector('s[data-k="r"]').style.width=w('r');
 eb.querySelector('.evleft').textContent=`270 to win · ${538-ev.d-ev.t-ev.r} electoral votes still uncalled`;
 const ban=N.winner?`<div class="banner" style="color:${col[N.winner]}">Projected winner: ${esc(nm[N.winner])}</div>`:N.done?`<div class="banner">No one has 270. The House will decide.</div>`:'';
 const bx=eb.querySelector('.evban');if(bx.dataset.h!==ban){bx.dataset.h=ban;bx.innerHTML=ban}
 paint($('#nm'),ab=>{if(!N.called[ab])return['var(--land)',0];const w=G.res.ent[ab].win;return[mixc(col[w],100),w!=='t'||darkMe()]});
 $('#ndchips').innerHTML=`<small>Split electoral votes:</small>`+DISTS.map(([id])=>{const c=N.called[id],w=G.res.ent[id].win;return`<span class="dchip" style="background:${c?mixc(col[w],100):'var(--land)'};color:${c&&(w!=='t'||darkMe())?'#fff':'var(--ink)'}">${EM[id].short}</span>`}).join('');
 let V=0,t=0,d=0,r=0;for(const e of ENT){if(e.dist||!N.called[e.id])continue;const x=G.res.ent[e.id];V+=e.votes;t+=x.t*e.votes;d+=x.d*e.votes;r+=x.r*e.votes}
 $('#nside').innerHTML=`<h3>Popular vote</h3><small>${V?`${comma(V*1e6)} votes counted in called states`:'Polls closing'}</small>${pbar(esc(G.party.abbr),V?t/V:0,'var(--me)')}${pbar('Democrat',V?d/V:0,'var(--dem)')}${pbar('Republican',V?r/V:0,'var(--rep)')}
  ${N.done?`<button class="btn me big" id="nRes" style="width:100%;margin:10px 0">${N.onDone?'Back to headquarters':'See the results'}</button>`:''}<h3 style="margin-top:10px">Race calls</h3>`;
 if(N.done)$('#nRes').onclick=N.onDone||showResults}

