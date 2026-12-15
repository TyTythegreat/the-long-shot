/* ===== R9: help for new players in a presidential campaign =====
 The ballot team files petitions before each deadline. It is on for new campaigns; saves from before R9
 start with it off, and the advisor offers it. fillSchedule() books any open candidate and running-mate
 slots the way a sensible campaign would. Both only queue ordinary actions, so everything they book
 shows in the This turn tab and can be removed before the turn ends. */
const assistOf=g=>g.assist||(g.assist={ballot:false});

/* Petitions still needed for states whose deadline falls within `horizon` turns, sooner deadlines first,
 then the most electoral votes per dollar. */
function petitionPlan(g=G,horizon=2){
 const t=g.turn,inQ=ab=>g.queue.some(q=>(q.a==='pet'||q.a==='fee')&&q.s===ab);
 return STATES.filter(s=>{const x=g.st[s.ab];return x.status==='pending'&&dlTurn(s)<=t+horizon&&!qualified(x,s)&&!inQ(s.ab)})
  .map(s=>{const x=g.st[s.ab];if(FEE[s.ab])return{s,q:{a:'fee',s:s.ab,cost:FEE[s.ab]}};
   const n=Math.ceil(s.sig*1.25-x.sig);return n>0?{s,q:{a:'pet',s:s.ab,n,cost:n*cps(s)}}:null})
  .filter(Boolean)
  .sort((a,b)=>(dlTurn(a.s)<=t+1?0:1)-(dlTurn(b.s)<=t+1?0:1)||fullEV(b.s.ab)/(b.q.cost+.05)-fullEV(a.s.ab)/(a.q.cost+.05))}

/* When the turn ends: a deadline this turn or next may use almost all the money; one further off may use
 at most 60% of what is left, so the team never empties the account for a deadline it could meet later. */
function autoPetitions(g,rep){
 if(!g||g.phase!=='campaign'||!assistOf(g).ballot)return;
 const done=[],short=[];let spent=0;
 for(const{s,q}of petitionPlan(g)){const urgent=dlTurn(s)<=g.turn+1,cap=urgent?g.money-.5:(g.money-1.5)*.6;
  if(q.cost>cap&&urgent&&q.a==='pet'){const n=Math.ceil(s.sig*1.06-g.st[s.ab].sig);if(n>0&&n*cps(s)<=cap){q.n=n;q.cost=n*cps(s)}}  // short of money: a thinner cushion
  if(q.cost>cap){if(dlTurn(s)<=g.turn)short.push(s.ab);continue}
  g.money-=q.cost;spent+=q.cost;g.queue.push(q);done.push(s.ab)}
 if(done.length)rep.push(`Your ballot team filed for ${done.join(', ')} (${money(spent)}).`);
 if(short.length)rep.push(`Your ballot team could not afford ${short.join(', ')} before the deadline.`)}
Hooks.on('turn:start',autoPetitions,{id:'ballot-team'});

/* What the ballot team will spend at the end of this turn, so other spending leaves room for it. */
function petitionReserve(g=G){return assistOf(g).ballot?sum(petitionPlan(g,1).map(o=>o.q.cost)):0}

/* Book every open slot. Returns what was booked. Mirrors the steady campaign the balance bots play:
 money first when it runs low, debate prep when a debate is near and you can make the stage, the top story
 when your stance on it is popular, a media tour every other turn, then rallies and town halls in your best
 states; the running mate rallies or raises money. With money to spare it also buys light ads in up to two
 states and opens up to three field offices a turn, always leaving room for petitions that are due. It does not
 make the case for your unpopular positions or plan around the debates: that is the player's craft. */
function fillSchedule(){
 if(!G||G.phase!=='campaign')return[];
 const t=G.turn,booked=[],m0=G.money,res=petitionReserve(G);
 const put=q=>{if((q.cost||0)>G.money-res+1e-9&&q.cost)return false;if(q.slot&&slotUsed(q.slot)>=slotMax(q.slot))return false;
  G.money-=q.cost||0;G.queue.push(q);booked.push(q);return true};
 const has=a=>G.queue.some(q=>q.a===a);
 const tg=STATES.filter(s=>G.st[s.ab].status!=='off').map(s=>({s,v:((G.st[s.ab].poll||{}).t||0)*(1+fullEV(s.ab)/20)})).sort((a,b)=>b.v-a.v).map(o=>o.s);
 const rich=[...STATES].sort((a,b)=>b.w-a.w).slice(0,4);
 const stage=(G.poll||0)>=.12&&ballotEV(G)>=270,debSoon=debateTurns().some(d=>d>=t&&d<=t+3);
 let i=0,r=0,guard=0;
 while(slotUsed('c')<slotMax('c')&&guard++<10){let q;
  if(G.money-res<4&&!booked.some(b=>b.a==='fund'&&b.slot==='c'))q={a:'fund',s:rich[i%rich.length].ab,slot:'c'};
  else if(debSoon&&stage&&G.prep<3&&!has('prep'))q={a:'prep',slot:'c'};
  else if(!has('speech')&&G.hot&&!(G.dodge&&G.dodge[G.hot])&&mySup(G,G.hot)>=56)q={a:'speech',slot:'c',i:G.hot};
  else if(t%2===0&&!has('media'))q={a:'media',slot:'c'};
  else if(t%3===1&&!has('endorse')&&endorsable())q={a:'endorse',slot:'c'};
  else{const s=tg[r%Math.min(6,tg.length)];q={a:r%2?'town':'rally',s:s.ab,slot:'c'};r++}
  put(q);i++}
 if(slotUsed('v')<slotMax('v'))put(G.money-res<6?{a:'fund',s:(rich[1]||rich[0]).ab,slot:'v'}:{a:'rally',s:(tg[1]||tg[0]).ab,slot:'v'});
 let na=G.queue.filter(q=>q.a==='ads').length,nf=G.queue.filter(q=>q.a==='fo').length;
 if(G.money-res>12)for(const s of tg.slice(0,6)){if(na>=2||G.queue.some(q=>q.a==='ads'&&q.s===s.ab))continue;const c=adCost(s)*2;if(c<(G.money-res)*.15&&put({a:'ads',s:s.ab,l:2,cost:c}))na++}
 if(G.money-res>8&&t<12)for(const s of tg.slice(0,10))if(nf<3&&!G.st[s.ab].fo&&!G.queue.some(q=>q.a==='fo'&&q.s===s.ab)){const c=foCost(s);if(c<(G.money-res)*.1&&put({a:'fo',s:s.ab,cost:c}))nf++}
 booked.spent=m0-G.money;return booked}
const endorsable=()=>ENDS.some(e=>!G.endorse.includes(e[0]));
function fillToast(b){if(!b.length){toast('Your schedule is already full');return}
 const ev=b.filter(q=>q.slot).length,ads=b.filter(q=>q.a==='ads').length,fo=b.filter(q=>q.a==='fo').length;
 toast([ev?`Booked ${ev} event${ev>1?'s':''}`:'',ads?`ads in ${ads} state${ads>1?'s':''}`:'',fo?`${fo} field office${fo>1?'s':''}`:''].filter(Boolean).join(', ')+(b.spent>.001?` · ${money(b.spent)}`:''))}
