/* ===== Events ===== */
const ENDS=[
 ['labor','A national federation of labor unions',g=>{byTag(g,'rust',.025);g.vol+=2500;return'+2.5 pts across the Rust Belt and 2,500 volunteers'}],
 ['country','A chart-topping country music star',g=>{byRegion(g,'S',.012);byRegion(g,'MW',.01);g.N+=.02*(1-g.N);return'More name recognition in the South and Midwest'}],
 ['late','A beloved late-night host',g=>{g.N+=.03*(1-g.N);g.eth+=.04;return'Name recognition and enthusiasm rise'}],
 ['paper','A Pulitzer-winning newspaper editorial board',g=>{g.mods.cons+=.006;return'+0.6 pts with voters nationwide'}],
 ['joint','A former chairman of the Joint Chiefs',g=>{byTag(g,'military',.02);g.mods.cons+=.003;return'Credibility on security, stronger in military states'}],
 ['pod','The most-downloaded podcaster in America',g=>{g.N+=.04*(1-g.N);g.eth+=.05;g.vol+=1500;return'A wave of young voters and volunteers'}],
 ['caucus','Forty former members of Congress from both parties',g=>{g.mods.cons+=.008;return'+0.8 pts with voters nationwide'}],
 ['phil','A billionaire philanthropist',g=>{g.money+=8;return'$8M for the campaign'}],
 ['nba','An NBA superstar',g=>{g.N+=.03*(1-g.N);g.eth+=.04;return'Name recognition and enthusiasm rise'}],
 ['govx','A popular former swing-state governor',g=>{const s=pick(['PA','MI','WI','AZ','GA','NC','NV']);g.st[s].pers+=.05;return`+5 pts in ${SM[s].name}`}]
];
const strongest=g=>STATES.filter(s=>g.st[s.ab].poll).sort((a,b)=>g.st[b.ab].poll.t-g.st[a.ab].poll.t)[0];
const EVENTS=[
 {id:'posts',once:1,make:g=>({k:'Opposition research',title:'Old posts resurface',body:`A reporter digs up ${esc(g.cand.name)}'s posts from 2014 mocking ${pick(['farmers','people who drive pickup trucks','both parties\' voters','the entire state of Ohio'])}. Cable news is running the screenshots on a loop.`,choices:[
  {t:'Apologize, sincerely',h:'Small, certain hit',fx:g=>{g.mods.cons-=.004;g.eth-=.02;return'The apology lands as genuine and the story fades in two days.'}},
  {t:'Double down',h:'Fires up supporters; swing voters may balk',fx:g=>{g.eth+=.06;if(Math.random()<.55){g.mods.cons-=.014;return'Supporters love the defiance. Swing voters wince.'}g.mods.cons+=.004;return'Voters admire the refusal to grovel. It works.'}},
  {t:'Say nothing',h:'A coin flip',fx:g=>{if(Math.random()<.5)return'The news cycle moves on before it sticks.';g.mods.cons-=.012;return'Silence reads as evasive. The story drags on for a week.'}}]})},
 {id:'viral',make:g=>({k:'Breakout moment',title:'Your podcast interview goes viral',body:`Three hours, no notes. ${esc(g.cand.name)}'s long-form interview passes 30 million views and the clips are everywhere.`,choices:[
  {t:'Launch a merch drop',h:'Cash in',fx:g=>{g.N+=.03*(1-g.N);g.money+=1.5;return'Name recognition up, and $1.5M in merch sales.'}},
  {t:'Turn viewers into volunteers',h:'Grow the army',fx:g=>{g.N+=.03*(1-g.N);g.vol+=3000;return'Name recognition up, and 3,000 new volunteers sign up.'}}]})},
 {id:'gaffe',make:g=>{const p=pick(['D','R']);return{k:'Campaign trail',title:`${oppN(p)} stumbles`,body:`A hot-mic recording catches ${esc(oppN(p))} dismissing voters in ${pick(['small towns','the suburbs','the Rust Belt','the South'])}. It leads every newscast.`,choices:[
  {t:'Pile on hard',h:'Energizes your base, draws fire',fx:g=>{g.env+=p==='D'?1.2:-1.2;g.eth+=.04;g.st[g.cand.home].att+=.01;return`${oppN(p)} slips in the polls, and the ${pname(p)} start targeting you back.`}},
  {t:'Stay above the fray',h:'Look presidential',fx:g=>{g.env+=p==='D'?1:-1;g.mods.cons+=.005;return'Voters notice the contrast. You gain with independents.'}}]}}},
 {id:'recession',make:g=>({k:'Economy',title:'Recession warning',body:'The yield curve inverts again and two major retailers announce layoffs. Economists put recession odds at 60%. As the party in the White House, Republicans take the blame.',choices:[
  {t:'Unveil an emergency jobs plan ($1M rollout)',h:'Works if voters like your economic plan',fx:g=>{g.money-=1;g.sal.econ=Math.min(1.9,(g.sal.econ||1)+.25);g.env-=1;const s=natSup(optOf(g,'econ'));if(s>52){g.mods.cons+=.007;return'Your plan gets wall-to-wall coverage and decent reviews.'}g.mods.cons-=.003;return'Economists pan the plan. It fizzles.'}},
  {t:'Blame both parties',h:'Safe and popular',fx:g=>{g.sal.econ=Math.min(1.9,(g.sal.econ||1)+.25);g.env-=1;g.eth+=.03;return'"They both ran up the debt." The line gets applause.'}}]})},
 {id:'hurricane',make:g=>{const s=pick(['FL','LA','TX','NC','SC']);return{k:'Disaster',title:`Hurricane strikes ${SM[s].name}`,body:`A Category 4 storm makes landfall in ${SM[s].name}. Hundreds of thousands are without power.`,choices:[
  {t:'Pause your ads there and volunteer on the ground',h:'Earns trust locally',fx:g=>{g.st[s].pers+=.04;g.st[s].lc+=.05;return`Footage of your team hauling supplies plays across ${SM[s].name}.`}},
  {t:'Raise money for relief',h:'National goodwill',fx:g=>{g.N+=.01*(1-g.N);g.st[s].pers+=.02;return'Your supporters raise $4M for relief groups. Good press follows.'}},
  {t:'Keep campaigning as planned',h:'Risky optics',fx:g=>{g.st[s].att+=.02;return'Critics call it tone-deaf. You lose ground there.'}}]}}},
 {id:'challenge',make:g=>{const c=STATES.filter(s=>{const x=g.st[s.ab];return x.status==='pending'&&!FEE[s.ab]&&x.sig>0&&x.sig<s.sig*1.35&&dlTurn(s)>=g.turn});if(!c.length)return null;const s=pick(c),x=g.st[s.ab],who=g.hurt||pick(['D','R']);
  return{k:'Ballot access',title:`Lawsuit challenges your ${s.name} petitions`,body:`Lawyers tied to the ${pname(who)} file suit, claiming thousands of your ${esc(s.name)} signatures are invalid. You have ${comma(x.sig)} of ${comma(s.sig)} needed.${g.staff.law?' Your ballot lawyers are ready.':''}`,choices:[
  {t:'Fight it in court ($600K)',h:g.staff.law?'Good odds with your lawyers':'Even odds',fx:g=>{g.money-=.6;const win=Math.random()<(g.staff.law?.8:.5)*(1/DIFF[g.diff].chal);if(win)return'The judge tosses the challenge. Your signatures stand.';const loss=x.sig*(g.staff.law?.15:.3);x.sig-=loss;return`You lose. ${comma(loss)} signatures are struck.`}},
  {t:'Accept it and re-gather',h:'Certain loss',fx:g=>{const loss=x.sig*(g.staff.law?.12:.25);x.sig-=loss;return`${comma(loss)} signatures are struck. Your petitioners head back out.`}}]}}},
 {id:'superpac',make:g=>{let best=null;for(const l of LVS){if(g.dodge&&g.dodge[l.is])continue;const cur=stopAt(l,lvVal(g,l));if(cur[4]>=0)continue;
   let bv=null,bd=0;if(l.k==='c')l.c.forEach((o,j)=>{if(o[5]>bd){bd=o[5];bv=j}});else for(const st of l.st)if(st[5]>bd){bd=st[5];bv=st[0]}
   if(bv!=null&&(!best||bd-cur[4]>best.gain))best={l,v:bv,gain:bd-cur[4]}}if(!best)return null;const{l,v}=best;const is=IM[l.is];
  return{k:'Big money',title:'A super PAC makes an offer',body:`A group of hedge-fund donors will put <b>$15M</b> behind your campaign if you change your ${is.n.toLowerCase()} policy to "${esc(lvText(l,v))}".`,choices:[
  {t:'Take the deal',h:'Money now, flip-flop charges later',fx:g=>{g.money+=15;g.plat[l.id]=v;bump();g.mods.cons-=.01;g.eth-=.05;news(`${G.cand.name} changes position on ${is.n.toLowerCase()} after a donor meeting.`,'bad');return'The money arrives. So do the flip-flop headlines.'}},
  {t:'Refuse, and say so publicly',h:'Small donors reward you',fx:g=>{g.eth+=.05;g.money+=1.2;return'"Not for sale." Small donors send $1.2M in two days.'}}]}}},
 {id:'endorse',make:g=>{const left=ENDS.filter(e=>!g.endorse.includes(e[0]));if(!left.length)return null;const e=pick(left);return{k:'Endorsement',title:'An unexpected endorsement',body:`${e[1]} endorses ${esc(g.cand.name)} without being asked.`,choices:[{t:'Welcome it',fx:g=>{g.endorse.push(e[0]);news(`${e[1]} endorses ${G.cand.name}.`,'good');return e[2](g)+'.'}}]}}},
 {id:'mgrquit',when:g=>g.staff.mgr,make:g=>({k:'Campaign staff',title:'Your campaign manager threatens to quit',body:'After a shouting match over strategy, your campaign manager has a job offer from a Senate campaign.',choices:[
  {t:'Pay a retention bonus ($750K)',fx:g=>{g.money-=.75;return'They stay. The schedule keeps humming.'}},
  {t:'Let them go',fx:g=>{g.staff.mgr=false;return'They leave. You lose the extra candidate action until you hire again.'}}]})},
 {id:'deepfake',make:g=>({k:'Disinformation',title:'A deepfake video spreads',body:`A fake video of ${esc(g.cand.name)} insulting veterans hits 8 million views before anyone flags it.`,choices:[
  {t:'Rapid-response team ($500K)',h:'Contain it',fx:g=>{g.money-=.5;g.mods.cons-=.002;return'Forensic experts debunk it within hours. Minor damage.'}},
  {t:'Ignore it',h:'Hope it dies',fx:g=>{if(Math.random()<.5){g.mods.cons-=.015;return'It does not die. Polls show a third of voters believe it.'}return'Platforms label it fake and it fades.'}}]})},
 {id:'scotus',make:g=>{const is=pick(['guns','abort']);const o=optOf(g,is);return{k:'Supreme Court',title:`Supreme Court ruling on ${is==='guns'?'gun rights':'abortion'}`,body:`A landmark 6–3 decision puts ${IM[is].n.toLowerCase()} at the center of the campaign.`,choices:[
  {t:'Make it a centerpiece',h:`Your stance polls about ${Math.round(natSup(o))}% nationally`,fx:g=>{g.sal[is]=Math.min(1.9,(g.sal[is]||1)+.3);if(natSup(o)>52){g.mods.cons+=.005;return'Voters agree with you. It helps.'}g.mods.cons-=.005;return'Most voters disagree with you on this. It hurts.'}},
  {t:'Change the subject',h:'Stay on message',fx:g=>{g.sal[is]=Math.min(1.9,(g.sal[is]||1)+.15);return'You pivot back to your core issues.'}}]}}},
 {id:'ai',make:g=>({k:'Economy',title:'A wave of AI layoffs',body:'Three Fortune 100 companies announce 90,000 job cuts in one week, citing AI. Anxiety spreads well beyond tech.',choices:[
  {t:'Rally with laid-off workers',h:'Persuade a hard-hit state',fx:g=>{const s=pick(['MI','OH','PA','CA','WA','TX']);g.st[s].pers+=.04;g.st[s].lc+=.05;g.sal.tech=Math.min(1.9,(g.sal.tech||1)+.3);return`Your rally in ${SM[s].name} draws national coverage.`}},
  {t:'Release a detailed AI plan',h:'Raise the issue nationally',fx:g=>{g.sal.tech=Math.min(1.9,(g.sal.tech||1)+.45);g.N+=.01*(1-g.N);return'Tech and AI become a top-three issue.'}}]})},
 {id:'foreign',make:g=>({k:'World',title:'Crisis in the Taiwan Strait',body:'Chinese warships encircle Taiwan in the largest drills ever staged. Markets slide as voters ask who they trust with a crisis.',choices:[
  {t:'Call for calm, firm diplomacy',fx:g=>{g.sal.foreign=Math.min(1.9,(g.sal.foreign||1)+.4);g.mods.cons+=g.cand.bg==='gen'?.012:.002;return g.cand.bg==='gen'?'Your four stars suddenly matter. Voters listen.':'A measured response. Little changes.'}},
  {t:'Demand a show of strength',fx:g=>{g.sal.foreign=Math.min(1.9,(g.sal.foreign||1)+.4);g.eth+=.03;g.mods.cons+=g.cand.exp>=7?.006:-.004;return g.cand.exp>=7?'You sound like a commander in chief.':'Pundits call it reckless.'}}]})},
 {id:'dropout',when:g=>(g.poll||0)>.08,make:g=>({k:'Spoiler pressure',title:`${pname(g.hurt)} demand you drop out`,body:`Prominent ${g.hurt==='D'?'Democrats':'Republicans'} say your campaign will hand the election to the other side. "Every vote for ${esc(g.cand.name)} is a gift to ${esc(oppN(g.hurt==='D'?'R':'D'))}."`,choices:[
  {t:'"I\'m not the spoiler. They are."',h:'Big enthusiasm boost, more attacks',fx:g=>{g.eth+=.07;for(const s of STATES)g.st[s.ab].att+=.004;return'Your defiant speech raises $2M overnight.';}},
  {t:'Run ads busting the wasted-vote myth ($2M)',h:'Helps voters see you can win',fx:g=>{g.money-=2;g.mods.viab+=.04;return'Polls show more voters think you can actually win.'}},
  {t:'Ignore it',fx:g=>{g.mods.viab-=.01;return'The "spoiler" label sticks a little.'}}]})},
 {id:'vpgaffe',make:g=>({k:'Running mate',title:`${esc(g.vp.name)} goes off script`,body:`Your running mate tells a local reporter that ${pick(['the Constitution "needs a rewrite"','Social Security is "a Ponzi scheme"','your own platform is "a starting point"'])}.`,choices:[
  {t:'Stand by them',fx:g=>{g.mods.cons-=.006;g.eth+=.02;return'Loyalty plays well with your base, less so with everyone else.'}},
  {t:'Sit-down damage-control interview',fx:g=>{g.mods.cons-=.003;return'The interview helps. The story mostly fades.'}}]})},
 {id:'gas',make:g=>({k:'Economy',title:'Gas prices spike to $4.60',body:'A refinery outage and Middle East tensions push gas prices to a two-year high. The party in power is taking heat.',choices:[
  {t:'Talk energy everywhere',fx:g=>{g.sal.climate=Math.min(1.9,(g.sal.climate||1)+.3);g.env-=.8;const s=natSup(optOf(g,'climate'));g.mods.cons+=s>55?.005:-.003;return s>55?'Your energy plan resonates.':'Your energy position is a tough sell right now.'}},
  {t:'Stick to your message',fx:g=>{g.env-=.8;return'Republicans take the hit; you hold steady.'}}]})},
 {id:'shutdown',make:g=>({k:'Washington',title:'The government shuts down',body:'Congress misses its funding deadline. Parks close and federal workers go without pay. Both parties blame each other.',choices:[
  {t:'Hold a "Fire Congress" rally on the Capitol steps',fx:g=>{g.mods.cons+=.008;g.N+=.015*(1-g.N);g.eth+=.03;return'The image of your rally leads every newscast.'}},
  {t:'Release your reform plan',fx:g=>{g.mods.cons+=.006;g.sal.reform=Math.min(1.9,(g.sal.reform||1)+.35);return'Political reform jumps up the list of voter priorities.'}}]})},
 {id:'line',when:g=>g.turn>=3&&g.turn<=12,make:g=>{const c=STATES.filter(s=>{const x=g.st[s.ab];return x.status==='pending'&&!qualified(x,s)&&dlTurn(s)>=g.turn}).sort(()=>Math.random()-.5).slice(0,3+Math.floor(Math.random()*3));if(c.length<2)return null;
  return{k:'Ballot access',title:'A minor party offers its ballot line',body:`A small ballot-qualified party will nominate ${esc(g.cand.name)} on its line in <b>${c.map(s=>esc(s.name)).join(', ')}</b>, instantly qualifying you there. Critics will call it an odd alliance.`,choices:[
  {t:'Accept the ballot line',fx:g=>{c.forEach(s=>{g.st[s.ab].sig=Math.max(g.st[s.ab].sig,s.sig*1.3);g.st[s.ab].feePaid=true});g.mods.cons-=.003;return`You will be on the ballot in ${c.length} more states.`}},
  {t:'Decline',fx:()=>'You keep your brand clean and keep petitioning.'}]}}},
 {id:'fec',make:g=>({k:'Legal',title:'FEC complaint filed',body:'A watchdog group alleges your campaign coordinated illegally with an outside group.',choices:[
  {t:'Hire election lawyers ($400K)',fx:g=>{g.money-=.4;return'The complaint is dismissed months later.'}},
  {t:'Fight it yourselves',fx:g=>{if(Math.random()<.5){g.money-=2;g.mods.cons-=.004;return'You lose and pay a $2M fine. Bad headlines.'}return'The complaint goes nowhere.'}}]})},
 {id:'crowd',when:g=>g.rallied,make:g=>({k:'On the trail',title:`Record crowd in ${SM[g.rallied].name}`,body:`More than 40,000 people turn out for ${esc(g.cand.name)}, the biggest third-party rally since 1992.`,choices:[{t:'Fantastic',fx:g=>{g.vol+=2500;g.N+=.01*(1-g.N);g.st[g.rallied].pers+=.02;return'2,500 new volunteers and a burst of national coverage.'}}]})},
 {id:'paper',when:g=>(g.poll||0)>=.14,once:1,make:g=>({k:'Endorsement',title:'A major newspaper endorses you',body:'One of the country\'s largest papers breaks a 150-year tradition and endorses a third-party candidate.',choices:[{t:'Welcome it',fx:g=>{g.mods.cons+=.006;return'+0.6 pts with voters nationwide.'}}]})},
 {id:'hack',make:g=>({k:'Security',title:'Your donor database is hacked',body:'Hackers steal records on 200,000 donors and drain a payment account.',choices:[
  {t:'Disclose it immediately',fx:g=>{const l=Math.min(3,g.money*.08);g.money-=Math.max(0,l);g.eth-=.02;return`You lose ${money(Math.max(0,l))}, but you are praised for transparency.`}},
  {t:'Fix it quietly',fx:g=>{const l=Math.min(3,g.money*.08);g.money-=Math.max(0,l);if(Math.random()<.4){g.mods.cons-=.01;return'It leaks a week later. "Cover-up" headlines follow.'}return'Nobody finds out.'}}]})},
 {id:'union',when:g=>!g.endorse.includes('labor'),make:g=>{const o=optOf(g,'trade');const fit=lvVal(g,LV.tstd)===0||lvVal(g,LV.tariff)>=10;return{k:'Labor',title:'The autoworkers are weighing an endorsement',body:`Union leaders in Michigan, Ohio and Pennsylvania are torn. Your trade stance: "${esc(o[0])}".`,choices:[
  {t:'Promise a seat at the table',h:fit?'Your trade stance fits':'Long odds with your trade stance',fx:g=>{if(Math.random()<(fit?.75:.25)){g.endorse.push('labor');byTag(g,'rust',.025);g.vol+=2500;news(`Autoworkers endorse ${G.cand.name}.`,'good');return'They endorse you. +2.5 pts across the Rust Belt.'}return'They stay neutral.'}},
  {t:'Don\'t chase it',fx:()=>'You stay out of union politics.'}]}}},
 {id:'leak',when:g=>g.turn>=8&&g.turn<=13&&(g.poll||0)<.15,make:g=>({k:'Scandal',title:'Leaked memo: parties want you off the stage',body:'An email leaks showing operatives from both parties discussing how to keep you out of the debates.',choices:[{t:'Make it a rallying cry',fx:g=>{g.mods.cons+=.006;g.N+=.01*(1-g.N);g.eth+=.03;return'Voters are outraged. Your numbers tick up.'}}]})},
 {id:'gallup',once:1,make:g=>({k:'Polling',title:'Record demand for a third party',body:'A new Gallup poll finds 62% of Americans say the two major parties do such a poor job that a third major party is needed, and a record 45% now call themselves independents.',choices:[{t:'Put it in every speech',fx:g=>{g.mods.cons+=.005;g.mods.viab+=.01;return'The number becomes your stump-speech refrain.'}}]})},
 {id:'campus',when:g=>g.eth>.45,make:g=>({k:'Movement',title:'Campuses catch fire',body:'Student groups at 300 colleges organize for your campaign.',choices:[{t:'Send organizers',fx:g=>{g.vol+=2200;g.eth+=.03;return'+2,200 volunteers.'}}]})},
 {id:'crash',when:g=>g.turn>=TURNS-3,once:1,make:g=>({k:'October surprise',title:'Stocks crash 9% in two days',body:'A bank failure triggers the worst market rout since 2008. Voters punish the party in the White House.',choices:[{t:'Blame Washington, not just one party',fx:g=>{g.env-=1.6;g.mods.cons+=.005;g.sal.econ=Math.min(1.9,(g.sal.econ||1)+.3);return'Republicans drop, and you pick up some disillusioned voters.'}}]})},
 {id:'octscandal',when:g=>g.turn>=TURNS-3,once:1,make:g=>{const p=pick(['D','R']);return{k:'October surprise',title:`Scandal hits ${oppN(p)}`,body:`A major investigation reveals ${esc(oppN(p))}'s family profited from foreign business deals.`,choices:[{t:'Let the story play out',fx:g=>{g.env+=p==='D'?2:-2;g.mods.cons+=.004;return`${oppN(p)} falls in the polls. Some of those voters look at you.`}}]}}},
 {id:'boom',when:g=>g.turn<TURNS-3,make:g=>({k:'Economy',title:'Stocks hit a record high',body:'Strong jobs numbers send markets soaring. The White House takes a victory lap.',choices:[{t:'"Not everyone feels it"',fx:g=>{g.env+=.8;return'Republicans gain a little. You keep talking about prices.'}}]})}
];
function randomEvent(next){
 const g=G;const pool=EVENTS.filter(e=>inScope(e,SEASON.kind)&&(!e.when||e.when(g))&&!(e.once&&g.evUsed[e.id]!=null)&&!(g.evUsed[e.id]!=null&&g.turn-g.evUsed[e.id]<5));
 for(let i=0;i<8&&pool.length;i++){const e=pool.splice(Math.floor(Math.random()*pool.length),1)[0];const spec=e.make(g);if(!spec)continue;g.evUsed[e.id]=g.turn;ask(spec,next);return}
 next()}
function convention(p,next){
 G.bounce[p]=3;
 ask({k:'Convention',title:`The ${p==='D'?'Democratic':'Republican'} National Convention`,body:`${esc(oppN(p))} accepts the nomination before 30 million viewers. Expect a polling bounce for the ${pname(p)}.`,choices:[
  {t:'Hold a rival rally across town',h:'Steal some coverage',fx:g=>{g.N+=.012*(1-g.N);g.eth+=.02;return'Your crowd shots make the evening news.'}},
  {t:'Run "Neither" ads during the speeches ($2M)',h:'Persuade viewers',fx:g=>{if(g.money<2)return'You can\'t afford the buy.';g.money-=2;g.mods.cons+=.005;return'The ads are a hit with independents.'}},
  {t:'Ignore it and keep working',fx:()=>'You stay on the trail.'}]},next)}
function qualifies(){const ev=ballotEV(G);return{ok:!!G.flags.seat||(G.poll>=.15&&ev>=270),poll:G.poll,ev}}
function debate(t,next){
 const dbt=DEBATES[t],q=qualifies(),g=G;
 if(!q.ok){ask({k:`${dbt.date}`,title:`${dbt.n}: you are not on stage`,body:`The rules require 15% in the average of five national polls and a ballot line in states worth 270 electoral votes. You have <b>${pct(q.poll)}</b> and <b>${q.ev}</b> electoral votes of ballot access.`,choices:[
  {t:'Livestream your own answers in real time',fx:g=>{g.N+=.02*(1-g.N);g.eth+=.02;return'Four million people watch your stream.'}},
  {t:'Sue to get on stage ($800K)',h:'Long odds',fx:g=>{g.money-=.8;if(t<debateTurns().slice(-1)[0]&&Math.random()<.12){g.flags.seat=1;news('A federal judge orders the debate commission to include you in the next debate.','good');return'A judge rules in your favor. You will be on stage next time.'}return'The court rules against you.'}},
  {t:'Rally outside the debate hall',fx:g=>{g.eth+=.03;return'Your supporters fill the streets outside.'}}]},next);return}
 if(g.flags.seat)g.flags.seat=0;
 g.debated.push(t);
 const qs=[...ISSUES].filter(is=>is.q).sort((a,b)=>salw(b,SM.PA,g)*Math.random()-salw(a,SM.PA,g)*Math.random()).slice(0,3);
 const bg=BG[g.cand.bg];let i=0,score=0;const lines=[];
 const odds=(k,is)=>clamp(odds0(k,is)+((archOf(g).deb||{})[k]||0)+((styleOf(g).deb||{})[k]||0)+(k==='plan'&&dnaOf(g).arch==='cause'&&is.id===dnaCause(g)?.06:0),.05,.95);
 const odds0=(k,is)=>{const o=optOf(g,is.id),sg=sigOf(g,is.id);return k==='plan'?clamp(.3+.05*g.cand.exp+(natSup(o)-50)/120+g.prep*.05+(sg?(FLAV[sg.f].deb||0)+.03:0)-(o[6]?.18:0),.05,.92):k==='both'?clamp(.3+.045*g.cand.cha+(bg.out?.06:0)+g.prep*.04,.08,.92):k==='story'?clamp(.5+.03*g.cand.cha+g.prep*.03,.1,.95):clamp(.15+.05*g.cand.med+g.prep*.03,.05,.85)};
 const PAY={plan:[2,-1],both:[2,-1],story:[1.2,-.3],zing:[3,-2]};
 const OUT={plan:['You lay out a crisp, specific plan. Fact-checkers have nothing.','You get lost in the weeds and run out of time.'],both:['"Both of these parties had their chance." The audience breaks into applause.','The attack lands flat, and both opponents gang up on you.'],story:['Your story about a family back home is the most human moment of the night.','A nice story, but it doesn\'t answer the question.'],zing:['Your one-liner is trending worldwide within minutes.','The zinger falls flat. Awkward silence, then memes.']};
 const step=()=>{if(i>=3)return finish();const is=qs[i];
  if(AUTO){const k=g.debK?(Math.random()<.75?g.debK:pick(['plan','both','story','zing'])):pick(['plan','both','story','zing']);const ok=Math.random()<odds(k,is);score+=PAY[k][ok?0:1];if(ok&&k==='plan')persuade(g,is.id,1);i++;return step()}
  openModal(`<p class="kick">${dbt.n} · Question ${i+1} of 3</p><h2 id="mtitle">${esc(is.n)}</h2><p>"${esc(is.q)}"</p><p class="mute">Your position: ${esc(optOf(g,is.id)[0])} (about ${Math.round(natSup(optOf(g,is.id)))}% support)${sigOf(g,is.id)?`<br>Your signature proposal: <b>${esc(sigOf(g,is.id).t)}</b>`:''}${optOf(g,is.id)[6]?'<br><span class="warn">You have no position here. Moderators will press you.</span>':''}</p>
   <div class="choices">${[['plan','Lay out your detailed plan','Experience and a popular stance help; if it lands, it wins people over'],['both','Call out both parties','Charisma; outsiders do best'],['story','Tell a personal story','Safe, modest payoff'],['zing','Go for the viral zinger','High risk, high reward; media skill']].map(([k,t,h])=>`<button class="choice" data-k="${k}"><b>${t}</b><small>${h} · ${Math.round(odds(k,is)*100)}% chance it lands</small></button>`).join('')}</div>`);
  $$('#mbody .choice').forEach(b=>b.onclick=()=>{const k=b.dataset.k,ok=Math.random()<odds(k,is);score+=PAY[k][ok?0:1];const pr=ok&&k==='plan'?persuade(g,is.id,1):null;
   $('#mbody .choices').outerHTML=`<p class="res ${ok?'good':'bad'}"><b>${ok?'It lands.':'It misses.'}</b> ${OUT[k][ok?0:1]}${pr?` Millions watching hear your case: support for your position rises to ${Math.round(pr.s1)}%.`:''}</p><div class="row" style="justify-content:flex-end"><button class="btn me" id="mNext">${i<2?'Next question':'See the snap poll'}</button></div>`;
   $('#mNext').onclick=()=>{i++;step()}})};
 const finish=()=>{const w=clamp(.25+score*.06+gauss()*.04,.06,.7),dr=rnd(.4,.6),wd=(1-w)*dr,wr=(1-w)*(1-dr);
  g.N+=.1*(1-g.N);g.mods.cons+=.003*score;g.eth=clamp(g.eth+.012*score,.05,1);g.prep=Math.max(0,g.prep-1);
  if(w>.4){g.vol+=4000;g.money+=2;news(`Snap poll: ${G.cand.name} won the ${dbt.n.toLowerCase()} with ${pct(w,0)}.`,'good')}else news(`Snap poll after the ${dbt.n.toLowerCase()}: ${G.cand.name} ${pct(w,0)}.`,w>.28?'info':'bad');
  if(AUTO){next();return}
  openModal(`<p class="kick">${dbt.n} · Snap poll</p><h2 id="mtitle">Who won the debate?</h2>
   <div class="pb" style="--c:var(--me)"><span>${esc(G.cand.name)}</span><i><s style="width:${w*100}%"></s></i><b>${pct(w,0)}</b></div>
   <div class="pb" style="--c:var(--dem)"><span>${esc(oppN('D'))}</span><i><s style="width:${wd*100}%"></s></i><b>${pct(wd,0)}</b></div>
   <div class="pb" style="--c:var(--rep)"><span>${esc(oppN('R'))}</span><i><s style="width:${wr*100}%"></s></i><b>${pct(wr,0)}</b></div>
   <p class="res">${w>.4?'A breakout night. Tens of millions of voters just met you for the first time, and they liked what they saw.':w>.28?'A solid showing. Simply being on that stage introduced you to the country.':'A rough night, though just being on stage still raised your profile.'}</p>
   <div class="row" style="justify-content:flex-end"><button class="btn me" id="mNext">Continue</button></div>`);
  $('#mNext').onclick=()=>{closeModal();next()}};
 if(AUTO)return step();
 openModal(`<p class="kick">${dbt.date}, ${CY()}</p><h2 id="mtitle">You made the debate stage</h2><p>The first third-party candidate on a general-election debate stage since Ross Perot in 1992. About 60 million people are watching.</p><p>Debate prep: <b>${g.prep} of 3</b>. Three questions; choose how to answer each.</p><div class="row" style="justify-content:flex-end"><button class="btn me big" id="mNext">Take the stage</button></div>`);
 $('#mNext').onclick=step}

