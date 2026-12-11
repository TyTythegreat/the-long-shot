/* ===== Model ===== */
let G=null, D=null, AUTO=false;
const req=s=>s.sig;
const PCAP=.12;
const coreSal=g=>{const o={};for(const x of(g.sigs||[]))if(x.t&&x.t.trim())o[x.i]=1.1;for(const i of(g.core||[]))o[i]=(o[i]||1)+.2;const d=g.dna;if(d){if(d.arch==='cause')o[d.cause]=(o[d.cause]||1)*2;for(const c of d.comm||[])for(const i of((CM[c]&&CM[c].is)||[]))o[i]=(o[i]||1)+.08}return o};
const qualified=(x,s)=>FEE[s.ab]?x.feePaid:x.sig>=s.sig;
const cps=s=>.000011*(BIGPET.has(s.ab)?1.25:1)*petMult(s);
const adCost=s=>Math.max(.03,.14*s.votes*(s.w>=6?1.2:1));
const foCost=s=>.12+.03*s.votes;
const foUp=s=>.02+.006*s.votes;
function tiltOf(g){const c=cacheOf(g);if(c._tl!=null)return c._tl;const ax=axesOf(g),dD=dist(ax,PARTY.D),dR=dist(ax,PARTY.R);return c._tl=.3*(dD-dR)/(dD+dR+.01)+gapTilt(g)}
function platStats(g){const C0=cacheOf(g);if(C0._ps)return C0._ps;let L=0,E=0,Dn=0,S=0,W=0;for(const is of ISSUES){const o=optOf(g,is.id);L+=o[1];E+=o[4];Dn+=o[5];S+=is.w*natSup(o);W+=is.w}const n=ISSUES.length;return C0._ps={P:L/n/2,E:Math.min(1,E/n/2.15),Dn,S:S/W}}
const stLean=e=>clamp((e.r-e.d)/40,-1.5,1.5);
const sup=(o,e)=>clamp(o[2]+o[3]*stLean(e),4,96);
const NATE={r:47.7,d:50.7};
const natSup=o=>sup(o,NATE);
function salw(is,s,g){let w=is.w*((g.sal&&g.sal[is.id])||1)*(g.hot===is.id?1.5:1);for(const t of s.tags)if(is.tg[t])w*=is.tg[t];return w}
function appeal(e,g){let a=0,W=0;for(const is of ISSUES){const o=optOf(g,is.id);let v=(sup(o,e)+(g.dodge&&g.dodge[is.id]?0:shiftOf(g,is.id))-41)/50;if(v>0&&g.coopt&&g.coopt[is.id])v*=g.coopt[is.id];const w=salw(is,e.st,g);a+=w*v;W+=w}return a/W}
function fit(e,g){const s=e.st,bg=BG[g.cand.bg],vb=g.vp.b;let f=0;
 if(s.ab===g.cand.home)f+=bg.home;else if(s.region===SM[g.cand.home].region)f+=.012;
 if(s.ab===g.vp.home)f+=vb.homeB||0;
 if(vb.rust&&s.tags.includes('rust'))f+=vb.rust;
 if(vb.mil&&s.tags.includes('military'))f+=vb.mil;
 return f+(vb.nat||0)}
function opening(ax,g){if(!g.opp||Math.min(dist(ax,PARTY.D),dist(ax,PARTY.R))<.3||Math.abs(ax.e)>.6||Math.abs(ax.s)>.6)return 0;return LANE[g.opp.D.lane].open+LANE[g.opp.R.lane].open}
const laneShift=g=>g.opp?LANE[g.opp.D.lane].shift+LANE[g.opp.R.lane].shift:0;
/* Voter blocs: the electorate as ten groups spread across the spectrum (sizes loosely after Pew's political typology).
 Each state has its own mix, so every ideology has a natural constituency and its own best states.
 You can win the groups near you that are not locked into a party; persuasion moves groups toward you. */
const BLOCS=[
 {id:'prog',nm:'Progressive left',d:'Young, urban and college-educated. They want structural change and are fed up with cautious Democrats.',e:-.8,s:-.8,n:-.5,sh:.07,pd:.95,loy:.42,to:1,ln:['progressive'],tg:{tech:1.3,housing:1.2},rg:{W:1.15,NE:1.15}},
 {id:'lib',nm:'Establishment liberals',d:'Reliable Democrats: suburban professionals who trust institutions and like incremental reform.',e:-.4,s:-.55,n:-.45,sh:.13,pd:.95,loy:.75,to:1.05,ln:['establishment','moderate'],rg:{NE:1.15}},
 {id:'dmain',nm:'Democratic mainstays',d:'Older Black, Hispanic and union voters. Economically liberal, socially moderate, loyal to the party.',e:-.4,s:.1,n:-.05,sh:.12,pd:.85,loy:.72,to:.9,ln:['establishment','moderate'],rg:{S:1.3},tg:{seniors:1.1}},
 {id:'oleft',nm:'Outsider left',d:'Young, broke and skeptical of both parties. They lean Democratic but often stay home.',e:-.6,s:-.45,n:.05,sh:.07,pd:.75,loy:.34,to:.75,ln:['progressive'],tg:{housing:1.25}},
 {id:'mod',nm:'Swing moderates',d:'Stressed, pragmatic and tuned out of politics. They split tickets and decide late.',e:-.05,s:.05,n:.15,sh:.1,pd:.5,loy:.56,to:.75,ln:['moderate']},
 {id:'blue',nm:'Blue-collar swing',d:'Working-class voters who went Obama, then Trump. Pro-union, pro-tariff, culturally traditional.',e:-.4,s:.35,n:.5,sh:.07,pd:.42,loy:.3,to:.8,ln:['populist'],tg:{rust:1.8,energy:1.2},rg:{MW:1.2}},
 {id:'libr',nm:'Libertarian right',d:'Low-tax, live-and-let-live voters, uneasy with tariffs and culture wars.',e:.65,s:-.3,n:-.2,sh:.12,pd:.3,loy:.1,to:.95,ln:['establishment','conservative'],tg:{tech:1.25,guns:1.15},rg:{W:1.35}},
 {id:'pop',nm:'Populist right',d:'The MAGA base: border hawks, America First, deeply distrustful of elites.',e:-.1,s:.6,n:.85,sh:.12,pd:.05,loy:.36,to:.95,ln:['populist'],tg:{border:1.15,rust:1.1}},
 {id:'est',nm:'Traditional conservatives',d:'Free-market, strong-defense Republicans. Many miss the pre-Trump party.',e:.52,s:.4,n:.3,sh:.09,pd:.08,loy:.25,to:1.05,ln:['establishment','conservative'],tg:{seniors:1.1,military:1.1}},
 {id:'faith',nm:'Faith and flag',d:'Religious, rural and patriotic. They vote on abortion, guns and faith.',e:.3,s:.9,n:.75,sh:.1,pd:.03,loy:.46,to:1,ln:['conservative','populist'],rg:{S:1.25},tg:{farm:1.15,guns:1.1}}];
const KP=2.4;
function blocW(e){if(e._bw)return e._bw;const lean=(e.d-e.r)/100;
 const w=BLOCS.map(b=>{let v=b.sh*Math.exp(4*lean*(b.pd-.5)*2);for(const t of e.st.tags)if(b.tg&&b.tg[t])v*=b.tg[t];if(b.rg&&b.rg[e.st.region])v*=b.rg[e.st.region];return v});
 const W=sum(w);return e._bw=w.map(v=>v/W)}
let NBW=null;
function natBW(){if(NBW)return NBW;const a=BLOCS.map(()=>0);let V=0;for(const e of ENT){if(e.dist)continue;V+=e.votes;blocW(e).forEach((w,i)=>a[i]+=w*e.votes)}return NBW=a.map(x=>x/V)}
const bpos=(b,g)=>{const o=g.bm&&g.bm[b.id];return o?{e:b.e+o.e,s:b.s+o.s,n:b.n+o.n}:b};
function blocLoy(b,g){const d=dnaOf(g),a=archOf(g);let l=b.loy-(g.lyd||0)-(a.loy||0)-(a.lyd&&!g.st?a.lyd:0)-((a.bl&&a.bl[b.id])||0);{let o=0;for(const c of d.comm||[])if(CM[c]&&CM[c].bl.includes(b.id))o=Math.max(o,commFit(CM[c],g)>0?.02:.008);l-=o}const p=b.pd>.6?'D':b.pd<.4?'R':null;if(p&&g.opp&&g.opp[p]){const ln=g.opp[p].lane;if(ln!=='generic')l+=b.ln.includes(ln)?.12:-.06}return clamp(l,.05,.95)}
function blocK(g){const c=cacheOf(g);if(c._bk)return c._bk;const ax=axesOf(g);const rad=archOf(g).rad||.85,pk=planksOf(g),gp=g.pk||{};return c._bk=BLOCS.map(b=>{let a=Math.pow(Math.max(0,1-dist(ax,bpos(b,g))/rad),1.5);pk.forEach((p,k)=>{const L=PLV[p.lv]||PLV.main;if(p.fans.includes(b.id))a+=L.fan+(gp[k]||0);if(p.foe===b.id)a-=L.foe});return{a:clamp(a,0,1),v:1-blocLoy(b,g)}})}
const ethOf=g=>g.eth>0?g.eth:clamp(.25+.45*platStats(g).E+dnaEth(g),.1,.95);
function poolOf(e,g){const w=blocW(e),K=blocK(g),ta=clamp((ethOf(g)-.35)*1.2,-.3,.6),lean=(e.d-e.r)/100,d=dnaOf(g),tb=Math.min(.1,(archOf(g).to||0)+.02*(d.comm||[]).filter(c=>CM[c]&&CM[c].to).length);let p=0,r=0;
 BLOCS.forEach((b,i)=>{const v=w[i]*K[i].a*K[i].v*Math.min(1.05,b.to+(1-b.to)*ta+(b.to<.9?tb:0));p+=v;r+=v*(1-clamp(b.pd+lean*(1-Math.abs(2*b.pd-1))*.8,.02,.98))});return{p,fr:p?r/p:.5}}
function natPool(g){let V=0,P=0;for(const e of ENT){if(e.dist)continue;V+=e.votes;P+=poolOf(e,g).p*e.votes}return P/V}
/* Persuasion: making the case on an issue raises support for your stance and pulls voter groups toward you on that issue's axis.
 Government-reform issues cut across the spectrum, so they loosen party loyalty instead. */
const ISAX={};for(const is of ISSUES){const t={e:0,s:0,n:0};for(const l of is.lv)if(t[l.ax]!=null)t[l.ax]+=l.w||1;const m=Object.entries(t).sort((a,b)=>b[1]-a[1])[0];ISAX[is.id]=m[1]>0?m[0]:null}
const AXN={e:'economics',s:'social issues',n:'America\'s role in the world'};
const shiftOf=(g,id)=>(g.shift&&g.shift[id])||0;
const mySup=(g,id,e=NATE)=>g.dodge&&g.dodge[id]?natSup(NOPOS):clamp(sup(optOf(g,id),e)+shiftOf(g,id),4,96);
function persuade(g,id,str){if(g.dodge&&g.dodge[id])return null;str*=(styleOf(g).pers||1)*(dnaOf(g).arch==='cause'&&dnaCause(g)===id?1.5:1);g.shift=g.shift||{};g.bm=g.bm||{};
 const s0=mySup(g,id),p0=natPool(g),k0=blocK(g).map(k=>k.a);
 g.shift[id]=Math.min(12,shiftOf(g,id)+2.4*str*(1-shiftOf(g,id)/14));
 const a=ISAX[id];
 if(a){const you=axesOf(g)[a];for(const b of BLOCS){const o=g.bm[b.id]=g.bm[b.id]||{e:0,s:0,n:0};const tot=Math.abs(o.e)+Math.abs(o.s)+Math.abs(o.n);o[a]=clamp(o[a]+(you-(b[a]+o[a]))*.045*str*(1-.5*b.loy)*Math.max(0,1-tot/.4),-.22,.22)}}
 else g.lyd=Math.min(.05,(g.lyd||0)+.007*str);
 bump();const k1=blocK(g).map(k=>k.a),nw=natBW();
 const moved=BLOCS.map((b,i)=>[b,(k1[i]-k0[i])*nw[i]]).filter(x=>x[1]>.0003).sort((x,y)=>y[1]-x[1]).slice(0,2).map(x=>x[0].nm);
 return{s0,s1:mySup(g,id),p0,p1:natPool(g),moved,a}}
function coalHTML(g,n=10){const K=blocK(g),nw=natBW();
 const rows=BLOCS.map((b,i)=>({b,o:K[i].a*K[i].v,sh:nw[i],c:nw[i]*K[i].a*K[i].v,mv:g.bm&&g.bm[b.id]&&Math.abs(g.bm[b.id].e)+Math.abs(g.bm[b.id].s)+Math.abs(g.bm[b.id].n)>.03})).sort((x,y)=>y.c-x.c);
 const on=rows.filter((r,k)=>r.o>=.02||k<2).slice(0,n),off=rows.filter(r=>!on.includes(r));
 return`<div class="coal">${on.map(r=>`<div class="crow" title="${esc(r.b.d)}"><span class="cn">${r.b.nm}${r.mv&&r.o>=.02?' <em class="good">won over</em>':''}<small>${pct(r.sh,0)} of voters · ${r.b.pd>.6?'lean D':r.b.pd<.4?'lean R':'swing'}</small></span><span class="cb"><i style="width:${Math.round(Math.min(1,r.o)*100)}%"></i></span><span class="cv">${r.o<.02?'—':pct(r.o,0)}</span></div>`).join('')}</div>${off.length?`<small class="mute" style="display:block">Out of reach: ${off.map(r=>`<span title="${esc(r.b.d)}">${r.b.nm}</span>`).join(', ')}.</small>`:''}`}
function pathText(g){const ax=axesOf(g),dD=dist(ax,PARTY.D),dR=dist(ax,PARTY.R);
 if(Math.min(dD,dR)<.5){const p=dD<dR?'D':'R',o=p==='D'?'R':'D',nm=p==='D'?'Democrats':'Republicans',on=o==='D'?'Democrats':'Republicans';
  const top=ENT.filter(e=>!e.dist&&(p==='D'?e.d>e.r+8:e.r>e.d+8)).sort((a,b)=>poolOf(b,g).p-poolOf(a,g).p).slice(0,4).map(e=>e.id);
  return`<b>Your path:</b> replace the ${nm} where they are strongest. You can win over much of their base, so states like ${top.join(', ')} are winnable if you outpoll them. In closer states, splitting their vote mostly helps the ${on}.`}
 return`<b>Your path:</b> win the swing states with a three-way split. Loyal partisans won't leave either party, so deep-red and deep-blue states are out of reach for a centrist; aim for states where both parties are weak.`}
function coalBase(g){const K=blocK(g),nw=natBW();return BLOCS.map((b,i)=>[b,nw[i]*K[i].a*K[i].v]).sort((x,y)=>y[1]-x[1]).filter(x=>x[1]>.004).slice(0,2).map(x=>x[0].nm)}
