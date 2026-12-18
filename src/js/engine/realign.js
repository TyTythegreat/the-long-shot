/* ===== Realignment: replacing a major party =====
 Third parties that broke through did not beat both parties at once: they replaced one. The Republicans displaced
 the Whigs between 1854 and 1860; in Britain, Labour displaced the Liberals in the 1920s. Once a new party
 outpolls an old one, the old party's own voters start to see it as the wasted vote, and it comes apart.
 W.realign = {D:{e,gone,ms,ahead}, R:{...}, show}: e (0–1) is how far that party's coalition has come apart.
 - It grows each month your party outpolls it nationally (natPoll), faster the more of your voters would otherwise
   vote for it (rlRate), and jumps when you beat it in a November election. It ebbs while the party leads you.
 - At 1 the party collapses: a one-off event (realignEvent) in which many of its politicians can switch to you.
 What erosion does:
 1. The party's loyal floor gives way: you can take more of its voters (rlTake; shares() and worldRaceShares).
 2. Strategic voting runs both ways: in a race where a major party runs third behind you, part of its vote moves
    to the two leaders, mostly to whichever is closer to it (squeezeThird). Mild at first; a collapsing party bleeds.
 3. National support: you inherit part of its base, and the soft ceiling on support rises (standingParts).
 4. The "stop them" swing against a front-runner fades (consolidate, model/dna.js).
 Once one party has collapsed, the other stops eroding: you and it are the new two-party system.
 A campaign started straight in 2028 has no world and none of this (g.rl is unset). Saves: created on first use. */
const realignOf=(w=W)=>{if(!w)return null;if(!w.realign)w.realign={D:{e:0,gone:0,ms:0},R:{e:0,gone:0,ms:0},show:0};return w.realign};
/* How close your party is to p: the share of your voters who would otherwise vote for it (0.2–0.8). */
const rlProx=(w,p)=>{const f=partyFR(w);return p==='R'?f:1-f};
/* A party comes apart faster when you are fishing in its own pond. */
const rlRate=(w,p)=>.3+1.4*rlProx(w,p);
const rlE=(w,p)=>w&&w.realign?w.realign[p].e:0;
const rlMaxE=w=>Math.max(rlE(w,'D'),rlE(w,'R'));
/* The most of a party's vote you can take, from its usual limit k, once its coalition is e of the way to collapse. */
const rlTake=(k,e)=>k+(1-k)*.75*(e||0);
/* The national race today: your support and what is left to each major party. */
function natPoll(w=W){const S=hqStanding(w),fc=forecastFor(w.hq?w.hq.y:w.year||2028,w);let L=0,V=0;
 for(const s of STATES){L+=(fc.lean[s.ab]||0)*s.votes;V+=s.votes}L/=V;
 const O=.02,D0=(1-O)*clamp(.5+L/200,.05,.95),R0=1-O-D0,fR=partyFR(w),rl=realignOf(w);
 const rD=Math.max(D0*(1-rlTake(.62,rl.D.e)),D0-S*(1-fR)),rR=Math.max(R0*(1-rlTake(.62,rl.R.e)),R0-S*fR),k=Math.max(0,1-S-O)/(rD+rR);
 return{P:S,D:rD*k,R:rR*k}}
/* In a race where the weaker major party runs third behind you, some of its voters give up on it.
 sh: {t,d,r,...} (fr/fd, the votes taken from each party, are kept in step); e: {D,R} erosion; fR: your lean to R. */
function squeezeThird(sh,e,fR){const k=sh.d<=sh.r?'d':'r';if(sh[k]>=sh.t||sh[k]<=0)return sh;
 const other=k==='d'?'r':'d',p=k==='d'?'D':'R',prox=p==='R'?fR:1-fR,second=Math.min(sh.t,sh[other]);
 const q=clamp((second-sh[k])/.15,0,1)*(.18+.42*(e[p]||0)),mv=sh[k]*q,o={...sh};
 o[k]-=mv;o.t+=mv*prox;o[other]+=mv*(1-prox);if(o.fr!=null){if(k==='r')o.fr+=mv*prox;else o.fd+=mv*prox}
 return o}
/* What a campaign built from the world carries: each party's erosion and your lean. */
const rlCampaign=w=>({D:rlE(w,'D'),R:rlE(w,'R'),fr:partyFR(w)});

const RL_MS=[[.25,p=>`Polls show a growing share of ${RNAME[p]} voters calling their own party a wasted vote. Your party is the reason.`],
 [.5,p=>`${RNAME[p]} donors and county parties start to defect. Commentators say the party's coalition is coming apart.`],
 [.75,p=>`${RNAME[p]} leaders talk openly about folding into your party or starting over. Their base is leaving.`]];
function rlBump(w,p,amt,why,rep){const r=w.realign[p];if(r.gone)return;r.e=+Math.min(1,r.e+amt).toFixed(4);
 if(why){if(rep)rep.push(why);hqNews(why,'good',w)}rlCheck(w,p,rep)}
function rlCheck(w,p,rep){const rl=w.realign,r=rl[p];
 while(r.ms<RL_MS.length&&r.e>=RL_MS[r.ms][0]){const t=RL_MS[r.ms][1](p);r.ms++;if(rep)rep.push(t);hqNews(t,'good',w)}
 if(r.e>=1&&!r.gone){r.gone=w.hq?w.hq.y:w.year;rl.show=p;recordAct(w,`Broke the ${RNAME[p]}' coalition apart`)}}

/* Each month: outpoll a party and its voters drift away; trail it and they drift back. */
addOrgPhase({id:'realign',run(w,rep){const rl=realignOf(w),q=natPoll(w),k=diffHQ(w).threat;
 for(const p of RIV){const r=rl[p];if(r.gone)continue;const gap=q.P-q[p],two=rl[p==='D'?'R':'D'].gone;   // once one party is gone, you and the other are the two parties
  if(gap>0&&!two){if(!r.ahead){r.ahead=1;const t=`Your party now polls ahead of the ${RNAME[p]} nationally. If it lasts, their voters will start to see them as the wasted vote.`;if(rep)rep.push(t);hqNews(t,'good',w)}
   r.e=+Math.min(1,r.e+.011*clamp(gap/.05,.2,1)*rlRate(w,p)/k).toFixed(4)}
  else if(two)r.e=+Math.max(0,r.e-.01).toFixed(4);
  else{if(r.ahead&&gap<-.02){r.ahead=0;hqNews(`The ${RNAME[p]} pull back ahead of your party in national polls.`,'bad',w)}
   r.e=+Math.max(0,r.e-.005*k).toFixed(4)}
  rlCheck(w,p,rep)}}},{after:'rivals'});

/* November of an even year: beating a party at the ballot box shakes it far more than any poll. */
Hooks.on('election:world',(w,rec)=>{if(!w.hq||rec.year%2)return;const rl=realignOf(w),pc=presRecord(w,rec.year),q=natPoll(w);
 for(const p of RIV){if(rl[p].gone||rl[p==='D'?'R':'D'].gone)continue;const lp=p.toLowerCase();
  if(pc){if(pc.pv.t>pc.pv[lp]){const first=!rl[p].beat;rl[p].beat=(rl[p].beat||0)+1;
    rlBump(w,p,.28*rlRate(w,p),`Your nominee finished ahead of the ${RNAME[p]} nominee${first?': the first time a new party has outpolled a major party since Theodore Roosevelt in 1912':''}. Their coalition is shaken.`)}
   else if(pc.pv.t>pc.pv[lp]-.03)rlBump(w,p,.08*rlRate(w,p))}
  else if(q.P>q[p])rlBump(w,p,.12*rlRate(w,p),`Your party outpolled the ${RNAME[p]} in this year's elections. More of their voters are giving up on them.`)}},{id:'realign'});

/* The collapse: a one-off event. Its politicians in states where you are strong can come over. */
function rlSwitchers(w,p){const o=orgOf(w),strong=ab=>(o.chapters[ab]||0)>=35,out={st:[],house:0};
 for(const x of Object.values(w.offices)){if(!strong(x.st))continue;
  if((x.kind==='senate'||x.kind==='governor')&&x.holder&&x.holder.party===p&&Math.random()<.5)out.st.push(x);
  if(x.kind==='house'&&x.split&&x.split[p])out.house+=Math.floor(x.split[p]*.35)}
 return out}
function realignEvent(next){const w=W,rl=realignOf(w),p=rl.show;rl.show=0;if(!p){next();return}
 const o=orgOf(w),nm=RNAME[p],sw=rlSwitchers(w,p),n=sw.st.length+sw.house;
 const join=()=>{for(const x of sw.st)Object.assign(x.holder,{party:'P',caucus:'P',ap:50,q:x.holder.q||6,defected:p});
  for(const x of Object.values(w.offices))if(x.kind==='house'&&x.split&&x.split[p]&&(o.chapters[x.st]||0)>=35){const m=Math.floor(x.split[p]*.35);x.split[p]-=m;x.split.P=(x.split.P||0)+m;x.control=controlOf(x.split)}};
 ask({k:'Realignment',ic:'news',title:`The ${nm} are breaking apart`,
  body:`Your party has beaten the ${nm} often enough that their own voters, donors and county parties are walking away. Historians are already comparing it to the Whigs in the 1850s. From now on most of their old voters are up for grabs, and you are one of the country's two main parties.${n?`<br><br>${n} of their officeholders in states where your chapters are strong ask to join you.`:''}`,
  choices:[...(n?[{t:'Open the doors',h:`${n} officeholder${n>1?'s':''} join; some of your members object`,fx:()=>{join();o.unity-=6;o.reputation-=2;o.treasury+=4;
    const t=`${n} former ${nm} officeholder${n>1?'s':''} join your party, along with their donors.`;recordAct(w,`Took in ${n} former ${nm}`);hqNews(t,'good',w);return t}}]:[]),
   {t:'Take their voters, not their politicians',h:'Your members cheer; their officeholders stay where they are',fx:()=>{o.reputation+=4;o.unity+=4;
    const t=`Your party welcomes ${nm} voters but not their politicians. The rump of the old party fights on.`;hqNews(t,'good',w);return t}}]},next)}
