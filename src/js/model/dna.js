/* ===== Party DNA: what kind of party you are, beyond ideology ===== */
const REG={NE:'the Northeast',S:'the South',MW:'the Midwest',W:'the West'};
const ARCH=[
 {id:'tent',n:'Big-tent coalition',d:'Room for anyone tired of the two parties. Wide reach, softer support.',fx:'Every voter group a little more open · less enthusiasm',loy:.015,eth:-.04},
 {id:'move',n:'Grassroots movement',d:'Built from the bottom up by volunteers and small donors.',fx:'More volunteers and small donors · cheaper petitions · big donors wary',vol:1.4,small:1.25,big:.6,pet:.8,eth:.03,money:.8},
 {id:'cause',n:'Single-cause party',d:'One issue above all, the way the Greens put climate first or the Prohibition Party put alcohol first.',fx:'Your cause weighs 2× with voters and persuades faster',eth:.05,pick:'cause'},
 {id:'region',n:'Regional party',d:'A party of one part of the country, in the tradition of the Dixiecrats or Wallace\'s American Independent Party.',fx:'+5 pts, more name recognition and cheaper petitions in your region · −2 pts elsewhere',pick:'region'},
 {id:'person',n:'Personality vehicle',d:'The party is its candidate. Voters follow the person more than the platform.',fx:'+1 charisma, +2 media · platform matters less · reaches further across the spectrum',aw:.6,rad:.9,cha:1,med:2,cons:-.004},
 {id:'tech',n:'Technocratic party',d:'Experts, evidence and spreadsheets. Credible, rarely exciting.',fx:'More credibility · debate plans land more often · less enthusiasm',cons:.01,eth:-.06,deb:{plan:.08}},
 {id:'faith',n:'Faith-based party',d:'Rooted in congregations, like the Christian democratic parties of Europe.',fx:'Church volunteers · religious voters more open · secular voters cool',vol:1.25,bl:{faith:.15,dmain:.05,prog:-.15,lib:-.1}},
 {id:'labor',n:'Labor party',d:'Backed by unions and working people.',fx:'+$4M from unions · blue-collar and union-heavy groups more open · business donors hostile',money0:4,big:.5,bl:{blue:.08,dmain:.05,est:-.08}},
 {id:'protest',n:'Anti-system protest',d:'Burn it down. A voice for people who have given up on voting.',fx:'Nonvoters turn out · party loyalty weakens · less credibility',to:.1,lyd:.025,cons:-.008,N:.03},
 {id:'biz',n:'Business-backed party',d:'Bankrolled by executives who want a pro-growth alternative.',fx:'+50% money and big donors · fewer small donors · less enthusiasm',money:1.5,big:1.5,small:.7,eth:-.07}];
const COMM=[
 {id:'young',pl:-25,n:'Young voters',d:'Under 30: rent, student debt, climate and jobs.',is:['housing','edu','climate','tech'],tg:{tech:1.3,housing:1.3},rg:{W:1.1,NE:1.1},to:1,bl:['prog','oleft']},
 {id:'seniors',pl:10,n:'Seniors',d:'Retirees who vote in every election.',is:['entitle','health'],tg:{seniors:1.5},bl:['dmain','est']},
 {id:'union',pl:-12,n:'Union households',d:'Pay, pensions and factory jobs.',is:['labor','trade','infra'],tg:{rust:1.6},rg:{MW:1.2},bl:['blue','dmain']},
 {id:'rural',pl:35,n:'Rural America',d:'Farms, guns, energy and small towns.',is:['ag','guns','climate'],tg:{farm:1.5,guns:1.3,energy:1.2},lean:1,bl:['faith','pop']},
 {id:'suburb',pl:-8,n:'Suburban women',d:'Schools, health care, abortion and safety.',is:['health','abort','edu','guns'],swing:1,bl:['lib','mod']},
 {id:'black',pl:-75,n:'Black voters',d:'Jobs, justice, voting rights and health care.',is:['econ','crime','democ','health'],rg:{S:1.8},lean:-1,bl:['dmain']},
 {id:'latino',pl:-18,n:'Latino voters',d:'Cost of living, jobs, immigration and family.',is:['housing','econ','immig','family'],tg:{border:1.8},rg:{W:1.3},bl:['dmain','mod','pop']},
 {id:'evang',pl:55,n:'Evangelicals',d:'Faith, life and family.',is:['abort','culture','family'],rg:{S:1.5,MW:1.15},lean:1,bl:['faith']},
 {id:'vets',pl:20,n:'Veterans and military families',d:'Defense, the VA and respect for service.',is:['foreign','health'],tg:{military:1.6},bl:['est','pop','mod']},
 {id:'small',pl:15,n:'Small-business owners',d:'Taxes, regulation and red tape.',is:['econ','govt','labor'],bl:['libr','est','mod']},
 {id:'techw',pl:-30,n:'Tech workers',d:'AI, privacy, skilled immigration and housing costs.',is:['tech','privacy','immig','housing'],tg:{tech:1.8},bl:['prog','libr','lib']},
 {id:'nonv',pl:0,n:'Nonvoters and the disillusioned',d:'A third of adults skip presidential elections. Bring them in.',is:['reform','econ'],to:1,bl:['oleft','mod','blue']}];
const COMMAX=3,PKMAX=3;
const STYLE=[
 {id:'hope',n:'Hopeful and unifying',d:'Optimism, decency, "we can fix this together."',fx:'Steady credibility · personal stories land · attacks on you hurt less',cons:.004,eth:.02,atk:.92,deb:{story:.08,both:-.04}},
 {id:'anger',n:'Angry populist',d:'Name the villains and channel the fury.',fx:'Big enthusiasm · calling out both parties lands · draws more attacks',eth:.05,cons:-.006,atk:1.25,deb:{both:.1,zing:.04}},
 {id:'wonk',n:'Wonkish and serious',d:'White papers, costed plans, no gimmicks.',fx:'More credibility · detailed plans land · zingers fall flat · less excitement',cons:.008,eth:-.05,deb:{plan:.1,zing:-.08}},
 {id:'radical',n:'Radical and bold',d:'Big ideas, no apologies.',fx:'Speeches persuade 25% more · more enthusiasm · less credibility',eth:.05,cons:-.006,pers:1.25},
 {id:'folksy',n:'Folksy and traditional',d:'Plain talk, front porches and county fairs.',fx:'Stories land · rallies and town halls work 20% better · less online buzz',deb:{story:.1},ground:1.2,cons:.003,N:-.02},
 {id:'meme',n:'Irreverent and online',d:'Livestreams, memes and podcasts.',fx:'Name recognition rises faster · media tours pay off more · zingers land · less credibility',N:.05,media:1.4,deb:{zing:.12},cons:-.006}];
const GOALS=[
 {id:'win',n:'Win the White House',d:'270 electoral votes, or a win in the House.',chk:(g,r,w)=>[w==='t',w==='t'?'You won the presidency.':'You fell short of the presidency.']},
 {id:'king',n:'Play kingmaker',d:'Deny both parties 270 so the House decides, or win outright.',chk:(g,r,w)=>{const ok=(r.ev.d<270&&r.ev.r<270)||w==='t';return[ok,ok?'Neither party reached 270 on its own. Washington has to deal with you now.':'One party still reached 270 without you.']}},
 {id:'future',n:'Build a party for 2032',d:'5% of the vote earns federal funding next time; 15% makes you a fixture.',chk:(g,r)=>{const v=r.pv.t;return[v>=.05,v>=.15?`${pct(v)}: a permanent force in American politics, with federal funding locked in for 2032.`:v>=.05?`${pct(v)}: enough for federal matching funds in 2032.`:`${pct(v)}: short of the 5% needed for federal funding.`]}},
 {id:'region',n:'Regional breakthrough',d:'Win at least three states in your region.',chk:(g,r)=>{const rg=dnaRegion(g),n=STATES.filter(s=>s.region===rg&&r.ent[s.ab].win==='t').length;return[n>=3,`You won ${n} state${n===1?'':'s'} in ${REG[rg]}.`]}},
 {id:'cause',n:'Change the national conversation',d:'Get your cause to 55% support, or force a major party to adopt it.',chk:(g,r)=>{const c=dnaCause(g),v=mySup(g,c),co=!!g.coopt[c];return[v>=55||co,co?`A major party adopted your ${IM[c].n.toLowerCase()} position. That is how movements win.`:`Support for your position on ${IM[c].n.toLowerCase()} finished at ${Math.round(v)}%.`]}},
 {id:'punish',n:'Punish a party',d:'Make the party that let its voters down lose the election.',chk:(g,r,w)=>{const p=dnaOf(g).punish||'R',lost=w!==p.toLowerCase();return[lost&&r.pv.t>=.05,lost?`The ${pname(p)} lost${r.pv.t>=.05?', and your votes helped make it happen.':', but your share was too small to claim credit.'}`:`The ${pname(p)} won anyway.`]}}];
const PLV={main:{n:'Mainstream',fan:.06,foe:.03,eth:0},bold:{n:'Bold',fan:.1,foe:.06,eth:.02},fringe:{n:'Fringe',fan:.15,foe:.1,eth:.04}};
const AM=Object.fromEntries(ARCH.map(a=>[a.id,a])),CM=Object.fromEntries(COMM.map(c=>[c.id,c])),YM=Object.fromEntries(STYLE.map(a=>[a.id,a])),GM=Object.fromEntries(GOALS.map(a=>[a.id,a])),BM=Object.fromEntries(BLOCS.map(b=>[b.id,b]));
const DEFDNA={arch:'tent',cause:'econ',region:null,comm:[],style:'hope',goal:'win',punish:'R',planks:[]};
const dnaOf=g=>g.dna||DEFDNA;
const archOf=g=>AM[dnaOf(g).arch]||AM.tent,styleOf=g=>YM[dnaOf(g).style]||YM.hope,goalOf=g=>GM[dnaOf(g).goal]||GM.win;
const dnaRegion=g=>dnaOf(g).region||SM[g.cand.home].region;
const dnaCause=g=>dnaOf(g).cause||'econ';
const planksOf=g=>(dnaOf(g).planks||[]).filter(p=>p.t&&p.t.trim()&&p.fans&&p.fans.length);
const dnaEth=g=>(archOf(g).eth||0)+(styleOf(g).eth||0)+sum(planksOf(g).map(p=>PLV[p.lv].eth));
function commFit(c,g){const e={r:50+c.pl/2,d:50-c.pl/2};let f=0;for(const id of c.is)f+=g.dodge&&g.dodge[id]?-.3:clamp((mySup(g,id,e)-50)/16,-1,1);return f/c.is.length}
let COMMAVG=null;
function commGeo(c,e){const s=e.st;let m=1;for(const t of s.tags)if(c.tg&&c.tg[t])m*=c.tg[t];if(c.rg&&c.rg[s.region])m*=c.rg[s.region];const L=stLean(e);
 if(c.lean)m*=Math.max(.3,1+.4*L*c.lean);if(c.swing)m*=Math.max(.4,1.3-.6*Math.abs(L));
 if(!COMMAVG){COMMAVG={};for(const k of COMM){let V=0,W=0;for(const x of ENT){if(x.dist)continue;V+=x.votes;W+=x.votes*commGeo0(k,x)}COMMAVG[k.id]=W/V}}
 return m/COMMAVG[c.id]}
function commGeo0(c,e){const s=e.st;let m=1;for(const t of s.tags)if(c.tg&&c.tg[t])m*=c.tg[t];if(c.rg&&c.rg[s.region])m*=c.rg[s.region];const L=stLean(e);if(c.lean)m*=Math.max(.3,1+.4*L*c.lean);if(c.swing)m*=Math.max(.4,1.3-.6*Math.abs(L));return m}
/* Extra pull per state from party type, region and the communities you court. */
function dnaBonus(e,g){const d=dnaOf(g),a=archOf(g);let b=0;
 if(d.arch==='region')b+=e.st.region===dnaRegion(g)?.05:-.02;
 for(const id of d.comm||[]){const c=CM[id];if(c)b+=.008*commFit(c,g)*commGeo(c,e)}
 return b}
function petMult(s){if(!G)return 1;const a=archOf(G);return(a.pet||1)*(dnaOf(G).arch==='region'&&s.region===dnaRegion(G)?.6:1)}
function goalNow(g){const d=dnaOf(g),go=goalOf(g),ev=projEV(g);
 switch(go.id){
  case'win':return`Projected: ${ev.t} electoral votes. You need 270.`;
  case'king':return ev.d<270&&ev.r<270?`On track: neither party is projected to reach 270 (D ${ev.d}, R ${ev.r}).`:`Not yet: the ${ev.d>=270?'Democrats':'Republicans'} are projected to reach 270 on their own.`;
  case'future':return`Polling ${pct(g.poll||0)}. You need 5% for federal funding, 15% to be a fixture.`;
  case'region':{const rg=dnaRegion(g),n=STATES.filter(s=>s.region===rg&&g.st[s.ab].poll&&g.st[s.ab].poll.t>Math.max(g.st[s.ab].poll.d,g.st[s.ab].poll.r)).length;return`Leading in ${n} of the 3 states you need in ${REG[rg]}.`}
  case'cause':{const c=dnaCause(g);return`Your position on ${IM[c].n.toLowerCase()} has ${Math.round(mySup(g,c))}% support. You need 55%, or a major party to adopt it.`}
  case'punish':return`The ${pname(d.punish||'R')} are ${(d.punish==='D'?g.pollD>g.pollR:g.pollR>g.pollD)?'still ahead':'trailing'} nationally.`}}
function projEV(g){const ev={t:0,d:0,r:0};for(const e of ENT){const p=e.dist?g.dp[e.id]:g.st[e.id].poll;if(!p)continue;const w=p.t>p.d&&p.t>p.r?'t':p.d>p.r?'d':'r';ev[w]+=e.ev}return ev}
function momentum(g){const h=g.hist;if(!h||h.length<3)return 0;return clamp((h[h.length-1].t-h[h.length-3].t)*1.2,-.04,.06)}
function consid(e,g,preview){
 const s=e.st,bg=BG[g.cand.bg],ax=axesOf(g);
 let c=DIFF[g.diff].base+KP*poolOf(e,g).p+.1*(archOf(g).aw||1)*appeal(e,g)+dnaBonus(e,g)+(s.perot-19)/100*1.0+fit(e,g)+(g.cand.exp-5)*.004+(bg.cred||0)+gapBonus(e,g);
 if(!preview){const x=g.st[s.ab];c+=x.pers-x.att+g.mods.cons+momentum(g)}
 return clamp(c,.02,.75)}
function viab(g){const df=DIFF[g.diff],p=g.poll==null?.04:g.poll;let v=df.vf+(1-df.vf)*Math.min(1,p/.35)+(g.mods.viab||0);if(lvVal(g,LV.rcv)===0)v+=.02;return clamp(v,.3,1)}
function shares(e,g,mode){
 const s=e.st,x=g.st[s.ab],fin=mode==='final'?g.fin.err:null;
 let sw=g.env+(g.bounce.R-g.bounce.D);
 if(s.ab===g.opp.R.home)sw+=3;if(s.ab===g.opp.D.home)sw-=3;
 if(fin)sw+=fin.sw+fin.reg[s.region]*40;
 const R0=e.r/100+sw/200,D0=e.d/100-sw/200,O0=Math.max(.008,1-R0-D0);
 const aw=1-(1-g.N)*(1-x.lc);
 let v=viab(g);if(RCV.has(s.ab))v=.5+.5*v;
 let T=aw*consid(e,g)*v*consolidate(g)*(g.tire||1);const raw=T;   // g.tire: time for a change, after your party has held the White House two terms
 if(fin){
  const gotv=x.fo?(g.staff.field?.07:.05):0;
  T*=(.84+.16*v)*(1+gotv);
  T*=Math.max(.3,1+fin.nat*3+fin.reg[s.region]*2.5+fin.st[e.id]*2.5);
  if(g.bankN)T=.3*(g.bank[e.id]/g.bankN)*.96+.7*T;
 }
 if(x.status==='writein')T*=.06;else if(x.status==='off')T=0;
 T=clamp(T,0,.88);
 if(g.cap)T=softCap(T,strengthCap(g,s.ab));
 const fo=Math.min(O0*.6,T),rest=T-fo;
 const fR=clamp(poolOf(e,g).fr+.5*laneShift(g)+gapTilt(g),.06,.94);
 /* Partisan floor: roughly half of each party's voters are loyalists who will not leave it for anyone,
  so the share you can take from a party flattens out well before it collapses.
  A party close to one side can win over much more of that side's wing, as Sanders did in Vermont. */
 const k=DIFF[g.diff].loyal,rc=partyReach(g),rl=g.rl;let kR=k+.85*Math.max(0,rc.R-rc.D),kD=k+.85*Math.max(0,rc.D-rc.R);
 if(rl){kR=rlTake(kR,rl.R);kD=rlTake(kD,rl.D)}   // a party coming apart can't hold its loyalists (engine/realign.js)
 const tR=softCap(rest*fR,kR*R0),tD=softCap(rest*(1-fR),kD*D0);T=fo+tR+tD;
 const out={t:T,d:D0-tD,r:R0-tR,o:O0-fo,fr:tR,fd:tD,raw};return rl?squeezeThird(out,rl,fR):out}
/* How much of each party's coalition sits near you: the more of it you reach, the more of its voters you can win. */
function partyReach(g){const c=cacheOf(g);if(c._rc)return c._rc;const K=blocK(g),nw=natBW();let r=0,rw=0,d=0,dw=0;BLOCS.forEach((b,i)=>{const a=K[i].a,v=K[i].v;r+=nw[i]*(1-b.pd)*v*a;rw+=nw[i]*(1-b.pd)*v;d+=nw[i]*b.pd*v*a;dw+=nw[i]*b.pd*v});return c._rc={R:r/rw,D:d/dw}}
/* A campaign launched by a party you built is held under a ceiling in each state: the party's national
 standing, lifted by its chapter there (and the nominee's home state). Campaigning moves you toward the
 ceiling; only building the party raises it. Campaigns started straight in 2028 have no ceiling. */
const capFactor=ch=>.45+1.05*(ch||0)/100;
const strengthCap=(g,ab)=>g.cap.n*capFactor(g.cap.ch[ab])*(ab===g.cand.home?1.3:1);
const softCap=(w,c)=>c<=0?0:w/Math.pow(1+Math.pow(w/c,4),1/4);
/* "Stop them" effect: once you lead the national race, both parties' voters consolidate against you. */
const consolidate=g=>{const p=g.poll||0,lead=p-Math.max(g.pollD||0,g.pollR||0),E=g.rl?Math.max(g.rl.D,g.rl.R):0;return lead>-.04?clamp(1-.9*Math.max(0,p-.25)*(1-.7*E),.78,1):1};   // fades once a major party is breaking apart
function computePolls(g){
 const acc=g.staff.poll?.012:.025;let V=0,T=0,Dd=0,Rr=0,FD=0,FR=0;g.raw={};
 for(const e of ENT){const x=shares(e,g);g.raw[e.id]=x.raw;
  const t=Math.max(0,x.t+gauss()*acc*.9),d=Math.max(.01,x.d+gauss()*acc),r=Math.max(.01,x.r+gauss()*acc),tot=t+d+r+x.o;
  let p={t:t/tot,d:d/tot,r:r/tot};const old=e.dist?g.dp[e.id]:g.st[e.id].poll;
  if(old&&!g.staff.poll)p={t:.35*old.t+.65*p.t,d:.35*old.d+.65*p.d,r:.35*old.r+.65*p.r};
  if(e.dist)g.dp[e.id]=p;else g.st[e.id].poll=p;
  if(!e.dist){V+=e.votes;T+=x.t*e.votes;Dd+=x.d*e.votes;Rr+=x.r*e.votes;FD+=x.fd*e.votes;FR+=x.fr*e.votes}}
 const nt=T/V,nd=Dd/V,nr=Rr/V;
 g.hurt=FD>FR?'D':'R';g.takeR=FR/((FD+FR)||1);
 g.nat5=POLLSTERS.map(n=>{const t=clamp(nt+gauss()*.014,0,1),d=nd+gauss()*.014,r=nr+gauss()*.014,k=(t+d+r)||1;return{n,t,d:d,r:r}});
 g.poll=sum(g.nat5.map(p=>p.t))/5;g.pollD=sum(g.nat5.map(p=>p.d))/5;g.pollR=sum(g.nat5.map(p=>p.r))/5;g.trueT=nt}
function ballotEV(g){return sum(ENT.filter(e=>{const x=g.st[e.st.ab];return x.status==='on'||(x.status==='pending'&&dlTurn(e.st)>=g.turn)}).map(e=>e.ev))}
function onBallot(g){return STATES.filter(s=>g.st[s.ab].status==='on').length}
function donorMult(g){return clamp(1+.06*platStats(g).Dn,.4,1.7)}
function ethBase(g){return clamp(.25+.45*platStats(g).E+BG[g.cand.bg].eth+(g.vp.b.eth||0)+dnaEth(g),.1,.95)}
const slotMax=k=>k==='c'?3+(G.staff.mgr?1:0):1;
const slotUsed=k=>G.queue.filter(q=>q.slot===k).length;
const oppN=p=>G.opp[p].name;
const pname=p=>p==='D'?'Democrats':'Republicans';
function byTag(g,t,a){for(const s of STATES)if(s.tags.includes(t))g.st[s.ab].pers+=a}
function byRegion(g,r,a){for(const s of STATES)if(s.region===r)g.st[s.ab].pers+=a}
function news(text,k='info'){G.news.unshift({t:G.turn,x:text,k});G.news.length=Math.min(G.news.length,60)}

